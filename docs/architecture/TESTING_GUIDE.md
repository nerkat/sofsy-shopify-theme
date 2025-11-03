# Testing Guide - Third-Party Gating Implementation

## Overview
This guide provides step-by-step instructions for testing the third-party gating and facades implementation on the Sofsy Shopify theme.

## Pre-Testing Setup

### 1. Deploy to Preview Theme
Deploy the changes to a Shopify preview theme:
```bash
shopify theme push --development
```

### 2. Required Tools
- Chrome DevTools (Network, Performance, Lighthouse tabs)
- Mobile device or Chrome mobile emulation
- Console access for debugging

## Test Scenarios

### Test 1: Chat Facade Functionality

**Objective**: Verify Gorgias chat loads on click and opens correctly.

**Steps**:
1. Navigate to any Product Detail Page (PDP)
2. Open Chrome DevTools → Network tab
3. Filter for "gorgias" in the Network tab
4. Observe: No Gorgias script should load on initial page load
5. Scroll and interact with page (DO NOT click chat button yet)
6. Observe: After ~2.5 seconds of interaction, Gorgias script may load (fallback behavior)
7. Refresh page
8. Click the chat facade button (💬 icon in bottom-right)
9. Observe: 
   - Button shows loading state (⏳ icon)
   - Gorgias script loads in Network tab
   - Chat widget opens within ~300-800ms
   - Button hides once real widget loads

**Expected Results**:
- ✅ Chat facade button visible on page load
- ✅ No Gorgias network requests before interaction
- ✅ Chat opens successfully after clicking facade
- ✅ Loading time ≤ 800ms after click

**Pass/Fail**: ________

---

### Test 2: Reviews Widget Lazy Loading

**Objective**: Verify Reviews.io loads when scrolled into view.

