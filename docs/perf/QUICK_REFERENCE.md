# Lighthouse CI Quick Reference

## URLs Being Tested

All URLs use `?preview_theme_id=128335183954` to test staging theme:

1. **Homepage:** https://sofsy.com/?preview_theme_id=128335183954
2. **Product (PDP):** https://sofsy.com/products/the-lola-belle-black/?preview_theme_id=128335183954
3. **Collection:** https://sofsy.com/collections/all/?preview_theme_id=128335183954

## How to View Results

### GitHub Actions
```
Repository → Actions → "Lighthouse CI - Staging Performance Tests" → Latest Run → Artifacts
```

### What's in the Artifacts
- `.lighthouseci/` - JSON data files
- `lhci-report-*.html` - Interactive HTML reports (open in browser)
- Screenshots and timeline data

## Current Baseline (Nov 4, 2025)

| Metric | Score | Status |
|--------|-------|--------|
| Performance | 51/100 | 🔴 Poor |
| LCP | 27.7s | 🔴 Critical |
| TBT | 350ms | 🟡 Needs Work |
| FCP | 2.9s | 🟡 Needs Work |
| CLS | 0.087 | 🟢 Good |

## Quick Commands

### Run Locally
```bash
npm install -g @lhci/cli
lhci autorun
```

### Test Single URL
```bash
lighthouse "https://sofsy.com/?preview_theme_id=128335183954" \
  --preset=desktop \
  --output=html \
  --output-path=./report.html
```

### View Local Results
```bash
lhci open
```

## Performance Budget Status

| Audit | Budget | Current | Pass? |
|-------|--------|---------|-------|
| Performance Score | ≥50 | 51 | ✅ |
| LCP | <4000ms | 27700ms | ❌ |
| TBT | <500ms | 350ms | ✅ |
| FCP | <3000ms | 2900ms | ✅ |
| Unused JS | <200KB | 485KB | ❌ |
| Unused CSS | <50KB | 122KB | ❌ |

## Top 5 Fixes at a Glance

1. **JS Bundle Splitting** → 448KB needs code splitting
2. **Image Optimization** → Lazy load, modern formats
3. **Critical CSS** → Inline above-fold CSS
4. **Cart Polling** → Replace 3s interval with events
5. **Tree Shaking** → Remove 485KB unused code

## Files to Know

| File | Purpose |
|------|---------|
| `.github/workflows/lighthouse-ci.yml` | CI workflow |
| `lighthouserc.json` | Config & budgets |
| `docs/perf/pdp-action-report.md` | Detailed fixes |
| `docs/perf/README.md` | Full documentation |

## Manual Trigger

1. Go to Actions tab
2. Select "Lighthouse CI - Staging Performance Tests"
3. Click "Run workflow" dropdown
4. Select `staging` branch
5. Click green "Run workflow" button

## Troubleshooting

### Tests Not Running?
- Check you pushed to `staging` branch
- Verify workflow file is valid YAML
- Check Actions permissions in repo settings

### Results Look Wrong?
- Tests run 3 times, median is used
- Network conditions are simulated
- Test against staging theme only (preview_theme_id)

### Need Help?
See `docs/perf/README.md` for detailed troubleshooting

## Target Goals

| Phase | Timeline | Target Score |
|-------|----------|--------------|
| Current | - | 51/100 |
| Phase 1 | 2 weeks | 70/100 |
| Phase 2 | 4 weeks | 85/100 |
| Goal | 6 weeks | 90+/100 |

---

**Quick Access:** All detailed information in `docs/perf/` directory
