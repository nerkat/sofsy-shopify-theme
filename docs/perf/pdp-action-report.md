# Performance Action Report - Top 5 Critical Fixes

**Generated:** November 4, 2025  
**Current Performance Score:** 51/100  
**Target Performance Score:** >85/100

## Summary of Current Issues (from Lighthouse Report)

Based on the latest Lighthouse audit:
- **Performance Score:** 51/100 (Poor - Red zone)
- **Largest Contentful Paint (LCP):** 27.7s (Critical - should be <2.5s)
- **Total Blocking Time (TBT):** 350ms (Poor - should be <200ms)
- **First Contentful Paint (FCP):** 2.9s (Needs improvement - should be <1.8s)
- **Speed Index:** 13.3s (Very poor - should be <3.4s)
- **Cumulative Layout Shift (CLS):** 0.087 (Good)

### Key Lighthouse Diagnostics
- ❌ **Render-blocking requests:** Est. savings of 410ms
- ❌ **Document request latency:** Est. savings of 320ms
- ❌ **Legacy JavaScript:** Est. savings of 18 KiB
- ❌ **Reduce unused JavaScript:** Est. savings of 485 KiB
- ❌ **Reduce unused CSS:** Est. savings of 122 KiB
- ⚠️ **Minify JavaScript:** Est. savings of 4 KiB
- ⚠️ **Improve image delivery:** Est. savings of 11 KiB
- ⚠️ **Avoid enormous network payloads:** Total size was 44,730 KiB

---

## Top 5 Performance Fixes (Prioritized)

### 1. 🔴 CRITICAL: Split and Defer JavaScript Bundles

**Impact:** Est. 2-3s improvement in TBT/TTI  
**Effort:** High  
**Priority:** P0 - Blocking

#### Current Problem
- `bundle.js`: **448 KB** minified (single monolithic bundle)
- `global.js`: **35 KB** - loaded with defer but still blocks interactivity
- All JavaScript loaded on every page regardless of whether components are used
- Bundle contains GSAP, ScrollTrigger, multiple Splide instances, and custom components
- No code splitting for page-specific functionality

**File References:**
- `/js/theme.js` - Main entry point importing all modules
- `/vite.config.mjs` - Build configuration (lines 5-13)
- `/layout/theme.liquid` - Script loading (lines 136-165)
- `/assets/bundle.js` - Output bundle

**Code Evidence:**

`/js/theme.js`:
```javascript
import "../css/theme.css"

import "./libs"  // GSAP, ScrollTrigger (heavy libraries)
import "./partials/navigation"
import "./partials/inverse-navigation"
import "./partials/footer"
import "./partials/drawer"
import "./partials/customSelect"
import "./partials/sofsy-skinPicker"
import "./partials/sofsy-typesFilter"
import "./partials/sofsy-gallery"
// ... 20+ imports for all components
```

`/layout/theme.liquid` (lines 159-165):
```liquid
<script
  class="script-reload"
  type="module"
  id="script-bundle"
  src="{{ 'bundle.js' | asset_url }}"
  defer="defer"
></script>
```

#### Action Checklist
- [ ] **Phase 1: Code splitting by page type**
  - [ ] Create separate bundles: `home.js`, `product.js`, `collection.js`, `common.js`
  - [ ] Move page-specific components to their respective bundles
  - [ ] Keep only essential shared code in `common.js` (<50 KB)
  
- [ ] **Phase 2: Lazy-load heavy libraries**
  - [ ] Defer GSAP/ScrollTrigger loading until scroll events detected
  - [ ] Load product gallery components only when product images exist
  - [ ] Implement dynamic imports for modal/drawer components
  
- [ ] **Phase 3: Update Vite configuration**
  - [ ] Configure manual chunks in `vite.config.mjs`:
    ```javascript
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-gsap': ['gsap', 'gsap/ScrollTrigger'],
          'vendor-splide': ['@splidejs/splide'],
          'common': ['./js/partials/navigation', './js/partials/footer'],
        }
      }
    }
    ```
  
- [ ] **Phase 4: Conditional script loading in theme.liquid**
  - [ ] Load only required bundles per template type
  - [ ] Use `{% if template.name == 'product' %}` conditionals
  - [ ] Add `async` attribute to non-critical scripts

