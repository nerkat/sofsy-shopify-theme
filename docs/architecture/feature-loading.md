# Feature-Sliced Lazy Loading Architecture

## Overview

This document describes the feature-sliced, presence-based lazy loading architecture implemented for the Sofsy Shopify theme. The goal is to improve performance by loading JavaScript features only when they are needed, reducing the initial bundle size and Total Blocking Time (TBT).

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         bundle.js                            │
│                   (Main Entry Point)                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │              app-bootstrap.js                         │ │
│  │  - Feature flags with URL overrides                   │ │
│  │  - LCP detection (afterLCP helper)                    │ │
│  │  - MutationObserver for Section Render API           │ │
│  │  - Presence detectors (idempotent)                    │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴──────────┐
                    │  Feature Flags ON?  │
                    │  ff_featureSliced=1 │
                    └─────────┬──────────┘
                              │ Yes
              ┌───────────────┼───────────────┐
              │               │               │
    ┌─────────▼─────────┐ ┌──▼───────┐ ┌────▼──────┐
    │   cart-core.js    │ │ Lazy Load│ │ Lazy Load │
    │  (Eager, Tiny)    │ │ Features │ │ Features  │
    │   - Event bus     │ │ after LCP│ │ on Detect │
    │   0.71 KB gzip    │ └──┬───────┘ └────┬──────┘
    └───────────────────┘    │              │
                             │              │
         ┌───────────────────┼──────────────┼────────────────┐
         │                   │              │                │
   ┌─────▼──────────┐ ┌──────▼───────┐ ┌──▼─────────┐ ┌────▼──────┐
   │ skin-picker.js │ │ pdp-gallery.js│ │cart-bonus.js│ │shared.js │
   │  1.46 KB gzip  │ │  0.99 KB gzip │ │1.06 KB gzip│ │(future)  │
   └────────────────┘ └───────────────┘ └────────────┘ └───────────┘
```

## Feature Detection Rules

Each feature uses **presence-based detection** to determine when to load. This allows features to work on any page where they're needed (PDP, cart, quick-view, dynamically injected sections).

### Skin Picker
**Detectors:** `.skin-picker`, `[data-skin-picker]`

```javascript
// In bootstrap
function initSkin() {
  const elements = qa('.skin-picker,[data-skin-picker]');
  elements.forEach((el) => {
    if (el.__skinInit) return; // Idempotent guard
    el.__skinInit = true;
    import('../features/skinPicker/index.js').then(m => m.init(el));
  });
}
```

**When it loads:**
- PDP pages with skin tone selector
- Quick-view modals with skin picker
- Any dynamically injected content with skin picker

### Gallery
**Detectors:** `[data-product-gallery]`

```javascript
// In bootstrap
function initGallery() {
  const el = q('[data-product-gallery]');
  if (!el || el.__galInit) return; // Idempotent guard
  el.__galInit = true;
  import('../features/gallery/index.js').then(m => m.init(el));
}
```

**When it loads:**
- PDP pages with product galleries
- Quick-view modals with galleries
- Section Render API injected galleries

**Key Feature:** Uses IntersectionObserver to avoid swapping LCP images post-paint.

### Cart Bonus Timeline
**Detectors:** `[data-cart-bonus-timeline]`, `.CartDrawer`, `.template-cart`

```javascript
// In bootstrap
function initCartBonus() {
  const el = q('[data-cart-bonus-timeline], .CartDrawer, .template-cart');
  if (!el || el.__cbInit) return; // Idempotent guard
  el.__cbInit = true;
  import('../features/cart/bonusTimeline.js').then(m => m.init(el));
}
```

**When it loads:**
- Cart drawer (any page)
- Cart page
- Any page with bonus timeline element

## Feature Flags

Features are controlled by flags that can be set via URL parameters for testing:

```javascript
window.__features = {
  featureSliced: false,   // Master flag - enables feature-sliced loading
  skinPicker: false,      // Individual feature flag
  gallery: false,
  cartBonus: false,
};
```

### URL Overrides (for testing)

Add query parameters to enable features:

- **Enable all:** `?ff_featureSliced=1`
- **Enable individual:** `?ff_skinPicker=1&ff_gallery=1`
- **Disable individual:** `?ff_skinPicker=0` (when master is enabled)

Examples:
```
# Test skin picker only
https://yourstore.com/products/bra?ff_featureSliced=1&ff_skinPicker=1

# Test all features
https://yourstore.com/products/bra?ff_featureSliced=1
```

## Performance Optimizations

### 1. Lazy Loading After LCP
UI features are loaded **after** the Largest Contentful Paint to avoid blocking initial render:

```javascript
afterLCP(() => {
  if (FF.skinPicker !== false) initSkin();
  if (FF.gallery !== false) initGallery();
  if (FF.cartBonus !== false) initCartBonus();
});
```

### 2. Idempotent Initialization
Each feature uses guards to prevent double-initialization:

```javascript
if (el.__skinInit) return; // Already initialized
el.__skinInit = true;
// ... initialize
```

### 3. MutationObserver for Dynamic Content
The bootstrap watches for DOM changes (Section Render API, AJAX cart updates) and re-runs feature detection:

```javascript
new MutationObserver((mutations) => {
  // Debounced to run once per animation frame
  requestAnimationFrame(() => {
    initSkin();
    initGallery();
    initCartBonus();
  });
}).observe(document.documentElement, { childList: true, subtree: true });
```

### 4. Parent-Class Toggle Pattern
Instead of manipulating individual images, features use parent-class toggles:

```javascript
// ❌ Don't do this (DOM churn)
images.forEach(img => img.style.display = isActive ? 'block' : 'none');

