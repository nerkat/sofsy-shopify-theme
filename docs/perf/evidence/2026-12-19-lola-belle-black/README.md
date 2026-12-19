# Lola Belle Black PDP: mobile performance evidence

Archived 19 December 2026. Product: [The Lola Belle Black](https://sofsy.com/products/the-lola-belle-black/).

## Results

**Mobile Lighthouse performance: 51 to 83 (+32 points).** Largest Contentful Paint fell from 27.7 s to 4.6 s (83.4% lower). The three archived current runs scored 76, 82 and 83 (median 82). The highest observed current run is the headline result, not an average.

| Metric | Before (4 Nov 2025) | Current (19 Dec 2026, 20:39) | Current (19 Dec 2026, 20:49) | Current (19 Dec 2026, 20:52, best observed) |
|---|---:|---:|---:|---:|
| Performance score | 51 | 76 | 82 | 83 |
| First Contentful Paint | 2.9 s | 2.0 s | 1.4 s | 1.4 s |
| Largest Contentful Paint | 27.7 s | 5.7 s | 5.0 s | 4.6 s |
| Total Blocking Time | 350 ms | 30 ms | 0 ms | 10 ms |
| Cumulative Layout Shift | 0.087 | 0 | 0 | 0 |
| Speed Index | 13.3 s | 3.5 s | 2.7 s | 2.4 s |
| Network payload | 44,730 KiB | 2,744 KiB | Not transcribed | Not transcribed |
| Main-thread work | 6.5 s | 2.7 s | Not transcribed | Not transcribed |
| Unused JavaScript (estimated) | 485 KiB | 145 KiB | Not transcribed | Not transcribed |
| Unused CSS (estimated) | 122 KiB | 15 KiB | Not transcribed | Not transcribed |
| Long main-thread tasks | 12 | 4 | Not transcribed | Not transcribed |

The 76-score retest also shows a 93.9% smaller measured network payload (43.7 MiB to 2.7 MiB), approximately 16.3x smaller. Payload figures are from the 76-score run, not the 82- or 83-score runs.

## Original evidence

### Before: 4 November 2025, 18:07 GMT+7

![Original mobile Lighthouse score 51](2025-11-04-mobile-51.webp)

- [Original GitHub attachment](https://github.com/user-attachments/assets/b0687778-bc52-494d-aeb4-ee204d9c82b8)
- [Issue #18](https://github.com/nerkat/sofsy-shopify-theme/issues/18)
- [Pull request #19](https://github.com/nerkat/sofsy-shopify-theme/pull/19)
- Environment: development/staging theme, emulated Moto G Power, Slow 4G, Lighthouse 13.0.1, headless Chromium 137.0.7151.119.

### Current: 19 December 2026, 20:39:30

![Mobile PageSpeed Insights score 76](2026-12-19-mobile-76.webp)

- [PageSpeed Insights report](https://pagespeed.web.dev/analysis/https-sofsy-com-products-the-lola-belle-black/iqvq1qvfhrpmdgveq9hmmh?form_factor=mobile)
- Environment: live product page, mobile, Slow 4G, emulated Moto G Power, Lighthouse 13.8.0, headless Chromium 159.0.8154.58.

### Current: 19 December 2026, 20:49:39

![Mobile PageSpeed Insights score 82](2026-12-19-mobile-82.webp)

- Source: screenshot supplied by Neria Katz from a subsequent mobile PageSpeed Insights run of the same product page.
- Accessibility: 81; Best Practices: 96; SEO: 77.
- Exact report permalink was not supplied. Small diagnostic and environment text is not transcribed from this screenshot.

### Current: 19 December 2026, 20:52:49 (best observed)

![Mobile PageSpeed Insights score 83](2026-12-19-mobile-83.webp)

- Source: screenshot supplied by Neria Katz from another mobile PageSpeed Insights retest of the same product page.
- Accessibility: 81; Best Practices: 96; SEO: 77.
- Exact report permalink was not supplied. Small diagnostic and environment text is not transcribed from this screenshot.

## Engineering context

The 2025 performance work addressed image loading and rendering pressure, skin-picker behavior, and product gallery duplication. The historical engineering documentation provides the implementation context:

- [PDP action report](https://github.com/nerkat/sofsy-shopify-theme/blob/1a5fcb2ef54b1ac71bfb46643a04c6cb4e4b1553/docs/perf/pdp-action-report.md)
- [Implementation summary](https://github.com/nerkat/sofsy-shopify-theme/blob/1a5fcb2ef54b1ac71bfb46643a04c6cb4e4b1553/docs/perf/IMPLEMENTATION_SUMMARY.md)

The earlier documented performance score of 34 is a separate baseline and is not used in this screenshot-backed comparison.

## Interpretation and limitations

- These are historical versus current mobile lab results for the same product page, not a controlled A/B test. The baseline was on a development/staging theme, while the recent runs use production.
- Over a year elapsed between the measurements. Lighthouse/Chromium versions and site content or integrations may differ, and individual runs vary.
- The screenshots demonstrate the observed improvement, but do not isolate the contribution of each optimization or establish real-user Core Web Vitals.
- The 83 run is the highest of the three archived retests, not a guaranteed or representative score. The median of the three archived scores is 82.
- This benchmark does not independently verify resolution of the original iOS pinch-zoom reload/crash issue.

## Screenshot integrity

The original archived WebP bytes are preserved without re-encoding. SHA-256:

```text
cb8534bd715daa19433ef7352e8e3bb696185fc7906212a5701fbc7f52173f58  2025-11-04-mobile-51.webp
775b929509147e48ecdf32b94e4b9208a3d780c7b3ca2f5a264797113e4598de  2026-12-19-mobile-76.webp
43a7761d8a21d02c6d79e7293d564cc33cc4c8e5b2c6c2657a67b2b8536bc02f  2026-12-19-mobile-82.webp
da81ae797a6e034308ec571fd5e5d6f6742d1c4dc6a5083a72a898ff36064819  2026-12-19-mobile-83.webp
```