**Expected Impact:**
- Reduce initial JS payload by 60-70% (from 483 KB to ~150 KB)
- Improve TBT from 350ms to <200ms
- Improve TTI by 2-3 seconds

---

### 2. 🔴 CRITICAL: Optimize Image Delivery & Lazy Loading

**Impact:** Est. 5-10s improvement in LCP  
**Effort:** Medium  
**Priority:** P0 - Blocking

#### Current Problem
- LCP of 27.7s indicates images are the primary bottleneck
- Product and collection images not using `loading="lazy"` consistently
- No explicit size attributes (width/height) causing CLS
- Missing `fetchpriority="high"` on hero/LCP images
- No modern format delivery (WebP/AVIF)

**File References:**
- `/sections/main-product.liquid` - Product page images
- `/sections/main-collection-product-grid.liquid` - Collection grid images
- `/snippets/product-gallery.liquid` (if exists)
- Various section files rendering images

**Code Evidence:**

`/sections/main-collection-product-grid.liquid` (lines 1-5):
```liquid
{{ 'template-collection.css' | asset_url | stylesheet_tag }}
{{ 'component-loading-overlay.css' | asset_url | stylesheet_tag }}
{{ 'sofsy-component-card-style.css' | asset_url | stylesheet_tag }}
{{ 'component-price.css' | asset_url | stylesheet_tag }}
```

From Lighthouse report:
- "Image elements do not have explicit width and height"
- "Improve image delivery: Est savings of 11 KiB"

#### Action Checklist
- [ ] **Phase 1: Audit all image rendering snippets**
  - [ ] Review `product-card.liquid`, `product-gallery.liquid`
  - [ ] Find all `<img>` tags and `{{ image_tag }}` Liquid filters
  - [ ] Document current implementation patterns
  
- [ ] **Phase 2: Implement responsive images with modern formats**
  - [ ] Use Shopify's `image_url` filter with format parameter:
    ```liquid
    <img
      src="{{ product.featured_image | image_url: width: 800 }}"
      srcset="
        {{ product.featured_image | image_url: width: 400 }} 400w,
        {{ product.featured_image | image_url: width: 800 }} 800w,
        {{ product.featured_image | image_url: width: 1200 }} 1200w
      "
      sizes="(max-width: 768px) 100vw, 50vw"
      width="{{ product.featured_image.width }}"
      height="{{ product.featured_image.height }}"
      loading="lazy"
      alt="{{ product.featured_image.alt | escape }}"
    >
    ```
  
- [ ] **Phase 3: Prioritize LCP image**
  - [ ] Identify LCP image (likely hero or first product image)
  - [ ] Add `fetchpriority="high"` to LCP image
  - [ ] Remove `loading="lazy"` from above-the-fold images
  - [ ] Preload LCP image in `<head>`:
    ```liquid
    <link
      rel="preload"
      as="image"
      href="{{ product.featured_image | image_url: width: 800 }}"
      fetchpriority="high"
    >
    ```
  
- [ ] **Phase 4: Implement lazy loading for below-the-fold images**
  - [ ] Add `loading="lazy"` to all collection grid images
  - [ ] Add `loading="lazy"` to product gallery thumbnails (2nd image onwards)
  - [ ] Implement Intersection Observer for complex image components
  
- [ ] **Phase 5: Add explicit dimensions**
  - [ ] Calculate aspect ratios and set width/height attributes
  - [ ] Prevent CLS by reserving space with CSS aspect-ratio or padding-bottom trick

**Expected Impact:**
- Reduce LCP from 27.7s to <4s (target: <2.5s)
- Reduce initial page weight by 500KB-1MB
- Improve FCP and Speed Index
- Maintain good CLS score

---

### 3. 🟡 HIGH: Remove Render-Blocking CSS & Optimize Critical CSS

**Impact:** Est. 410ms+ improvement in FCP  
**Effort:** Medium  
**Priority:** P1

#### Current Problem
- `style.css`: **107 KB** - main stylesheet loaded synchronously
- Multiple component CSS files loaded in sections causing render blocking
- No critical CSS inlined in `<head>`
- Lighthouse reports 410ms potential savings from render-blocking resources

**File References:**
- `/assets/style.css` - Main stylesheet (107 KB)
- `/layout/theme.liquid` - CSS loading strategy
- `/sections/main-collection-product-grid.liquid` - Multiple sync CSS loads (lines 1-5)
- `/vite.config.mjs` - CSS build configuration

