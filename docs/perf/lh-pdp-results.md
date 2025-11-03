# Lighthouse Performance Results - PDP LCP Optimization

## Test Configuration

**URL:** https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954

**Environment:** Development Theme (ID: 128335183954)

**Device:** Mobile (Emulated)

**Throttling:** 
- Network: Slow 4G
- CPU: 4x slowdown

**Lighthouse Version:** [TBD]

**Test Date:** [TBD - To be filled after deployment]

## Baseline Results (Before Optimization)

> **Note:** These results should be recorded BEFORE deployment of LCP optimizations

### Performance Metrics
- **Performance Score:** ~34 (reported baseline)
- **LCP:** [TBD] ms
- **FID:** [TBD] ms
- **CLS:** [TBD]
- **TBT:** [TBD] ms
- **Speed Index:** [TBD] ms

### Resource Stats
- **Total Requests:** [TBD]
- **Image Requests:** [TBD]
- **Total Bytes:** [TBD] KB
- **Image Bytes:** [TBD] KB

### LCP Element Details
- **Element:** [TBD - identify from Lighthouse]
- **Size:** [TBD] KB
- **URL:** [TBD]
- **fetchpriority:** [TBD]
- **loading:** [TBD]

### Opportunities
> List key opportunities identified by Lighthouse before optimization

- [TBD]

## Post-Optimization Results (After Deployment)

> **Note:** These results should be recorded AFTER deployment and verification

### Performance Metrics
- **Performance Score:** [TBD] (Target: ≥75)
- **LCP:** [TBD] ms (Target: ≤3000ms)
- **FID:** [TBD] ms
- **CLS:** [TBD]
- **TBT:** [TBD] ms (Target: ≤300ms)
- **Speed Index:** [TBD] ms

### Resource Stats
- **Total Requests:** [TBD]
- **Image Requests:** [TBD]
- **Total Bytes:** [TBD] KB
- **Image Bytes:** [TBD] KB

### LCP Element Details
- **Element:** `#pdp-lcp-image` (first product image)
- **Size:** [TBD] KB
- **URL:** [TBD]
- **fetchpriority:** high ✅
- **loading:** none (eager) ✅
- **width x height:** 973 x [calculated] ✅
- **srcset:** optimized ✅
- **sizes:** `(min-width: 992px) 640px, 90vw` ✅

### Improvements
> List improvements compared to baseline

| Metric | Before | After | Change | Target Met? |
|--------|--------|-------|--------|-------------|
| Performance Score | ~34 | [TBD] | [TBD] | [TBD] |
| LCP | [TBD] | [TBD] | [TBD] | [TBD] |
| TBT | [TBD] | [TBD] | [TBD] | [TBD] |
| CLS | [TBD] | [TBD] | [TBD] | [TBD] |
| Image Requests | [TBD] | [TBD] | [TBD] | ✅ |
| Image Bytes | [TBD] | [TBD] | [TBD] | ✅ |

### Validation Checklist

- [ ] Only one image has `fetchpriority="high"` ✅
- [ ] LCP image identified correctly in DevTools
- [ ] LCP node not replaced post-paint
- [ ] Non-LCP images loading lazily
- [ ] Total image bytes reduced on initial load
- [ ] CLS stable or improved
- [ ] Mobile LCP ≤ 3.0s
- [ ] Performance score ≥ 75

## Test Procedure

### Step 1: Run Baseline Test
```bash
# Using Lighthouse CLI (if available)
lighthouse https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954 \
  --only-categories=performance \
  --form-factor=mobile \
  --throttling-method=devtools \
  --output=json \
  --output-path=docs/perf/lh-pdp-dev-before.json

# Or use Chrome DevTools:
# 1. Open URL in Chrome
# 2. Open DevTools (F12)
# 3. Go to Lighthouse tab
# 4. Select "Mobile" and "Performance"
# 5. Click "Analyze page load"
# 6. Save report as JSON
```

### Step 2: Run Post-Optimization Test
```bash
# After deployment, run same test
lighthouse https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954 \
  --only-categories=performance \
  --form-factor=mobile \
  --throttling-method=devtools \
  --output=json \
  --output-path=docs/perf/lh-pdp-dev-after.json
```

### Step 3: Compare Results
- Compare scores side by side
- Calculate percentage improvements
- Verify target metrics achieved
- Document any unexpected changes

## Debugging Tools

### Verify LCP Element
```javascript
// In Chrome DevTools Console
new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lastEntry = entries[entries.length - 1];
  console.log('LCP element:', lastEntry.element);
  console.log('LCP time:', lastEntry.renderTime || lastEntry.loadTime);
  console.log('LCP size:', lastEntry.size);
}).observe({entryTypes: ['largest-contentful-paint']});
```

### Check Image Loading Strategy
```javascript
// Verify fetchpriority settings
document.querySelectorAll('img[fetchpriority]').forEach(img => {
  console.log('fetchpriority=high:', img.src, img.fetchPriority);
});

// Verify lazy loading
document.querySelectorAll('img[loading="lazy"]').forEach(img => {
  console.log('loading=lazy:', img.src);
});
```

### Monitor Skin Picker Behavior
```javascript
// Check if LCP image is protected
const lcpImg = document.getElementById('pdp-lcp-image');
if (lcpImg) {
  console.log('LCP image found:', lcpImg.src);
  console.log('Has data-lcp:', lcpImg.hasAttribute('data-lcp'));
  console.log('fetchpriority:', lcpImg.fetchPriority);
}
```

## Notes

- Run tests at least twice and use the better result
- Clear cache between test runs
- Disable browser extensions during testing
- Use incognito/private mode to avoid cached data
- Ensure stable network conditions
- Test during off-peak hours if possible

## Sign-off

### Test Execution
- **Tester:** [Name]
- **Date:** [Date]
- **Browser:** Chrome [version]
- **OS:** [OS and version]

### Results Verification
- **Reviewed by:** [Name]
- **Date:** [Date]
- **Approved:** [ ] Yes [ ] No
- **Comments:** [Any additional notes]

## References

- [Implementation Doc](./lcp-pdp-implementation.md)
- [Web.dev Lighthouse Scoring](https://web.dev/performance-scoring/)
- [Lighthouse Score Calculator](https://googlechrome.github.io/lighthouse/scorecalc/)
