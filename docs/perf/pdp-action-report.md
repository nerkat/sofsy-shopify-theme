# PDP Performance Optimization Action Report

**Date:** 2025-11-03  
**Target Page:** Product Detail Page (PDP)  
**Current Performance Baseline:**
- Mobile Lighthouse Score: **34**
- LCP (Largest Contentful Paint): **24+ seconds**
- TBT (Total Blocking Time): **1.1 seconds**
- Page Weight: **17+ MB**
- Total Requests: **573+**

**Reference Issues:**
- PDP Performance Triage Issue: [Link to be added]
- Mobile Lighthouse Baseline Report: [Link to be added]

---

## Executive Summary

This report provides actionable, prioritized optimization steps to address critical performance bottlenecks on the Product Detail Page. Based on analysis of the custom logic documentation and identified performance metrics, the primary culprits are:

1. **LCP Delays**: Product image gallery with skin picker logic, unoptimized images
2. **TBT & Main Thread Blocking**: Large JavaScript bundles (bundle.js: 444KB, global.js: 35KB), cart polling
3. **Network Bloat**: 573+ requests, 17+ MB page weight, repeated assets
4. **Render-Blocking Resources**: CSS delivery, jQuery dependency, third-party scripts

**Expected Impact After Implementation:**
- LCP: 24s → **~3-5s** (80-90% improvement)
- TBT: 1.1s → **~200-300ms** (70-80% improvement)
- Requests: 573+ → **~150-200** (65-75% reduction)
- Page Weight: 17MB → **~2-3MB** (80-85% reduction)
- Lighthouse Score: 34 → **70-85** (100%+ improvement)

---

## Action Items by Priority

### 🔴 REQUIRED: Critical Blockers (Address First)

These items have the highest impact on performance and user experience. They must be addressed to achieve acceptable performance.

---

#### R1. Optimize Product Gallery Images

**Impact:** LCP -15-18s, Page Weight -10-12MB, Requests -100+

**Problem:**
- Product gallery loads full-resolution images immediately
- Skin picker toggles between multiple high-res image sets
- No lazy loading or progressive loading strategy
- Images not properly sized for viewport

**Files Affected:**
- `snippets/product-gallery.liquid`
- `sections/main-product.liquid` (Lines 70, 1135-1230)
- `js/partials/sofsy-skinPicker.js` (Lines 39-85)

**Action Steps:**

1. **Implement Responsive Images with `srcset`**
   ```liquid
   <!-- Current (main-product.liquid) -->
   <img src="{{ media.src | image_url: width: 2000 }}" />
   
   <!-- Optimized -->
   <img 
     srcset="{{ media.src | image_url: width: 400 }} 400w,
             {{ media.src | image_url: width: 800 }} 800w,
             {{ media.src | image_url: width: 1200 }} 1200w,
             {{ media.src | image_url: width: 1600 }} 1600w"
     sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
     src="{{ media.src | image_url: width: 800 }}"
     loading="lazy"
     decoding="async"
   />
   ```

2. **Add Native Lazy Loading**
   - Apply `loading="lazy"` to all gallery images except first 2
   - Keep first 2 images with `loading="eager"` for LCP
   - Add `decoding="async"` to prevent render blocking

3. **Preload LCP Image**
   ```liquid
   <!-- In layout/theme.liquid <head> for product pages -->
   {% if template.name == 'product' %}
     <link rel="preload" as="image" 
       href="{{ product.featured_media | image_url: width: 800 }}"
       imagesrcset="{{ product.featured_media | image_url: width: 400 }} 400w,
                    {{ product.featured_media | image_url: width: 800 }} 800w"
       imagesizes="(max-width: 768px) 100vw, 50vw">
   {% endif %}
   ```

4. **Optimize Skin Picker Image Loading**
   - Preload only the default skin tone images
   - Lazy load alternate skin tone images on demand
   - Cache skin-specific images in sessionStorage to prevent reloads

**Implementation Checklist:**
- [ ] Update `snippets/product-gallery.liquid` with responsive image markup
- [ ] Add lazy loading attributes to gallery images (keep first 2 eager)
- [ ] Add LCP image preload to `layout/theme.liquid`
- [ ] Update skin picker logic to lazy load alternate images
- [ ] Test image loading on mobile (3G throttling)
- [ ] Verify LCP improvement with Lighthouse

**Estimated Timeline:** 4-6 hours

---

#### R2. Defer and Split JavaScript Bundles

**Impact:** TBT -600-800ms, Initial Load -2-3s

