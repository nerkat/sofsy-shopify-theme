# LCP Hardening Implementation - Product Detail Page

## Overview
This document describes the implementation of LCP (Largest Contentful Paint) optimizations for the Product Detail Page (PDP) to improve Lighthouse performance scores and user experience.

**Goal:** Mobile LCP ≤ 3.0s on PDP

**Target Score:** Performance ≥ 75 (from baseline ~34)

## Changes Implemented

### 1. LCP Image Identification
**File:** `snippets/product-thumbnail.liquid`

- Added logic to identify the first product image (position=1) as the LCP candidate
- Marked LCP image with:
  - `id="pdp-lcp-image"` - Unique identifier
  - `data-lcp="true"` - Data attribute for JavaScript access
  
```liquid
{%- assign is_lcp_image = false -%}
{%- if position == 1 and media.media_type == 'image' -%}
  {%- assign is_lcp_image = true -%}
{%- endif -%}
```

### 2. Priority Loading
**File:** `snippets/product-thumbnail.liquid`

- LCP image receives `fetchpriority="high"` attribute
- All other images use `loading="lazy"` and `decoding="async"`
- LCP image has no loading attribute (eager load by default)

```liquid
{% if is_lcp_image %}fetchpriority="high"
{% else %}loading="lazy" decoding="async"{% endif %}
```

### 3. Optimized Responsive Sizing
**File:** `snippets/product-thumbnail.liquid`

**Before:**
```liquid
sizes="(min-width: {{ settings.page_width }}px) {{ settings.page_width | minus: 100 | times: media_width | round }}px, (min-width: 989px) calc({{ media_width | times: 100 }}vw - 10rem), (min-width: 750px) calc((100vw - 11.5rem) / 2), calc(100vw - 4rem)"
```

**After:**
```liquid
sizes="(min-width: 992px) 640px, 90vw"
```

This change:
- Simplifies the sizes attribute
- Matches actual CSS breakpoints
- Prevents oversized image fetches
- Improves browser decision-making for image selection

### 4. Intrinsic Dimensions
**Status:** ✅ Already present

- Width and height attributes present: `width="973"`
- Height calculated from aspect ratio: `height="{{ 973 | divided_by: media.preview_image.aspect_ratio | ceil }}"`
- Provides CLS (Cumulative Layout Shift) stability

### 5. Preventing LCP Swaps
**File:** `js/partials/sofsy-skinPicker.js`

Updated functions to protect LCP image from being modified by skin picker:

#### `inertImg()` Function
```javascript
function inertImg(img) {
    if (!img) return;
    // Never touch the LCP image
    if (img.id === 'pdp-lcp-image' || img.hasAttribute('data-lcp')) return;
    
    if (!img.dataset.src) img.dataset.src = img.getAttribute('src') || '';
    if (!img.dataset.srcset) img.dataset.srcset = img.getAttribute('srcset') || '';
    img.removeAttribute('srcset');
    img.removeAttribute('src');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.willChange = 'auto';
}
```

#### `activateImg()` Function
```javascript
function activateImg(img) {
    if (!img) return;
    // Never touch the LCP image
    if (img.id === 'pdp-lcp-image' || img.hasAttribute('data-lcp')) return;
    
    // restore sources
    if (img.dataset.srcset) img.setAttribute('srcset', img.dataset.srcset);
    if (img.dataset.src) img.setAttribute('src', img.dataset.src);
    img.decoding = 'async';
}
```

#### `setActiveSlider()` Function
Updated to keep LCP image container visible:
```javascript
const allSliderSliders = document.querySelectorAll('.product__media-item');
allSliderSliders.forEach((sliderSlider) => {
    const skin = sliderSlider.getAttribute('data-imageSkin');
    // Protect LCP image element from being hidden
    const hasLcpImage = sliderSlider.querySelector('#pdp-lcp-image, [data-lcp="true"]');
    
    if (skin.includes(activeSkin)) {
        sliderSlider.classList.add('is-active');
    } else {
        // Don't remove is-active from LCP image container to keep it visible
        if (!hasLcpImage) {
            sliderSlider.classList.remove('is-active');
        }
    }
});
```

### 6. Lazy Loading Non-LCP Images
**File:** `snippets/product-thumbnail.liquid`

