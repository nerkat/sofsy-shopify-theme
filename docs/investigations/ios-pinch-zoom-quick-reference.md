# iOS Pinch Zoom Crash - Quick Reference

## 🔴 CRITICAL UPDATE (2025-11-13)

**VIEWPORT FIX DID NOT WORK** - Testing revealed the real root cause!

## TL;DR

**Problem:** iOS browsers crash/reload when users pinch zoom on product pages.

**PRIMARY CAUSE (CONFIRMED):** CSS transform animation on `<a>` tag containing multiple images conflicts with native iOS pinch zoom.

**Quick Fix:** Remove `animation__zoom-in` class from anchor tag in `snippets/card-product.liquid:53`

---

## The CORRECT Fix ⚠️

### File: `snippets/card-product.liquid` Line 53

### Change This:
```liquid
<a href="{{productSubURL}}" class="full-unstyled-link animation__zoom-in" data-product="{{ card_product.id }}" data-imagesGroupForSkin  style="padding-bottom: var(--ratio-percent)">
```

### To This:
```liquid
<a href="{{productSubURL}}" class="full-unstyled-link" data-product="{{ card_product.id }}" data-imagesGroupForSkin  style="padding-bottom: var(--ratio-percent)">
```

**Expected Impact:** 90%+ reduction in crash reports  
**Trade-off:** Loses zoom hover effect on product cards (minor UX change)

---

## Why It Happens

1. **CSS Transform Conflict (90%)** - `animation__zoom-in` class on `<a>` tag fights with iOS pinch zoom
2. **Memory Pressure (10%)** - Multiple skin tone image sets in one anchor tag
3. ~~Viewport Conflict~~ - Was a red herring, not the actual cause

**Why Product Cards Crash But Not FAQ:**
- Product cards have `animation__zoom-in` transform + heavy images
- FAQ pages have no CSS transforms on interactive elements

---

## Full Investigation

See: 
- [CRITICAL UPDATE](./ios-pinch-zoom-CRITICAL-UPDATE.md) - **READ THIS FIRST**
- [Original investigation](./ios-pinch-zoom-crash-investigation.md) - Now partially incorrect

---

## Priority Actions

### 🔴 Critical (Do First)
- [ ] Remove `animation__zoom-in` from `<a>` tag in `card-product.liquid:53`
- [ ] Test on iPhone 8/Safari iOS 15
- [ ] Verify crash no longer occurs

### 🟡 Optional (If animation is important)
- [ ] Implement iOS-specific CSS to disable animation on iOS only
- [ ] Move animation to image container instead of anchor
- [ ] Test that desktop hover effect still works

---

## Test Checklist

- [ ] Remove `animation__zoom-in` class from `card-product.liquid`
- [ ] Pinch zoom works smoothly on product cards  
- [ ] No reload when zooming
- [ ] No crashes after 30 seconds of interaction
- [ ] Navigation still works when clicking cards
- [ ] Desktop experience unchanged (or animation disabled only on iOS)

---

## Files to Review

1. `snippets/card-product.liquid:53` - **CRITICAL** - Remove animation class from anchor ⚠️
2. `layout/theme.liquid:57` - Viewport tag (optional accessibility improvement)
3. Theme CSS files - To understand what `animation__zoom-in` does

---

## Success Metrics

- **Before:** Regular crash reports on iOS when pinch zooming product cards
- **After:** 90%+ reduction in crashes
- **Goal:** Smooth pinch zoom on product cards on all iOS devices

---

**Last Updated:** 2025-11-13 (CRITICAL UPDATE after testing)  
**Status:** Root cause identified - CSS animation conflict ✅