**Problem:**
- `bundle.js` (444KB) and `global.js` (35KB) block main thread
- All JS loaded synchronously on page load
- Cart polling runs immediately (3-second intervals)
- Skin picker logic loads before user interaction

**Files Affected:**
- `layout/theme.liquid` (script loading section)
- `assets/bundle.js` (444KB minified)
- `assets/global.js` (35KB)
- `assets/cart.js` (Lines 1-5, polling configuration)
- `js/partials/sofsy-skinPicker.js`

**Action Steps:**

1. **Add `defer` to All Non-Critical Scripts**
   ```liquid
   <!-- Current -->
   <script src="{{ 'bundle.js' | asset_url }}"></script>
   
   <!-- Optimized -->
   <script src="{{ 'bundle.js' | asset_url }}" defer></script>
   ```

2. **Code Split Bundle.js**
   - Extract vendor libraries (Splide, GSAP, etc.) into separate bundle
   - Create page-specific bundles (product, cart, collection)
   - Use dynamic imports for features loaded on interaction

3. **Lazy Load Skin Picker**
   ```javascript
   // Only load skin picker when user interacts
   document.querySelector('[data-skin-picker-trigger]')?.addEventListener('click', async () => {
     const { initSkinPicker } = await import('./sofsy-skinPicker.js');
     initSkinPicker();
   }, { once: true });
   ```

4. **Optimize Cart Polling**
   ```javascript
   // Current: Polls every 3 seconds immediately
   // assets/cart.js Lines 1-5
   const cartUpdateDelay = 3000;
   
   // Optimized: Start polling only after user interaction
   // Increase delay to 10 seconds
   const cartUpdateDelay = 10000;
   let cartPollingActive = false;
   
   function startCartPolling() {
     if (!cartPollingActive) {
       cartPollingActive = true;
       setInterval(checkCartFromApiAndUpdateTimeline, cartUpdateDelay);
     }
   }
   
   // Trigger on cart interaction
   document.addEventListener('cart:open', startCartPolling, { once: true });
   ```

5. **Update Vite Config for Code Splitting**
   ```javascript
   // vite.config.mjs
   export default {
     build: {
       rollupOptions: {
         output: {
           manualChunks: {
             vendor: ['@splidejs/splide', 'gsap', 'flickity'],
             product: ['./js/components/SofsyProductDetail.js'],
             cart: ['./js/partials/cart.js']
           }
         }
       }
     }
   };
   ```

**Implementation Checklist:**
- [ ] Add `defer` attribute to all script tags in `layout/theme.liquid`
- [ ] Update `vite.config.mjs` with code splitting configuration
- [ ] Extract skin picker into lazy-loaded module
- [ ] Optimize cart polling to start on user interaction
- [ ] Rebuild with `npm run build:prod`
- [ ] Test JavaScript functionality after changes
- [ ] Measure TBT improvement with Lighthouse
- [ ] Verify no JavaScript errors in console

**Estimated Timeline:** 6-8 hours

---

#### R3. Optimize Font Loading

**Impact:** LCP -2-3s, Render Blocking -500ms+

**Problem:**
- Multiple custom font weights loading synchronously
- No font-display strategy
- Fonts not preloaded
- 20+ font files (Chronicle Display, Helvetica Neue)

**Files Affected:**
- `layout/theme.liquid` (font CSS)
- `assets/` (font files: ChronicleDisp-*.woff2, Helvetica_Neue_*.woff2)

**Action Steps:**

1. **Preload Critical Fonts**
   ```liquid
   <!-- Add to layout/theme.liquid <head> -->
   <link rel="preload" as="font" type="font/woff2"
     href="{{ 'ChronicleDisp-Roman_Web.woff2' | asset_url }}" crossorigin>
   <link rel="preload" as="font" type="font/woff2"
     href="{{ 'Helvetica_Neue_LT_W05_55_Roman.woff2' | asset_url }}" crossorigin>
   ```

2. **Add font-display: swap**
   ```css
   @font-face {
     font-family: 'Chronicle Display';
     src: url('ChronicleDisp-Roman_Web.woff2') format('woff2');
     font-weight: 400;
     font-style: normal;
     font-display: swap; /* Show fallback font immediately */
   }
   ```

3. **Reduce Font Variants**
   - Audit which font weights are actually used
   - Remove unused font files
   - Keep only: Roman (400), Medium (500), Bold (700)
   - Consider using variable fonts

4. **Subset Fonts**
   - Use tools like `glyphhanger` or Shopify's `font_url` filter with subset
   - Include only Latin characters if not supporting other languages
   - Can reduce file size by 50-70%

