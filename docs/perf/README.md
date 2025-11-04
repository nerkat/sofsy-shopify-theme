# Lighthouse CI - Automated Performance Testing

This directory contains the automated Lighthouse CI configuration for testing the Sofsy Shopify theme performance on staging.

## Overview

Lighthouse CI automatically runs performance, accessibility, SEO, and best practices audits on every push to the `staging` branch. The tests run against the staging theme using `preview_theme_id=128335183954`.

## Configuration

### Workflow
- **File:** `.github/workflows/lighthouse-ci.yml`
- **Trigger:** Push to `staging` branch, manual dispatch
- **URLs Tested:**
  - Homepage: `https://sofsy.com/?preview_theme_id=128335183954`
  - Product Page: `https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954`
  - Collection Page: `https://sofsy.com/collections/all/?preview_theme_id=128335183954`

### Performance Budgets
Configured in `lighthouserc.json`:

| Metric | Budget | Current | Status |
|--------|--------|---------|--------|
| Performance Score | ≥50 | 51 | ⚠️ Warning |
| LCP | <4000ms | 27700ms | ❌ Failing |
| TBT | <500ms | 350ms | ✅ Passing |
| FCP | <3000ms | 2900ms | ✅ Passing |
| CLS | <0.1 | 0.087 | ✅ Passing |

## How to Use

### Viewing Reports

1. **GitHub Actions Tab**
   - Navigate to Actions → Lighthouse CI workflow
   - Click on the latest run
   - Download artifacts: `lighthouse-reports`

2. **Reports Include:**
   - JSON files with detailed metrics
   - HTML reports (open in browser)
   - Screenshots of tested pages
   - Performance timeline data

### Running Locally

```bash
# Install Lighthouse CI
npm install -g @lhci/cli

# Run tests
lhci autorun

# View results
lhci open
```

### Manual Test

```bash
# Test specific URL
lighthouse https://sofsy.com/?preview_theme_id=128335183954 \
  --preset=desktop \
  --output=html \
  --output-path=./report.html
```

## Performance Targets

Based on current audit and industry standards:

| Phase | Target Score | Timeline |
|-------|--------------|----------|
| Current | 51/100 | Baseline |
| Phase 1 | 70/100 | 2 weeks |
| Phase 2 | 85/100 | 4 weeks |
| Goal | 90+/100 | 6 weeks |

### Key Metrics Goals

- **LCP:** <2.5s (currently 27.7s) - Critical priority
- **TBT:** <200ms (currently 350ms) - High priority
- **FCP:** <1.8s (currently 2.9s) - Medium priority
- **Speed Index:** <3.4s (currently 13.3s) - High priority

## Top Performance Issues

See detailed analysis in `/docs/perf/pdp-action-report.md`:

1. **JavaScript Bundle Size** - 448KB bundle.js needs splitting
2. **Image Optimization** - Lazy loading and modern formats needed
3. **Render-Blocking CSS** - 107KB style.css blocks rendering
4. **Cart Polling** - Aggressive 3-second interval
5. **Unused Code** - 485KB of unused JavaScript

## Assertions

The following assertions are configured to fail the CI if violated:

### Error Level (will fail CI)
- Performance score < 50
- LCP > 4000ms
- TBT > 500ms

### Warning Level (will warn but not fail)
- Accessibility score < 90
- Best Practices score < 90
- SEO score < 90
- Unused JavaScript > 200KB
- Unused CSS > 50KB

## Troubleshooting

### Tests Failing
1. Check the specific assertion that failed
2. Review the HTML report in artifacts
3. Reference `/docs/perf/pdp-action-report.md` for solutions

### Tests Not Running
1. Verify push is to `staging` branch
2. Check workflow permissions in repository settings
3. Ensure `lighthouserc.json` is valid JSON

### Inconsistent Results
- Lighthouse runs 3 times per URL (configured in `numberOfRuns`)
- Median scores are used for assertions
- Network conditions are simulated (desktop preset)

## Updating Configuration

### Add New URL
Edit `lighthouserc.json`:
```json
{
  "ci": {
    "collect": {
      "url": [
        "https://sofsy.com/?preview_theme_id=128335183954",
        "https://sofsy.com/products/new-product/?preview_theme_id=128335183954"
      ]
    }
  }
}
```

### Adjust Budgets
Edit assertions in `lighthouserc.json`:
```json
{
  "ci": {
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.7}]
      }
    }
  }
}
```

### Change Test Settings
```json
{
  "ci": {
    "collect": {
      "settings": {
        "preset": "desktop",  // or "mobile"
        "throttling": {
          "rttMs": 40,
          "throughputKbps": 10240,
          "cpuSlowdownMultiplier": 1
        }
      }
    }
  }
}
```

## Best Practices

1. **Always test with preview_theme_id** - Ensures staging theme is tested
2. **Review reports before merging** - Don't ignore warnings
3. **Track trends** - Save reports for historical comparison
4. **Test on real devices** - CI tests are simulated
5. **Fix regressions immediately** - Don't let performance debt accumulate

## Resources

- [Lighthouse Documentation](https://developer.chrome.com/docs/lighthouse/)
- [Lighthouse CI Documentation](https://github.com/GoogleChrome/lighthouse-ci)
- [Web Vitals](https://web.dev/vitals/)
- [Shopify Performance Best Practices](https://shopify.dev/docs/themes/best-practices/performance)

## Maintenance

This configuration should be reviewed:
- When new pages are added
- When performance budgets change
- Quarterly for best practice updates
- After major theme changes

Last updated: November 4, 2025
