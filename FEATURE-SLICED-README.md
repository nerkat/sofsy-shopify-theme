# Feature-Sliced Architecture Implementation

## Quick Start

### Testing the New Architecture

The feature-sliced architecture is currently **opt-in** and can be tested without affecting production:

```
# Enable feature-sliced loading for testing
https://yourstore.com/products/bra?ff_featureSliced=1

# Enable specific features only
https://yourstore.com/?ff_featureSliced=1&ff_skinPicker=1&ff_gallery=1
```

### What's Been Done

✅ **Phase A Complete** - Bootstrap + feature flags with code splitting:
- Created modular feature architecture
- Extracted skin picker, gallery, and cart timeline into separate chunks
- All chunks are under size budgets (< 2 KB gzip each)
- No breaking changes - legacy code still functional

### What's Next

⏳ **Phase B** - Add Liquid data attributes:
- Add `[data-product-gallery]` to gallery containers
- Add `[data-skin-picker]` to skin picker elements
- Add `[data-cart-bonus-timeline]` to timeline elements

See [Implementation Plan](./docs/architecture/feature-loading.md) for complete details.

## Benefits

### Performance Improvements

**Before:**
- All PDP JavaScript loaded on every page
- Bundle size: ~177 KB gzip
- TBT: Variable, often > 500ms

**After (Expected):**
- Features load only when present on page
- Cart core: 0.71 KB gzip (eager)
- Other features: < 2 KB gzip each (lazy)
- Expected TBT reduction: 30-50%

### Developer Experience

- **Modular:** Each feature is self-contained
- **Testable:** Features can be tested in isolation
- **Safe:** Feature flags allow instant rollback
- **Observable:** Section Render API compatible

## File Structure

```
sofsy-shopify-theme/
├── assets/
│   ├── app-bootstrap.js          # Feature detection & lazy loading
│   └── assets/                   # Generated chunks
│       ├── cart-core-*.js
│       ├── cart-bonus-*.js
│       ├── skin-picker-*.js
│       └── pdp-gallery-*.js
├── features/                     # Feature modules
│   ├── cart/
│   │   ├── core.js              # Event bus (0.71 KB gzip)
│   │   └── bonusTimeline.js     # Timeline logic (1.06 KB gzip)
│   ├── skinPicker/
│   │   └── index.js             # Skin picker (1.46 KB gzip)
│   └── gallery/
│       └── index.js             # Gallery with IO (0.99 KB gzip)
└── docs/
    └── architecture/
        └── feature-loading.md    # Detailed documentation
```

## Feature Flags

### URL Parameters

Test features by adding URL parameters:

| Parameter | Description |
|-----------|-------------|
| `ff_featureSliced=1` | Enable feature-sliced loading (master switch) |
| `ff_skinPicker=1` | Enable skin picker feature |
| `ff_gallery=1` | Enable gallery feature |
| `ff_cartBonus=1` | Enable cart bonus timeline |
| `ff_skinPicker=0` | Disable specific feature (when master is on) |

### Programmatic Control

In theme code or browser console:

```javascript
// Enable all features
window.__features = {
  featureSliced: true,
  skinPicker: true,
  gallery: true,
  cartBonus: true,
};

// Disable specific feature
window.__features.skinPicker = false;
```

## Testing Guide

### Manual Testing

1. **Enable feature flags:**
   ```
   ?ff_featureSliced=1
   ```

2. **Test each surface:**
   - PDP: Check skin picker and gallery load
   - Cart: Check bonus timeline updates
   - Quick-view: Verify features work in modal
   - Collection: Verify features DON'T load (unnecessary)

3. **Check network tab:**
   - Features should load only when present
   - No duplicate loads on navigation

4. **Performance:**
   - Run Lighthouse audit
   - Check TBT (should be ≤ 300-500ms)
   - Verify LCP image not swapped

### Automated Checks