**Implementation Checklist:**
- [ ] Add font preload links to `layout/theme.liquid`
- [ ] Add `font-display: swap` to all @font-face declarations
- [ ] Audit and remove unused font weights
- [ ] Test font loading on slow connections
- [ ] Verify text remains visible during font load
- [ ] Measure LCP improvement

**Estimated Timeline:** 3-4 hours

---

#### R4. Eliminate Render-Blocking CSS

**Impact:** LCP -1-2s, First Paint -500ms+

**Problem:**
- Multiple CSS files loaded synchronously in `<head>`
- CSS not critical for above-the-fold content blocking render
- No CSS inlining strategy

**Files Affected:**
- `layout/theme.liquid` (stylesheet loading)
- `assets/*.css` (multiple CSS files)

**Action Steps:**

1. **Inline Critical CSS**
   ```liquid
   <!-- Extract critical above-the-fold CSS and inline -->
   <style>
     /* Critical CSS for header, hero, product title */
     .header { /* ... */ }
     .product__title { /* ... */ }
     /* ... */
   </style>
   ```

2. **Load Non-Critical CSS Asynchronously**
   ```liquid
   <!-- Current -->
   {{ 'sofsy-section-main-product-style.css' | asset_url | stylesheet_tag }}
   
   <!-- Optimized -->
   <link rel="preload" as="style" 
     href="{{ 'sofsy-section-main-product-style.css' | asset_url }}"
     onload="this.onload=null;this.rel='stylesheet'">
   <noscript>
     <link rel="stylesheet" href="{{ 'sofsy-section-main-product-style.css' | asset_url }}">
   </noscript>
   ```

3. **Combine and Minify CSS**
   - Ensure PostCSS is minifying CSS in production
   - Combine small CSS files where possible
   - Remove unused CSS with PurgeCSS (already in package.json)

**Implementation Checklist:**
- [ ] Extract critical CSS (use tools like Critical or manual extraction)
- [ ] Inline critical CSS in `layout/theme.liquid`
- [ ] Load non-critical CSS asynchronously
- [ ] Verify CSS is minified in production build
- [ ] Test layout on page load (ensure no FOUC)
- [ ] Measure render blocking improvement

**Estimated Timeline:** 4-5 hours

---

#### R5. Fix Security Vulnerability in Drive Attachment

**Impact:** Security Risk, Code Quality

**Problem:**
- HMAC secret key hardcoded in client-side JavaScript
- Critical security vulnerability exposing authentication mechanism
- Documented in `js/sections/drive-attachment.js` Line 838

**Files Affected:**
- `js/sections/drive-attachment.js` (Line 838)
- `assets/drive-attachment-script.js`

**Action Steps:**

1. **Move HMAC Generation to Backend**
   - Create a Shopify app or proxy endpoint
   - Generate HMAC signature server-side
   - Return signed upload URL to client

2. **Update Client Code**
   ```javascript
   // Remove hardcoded secret
   // var secretKey = 'YOUR_SECRET_KEY'; // REMOVE THIS
   
   // Request signed upload URL from backend
   async function getSignedUploadUrl(file, email) {
     const response = await fetch('/apps/file-upload/sign', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ 
         filename: file.name,
         filesize: file.size,
         email: email
       })
     });
     return response.json();
   }
   ```

3. **Alternative: Use Shopify Files API**
   - Consider migrating to Shopify's native Files API
   - Eliminates need for external Google Cloud Function
   - Better integration with Shopify's security model

**Implementation Checklist:**
- [ ] Create backend endpoint for HMAC generation
- [ ] Update client-side upload logic
- [ ] Remove hardcoded secret from JavaScript
- [ ] Add file type validation on backend
- [ ] Test file upload functionality
- [ ] Document new security approach
- [ ] Consider Shopify Files API migration

**Estimated Timeline:** 6-8 hours

---

### 🟡 HIGH ROI: Significant Impact (Address Second)

These optimizations provide substantial performance improvements with reasonable implementation effort.

---

#### H1. Implement Image Lazy Loading for Skin Picker

**Impact:** Initial Load -2-3s, Requests -50+, Page Weight -2-3MB

**Problem:**
- All skin tone image variants load on page load
- Skin picker loads images for all 3-4 skin tones even if user only needs one
- Gallery images for each skin tone loaded before interaction

**Files Affected:**
- `snippets/skin-picker-menu.liquid` (Lines 1-43)
- `js/partials/sofsy-skinPicker.js` (Lines 39-85)
- `sections/main-product.liquid` (Lines 1143-1230)

**Action Steps:**

