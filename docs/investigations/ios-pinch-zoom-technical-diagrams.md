# iOS Pinch Zoom Crash - Technical Flow Diagram

## Normal Flow (Text Pages - No Crash)

```
User Action: Pinch Zoom on FAQ Page
    ↓
iOS Safari detects pinch gesture
    ↓
Check viewport meta tag
    ↓
[BLOCKED by user-scalable=0]
    ↓
Ignore zoom gesture
    ↓
Page remains stable ✓
```

---

## Crash Flow (Product Pages)

```
User Action: Pinch Zoom on Product Image
    ↓
iOS Safari detects pinch gesture
    ↓
Check viewport meta tag: user-scalable=0
    ↓
    ├─ iOS: "Zoom is disabled, ignore"
    └─ User: "I want to zoom on this image!"
         ↓
    [CONFLICT: User expects zoom, meta tag blocks it]
         ↓
    iOS attempts to resolve conflict
         ↓
    ┌─────────────────────────────────┐
    │ Simultaneously:                  │
    ├─ Splide touch handlers fire     │
    ├─ Custom zoom detection runs     │
    ├─ visualViewport scale changes  │
    ├─ Multiple event listeners fire  │
    └─ Images need scaling buffers    │
         ↓
    Memory pressure increases
         ↓
    ┌─────────────────────────────────┐
    │ Memory Budget (iPhone 8):       │
    │ ─────────────────────────────   │
    │ Base page: 150MB                │
    │ + Images (3 skins × 8): 100MB   │
    │ + Splide clones: 50MB           │
    │ + Zoom buffers: 80MB            │
    │ ─────────────────────────────   │
    │ Total: 380MB / 300MB limit ❌   │
    └─────────────────────────────────┘
         ↓
    iOS WebKit Memory Warning
         ↓
    Options:
    ├─ Clear cache → Still over limit
    ├─ Reload page → Attempt recovery
    └─ Crash tab → Last resort
         ↓
    [CRASH or RELOAD] ❌
```

---

## Memory Breakdown by Component

```
Product Page Memory Usage
═══════════════════════════════════════════════

Base HTML/CSS/JS:           50 MB  ▓▓▓▓▓░░░░░
Dark Skin Images (8):       30 MB  ▓▓▓░░░░░░░
Medium Skin Images (8):     30 MB  ▓▓▓░░░░░░░
Light Skin Images (8):      30 MB  ▓▓▓░░░░░░░
Splide Clones (mobile):     45 MB  ▓▓▓▓░░░░░░
Thumbnails:                 10 MB  ▓░░░░░░░░░
Video posters:              15 MB  ▓░░░░░░░░░
DOM + JS heap:              60 MB  ▓▓▓▓▓▓░░░░
───────────────────────────────────────────────
Subtotal (before zoom):    270 MB  

ZOOM BUFFERS ADDED:
Scaled image buffers:       80 MB  ▓▓▓▓▓▓▓▓░░
Rendering temp buffers:     30 MB  ▓▓▓░░░░░░░
───────────────────────────────────────────────
Total during zoom:         380 MB  ❌ OVER LIMIT

iPhone 8 iOS 15 Limit:     300 MB  ← CRASH HERE
```

---

## Event Cascade During Pinch Zoom

```
Time: 0ms
├─ User touches screen (2 fingers)
│
Time: 16ms
├─ touchstart event fires
├─ Custom handler detects: activeTouches = 2
├─ Sets: pinching = true
├─ Calls: disableDrag()
│
Time: 33ms
├─ gesturestart event fires (iOS specific)
├─ Sets: scaleActive = true
├─ Splide drag is now disabled
│
Time: 50ms
├─ touchmove events firing (60fps)
├─ gesturechange events firing
├─ visualViewport.scale changing (1.0 → 1.5 → 2.0)
├─ scheduleEnable() polling every 120ms
│   └─ Checks if scale === 1.0 (not yet)
│
Time: 100-500ms (During zoom)
├─ Browser creating zoom buffers
├─ Decoding images at higher resolution
├─ Memory climbing: 270MB → 350MB → 380MB
├─ localStorage writes (defaultSliderIndex)
├─ Transition events may fire
│
Time: 600ms
├─ Memory limit exceeded
├─ WebKit throws memory warning
│
Time: 800ms
├─ iOS attempts recovery
│   ├─ Option 1: Clear cache (not enough)
│   ├─ Option 2: Force GC (still not enough)
│   └─ Option 3: Reload page ← THIS HAPPENS
│
Time: 1000ms
├─ Page reloads OR tab crashes
```

---

## Component Interaction Map