```bash
# Build and check bundle sizes
npm run build

# Should see output like:
# assets/cart-core-*.js      1.78 kB │ gzip: 0.71 kB ✅
# assets/pdp-gallery-*.js    2.82 kB │ gzip: 0.99 kB ✅
# assets/cart-bonus-*.js     3.69 kB │ gzip: 1.06 kB ✅
# assets/skin-picker-*.js    4.90 kB │ gzip: 1.46 kB ✅
```

### Regression Testing

**Critical paths to test:**

- [ ] Skin tone selection works
- [ ] Gallery navigation works
- [ ] Cart bonus timeline updates correctly
- [ ] Add to cart functionality
- [ ] Quick-view modals
- [ ] Section Render API (theme customizer)
- [ ] No console errors
- [ ] No memory leaks (check with DevTools)

## Rollback

If issues occur, immediately disable feature-sliced loading:

### Option 1: URL Parameter
Remove `?ff_featureSliced=1` from URL

### Option 2: Theme Settings (Future)
Set feature flag to `false` in theme settings

### Option 3: Code Revert
```bash
git revert <commit-hash>
```

## Performance Monitoring

### Before/After Metrics

Use these metrics to measure improvement:

1. **Total Blocking Time (TBT)**
   - Before: 500-800ms (typical)
   - Target: ≤ 300ms

2. **First Input Delay (FID)**
   - Before: 100-300ms
   - Target: < 100ms

3. **Bundle Size**
   - Before: 177 KB gzip
   - After: ~150 KB gzip (main) + on-demand chunks

4. **Page Load Time**
   - PDP: 30-50% faster initial interactivity
   - Cart: Minimal change (timeline is small)
   - Collection: Faster (no PDP features loaded)

### Monitoring Tools

- **Lighthouse:** Run audits before/after
- **WebPageTest:** Real-world performance
- **Chrome DevTools:**
  - Coverage tab: Check unused code
  - Performance tab: Check long tasks
  - Network tab: Check chunk loading

## Common Issues

### Feature Not Loading

**Symptom:** Feature doesn't initialize even with flags enabled

**Debug:**
1. Check feature flags: `console.log(window.__features)`
2. Check element present: `document.querySelector('[data-feature]')`
3. Check network tab for chunk load errors
4. Check console for import errors

**Fix:** Verify data attributes are added to Liquid templates

### Double Initialization

**Symptom:** Feature initializes twice, events fire multiple times

**Debug:**
1. Check idempotent guards: `el.__featureInit` should exist
2. Check MutationObserver isn't triggering too often

**Fix:** Ensure guards are in place in feature modules

### LCP Regression

**Symptom:** Largest Contentful Paint is slower

**Debug:**
1. Check if LCP image is being swapped post-paint
2. Verify `afterLCP` callback is working
3. Check if images have `loading="lazy"` incorrectly

**Fix:** Use IntersectionObserver for non-LCP images only

## Contributing

### Adding New Features

1. Create feature module:
   ```bash
   mkdir -p features/myFeature
   touch features/myFeature/index.js
   ```

2. Implement module:
   ```javascript
   export function init(root) {
     if (root.__myFeatureInit) return;
     root.__myFeatureInit = true;
     // ... initialize
   }
   
   export function destroy(root) {
     // ... cleanup
     root.__myFeatureInit = false;
   }
   ```

3. Add detector in `assets/app-bootstrap.js`

4. Add chunk config in `vite.config.mjs`

5. Document in `docs/architecture/feature-loading.md`

### Code Style

- Use ES6+ features
- Add JSDoc comments for public functions
- Use idempotent initialization patterns
- Handle errors gracefully
- Log actions for debugging

## Support

### Documentation

- [Feature Loading Architecture](./docs/architecture/feature-loading.md)
- [Original Issue](https://github.com/nerkat/sofsy-shopify-theme/issues/XXX)

### Questions?

- Check documentation first
- Review implementation plan
- Test with feature flags before reporting issues

## License

Same as main project.