**Code Evidence:**

`/layout/theme.liquid`: Missing critical CSS inline
`/sections/main-collection-product-grid.liquid`:
```liquid
{{ 'template-collection.css' | asset_url | stylesheet_tag }}
{{ 'component-loading-overlay.css' | asset_url | stylesheet_tag }}
{{ 'sofsy-component-card-style.css' | asset_url | stylesheet_tag }}
{{ 'component-price.css' | asset_url | stylesheet_tag }}
```

From Lighthouse:
- "Render blocking requests - Est savings of 410 ms"
- "Reduce unused CSS - Est savings of 122 KiB"

#### Action Checklist
- [ ] **Phase 1: Generate and inline critical CSS**
  - [ ] Use Critical CSS tool to extract above-the-fold styles
  - [ ] Inline critical CSS in `<head>` of `theme.liquid`:
    ```liquid
    <style>
      /* Critical CSS for above-the-fold content - max 14KB */
      /* Include: header, hero, layout, fonts */
    </style>
    ```
  - [ ] Target separate critical CSS for each template type
  
- [ ] **Phase 2: Defer non-critical CSS**
  - [ ] Load non-critical CSS asynchronously:
    ```liquid
    <link
      rel="preload"
      href="{{ 'style.css' | asset_url }}"
      as="style"
      onload="this.onload=null;this.rel='stylesheet'"
    >
    <noscript>
      <link rel="stylesheet" href="{{ 'style.css' | asset_url }}">
    </noscript>
    ```
  
- [ ] **Phase 3: Audit and remove unused CSS**
  - [ ] Run PurgeCSS or UnCSS against production pages
  - [ ] Remove unused Foundation/Bootstrap utilities
  - [ ] Eliminate duplicate rules
  - [ ] Target 30-40% reduction in CSS file size
  
- [ ] **Phase 4: Optimize CSS delivery per section**
  - [ ] Load section-specific CSS only when section is used
  - [ ] Use `media="print" onload="this.media='all'"` pattern for non-critical sections
  - [ ] Example from existing code (line 14 in main-collection):
    ```liquid
    <link rel="stylesheet" href="{{ 'quick-add.css' | asset_url }}" media="print" onload="this.media='all'">
    ```
  
- [ ] **Phase 5: Font optimization**
  - [ ] Preconnect to Google Fonts (already present)
  - [ ] Use `font-display: swap` for custom fonts
  - [ ] Consider self-hosting critical fonts

**Expected Impact:**
- Reduce FCP by 300-500ms (from 2.9s to <2.4s)
- Reduce render-blocking time by 410ms+
- Reduce CSS payload by 30-40% (122 KiB savings)
- Improve perceived load time significantly

---

### 4. 🟡 HIGH: Optimize Cart Polling & Third-Party Scripts

**Impact:** Est. 200-400ms improvement in TBT  
**Effort:** Low  
**Priority:** P1

#### Current Problem
- Cart update polling runs every 3 seconds (`cartUpdateDelay = 3000`)
- Multiple `setTimeout` calls throughout cart interaction flow
- Third-party scripts (Gorgias, Reviews.io, Clarity) already optimized but can be improved
- Facebook Pixel queue buffer present but actual load timing unclear

**File References:**
- `/assets/cart.js` - Cart polling logic (lines 1-6, 90, 281, 344, 566, 714, 730)
- `/js/partials/third-party-gating.js` - Third-party script management
- `/layout/theme.liquid` - Analytics initialization (lines 7-32)

**Code Evidence:**

`/assets/cart.js` (lines 1-6):
```javascript
const cartUpdateUrl = '/cart.json';
/* 10Jan
const cartUpdateDelay = 10000;
*/
const cartUpdateDelay = 3000; // ❌ Too aggressive
```

`/assets/cart.js` - Multiple setTimeout calls:
```javascript
setTimeout(() => {
  const line = document.querySelector('.cart_timeline_line.active');
  const cartTimeline = this.querySelector('.cart_timeline');
  line.style.width = `calc(${Math.min(cartTimeline.dataset.bonusPercentage, 98)}%)`;
}, 0);
```