1. **Store Only Default Skin Images in HTML**
   ```liquid
   <!-- Load only selected/default skin tone images initially -->
   {% assign defaultSkin = customer.metafields.customer.selected_skin | default: 'medium' %}
   
   {% for media in product.media %}
     {% assign skinTypes = media.metafields.meta.skin_types | split: '|' %}
     {% if skinTypes contains defaultSkin or skinTypes contains 'all' %}
       <img src="{{ media.src | image_url: width: 800 }}" 
            data-skin="{{ skinTypes | join: '|' }}"
            loading="lazy">
     {% else %}
       <!-- Store other skin images as data attributes -->
       <div data-lazy-image
            data-src="{{ media.src | image_url: width: 800 }}"
            data-skin="{{ skinTypes | join: '|' }}"></div>
     {% endif %}
   {% endfor %}
   ```

2. **Load Images on Skin Selection**
   ```javascript
   // js/partials/sofsy-skinPicker.js
   function setActiveSkinType(activeSkin, shouldSetImage = true) {
     // ... existing code ...
     
     // Load images for selected skin if not already loaded
     document.querySelectorAll('[data-lazy-image][data-skin*="' + activeSkin + '"]')
       .forEach(placeholder => {
         if (!placeholder.dataset.loaded) {
           const img = document.createElement('img');
           img.src = placeholder.dataset.src;
           img.dataset.skin = placeholder.dataset.skin;
           placeholder.replaceWith(img);
           placeholder.dataset.loaded = 'true';
         }
       });
   }
   ```

3. **Cache Loaded Images**
   - Store loaded image URLs in sessionStorage
   - Prevent re-downloading on skin tone changes
   - Clear cache on product page change

**Implementation Checklist:**
- [ ] Update product gallery markup to store alternate skin images as data attributes
- [ ] Modify skin picker JavaScript to lazy load images
- [ ] Implement image caching in sessionStorage
- [ ] Test skin picker functionality
- [ ] Verify image loading on skin tone changes
- [ ] Measure request reduction

**Estimated Timeline:** 4-5 hours

---

#### H2. Optimize Cart Bonus Timeline System

**Impact:** TBT -200-300ms, Network -10-20 requests

**Problem:**
- Cart API polled every 3 seconds regardless of activity
- Timeline updates trigger full DOM re-renders
- Bonus products fetched even when not needed

**Files Affected:**
- `assets/cart.js` (Lines 1-5, 209-236, 372-427)
- `sections/cart-drawer.liquid` (Lines 39-83)

**Action Steps:**

1. **Increase Polling Interval**
   ```javascript
   // assets/cart.js Line 5
   // Change from 3 seconds to 10 seconds
   const cartUpdateDelay = 10000;
   ```

2. **Implement Smart Polling**
   ```javascript
   // Only poll when cart drawer is open
   let pollingInterval = null;
   
   document.addEventListener('cart:open', () => {
     if (!pollingInterval) {
       pollingInterval = setInterval(checkCartFromApiAndUpdateTimeline, 10000);
     }
   });
   
   document.addEventListener('cart:close', () => {
     if (pollingInterval) {
       clearInterval(pollingInterval);
       pollingInterval = null;
     }
   });
   ```

3. **Optimize Timeline DOM Updates**
   ```javascript
   // assets/cart.js Lines 408-427
   // Only update changed attributes, not entire timeline
   handleTimeLineUpdate(newHtml) {
     const timeline = document.querySelector(".cart_timeline");
     const parsedDOM = new DOMParser().parseFromString(newHtml, "text/html");
     const newTimeline = parsedDOM.querySelector(".cart_timeline");
     
     // Only update if values actually changed
     const newTotal = newTimeline.dataset.cartTotal;
     const currentTotal = timeline.dataset.cartTotal;
     
     if (newTotal !== currentTotal) {
       // Batch DOM updates
       requestAnimationFrame(() => {
         timeline.dataset.cartTotal = newTotal;
         timeline.dataset.bonusPercentage = newTimeline.dataset.bonusPercentage;
         // ... other updates
       });
     }
   }
   ```

4. **Debounce Quantity Changes**
   - Prevent multiple API calls when user rapidly changes quantities
   - Implement 300ms debounce on quantity input

**Implementation Checklist:**
- [ ] Increase cart polling interval to 10 seconds
- [ ] Implement smart polling (only when cart open)
- [ ] Optimize timeline DOM updates
- [ ] Add debounce to quantity changes
- [ ] Test cart functionality with changes
- [ ] Verify bonus products still work correctly
- [ ] Measure TBT improvement

**Estimated Timeline:** 5-6 hours

---

#### H3. Remove or Defer jQuery Dependency