// ✅ Do this (single class toggle)
container.setAttribute('data-active-skin', activeSkin);
// CSS: [data-active-skin="light"] .dark-image { display: none; }
```

## Bundle Sizes

### Phase A Results (Current)

| Chunk | Size | Gzipped | Budget | Status |
|-------|------|---------|--------|--------|
| cart-core.js | 1.78 KB | 0.71 KB | 4 KB | ✅ Pass |
| pdp-gallery.js | 2.82 KB | 0.99 KB | 12 KB | ✅ Pass |
| cart-bonus.js | 3.69 KB | 1.06 KB | 12 KB | ✅ Pass |
| skin-picker.js | 4.90 KB | 1.46 KB | 12 KB | ✅ Pass |
| bundle.js | 794.92 KB | 176.99 KB | N/A | Legacy (will shrink) |

### Expected Phase D Results (After Cleanup)

| Chunk | Expected Gzipped | Improvement |
|-------|------------------|-------------|
| bundle.js | ~150 KB | -27 KB |
| cart-core.js | 0.71 KB | New (tiny) |
| Others | < 2 KB each | New (on-demand) |

## Liquid Data Attributes

To enable feature detection, add these data attributes to your Liquid templates:

### Product Gallery
```liquid
<!-- snippets/product-gallery.liquid -->
<div class="product-gallery" data-product-gallery>
  <!-- Gallery content -->
</div>
```

### Skin Picker
```liquid
<!-- snippets/skin-picker.liquid -->
<div class="sofsy-perfect-shade-picker" data-skin-picker>
  <div data-skin-container data-active-skin="default">
    <!-- Picker content -->
  </div>
</div>
```

### Cart Bonus Timeline
```liquid
<!-- sections/cart-drawer.liquid -->
<div class="cart-timeline" data-cart-bonus-timeline>
  <!-- Timeline content -->
</div>
```

## Migration Path

### Phase A: Bootstrap + Flags (✅ Complete)
- Added bootstrap with feature flags
- Extracted features to separate modules
- Configured code splitting
- **No breaking changes** - legacy code still runs

### Phase B: Add Data Attributes (Next)
- Add `data-*` attributes to Liquid templates
- Test with flags ON
- Validate features work with legacy in place

### Phase C: Gradual Cutover
- Disable PDP legacy initializers (behind feature flag)
- Test thoroughly
- Roll out cart → quick-view → other surfaces

### Phase D: Cleanup
- Remove legacy code paths once validated
- Update documentation with performance metrics
- Monitor for regressions

## Rollback Plan

If issues arise, disable feature-sliced loading:

1. **Instant rollback:** Set `window.__features.featureSliced = false` in theme settings
2. **URL override:** Remove `?ff_featureSliced=1` parameter
3. **Code rollback:** Revert to previous commit (legacy code still in place during transition)

## Testing Checklist

- [ ] **Bundle check:** Verify chunks load correctly
- [ ] **Runtime matrix:**
  - [ ] Home/collection: No feature chunks load
  - [ ] PDP: Gallery + skin picker load (if present)
  - [ ] Cart page/drawer: Bonus timeline loads (if present)
  - [ ] Quick-view: Features load when present
  - [ ] Section Render API: Observer triggers idempotent inits
- [ ] **Performance:**
  - [ ] Lighthouse mobile TBT ≤ 300-500 ms
  - [ ] LCP node stable (no post-render swap)
  - [ ] Non-visible images have `loading="lazy"`
- [ ] **Regression:**
  - [ ] Rapid skin toggles work
  - [ ] Add/remove cart items works
  - [ ] Cart drawer open/close works
  - [ ] Quick-view open/close works
  - [ ] No console errors or memory leaks

## Maintenance

### Adding New Features

1. Create feature module in `features/[name]/index.js`
2. Export `init(root)` and `destroy(root)` functions
3. Add detector in `app-bootstrap.js`:
   ```javascript
   function initNewFeature() {
     const el = q('[data-new-feature]');
     if (!el || el.__newFeatureInit) return;
     el.__newFeatureInit = true;
     import('../features/newFeature/index.js').then(m => m.init(el));
   }
   ```
4. Add chunk name to `vite.config.mjs`:
   ```javascript
   if (id.includes('features/newFeature')) {
     return 'new-feature';
   }
   ```
5. Add feature flag (optional):
   ```javascript
   window.__features.newFeature = urlParams.get('ff_newFeature') === '1' || false;
   ```

### Debugging

Enable verbose logging:
```javascript
// In browser console
window.__features.debug = true;
```

Check loaded chunks:
```javascript
// See what's loaded
window.performance.getEntriesByType('resource')
  .filter(r => r.name.includes('.js'))
  .forEach(r => console.log(r.name, r.transferSize));
```

## References

- [Vite Code Splitting](https://vitejs.dev/guide/features.html#async-chunk-loading-optimization)
- [Web.dev: Code Splitting](https://web.dev/reduce-javascript-payloads-with-code-splitting/)
- [IntersectionObserver API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [Largest Contentful Paint](https://web.dev/lcp/)
