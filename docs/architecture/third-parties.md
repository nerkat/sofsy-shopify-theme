# Third-Party Scripts Management

This document maps each third-party vendor to its consent category and loading trigger strategy.

## Overview

To improve page performance (reduce TBT, prevent idle hangs) while maintaining functionality and respecting user consent, we defer loading of heavy third-party scripts until they are actually needed or until the user has interacted with the page.

## Implementation Files

- **Loader Utilities**: `js/partials/third-party-loader.js`
- **Gating Logic**: `js/partials/third-party-gating.js`
- **Facade Styles**: `css/partials/third-party-facades.css`
- **Chat Facade**: `snippets/gorgias-chat-script.liquid`
- **Reviews Facade**: `snippets/reviews.io.liquid`
- **Queue Setup**: `layout/theme.liquid`

## Vendor Mapping

### Gorgias Chat
- **Purpose**: Customer support chat widget
- **Consent Category**: `functional`
- **Loading Trigger**: 
  - Primary: User click on chat facade button
  - Fallback: First user interaction + idle timeout (2.5s)
- **Script URL**: `https://config.gorgias.chat/bundle-loader/01HEJ4B2V37NXS8DWNNAD7WZY8`
- **Implementation**: Facade button rendered in `snippets/gorgias-chat-script.liquid`, real script loaded by `js/partials/third-party-gating.js`

### Reviews.io
- **Purpose**: Product reviews and Q&A widget
- **Consent Category**: `functional`
- **Loading Trigger**: Viewport intersection (when reviews section scrolls into view with 200px rootMargin)
- **Script URL**: `https://widget.reviews.io/polaris/build.js`
- **Implementation**: Skeleton placeholder rendered in `snippets/reviews.io.liquid`, real widget loaded by `js/partials/third-party-gating.js` on viewport intersection

### Facebook Pixel
- **Purpose**: Advertising conversion tracking
- **Consent Category**: `ads`
- **Loading Trigger**:
  - Primary: First user interaction (scroll, click, touch, keydown)
  - Fallback: Idle timeout (3s after page load)
- **Script URL**: `https://connect.facebook.net/en_US/fbevents.js`
- **Implementation**: Queue buffer set up in `layout/theme.liquid`, real script loaded by `js/partials/third-party-gating.js`
- **Notes**: FB Pixel queue (`fbq.q`) preserves events fired before library loads; official script replays them automatically

### Microsoft Clarity
- **Purpose**: Session recording and analytics
- **Consent Category**: `analytics`
- **Loading Trigger**:
  - Primary: First user interaction (scroll, click, touch, keydown)
  - Fallback: Idle timeout (3s after page load)
- **Script URL**: `https://www.clarity.ms/tag/opiz3uc5d9`
- **Implementation**: Queue setup in `layout/theme.liquid` (function wrapper), actual script tag injected by `js/partials/third-party-gating.js`

## Consent Categories

The system supports three consent categories:

1. **`ads`** - Advertising and marketing cookies (e.g., Facebook Pixel)
2. **`analytics`** - Analytics and performance monitoring (e.g., Clarity)
3. **`functional`** - Functional enhancements (e.g., Chat, Reviews)

### Consent State Management

Consent state is stored in `window.__consentState` as an object:

```javascript
{
  ads: true,       // User has consented to ads
  analytics: true, // User has consented to analytics
  functional: true // User has consented to functional cookies
}
```

### Default Behavior

If no consent management system is active (`window.__consentState` is empty), the system assumes **permissive default** (all categories granted). This ensures functionality is not broken if consent management is not yet implemented.

### Integration with Consent Manager

To integrate with a consent management platform (e.g., Consentmo, CookiePro):

1. Import the `setConsentState` function from `third-party-loader.js`
2. Call it whenever consent preferences change:

```javascript
import {setConsentState} from './third-party-loader';

// When user updates consent preferences
setConsentState({
  ads: userConsent.advertising,
  analytics: userConsent.analytics,
  functional: userConsent.functional
});
```

3. The system dispatches a `consentChanged` event that scripts can listen to

## Loading Strategy Summary

| Vendor | Category | Trigger | Timeout |
|--------|----------|---------|---------|
| Gorgias Chat | functional | Click or (Interaction + Idle) | 2500ms |
| Reviews.io | functional | Viewport Intersection | N/A |
| Facebook Pixel | ads | Interaction or Idle | 3000ms |
| Microsoft Clarity | analytics | Interaction or Idle | 3000ms |

## Performance Benefits

- **No blocking scripts on initial load**: All third-party scripts are deferred
- **Reduced Time to Interactive (TTI)**: Main thread is free for critical rendering
- **Reduced Total Blocking Time (TBT)**: Heavy scripts don't execute during initial page load
- **Expected TBT reduction**: ≥300ms on mobile simulation
- **Better LCP**: Third-party scripts don't compete with image/content loading

## Testing Checklist

- [ ] No major 3P network requests before LCP completes on PDP
- [ ] TBT decreases by ≥300ms (mobile sim) vs baseline
- [ ] Request count reduced on initial load
- [ ] Chat facade appears and opens chat on click (≤800ms load time)
- [ ] Reviews load when scrolled into view (no layout shift)
- [ ] Without consent: facades visible but no 3P requests
- [ ] With consent: scripts load according to triggers
- [ ] Regression test: other templates (home, collection, cart) work correctly

## Troubleshooting

### Chat doesn't open after clicking
- Check browser console for errors
- Verify Gorgias script URL is correct
- Ensure `functional` consent is granted
- Check if `GorgiasChat.open()` method exists after script loads

### Reviews don't load when scrolling
- Check if IntersectionObserver is supported (or add polyfill)
- Verify reviews.io script URL is correct
- Ensure `functional` consent is granted
- Check data-sku attribute is set correctly

### Analytics not tracking
- Verify consent for `ads`/`analytics` categories
- Check if queue buffers are set up correctly in theme.liquid
- Ensure scripts are loaded (check Network tab)
- Verify first interaction triggers are firing

## Future Enhancements

- Add support for more consent categories
- Implement consent UI/banner integration
- Add user preferences persistence (localStorage)
- Support for A/B testing without blocking initial load
- Progressive enhancement for bots/crawlers