**Impact:** TBT -100-150ms, Page Weight -85KB

**Problem:**
- jQuery (jquery.min.js) loaded but possibly underutilized
- Modern browsers support most jQuery features natively
- Blocks main thread during parse/execution

**Files Affected:**
- `layout/theme.liquid` (jQuery script tag)
- Any scripts using jQuery (`$` or `jQuery`)

**Action Steps:**

1. **Audit jQuery Usage**
   ```bash
   # Search for jQuery usage
   grep -r "\$(" assets/ js/ snippets/ sections/
   grep -r "jQuery(" assets/ js/ snippets/ sections/
   ```

2. **Replace jQuery with Vanilla JS**
   ```javascript
   // jQuery
   $('.selector').addClass('active');
   $('.selector').on('click', handler);
   
   // Vanilla JS
   document.querySelectorAll('.selector').forEach(el => el.classList.add('active'));
   document.querySelectorAll('.selector').forEach(el => 
     el.addEventListener('click', handler)
   );
   ```

3. **If jQuery Required, Load Asynchronously**
   ```liquid
   <!-- Current -->
   <script src="{{ 'jquery.min.js' | asset_url }}"></script>
   
   <!-- Optimized -->
   <script src="{{ 'jquery.min.js' | asset_url }}" defer></script>
   ```

4. **Consider Using Shopify's jQuery** (if must keep)
   - Shopify theme editor requires jQuery
   - Can reference Shopify's CDN version instead

**Implementation Checklist:**
- [ ] Audit all jQuery usage in codebase
- [ ] Replace jQuery calls with vanilla JavaScript
- [ ] Test all interactive features after replacement
- [ ] Remove jQuery if no longer needed, or defer loading
- [ ] Measure performance improvement

**Estimated Timeline:** 8-10 hours (depending on jQuery usage)

---

#### H4. Optimize Third-Party Scripts

**Impact:** TBT -200-300ms, Requests -10-20

**Problem:**
- Third-party scripts (Google Cloud Functions, GTM, etc.) block main thread
- No loading strategy for external resources
- No error handling for failed loads

**Files Affected:**
- `layout/theme.liquid` (third-party script tags)
- `js/partials/sofsy-skinPicker.js` (Line 116 - Google Cloud Function)
- `js/sections/drive-attachment.js` (Line 808 - Google Cloud Function)
- `snippets/gtm-customer-events-storefront.liquid`

**Action Steps:**

1. **Load Third-Party Scripts Asynchronously**
   ```liquid
   <!-- Add async or defer to all third-party scripts -->
   <script src="https://example.com/analytics.js" async></script>
   ```

2. **Lazy Load Google Cloud Functions**
   ```javascript
   // Only load when needed (e.g., on skin picker open)
   async function updateCustomerMetafield(data) {
     // Dynamically import or lazy load the function
     const endpoint = 'https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/ShopifyChangeUserMetafield';
     
     // Add timeout and error handling
     const controller = new AbortController();
     const timeout = setTimeout(() => controller.abort(), 5000);
     
     try {
       const response = await fetch(endpoint, {
         method: 'POST',
         signal: controller.signal,
         body: JSON.stringify({ request: data })
       });
       clearTimeout(timeout);
       return response.json();
     } catch (error) {
       console.error('Metafield update failed:', error);
       // Fallback: only update localStorage
     }
   }
   ```

3. **Implement GTM with Delayed Loading**
   ```liquid
   <!-- Load GTM after page interactive -->
   <script>
     window.addEventListener('load', () => {
       setTimeout(() => {
         // Load GTM
         (function(w,d,s,l,i){/* GTM code */})(window,document,'script','dataLayer','GTM-XXXX');
       }, 3000); // Delay 3 seconds after load
     });
   </script>
   ```

**Implementation Checklist:**
- [ ] Add async/defer to all third-party scripts
- [ ] Implement lazy loading for Google Cloud Functions
- [ ] Add timeout and error handling to external requests
- [ ] Delay GTM loading until after page interactive
- [ ] Test all third-party integrations
- [ ] Measure TBT improvement

**Estimated Timeline:** 4-5 hours

---

#### H5. Implement Resource Hints

**Impact:** LCP -500ms-1s, Faster Resource Loading

**Problem:**
- No resource hints (preconnect, dns-prefetch, prefetch)
- Browser doesn't know about critical resources early
- Late discovery of fonts, images, third-party origins

**Files Affected:**
- `layout/theme.liquid` (head section)

**Action Steps:**