#### Action Checklist
- [ ] **Phase 1: Refactor cart polling to event-driven**
  - [ ] Remove aggressive 3-second polling interval
  - [ ] Implement cart updates only on:
    - User actions (add to cart, update quantity, remove item)
    - Cart drawer open event
    - Page navigation
  - [ ] Use localStorage events for cross-tab cart sync instead of polling
  
- [ ] **Phase 2: Consolidate setTimeout calls**
  - [ ] Replace multiple `setTimeout(..., 0)` with `requestAnimationFrame()`
  - [ ] Batch DOM updates to minimize reflows
  - [ ] Review necessity of each timeout - many can be eliminated
  
- [ ] **Phase 3: Optimize third-party script loading**
  - [ ] Review `third-party-gating.js` implementation (already good but can improve)
  - [ ] Ensure Facebook Pixel loads AFTER first interaction (currently queue only)
  - [ ] Add `GORGIAS_INIT_DELAY` increase to 1000ms (currently 500ms)
  - [ ] Further defer Clarity load to after LCP (currently 3000ms idle timeout)
  
- [ ] **Phase 4: Implement Performance Observer**
  - [ ] Monitor LCP, FID, CLS with PerformanceObserver
  - [ ] Load third-party scripts only AFTER core metrics complete:
    ```javascript
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'largest-contentful-paint') {
          // LCP captured, safe to load analytics
          loadAnalytics();
        }
      }
    });
    observer.observe({ entryTypes: ['largest-contentful-paint'] });
    ```

**Expected Impact:**
- Reduce TBT by 150-250ms (from 350ms to <200ms)
- Eliminate unnecessary network requests (cart polling)
- Reduce main-thread work during page load
- Improve TTI and FID metrics

---

### 5. 🟡 HIGH: Reduce Unused JavaScript and Enable Tree Shaking

**Impact:** Est. 485 KiB reduction in JS payload  
**Effort:** Medium  
**Priority:** P1

#### Current Problem
- Lighthouse reports 485 KiB of unused JavaScript
- Large vendor libraries (GSAP, ScrollTrigger, Splide) loaded globally
- No tree-shaking evidence in build output
- Legacy code patterns present (jQuery references mentioned in docs)

**File References:**
- `/js/libs.js` - Global library imports
- `/js/theme.js` - All imports bundled together
- `/vite.config.mjs` - Build optimization settings
- `/assets/bundle.js` - Final output (448 KB)

**Code Evidence:**

`/js/libs.js`:
```javascript
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrollToPlugin} from 'gsap/ScrollToPlugin';
import GScroll from "@grcmichael/gscroll";

gsap.registerPlugin(ScrollTrigger);
gsap.registerPlugin(ScrollToPlugin);

window.gsap = gsap; // ❌ Global namespace pollution
window.ScrollTrigger = ScrollTrigger;
window.GScroll = GScroll;
```

`/vite.config.mjs` (lines 25-48):
```javascript
export default defineConfig(({ mode }) => ({
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    cssCodeSplit: true,
    sourcemap: false,
    minify: mode === 'production', // ✅ Good
    rollupOptions: {
      input: {
        ...jsEntries,
        ...cssEntries,
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
  esbuild: {
    minify: mode === 'production',
    legalComments: 'none',
    keepNames: true, // ❌ Prevents full minification
    sourcemap: false,
  },
}));
```

From Lighthouse:
- "Reduce unused JavaScript - Est savings of 485 KiB"
- "Legacy JavaScript - Est savings of 18 KiB"

#### Action Checklist
- [ ] **Phase 1: Audit library usage**
  - [ ] Document which pages actually use GSAP/ScrollTrigger
  - [ ] Document which pages use Splide carousels
  - [ ] Document which pages use GScroll
  - [ ] Create usage matrix: library vs. template type
  
- [ ] **Phase 2: Enable aggressive tree-shaking**
  - [ ] Update `vite.config.mjs`:
    ```javascript
    esbuild: {
      minify: mode === 'production',
      legalComments: 'none',
      keepNames: false, // ✅ Enable full minification
      treeShaking: true, // ✅ Explicit tree-shaking
    },
    rollupOptions: {
      treeshake: {
        moduleSideEffects: false, // ✅ Aggressive tree-shaking
        propertyReadSideEffects: false,
        unknownGlobalSideEffects: false,
      }
    }
    ```
  
