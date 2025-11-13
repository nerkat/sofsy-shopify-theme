# Implementation Guide - iOS Pinch Zoom Fix

This guide walks through implementing the fixes identified in the iOS pinch zoom crash investigation.

---

## Prerequisites

- Access to the repository
- Ability to test on physical iOS devices (iPhone 8 recommended for worst-case testing)
- Understanding of the [Full Investigation Report](./ios-pinch-zoom-crash-investigation.md)

---

## Phase 1: Critical Viewport Fix (Week 1)

### Estimated Time: 30 minutes + 2 hours testing

### 1.1 Make the Code Change

**File:** `layout/theme.liquid`  
**Line:** 57

**Before:**
```html
<meta name="viewport" content="width=device-width,initial-scale=1, maximum-scale=1.0, user-scalable=0">
```

**After:**
```html
<meta name="viewport" content="width=device-width,initial-scale=1">
```

### 1.2 Test Locally

1. Deploy to development environment
2. Open on iOS device (iPhone 8 with iOS 15 recommended)
3. Navigate to a product page
4. Attempt to pinch zoom on product images
5. Verify:
   - ✅ Zoom works smoothly
   - ✅ No page reload occurs
   - ✅ No crash after 30 seconds
   - ✅ Layout doesn't break when zoomed

### 1.3 Test on Multiple Devices

- [ ] iPhone 8 / iOS 15 / Safari
- [ ] iPhone 8 / iOS 15 / Chrome
- [ ] iPhone X / iOS 16 / Safari
- [ ] iPhone 12 / iOS 17 / Safari
- [ ] iPad Air / iOS 16 / Safari

### 1.4 Deploy to Production

1. If tests pass, deploy to production
2. Monitor error logs for 48 hours
3. Check analytics for crash rate reduction

**Expected Impact:** 60-70% reduction in crashes

---

## Phase 2: Memory Optimization (Week 2)

### Estimated Time: 4 hours development + 3 hours testing

### 2.1 Implement Aggressive Image Unloading

**File:** `js/partials/sofsy-skinPicker.js`

**Update the `inertImg` function:**

```javascript
function inertImg(img) {
    if (!img) return;
    // Never touch the LCP image
    if (img.id === 'pdp-lcp-image' || img.hasAttribute('data-lcp')) return;

    if (!img.dataset.src) img.dataset.src = img.getAttribute('src') || '';
    if (!img.dataset.srcset) img.dataset.srcset = img.getAttribute('srcset') || '';
    
    // Remove attributes
    img.removeAttribute('srcset');
    img.removeAttribute('src');
    
    // Force browser to unload from memory
    img.src = '';
    
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.willChange = 'auto';
}
```

**Add zoom-triggered pruning:**

```javascript
// At the end of the file, add:
if (window.visualViewport) {
    let lastScale = 1;
    window.visualViewport.addEventListener('resize', () => {
        const currentScale = window.visualViewport.scale;
        // Prune when zooming in significantly
        if (currentScale > 1.5 && currentScale > lastScale) {
            pruneHiddenImages();
        }
        lastScale = currentScale;
    });
}
```

### 2.2 Reduce Splide Cloning

**File:** `js/components/sofsyProductGallery.js`

**Update the `getOptions` function (mobile section):**

```javascript
function getOptions(isDesktop) {
    return isDesktop
        ? {
            type: 'slide',
            pagination: false,
            arrows: false,
            direction: 'ttb',
            wheel: true,
            height: '100svh',
            speed: 700,
            wheelSleep: 1000,
            easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
        }
        : {
            type: 'slide',
            pagination: false,
            arrows: true,
            perPage: 1,
            drag: true,
            rewind: false,
            rewindByDrag: false,
            clones: 0, // ← ADD THIS LINE
            dragMinThreshold: { touch: 10, mouse: 0 },
            arrowPath: 'M1.24796 20.2188L0.466675 19.3713L8.90411 10.2188L0.466675 1.06625L1.24796 0.21875L10.4667 10.2188L1.24796 20.2188Z'
        };
}
```

### 2.3 Testing

1. Deploy to development
2. Test on iPhone 8
3. Open DevTools remote inspector
4. Monitor memory usage during:
   - Page load
   - Skin switching
   - Pinch zooming
5. Verify memory stays under 250MB

**Expected Impact:** 40-50% memory reduction

---

## Phase 3: Handler Optimization (Week 3)

### Estimated Time: 2 hours development + 2 hours testing

### 3.1 Debounce Visual Viewport Polling

**File:** `js/components/sofsyProductGallery.js`

**Find the `scheduleEnable` function and update:**

```javascript
function scheduleEnable() {
    clearTimeout(reenableTimer);
    reenableTimer = setTimeout(function tryEnable() {
        const scale = vv ? vv.scale || 1 : 1;
        const scaleOk = Math.abs(scale - 1) < 0.01;
        if (!scaleActive && activeTouches <= 1 && scaleOk) {
            enableDrag();
            pinching = false;
        } else {
            reenableTimer = setTimeout(tryEnable, 300); // ← Changed from 120 to 300
        }
    }, 300); // ← Changed from 120 to 300
}
```

### 3.2 Testing

1. Test pinch zoom responsiveness
2. Verify drag re-enables after zoom
3. Check for any UI lag

**Expected Impact:** Reduced CPU thrashing, smoother interactions

---

## Phase 4: Error Boundaries & Monitoring (Week 4)

### Estimated Time: 3 hours development + 1 hour setup

### 4.1 Add Error Handling

**File:** `js/partials/sofsy-skinPicker.js`

**Wrap the main skin switching function:**