1. **Add DNS Prefetch for External Domains**
   ```liquid
   <link rel="dns-prefetch" href="https://cdn.shopify.com">
   <link rel="dns-prefetch" href="https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net">
   <link rel="dns-prefetch" href="https://fonts.googleapis.com">
   ```

2. **Add Preconnect for Critical Origins**
   ```liquid
   <link rel="preconnect" href="https://cdn.shopify.com" crossorigin>
   <link rel="preconnect" href="https://fonts.googleapis.com">
   ```

3. **Prefetch Next Likely Pages**
   ```liquid
   <!-- Prefetch cart page from PDP -->
   {% if template.name == 'product' %}
     <link rel="prefetch" href="/cart">
   {% endif %}
   ```

**Implementation Checklist:**
- [ ] Add dns-prefetch for all external domains
- [ ] Add preconnect for critical origins (CDN, fonts)
- [ ] Add prefetch hints for likely next pages
- [ ] Test resource loading timing
- [ ] Verify hint effectiveness in DevTools

**Estimated Timeline:** 2-3 hours

---

### 🟢 OPTIONAL: Cleanup & Enhancement (Address Last)

These optimizations provide incremental improvements or prepare for future enhancements.

---

#### O1. Implement Progressive Image Loading

**Impact:** Perceived Performance +20%, UX Improvement

**Action:** Use blur-up or low-quality image placeholders while high-res images load

**Files:** `snippets/product-gallery.liquid`, CSS for blur effect

**Implementation:**
1. Generate low-quality image placeholders (LQIP) using Shopify's image filters
2. Display LQIP with blur effect while full image loads
3. Fade in full image on load complete

**Estimated Timeline:** 3-4 hours

---

#### O2. Add Service Worker for Caching

**Impact:** Repeat Visit Performance +50%, Offline Support

**Action:** Implement service worker to cache static assets and API responses

**Files:** Create new `service-worker.js`, register in `layout/theme.liquid`

**Implementation:**
1. Create service worker with cache-first strategy for assets
2. Implement network-first for API calls with fallback
3. Precache critical resources
4. Add offline page

**Estimated Timeline:** 6-8 hours

---

#### O3. Optimize FAQ Search Debounce

**Impact:** TBT -10-20ms, Better UX

**Action:** Reduce FAQ search debounce from 700ms to 300ms or implement instant search with better throttling

**Files:** `js/sections/sofsy-faqs.js` (Lines 86-108)

**Implementation:**
1. Reduce debounce delay to 300ms
2. Implement search result highlighting
3. Add search result count

**Estimated Timeline:** 2-3 hours

---

#### O4. Optimize Featured Collection Slider

**Impact:** TBT -20-30ms, Smoother Animations

**Action:** Optimize Splide.js configuration for better performance

**Files:** `js/sections/featured-collection.js` (Lines 6-43)

**Implementation:**
1. Reduce animation speed from 800ms to 400ms
2. Implement lazy loading for slider images
3. Disable unnecessary features (wheel, flickMaxPages)
4. Use CSS transforms instead of position animations

**Estimated Timeline:** 2-3 hours

---

#### O5. Remove Empty Script Files

**Impact:** Code Quality, Reduced Clutter

**Action:** Remove or implement empty placeholder files

**Files:** 
- `assets/sofsy-sidebar-script.js` (2 lines, empty)
- `assets/sofsy-slides-script.js` (2 lines, empty)

**Implementation:**
1. Remove empty files or add TODO comments
2. Remove references from layout/theme.liquid
3. Update documentation

**Estimated Timeline:** 1 hour

---

#### O6. Optimize Contact Form Character Counting

**Impact:** TBT -5-10ms per keystroke

**Action:** Throttle character counting updates

**Files:** `js/sections/sofsy-contact-page.js` (Lines 97-103)

**Implementation:**
1. Add requestAnimationFrame to character counter
2. Prevent excessive DOM updates

**Estimated Timeline:** 1 hour

---

#### O7. Implement Cookie Banner Lazy Loading

**Impact:** TBT -10-20ms, Initial Load -50ms

**Action:** Delay cookie banner appearance to after page load

**Files:** `assets/cookies-bar-script.js` (Lines 1-26)

**Implementation:**
1. Move 3-second timeout to after page load event
2. Load cookie banner CSS asynchronously

**Estimated Timeline:** 1-2 hours

---

## Implementation Strategy

### Phase 1: Critical Path (Week 1-2)
**Focus:** Required items that directly impact LCP and TBT

1. R1: Optimize Product Gallery Images (Day 1-2)
2. R3: Optimize Font Loading (Day 2-3)
3. R4: Eliminate Render-Blocking CSS (Day 3-4)
4. R2: Defer and Split JavaScript Bundles (Day 5-7)
5. R5: Fix Security Vulnerability (Day 8-10)