- [ ] **Phase 3: Remove global namespace pollution**
  - [ ] Remove `window.gsap`, `window.ScrollTrigger` assignments
  - [ ] Use ES6 imports in components that need these libraries
  - [ ] Let bundler handle dependency resolution
  
- [ ] **Phase 4: Implement dynamic imports for heavy libraries**
  - [ ] Load GSAP only when scroll animations detected:
    ```javascript
    // Instead of: import {gsap} from 'gsap';
    
    async function initScrollAnimations() {
      const {gsap, ScrollTrigger} = await import('gsap');
      gsap.registerPlugin(ScrollTrigger);
      // ... animation code
    }
    
    // Trigger only when needed
    if (document.querySelector('[data-scroll-animation]')) {
      initScrollAnimations();
    }
    ```
  
- [ ] **Phase 5: Eliminate legacy code**
  - [ ] Search for jQuery usage (referenced in docs but not seen in current scan)
  - [ ] Remove if found, replace with vanilla JS
  - [ ] Remove polyfills for modern browsers
  - [ ] Target ES2020+ if supporting modern browsers only
  
- [ ] **Phase 6: Analyze bundle with rollup-plugin-visualizer**
  - [ ] Install and configure bundle analyzer
  - [ ] Generate visual report of bundle composition
  - [ ] Identify top 10 largest dependencies
  - [ ] Make data-driven decisions on what to optimize

**Expected Impact:**
- Reduce JS payload by 300-400 KB (from 483 KB to ~150-200 KB)
- Reduce parse/compile time by 40-50%
- Improve TTI by 1-2 seconds
- Reduce TBT by 100-150ms

---

## Implementation Priority Matrix

| Priority | Fix | Impact | Effort | Est. Time | Score Improvement |
|----------|-----|--------|--------|-----------|-------------------|
| **P0** | 1. Split JS Bundles | High | High | 3-5 days | +15-20 points |
| **P0** | 2. Optimize Images | Very High | Medium | 2-3 days | +20-25 points |
| **P1** | 3. Critical CSS | Medium | Medium | 2-3 days | +5-10 points |
| **P1** | 4. Cart/Third-Party | Medium | Low | 1-2 days | +3-5 points |
| **P1** | 5. Unused JS | Medium | Medium | 2-3 days | +8-12 points |

**Combined Expected Improvement:** +51 to +72 points (target score: 102-123/100 → realistic 85-95/100)

---

## Next Steps

### Immediate Actions (This Sprint)
1. Set up Lighthouse CI workflow (GitHub Actions) - **DONE**
2. Run baseline Lighthouse tests on all 3 URLs
3. Begin implementing Fix #2 (Images) - quickest win for LCP
4. Begin implementing Fix #1 (JS splitting) in parallel

### Week 1-2
- Complete image optimization across all templates
- Implement code splitting for product/collection/home pages
- Deploy to staging and measure improvements

### Week 3-4
- Implement critical CSS extraction and inlining
- Optimize cart polling and third-party scripts
- Enable tree-shaking and remove unused code

### Week 5
- Final testing and validation
- Document changes and best practices
- Set up ongoing performance monitoring

---

## Testing & Validation Strategy

1. **Lighthouse CI Integration**
   - Automated tests on every staging push
   - Performance budgets enforced
   - Alerts on regression

2. **Real User Monitoring**
   - Implement web-vitals library
   - Track LCP, FID, CLS in production
   - Set up alerts for metric degradation

3. **Staging Testing**
   - Test all URLs with `?preview_theme_id=128335183954`
   - Compare before/after metrics
   - Verify no functionality regressions

4. **Device Testing**
   - Test on mobile devices (primary target)
   - Test on throttled connections (Slow 4G)
   - Test on various browser versions

---

## References

- **Shopify Image Optimization:** https://shopify.dev/docs/themes/best-practices/performance/images
- **Web Vitals:** https://web.dev/vitals/
- **Critical CSS Tools:** https://github.com/addyosmani/critical
- **Lighthouse Documentation:** https://developer.chrome.com/docs/lighthouse/
- **Vite Code Splitting:** https://vitejs.dev/guide/build.html#chunking-strategy

---

## Contact & Questions

For questions about this report or implementation guidance:
- Reference this document: `docs/perf/pdp-action-report.md`
- Check Lighthouse CI reports in GitHub Actions artifacts
- Review code references provided for each fix

**Document Version:** 1.0  
**Last Updated:** November 4, 2025