- All variant images use `loading="lazy"` and `decoding="async"`
- Reduces initial page weight
- Improves Time to Interactive (TTI)
- Only loads images as they enter viewport

### 7. CDN Preconnect
**File:** `layout/theme.liquid` (lines 60-63)

**Status:** ✅ Already present

```liquid
<link
  rel="preconnect"
  href="https://cdn.shopify.com"
  crossorigin
>
```

This establishes an early connection to Shopify CDN for faster image loading.

## Build Process

After making changes to JavaScript files in `js/partials/`, the assets must be rebuilt:

```bash
npm install  # If dependencies not installed
npm run build  # For development build
# or
npm run build:prod  # For production build
```

This regenerates `assets/bundle.js` with the updated skin picker logic.

## Testing Strategy

### Development Theme Testing
Use the preview theme for all testing:
🔗 https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954

### Lighthouse Testing
1. Run Lighthouse in Chrome DevTools or via CLI
2. Use mobile emulation
3. Test with throttling enabled
4. Record results in:
   - `docs/perf/lh-pdp-dev-before.json` (baseline)
   - `docs/perf/lh-pdp-dev-after.json` (post-optimization)
   - `docs/perf/lh-pdp-results.md` (summary)

### Metrics to Track
- **LCP:** Target ≤ 3.0s (mobile)
- **Performance Score:** Target ≥ 75 (from ~34 baseline)
- **TBT:** Target ≤ 300ms
- **CLS:** Maintain or improve
- **Image Requests:** Should reduce for initial load
- **Total Image Bytes:** Should reduce for initial load

### Validation Checklist
- [ ] Only one image has `fetchpriority="high"`
- [ ] LCP image loads eagerly (no `loading` attribute)
- [ ] LCP node is not replaced or hidden post-paint
- [ ] Non-LCP images load lazily
- [ ] Skin picker does not swap LCP image src
- [ ] CLS remains stable or improves
- [ ] Visual regression testing passed

## Expected Improvements

### Performance Metrics
- **LCP Reduction:** Expected 30-50% improvement
- **Performance Score:** From ~34 to 75+ target
- **Image Bytes:** Reduced initial load by lazy-loading variants
- **Request Count:** Fewer image requests on initial load

### User Experience
- Faster perceived load time
- Stable layout (no CLS)
- Smooth skin variant switching
- No visual "pop" when changing skin tones

## Deployment Workflow

1. **PR Review:** Review changes in this PR
2. **Merge:** Merge to main branch
3. **Local Pull:** `git pull` on local machine
4. **Deploy to Dev Theme:** 
   ```bash
   shopify theme push --theme 128335183954
   ```
5. **Verify Deployment:** Confirm preview URL reflects changes
6. **Run Lighthouse:** Execute tests and record results
7. **Compare Results:** Analyze improvement vs baseline
8. **Production Deploy:** If successful, deploy to production theme

## Known Limitations

1. **Skin Picker Default State:** On first load, the default skin image is shown. Subsequent skin changes are optimized.
2. **No Preload:** Intentionally not preloading LCP image to avoid competing bandwidth with critical CSS/JS.
3. **Fixed Breakpoints:** Optimized for 992px breakpoint; may need adjustment for other layouts.
4. **Image Dimensions:** Uses intrinsic dimensions from media object. CSS constraints handle any oversized images.
5. **Selector Performance:** querySelector runs during skin changes (not hot path); performance impact is minimal.

## Future Optimizations

1. **Conditional Preload:** Consider adding preload for LCP image if it's consistent across visits
2. **Next-Gen Formats:** Implement WebP/AVIF with fallbacks
3. **Priority Hints:** Explore additional priority hints for above-the-fold content
4. **Image Optimization:** Further compress product images without quality loss
5. **Critical CSS:** Inline critical CSS for faster initial paint

## References

- [Web.dev - Optimize LCP](https://web.dev/optimize-lcp/)
- [MDN - fetchpriority](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/fetchPriority)
- [MDN - loading attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#attr-loading)
- [Shopify Theme Performance](https://shopify.dev/docs/themes/best-practices/performance)

## Version History

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-11-03 | 1.0 | Initial LCP hardening implementation | GitHub Copilot |