**Testing After Phase 1:**
- Run Lighthouse audit (mobile & desktop)
- Test on real devices (iPhone, Android)
- Verify all features still work
- Expected Score: **55-65** (from 34)

### Phase 2: High ROI (Week 3-4)
**Focus:** High-impact optimizations with good effort/benefit ratio

1. H1: Implement Image Lazy Loading for Skin Picker (Day 11-12)
2. H2: Optimize Cart Bonus Timeline System (Day 13-14)
3. H5: Implement Resource Hints (Day 15)
4. H3: Remove or Defer jQuery Dependency (Day 16-18)
5. H4: Optimize Third-Party Scripts (Day 19-20)

**Testing After Phase 2:**
- Run Lighthouse audit (mobile & desktop)
- Load test with multiple skin picker interactions
- Verify cart timeline functionality
- Expected Score: **70-80** (from 55-65)

### Phase 3: Polish & Enhancement (Week 5)
**Focus:** Optional improvements and code quality

1. O1-O7: Implement optional optimizations as time permits
2. Final comprehensive testing
3. Documentation updates

**Testing After Phase 3:**
- Final Lighthouse audit
- Cross-browser testing
- Performance monitoring setup
- Expected Score: **75-85** (from 70-80)

---

## Testing & Validation Protocol

### Before Starting
- [ ] Run baseline Lighthouse audit (save JSON report)
- [ ] Capture HAR file of current page load
- [ ] Document current metrics (LCP, TBT, requests, size)
- [ ] Take screenshots of current performance timeline

### After Each Optimization
- [ ] Run Lighthouse audit (mobile & desktop)
- [ ] Compare before/after metrics
- [ ] Test affected functionality manually
- [ ] Verify no JavaScript errors
- [ ] Test on real devices (3G, 4G)

### Final Validation
- [ ] Run Lighthouse audit (mobile, desktop, tablet)
- [ ] WebPageTest performance audit
- [ ] Real User Monitoring (RUM) setup
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Edge)
- [ ] Device testing (iPhone, Android, iPad)
- [ ] Network throttling tests (3G, 4G, WiFi)

---

## Performance Monitoring Setup

### Implement Core Web Vitals Monitoring

```javascript
// Add to layout/theme.liquid
<script>
  // Web Vitals monitoring
  function sendToAnalytics(metric) {
    const body = JSON.stringify(metric);
    // Use navigator.sendBeacon if available
    (navigator.sendBeacon && navigator.sendBeacon('/analytics', body)) ||
      fetch('/analytics', { body, method: 'POST', keepalive: true });
  }

  // Monitor LCP
  new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    sendToAnalytics({
      name: 'LCP',
      value: lastEntry.renderTime || lastEntry.loadTime,
      rating: lastEntry.renderTime > 2500 ? 'poor' : lastEntry.renderTime > 1200 ? 'needs-improvement' : 'good'
    });
  }).observe({ entryTypes: ['largest-contentful-paint'] });

  // Monitor FID
  new PerformanceObserver((list) => {
    const firstInput = list.getEntries()[0];
    sendToAnalytics({
      name: 'FID',
      value: firstInput.processingStart - firstInput.startTime,
      rating: firstInput.processingStart - firstInput.startTime > 300 ? 'poor' : 'good'
    });
  }).observe({ entryTypes: ['first-input'] });

  // Monitor CLS
  let clsValue = 0;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    }
    sendToAnalytics({
      name: 'CLS',
      value: clsValue,
      rating: clsValue > 0.25 ? 'poor' : clsValue > 0.1 ? 'needs-improvement' : 'good'
    });
  }).observe({ entryTypes: ['layout-shift'] });
</script>
```

---

## Copilot Implementation Steps

For each action item, create a sub-issue or commit with these steps:

### Example: R1 - Optimize Product Gallery Images

**Sub-Issue Title:** `[PDP Perf] R1: Optimize Product Gallery Images`

**Implementation Steps:**
```markdown
- [ ] Explore product-gallery.liquid and main-product.liquid
- [ ] Create backup of current gallery implementation
- [ ] Add responsive image srcset markup
- [ ] Add lazy loading attributes (except first 2 images)
- [ ] Add LCP image preload to layout/theme.liquid
- [ ] Update skin picker to lazy load alternate images
- [ ] Build and test locally
- [ ] Run Lighthouse audit before/after
- [ ] Test on mobile device with 3G throttling
- [ ] Verify skin picker image switching
- [ ] Commit changes with detailed message
- [ ] Update this checklist with results
```

