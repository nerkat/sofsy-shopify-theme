# Third-Party Gating Implementation

## Quick Reference

This implementation defers heavy third-party scripts on Product Detail Pages (PDP) to improve performance while maintaining functionality and respecting user consent.

## What Changed?

### Before
- Gorgias chat script loaded immediately on page load (~100KB blocking)
- Reviews.io widget loaded immediately (~150KB blocking)  
- FB Pixel and Clarity scripts loaded immediately (~80KB blocking)
- Total: ~330KB+ of blocking JavaScript on initial load

### After
- Chat facade button (lightweight, <2KB) loads immediately
- Reviews skeleton placeholder (lightweight, <2KB) loads immediately
- Real scripts load only when:
  - **Gorgias**: User clicks chat button OR after idle period
  - **Reviews.io**: User scrolls reviews section into view
  - **FB Pixel & Clarity**: After first user interaction OR 3s idle
- Event queues preserve analytics data before real libraries load

## Performance Impact

**Expected Improvements:**
- TBT reduction: ≥300ms (mobile)
- Fewer network requests during LCP
- Faster Time to Interactive
- Better Lighthouse scores

## Key Files

```
js/partials/
  ├── third-party-loader.js    # Core loading utilities
  └── third-party-gating.js    # Init logic for all vendors

css/partials/
  └── third-party-facades.css  # Facade styles

snippets/
  ├── gorgias-chat-script.liquid   # Chat facade
  └── reviews.io.liquid            # Reviews placeholder

layout/
  └── theme.liquid             # Queue setup for FB/Clarity

docs/architecture/
  ├── third-parties.md         # Architecture & troubleshooting
  ├── SECURITY_SUMMARY.md      # Security review
  └── TESTING_GUIDE.md         # Testing procedures
```

## How It Works

### 1. Chat (Gorgias)
```
Page Load → Facade Button Renders
   ↓
User Clicks → Script Loads → Chat Opens
   OR
First Interaction + 2.5s Idle → Script Loads (background)
```

### 2. Reviews (Reviews.io)
```
Page Load → Skeleton Renders
   ↓
User Scrolls to Reviews → Script Loads → Widget Replaces Skeleton
(Intersection Observer with 200px margin)
```

### 3. Analytics (FB Pixel, Clarity)
```
Page Load → Queue Setup Only
   ↓
First Interaction → Scripts Load → Queues Replayed
   OR
3s Idle → Scripts Load → Queues Replayed
```

## Consent Management

Scripts respect user consent before loading:

```javascript
// Set consent state (integrate with your consent manager)
window.__consentState = {
  ads: true,        // FB Pixel
  analytics: true,  // Clarity
  functional: true  // Chat, Reviews
};
```

Default: Permissive (scripts load if no consent system active)

To require explicit consent:
```javascript
window.__consentRequiredByDefault = true;
```

## Testing

See `docs/architecture/TESTING_GUIDE.md` for comprehensive testing procedures.

**Quick Test:**
1. Open PDP with DevTools Network tab
2. Verify no gorgias/reviews.io/fbevents/clarity requests initially
3. Click chat button → Gorgias loads
4. Scroll to reviews → Reviews.io loads
5. Interact with page → Analytics load

## Troubleshooting

### Chat doesn't open?
- Check console for errors
- Verify consent: `hasConsent('functional')`
- Check Network tab for failed requests

### Reviews don't load?
- Check IntersectionObserver support
- Verify data-sku attribute is set
- Check consent state

### Analytics not tracking?
- User must interact with page (by design)
- Check console for queue setup
- Verify consent for ads/analytics

## Security

✅ **No vulnerabilities found**
- All script URLs are hardcoded and trusted
- No user input in security-sensitive operations
- Safe DOM manipulation only
- See `docs/architecture/SECURITY_SUMMARY.md` for details

## Deployment

1. Build: `npm run build`
2. Deploy: `shopify theme push`
3. Test on preview theme first
4. Run Lighthouse tests
5. Deploy to production after verification

## Documentation

- **Architecture**: `docs/architecture/third-parties.md`
- **Security**: `docs/architecture/SECURITY_SUMMARY.md`
- **Testing**: `docs/architecture/TESTING_GUIDE.md`

## Support

For issues or questions about this implementation, refer to the documentation files above or check the git commit history for context.

---

**Status**: ✅ Complete and ready for testing  
**Last Updated**: 2025-11-03  
**Performance Goal**: ≥300ms TBT reduction on mobile
