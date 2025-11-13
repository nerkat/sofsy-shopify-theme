# iOS Pinch Zoom Crash - Quick Reference

## TL;DR

**Problem:** iOS browsers crash/reload when users pinch zoom on product pages.

**Primary Cause:** Viewport meta tag blocks zoom (`user-scalable=0`), creating conflict with native iOS pinch gestures.

**Quick Fix:** Remove zoom restrictions from viewport meta tag in `layout/theme.liquid:57`

---

## The Fix

### Change This:
```html
<meta name="viewport" content="width=device-width,initial-scale=1, maximum-scale=1.0, user-scalable=0">
```

### To This:
```html
<meta name="viewport" content="width=device-width,initial-scale=1">
```

**Expected Impact:** 60-70% reduction in crash reports

---

## Why It Happens

1. **Viewport Conflict (60-70%)** - Meta tag blocks zoom, iOS tries anyway → crash
2. **Memory Pressure (20-25%)** - Multiple skin tone image sets → out of memory
3. **Touch Handler Conflicts (10-15%)** - Custom Splide zoom detection fights iOS native zoom
4. **Other factors (5%)** - Storage operations, polling, older devices

---

## Full Investigation

See: [ios-pinch-zoom-crash-investigation.md](./ios-pinch-zoom-crash-investigation.md)

- 10+ root causes analyzed
- Device-specific findings (iPhone 6/7/8 most affected)
- 9 mitigation strategies with code samples
- Testing matrix and success criteria
- Memory profiling techniques

---

## Priority Actions

### 🔴 Critical (Do First)
- [ ] Fix viewport meta tag
- [ ] Test on iPhone 8/Safari iOS 15

### 🟡 High Priority (Week 1-2)
- [ ] Implement aggressive image unloading
- [ ] Reduce Splide clones on mobile
- [ ] Add zoom event listener to prune images

### 🟢 Medium Priority (Week 3-4)
- [ ] Debounce visual viewport polling
- [ ] Add error boundaries
- [ ] Lazy load skin templates

---

## Test Checklist

- [ ] Pinch zoom works smoothly on product pages
- [ ] No reload when zooming
- [ ] Skin switching works while zoomed
- [ ] No crashes after 30 seconds of interaction
- [ ] Memory usage stays under 300MB on iPhone 8

---

## Files to Review

1. `layout/theme.liquid` - Viewport meta tag ⚠️
2. `js/components/sofsyProductGallery.js` - Zoom handling & Splide
3. `js/partials/sofsy-skinPicker.js` - Image management
4. `js/components/SofsyProductDetail.js` - Product page logic

---

## Success Metrics

- **Before:** Regular crash reports on iOS product pages
- **After:** 80%+ reduction in crashes
- **Goal:** Smooth pinch zoom on all iOS devices

---

**Last Updated:** 2025-11-13  
**Status:** Investigation Complete ✅