**Expected Files Changed:**
- `snippets/product-gallery.liquid`
- `sections/main-product.liquid`
- `layout/theme.liquid`
- `js/partials/sofsy-skinPicker.js`

**Success Criteria:**
- LCP improves by 15-18 seconds
- Page weight reduces by 10-12MB
- Request count reduces by 100+
- Gallery images still load correctly
- Skin picker image switching works
- No JavaScript errors

---

## Post-Implementation Checklist

- [ ] All Required (R1-R5) items completed and tested
- [ ] All High ROI (H1-H5) items completed and tested
- [ ] Optional items implemented as time permits
- [ ] Final Lighthouse audit completed and documented
- [ ] New performance report attached to GitHub issue
- [ ] Performance monitoring implemented and active
- [ ] Documentation updated with new best practices
- [ ] Team trained on new performance optimization patterns
- [ ] Performance budget established for future changes

---

## Performance Budget

Going forward, establish these budgets to maintain performance:

| Metric | Budget | Current | Target |
|--------|--------|---------|--------|
| Lighthouse Score (Mobile) | 70+ | 34 | 75-85 |
| LCP | < 2.5s | 24s+ | 2-3s |
| TBT | < 300ms | 1.1s | 200-300ms |
| Total Requests | < 150 | 573+ | 100-150 |
| Page Weight | < 2MB | 17MB+ | 1.5-2.5MB |
| JavaScript Size | < 300KB | 479KB | 200-300KB |
| CSS Size | < 150KB | Unknown | 100-150KB |
| Image Weight | < 1MB | 10MB+ | 800KB-1MB |

---

## Resources & References

### Documentation
- [Custom Logic Documentation](../custom-logic.md) - Detailed feature documentation
- [Shopify Performance Best Practices](https://shopify.dev/themes/best-practices/performance)
- [Web.dev Performance](https://web.dev/performance/)
- [Core Web Vitals](https://web.dev/vitals/)

### Tools
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) - Automated performance testing
- [WebPageTest](https://www.webpagetest.org/) - Detailed performance analysis
- [Chrome DevTools](https://developers.google.com/web/tools/chrome-devtools) - Browser performance tools
- [Shopify Theme Check](https://shopify.dev/themes/tools/theme-check) - Theme performance linting

### Performance Testing URLs
- [Google PageSpeed Insights](https://pagespeed.web.dev/)
- [GTmetrix](https://gtmetrix.com/)
- [Pingdom](https://tools.pingdom.com/)

---

## Appendix: Key File Reference

### Critical Performance Files

**JavaScript (Total: ~479KB)**
- `assets/bundle.js` - 444KB (vendor libraries, needs splitting)
- `assets/global.js` - 35KB (global theme scripts)
- `assets/cart.js` - 26KB (cart bonus timeline system)
- `assets/sofsy-skinPicker-script.js` - Skin picker logic
- `assets/sofsy-productDetail-script.js` - Product detail custom scripts

**CSS (Needs Audit)**
- `assets/sofsy-section-main-product-style.css` - Main product styles
- `assets/base.css` - Base theme styles
- Various component CSS files

**Liquid Templates**
- `layout/theme.liquid` - Main layout, script/style loading
- `sections/main-product.liquid` - Product detail page structure
- `snippets/product-gallery.liquid` - Gallery implementation
- `snippets/sofsy-skin-picker.liquid` - Skin picker markup

**Source Files (for modifications)**
- `js/partials/sofsy-skinPicker.js` - Skin picker source
- `js/components/SofsyProductDetail.js` - Product detail source
- `js/sections/featured-collection.js` - Slider source
- `vite.config.mjs` - Build configuration

---

## Next Steps

1. **Review & Approve** this action report
2. **Create GitHub Issues** for each Required and High ROI item
3. **Assign** developers to prioritized tasks
4. **Schedule** Phase 1 implementation (Week 1-2)
5. **Set up** performance monitoring before starting
6. **Run baseline** Lighthouse audit and save report
7. **Begin** with R1 (Optimize Product Gallery Images)

---

**Report Author:** GitHub Copilot  
**Last Updated:** 2025-11-03  
**Next Review:** After Phase 1 completion

---

## Reminder

> ⚠️ **CRITICAL:** After implementing all changes, run a new Lighthouse audit and attach the report to the PDP Performance Triage Issue. Update performance metrics in this document and document actual improvements achieved.

> 📊 **Performance Target:** Mobile Lighthouse Score 75-85, LCP < 3s, TBT < 300ms