```javascript
function setActiveSkinType(activeSkin, shouldSetImage = true) {
    try {
        // Existing code here...
        
        let previousActiveSkin = localStorage.getItem('activeSkin');
        localStorage.setItem('activeSkin', activeSkin);
        
        // ... rest of existing code ...
        
    } catch (error) {
        console.error('Skin switch error:', error);
        
        // Fallback to default skin
        try {
            localStorage.setItem('activeSkin', 'default');
        } catch (storageError) {
            console.error('Storage error:', storageError);
        }
        
        // Don't crash the page, just log the error
        if (window.dataLayer) {
            window.dataLayer.push({
                event: 'skin_switch_error',
                error: error.message
            });
        }
    }
}
```

### 4.2 Add Memory Monitoring (Optional)

**Create new file:** `js/partials/memory-monitor.js`

```javascript
// Optional: Monitor memory usage in development
if (performance.memory && window.location.hostname.includes('myshopify.com')) {
    const logMemory = () => {
        const used = performance.memory.usedJSHeapSize / 1048576;
        const limit = performance.memory.jsHeapSizeLimit / 1048576;
        console.log(`[Memory] ${used.toFixed(1)}MB / ${limit.toFixed(1)}MB (${(used/limit*100).toFixed(1)}%)`);
        
        // Alert if approaching limit
        if (used / limit > 0.8) {
            console.warn('⚠️ Memory pressure detected, pruning images');
            if (window.pruneHiddenImages) {
                window.pruneHiddenImages();
            }
        }
    };
    
    // Log every 10 seconds
    setInterval(logMemory, 10000);
    
    // Log immediately
    logMemory();
}
```

### 4.3 Setup Monitoring

1. Configure error tracking (Sentry, Bugsnag, etc.)
2. Add custom events for:
   - Skin switch failures
   - Memory warnings
   - Zoom-related errors
3. Create dashboard to track:
   - iOS crash rate
   - Device breakdown
   - Error frequency

**Expected Impact:** Better visibility into remaining issues

---

## Testing Checklist

### Functional Tests

- [ ] Product page loads without errors
- [ ] Pinch zoom works on product images
- [ ] Skin picker switches correctly
- [ ] Slider navigation works (arrows, swipe)
- [ ] Layout remains intact when zoomed
- [ ] Color swatches function properly
- [ ] Add to cart works after zooming
- [ ] Videos play/pause correctly

### Performance Tests

- [ ] Page load time < 3 seconds
- [ ] Memory usage < 300MB on iPhone 8
- [ ] No memory leaks over 5 minutes
- [ ] Smooth 60fps scrolling
- [ ] Quick skin switching (< 500ms)

### Device Tests

- [ ] iPhone 8 / iOS 15 (Critical)
- [ ] iPhone X / iOS 16
- [ ] iPhone 12 / iOS 17
- [ ] iPhone 14 / iOS 17
- [ ] iPad Air / iOS 16
- [ ] Safari and Chrome tested on each

### Edge Cases

- [ ] Rapid pinch zoom in/out
- [ ] Switching skins while zoomed
- [ ] Opening multiple product tabs
- [ ] Low memory conditions
- [ ] Slow network conditions
- [ ] Private browsing mode

---

## Rollback Procedure

If issues arise after deployment:

### Immediate Rollback (Phase 1)

```html
<!-- Revert layout/theme.liquid line 57 to: -->
<meta name="viewport" content="width=device-width,initial-scale=1, maximum-scale=1.0, user-scalable=0">
```

### Phase 2-4 Rollback

Use git to revert specific commits:

```bash
# Identify the commit to revert
git log --oneline

# Revert the specific commit
git revert <commit-hash>

# Push to production
git push origin main
```

---

## Success Metrics

### Week 1 (After Phase 1)
- [ ] Pinch zoom works on 95%+ of iOS devices
- [ ] Crash reports reduced by 60-70%
- [ ] No new layout issues reported

### Week 2 (After Phase 2)
- [ ] Memory usage reduced by 40-50%
- [ ] Additional crash reduction (10-15%)
- [ ] Page load time improved

### Week 3 (After Phase 3)
- [ ] Smoother interactions reported
- [ ] CPU usage reduced
- [ ] No performance degradation

### Week 4 (After Phase 4)
- [ ] Error tracking in place
- [ ] Total crash reduction: 80%+
- [ ] Positive user feedback

---

## Troubleshooting

### Issue: Zoom still causes crashes occasionally

**Check:**
1. Is it on very old devices? (iPhone 6 or older)
2. Memory usage during crash?
3. Any third-party scripts interfering?

**Solution:**
- Implement additional memory optimizations from Section 4.7 of the full report
- Consider lazy-loading skin templates
- Review third-party script impact

### Issue: Layout breaks when zoomed

**Check:**
1. Which elements break?
2. At what zoom level?
3. Only on certain pages?

**Solution:**
- Review CSS for fixed positioning
- Test with `transform-origin` adjustments
- May need responsive design tweaks

### Issue: Splide slider stops working

**Check:**
1. Console errors?
2. After which phase?
3. Only on certain devices?

**Solution:**
- Verify `clones: 0` setting is correct
- Check touch event conflicts
- Review Splide initialization timing

---

## Support & Resources

- **Full Investigation:** [ios-pinch-zoom-crash-investigation.md](./ios-pinch-zoom-crash-investigation.md)
- **Quick Reference:** [ios-pinch-zoom-quick-reference.md](./ios-pinch-zoom-quick-reference.md)
- **Technical Diagrams:** [ios-pinch-zoom-technical-diagrams.md](./ios-pinch-zoom-technical-diagrams.md)

---

**Last Updated:** 2025-11-13  
**Status:** Ready for Implementation  
**Estimated Total Time:** 4 weeks for all phases