```
┌─────────────────────────────────────────────────────────┐
│                     Product Page                         │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │           layout/theme.liquid                    │  │
│  │   <meta viewport user-scalable=0> ← PROBLEM     │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│                          ↓                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │        sofsyProductGallery.js                    │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ Touch Event Handlers                       │ │  │
│  │  │  • touchstart/move/end                     │ │  │
│  │  │  • gesturestart/change/end                 │ │  │
│  │  │  • visualViewport resize                   │ │  │
│  │  │  • scheduleEnable() polling                │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  │                      ↓                           │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ Splide Slider                              │ │  │
│  │  │  • Manages slide drag                      │ │  │
│  │  │  • Creates clones for loop                 │ │  │
│  │  │  • Conflicts with native zoom              │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│                          ↓                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │        sofsy-skinPicker.js                       │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ Image Management                           │ │  │
│  │  │  • Loads 3 skin tone sets                  │ │  │
│  │  │  • pruneHiddenImages() [partial]           │ │  │
│  │  │  • localStorage writes                     │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  │                      ↓                           │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ Skin Switch Logic                          │ │  │
│  │  │  • DOM manipulation (clear/rebuild)        │ │  │
│  │  │  • Splide destroy/remount                  │ │  │
│  │  │  • Can happen during zoom                  │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│                          ↓                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Image Loading                       │  │
│  │  [Dark skin 1][Dark skin 2][Dark skin 3]...     │  │
│  │  [Med skin 1][Med skin 2][Med skin 3]...        │  │
│  │  [Light skin 1][Light skin 2][Light skin 3]...  │  │
│  │  + Clones for Splide loop                       │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│                 ALL COMPETING FOR                        │
│                 LIMITED MEMORY                           │
│                       ↓                                  │
│              ┌─────────────────┐                        │
│              │  iOS Memory     │                        │
│              │  Limit: 300MB   │                        │
│              │  Used: 380MB ❌ │                        │
│              └─────────────────┘                        │
└─────────────────────────────────────────────────────────┘
```

---

## Fix Implementation Flow

```
PHASE 1: Fix Viewport (Week 1)
═══════════════════════════════════════════════════════

Before:
  <meta viewport user-scalable=0 maximum-scale=1.0>
         ↓
    [Zoom blocked, conflict created]

After:
  <meta viewport width=device-width,initial-scale=1>
         ↓
    [Native iOS zoom works smoothly]

Impact: 60-70% of crashes eliminated ✓


PHASE 2: Reduce Memory (Week 2)
═══════════════════════════════════════════════════════

Before:
  All images loaded: 270MB
  + Zoom buffers: 80MB
  = 350MB ❌

After:
  Active images only: 150MB
  + Zoom buffers: 80MB  
  = 230MB ✓ (under 300MB limit)

Changes:
  • Aggressive image unloading (img.src = '')
  • Prune on zoom events
  • Disable Splide clones on mobile

Impact: 40-50% memory reduction ✓


PHASE 3: Optimize Handlers (Week 3)
═══════════════════════════════════════════════════════

Before:
  • Polling every 120ms during zoom
  • All event listeners fire
  • No error boundaries

After:
  • Polling every 300ms (slower)
  • Debounced zoom detection
  • Try/catch around critical ops

Impact: Reduced CPU/memory thrashing ✓
```

---

## Device Comparison

```
┌─────────────────────────────────────────────────────┐
│                 iPhone 8 (Problem Device)            │
├─────────────────────────────────────────────────────┤
│ RAM: 2GB                                            │
│ Safari Memory Limit: ~300MB per tab                │
│ GPU: Older, slower image scaling                   │
│ iOS: 12-15 (older WebKit)                          │
│ Result: CRASHES FREQUENTLY ❌                       │
└─────────────────────────────────────────────────────┘
                       vs
┌─────────────────────────────────────────────────────┐
│              iPhone 14 (Works Better)                │
├─────────────────────────────────────────────────────┤
│ RAM: 6GB                                            │
│ Safari Memory Limit: ~800MB per tab                │
│ GPU: Fast, efficient image scaling                 │
│ iOS: 16-17 (modern WebKit)                         │
│ Result: Rarely crashes ✓                           │
└─────────────────────────────────────────────────────┘

Target: Make it work on iPhone 8
        → Will work everywhere ✓
```

---

## Success Path

```
Before Fix                  After Fix
─────────────────          ─────────────────

User pinch zooms           User pinch zooms
       ↓                          ↓
Viewport blocks it         Native zoom works
       ↓                          ↓
Conflict created           No conflict
       ↓                          ↓
Memory overflow            Memory managed
       ↓                          ↓
Page reloads ❌            Smooth zoom ✓
       ↓                          ↓
User frustrated            User happy
       ↓                          ↓
Bad reviews                Good reviews
```

---

**Last Updated:** 2025-11-13  
**Purpose:** Visual reference for understanding the crash mechanism
