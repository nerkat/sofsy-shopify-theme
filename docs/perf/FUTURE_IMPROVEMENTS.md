# Future Improvements for Lighthouse CI

This document tracks potential improvements identified during code review that were not implemented to keep changes minimal.

## Security Improvements

### Pin GitHub Actions to Commit SHA
**Current:** `uses: actions/github-script@v7`  
**Suggested:** Pin to specific commit SHA for better security and reproducibility  
**Priority:** Low (v7 tag is maintained by GitHub)  
**Reference:** https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions

Example:
```yaml
# Instead of:
uses: actions/github-script@v7

# Use:
uses: actions/github-script@60a0d83039c74a4aee543508d2ffcb1c3799cdea # v7.0.1
```

## Configuration Improvements

### Increase Performance Threshold
**Current:** `"categories:performance": ["error", {"minScore": 0.5}]`  
**Suggested:** Increase to 0.7 (70/100) once baseline improvements are implemented  
**Priority:** Medium  
**Note:** Current threshold of 50 aligns with current score (51). After implementing Top 5 fixes, increase to 70-85.

Roadmap:
- Phase 1 (current): minScore: 0.5 (baseline)
- Phase 2 (after Fix #1-2): minScore: 0.7 (post-JS/image optimization)
- Phase 3 (after all fixes): minScore: 0.85 (target state)

### Extract Hardcoded Thresholds
**Location:** `.github/workflows/lighthouse-ci.yml` lines 67-68  
**Current:** Emoji thresholds hardcoded (90 green, 50 yellow)  
**Suggested:** Extract to constants or align with lighthouserc.json values  
**Priority:** Low (cosmetic)

Example improvement:
```javascript
// At top of script block
const THRESHOLDS = {
  EXCELLENT: 90,
  GOOD: 70,
  NEEDS_WORK: 50
};

// In scoring logic
let emoji = '🔴';
if (score >= THRESHOLDS.EXCELLENT) emoji = '🟢';
else if (score >= THRESHOLDS.GOOD) emoji = '🟡';
else if (score >= THRESHOLDS.NEEDS_WORK) emoji = '🟠';
```

## Testing Improvements

### Add Mobile Preset
**Current:** Desktop preset only  
**Suggested:** Add separate mobile test runs  
**Priority:** Medium  
**Effort:** Low

Implementation:
```json
// lighthouserc.json
{
  "ci": {
    "collect": {
      "settings": {
        "preset": "mobile", // Add mobile config
        // OR run both:
        // "preset": "desktop",
        // Mobile URLs tested separately
      }
    }
  }
}
```

### Add Test for Error Pages
**Current:** Tests 3 main pages (home, product, collection)  
**Suggested:** Add 404 page test to catch layout shift issues  
**Priority:** Low

## Monitoring Improvements

### Add Real User Monitoring (RUM)
**Current:** Synthetic tests only (Lighthouse CI)  
**Suggested:** Implement web-vitals library for production monitoring  
**Priority:** High (after fixing issues)  
**Reference:** https://github.com/GoogleChrome/web-vitals

Implementation:
```javascript
// In theme.liquid
import {onCLS, onFID, onLCP} from 'web-vitals';

function sendToAnalytics({name, value, id}) {
  // Send to your analytics endpoint
  gtag('event', name, {
    event_category: 'Web Vitals',
    value: Math.round(name === 'CLS' ? value * 1000 : value),
    event_label: id,
  });
}

onCLS(sendToAnalytics);
onFID(sendToAnalytics);
onLCP(sendToAnalytics);
```

### Set Up Performance Budgets in CI/CD
**Current:** Lighthouse assertions in CI  
**Suggested:** Add bundle size checks, image size limits  
**Priority:** Medium  
**Tools:** bundlesize, size-limit

## Documentation Improvements

### Add Video Guides
**Current:** Text documentation only  
**Suggested:** Create quick video showing how to view reports  
**Priority:** Low  

### Add Changelog
**Current:** No version tracking for performance improvements  
**Suggested:** Track performance score over time  
**Priority:** Low  
**Implementation:** Add `CHANGELOG.md` in `docs/perf/`

## Notes

- Date references in documentation (November 4, 2025) are correct and match the current date context
- All suggestions above are optional improvements beyond the minimal scope required
- Prioritize implementing Top 5 performance fixes before adding these enhancements
- Revisit this list after achieving 85+ performance score

**Last Updated:** November 4, 2025