**Steps**:
1. Navigate to a PDP with reviews
2. Open Chrome DevTools → Network tab
3. Filter for "reviews.io" in the Network tab
4. DO NOT scroll to reviews section yet
5. Observe: No Reviews.io script should load
6. Slowly scroll down toward reviews section (but don't reach it yet)
7. Observe: Still no Reviews.io script
8. Continue scrolling until reviews section is ~200px from viewport
9. Observe:
   - Reviews.io script loads automatically
   - Skeleton placeholder replaced with real widget
   - No layout shift (CLS stable)

**Expected Results**:
- ✅ Reviews skeleton visible on initial load
- ✅ No Reviews.io script loads until near viewport
- ✅ Widget loads when scrolled into view (~200px margin)
- ✅ No Cumulative Layout Shift (CLS)

**Pass/Fail**: ________

---

### Test 3: Analytics Gating (FB Pixel & Clarity)

**Objective**: Verify analytics scripts load after interaction or idle, not immediately.

**Steps**:
1. Navigate to any page
2. Open Chrome DevTools → Network tab
3. Filter for "fbevents" or "clarity" in Network tab
4. Observe initial page load (first 2 seconds)
5. Expected: NO requests to fbevents.js or clarity.ms/tag
6. Perform any interaction (scroll, click, touch)
7. Observe: Scripts should load within 1-3 seconds after interaction
8. Alternatively, wait 3 seconds without interaction
9. Observe: Scripts should load automatically (fallback)

**Expected Results**:
- ✅ No FB Pixel or Clarity requests in first 2 seconds
- ✅ Scripts load after first interaction OR 3s idle
- ✅ FB Pixel queue preserves early events (if any fbq() calls made)

**Pass/Fail**: ________

---

### Test 4: Lighthouse Performance Test

**Objective**: Measure TBT improvement vs baseline.

**Steps**:
1. Navigate to a PDP
2. Open Chrome DevTools → Lighthouse tab
3. Select:
   - Mode: Navigation
   - Device: Mobile
   - Categories: Performance
4. Click "Analyze page load"
5. Record results:
   - **Performance Score**: ________
   - **Total Blocking Time (TBT)**: ________ ms
   - **Largest Contentful Paint (LCP)**: ________ s
   - **First Input Delay (FID)**: ________ ms
6. Check "View Treemap" to see script sizes
7. Verify third-party scripts (Gorgias, Reviews.io) load AFTER LCP

**Expected Results**:
- ✅ TBT reduction ≥ 300ms vs baseline
- ✅ Third-party scripts don't block LCP
- ✅ Performance score improvement

**Baseline TBT** (before changes): ________ ms
**New TBT** (after changes): ________ ms
**Improvement**: ________ ms

**Pass/Fail**: ________

---

### Test 5: Network Request Count

**Objective**: Verify fewer requests on initial load.

**Steps**:
1. Navigate to PDP
2. Open DevTools → Network tab
3. Hard refresh (Cmd+Shift+R / Ctrl+Shift+R)
4. Wait for page to fully load (wait for "Load" event in Network tab)
5. Count requests in first 3 seconds
6. Filter by:
   - gorgias: ________ requests
   - reviews.io: ________ requests
   - fbevents: ________ requests
   - clarity: ________ requests

**Expected Results**:
- ✅ 0 gorgias requests in first 3 seconds
- ✅ 0 reviews.io requests in first 3 seconds (unless user scrolls fast)
- ✅ 0 fbevents requests in first 3 seconds (unless user interacts)
- ✅ 0 clarity requests in first 3 seconds (unless user interacts)

**Pass/Fail**: ________

---

### Test 6: Consent Scenarios

**Objective**: Verify consent is respected.

#### Test 6a: Without Consent (Strict Mode)

**Steps**:
1. Open browser console
2. Before navigating, set: `window.__consentRequiredByDefault = true;`
3. Navigate to PDP
4. Interact with page (scroll, click)
5. Observe Network tab

**Expected Results**:
- ✅ No third-party scripts load (Gorgias, Reviews, FB, Clarity)
- ✅ Chat facade visible but doesn't load script on click
- ✅ Reviews show "requires consent" message

**Pass/Fail**: ________

#### Test 6b: With Consent Granted

**Steps**:
1. Open browser console
2. Set consent state:
   ```javascript
   window.__consentState = {
     ads: true,
     analytics: true,
     functional: true
   };
   ```
3. Navigate to PDP
4. Interact with page
5. Observe: All scripts should load normally

**Expected Results**:
- ✅ Scripts load according to their triggers
- ✅ Chat opens on click
- ✅ Reviews load on scroll

**Pass/Fail**: ________

---

### Test 7: Regression Testing

**Objective**: Ensure no breakage on other templates.

**Templates to Test**:
- [ ] Homepage
- [ ] Collection page
- [ ] Cart page
- [ ] Checkout (if accessible)
- [ ] Blog/Article page

**For Each Template**:
1. Navigate to template
2. Check for JavaScript errors in console
3. Verify page functionality (add to cart, navigation, etc.)
4. Check if chat facade appears (should appear on all pages)
5. Verify no visual issues

**Expected Results**:
- ✅ No JavaScript errors
- ✅ All page functionality works
- ✅ Chat facade appears correctly
- ✅ No layout issues

**Pass/Fail**: ________

---

### Test 8: Bot/Crawler Simulation

**Objective**: Ensure static content is available for SEO.

**Steps**:
1. Navigate to PDP
2. View page source (Cmd+U / Ctrl+U)
3. Search for "ReviewsFacade" in source
4. Verify skeleton placeholder HTML is present
5. Search for "ChatFacade" in source
6. Verify facade button HTML is present

**Expected Results**:
- ✅ Facade HTML present in source (server-rendered)
- ✅ No eager third-party scripts in source
- ✅ Page structure intact for bots/crawlers

**Pass/Fail**: ________

---

## Performance Benchmarks

### Baseline (Before Changes)
Record these from main/production theme:
- **TBT**: ________ ms
- **LCP**: ________ s
- **Performance Score**: ________
- **Number of Requests (first 3s)**: ________

### After Implementation
Record from theme with changes:
- **TBT**: ________ ms (Target: ≥300ms reduction)
- **LCP**: ________ s (Target: Same or better)
- **Performance Score**: ________ (Target: Higher)
- **Number of Requests (first 3s)**: ________ (Target: Fewer)

### Improvement
- **TBT Reduction**: ________ ms
- **LCP Change**: ________ s
- **Score Improvement**: ________
- **Request Reduction**: ________

---

## Troubleshooting Common Issues

### Issue: Chat doesn't open after clicking facade
**Possible Causes**:
- Gorgias script failed to load (check Network tab for errors)
- Consent not granted (check console for `hasConsent('functional')`)
- Gorgias bundle URL incorrect

**Fix**: Check console errors, verify Gorgias URL in `js/partials/third-party-gating.js`

---

### Issue: Reviews don't load when scrolling
**Possible Causes**:
- IntersectionObserver not supported (older browser)
- Consent not granted
- data-sku attribute missing

**Fix**: Check browser compatibility, verify consent, check Liquid template

---

### Issue: Analytics not tracking
**Possible Causes**:
- FB Pixel/Clarity not initialized
- Consent not granted
- User didn't interact with page (scripts deferred)

**Fix**: Interact with page, check consent, verify queue setup in theme.liquid

---

## Sign-off Checklist

Before marking this implementation as complete:

- [ ] All tests pass
- [ ] TBT reduction ≥ 300ms achieved
- [ ] No regressions on other templates
- [ ] Chat functionality verified
- [ ] Reviews loading verified
- [ ] Analytics tracking verified
- [ ] Consent handling verified
- [ ] Documentation reviewed
- [ ] Security review completed

---

## Test Results Summary

**Date Tested**: ________________
**Tested By**: ________________
**Environment**: ________________ (Development/Staging/Production)

**Overall Status**: ⬜ PASS / ⬜ FAIL / ⬜ NEEDS IMPROVEMENT

**Notes**:
_____________________________________________________________________
_____________________________________________________________________
_____________________________________________________________________

**Recommendation**: ⬜ Deploy to Production / ⬜ Needs Fixes / ⬜ Further Testing Required
