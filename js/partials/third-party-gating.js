/**
 * Third-Party Gating Initialization
 * Manages deferred loading of chat, reviews, and analytics scripts
 */

import {loadScript, onFirstInteraction, onIdle, hasConsent} from './third-party-loader';

// Configuration constants
const GORGIAS_INIT_DELAY = 500; // ms to wait for Gorgias to initialize before opening
const REVIEWS_CONFIG = {
  store: 'sofsy.com',
  widget: 'polaris',
  options: {
    types: 'product_review,questions',
    lang: 'en',
    per_page: 15
  }
};

/**
 * Initialize Gorgias Chat Facade
 * Loads real chat script on click or after idle period
 */
function initGorgiasFacade() {
  const btn = document.querySelector('.ChatFacade[data-facade="gorgias"]');
  if (!btn) return;
  
  let loaded = false;
  
  const load = () => {
    if (loaded) return;
    if (!hasConsent('functional')) return; // respect consent
    
    loaded = true;
    btn.setAttribute('data-loading', 'true');
    
    loadScript('https://config.gorgias.chat/bundle-loader/01HEJ4B2V37NXS8DWNNAD7WZY8', {
      id: 'gorgias-chat-widget-install-v3'
    })
      .then(() => {
        btn.classList.add('loaded');
        // If user clicked, try to open chat immediately
        if (btn.hasAttribute('data-user-clicked')) {
          // Wait for Gorgias to initialize, then try to open
          setTimeout(() => {
            if (window.GorgiasChat && window.GorgiasChat.open) {
              window.GorgiasChat.open();
            }
          }, GORGIAS_INIT_DELAY);
        }
      })
      .catch(err => {
        console.error('Failed to load Gorgias chat:', err);
        btn.setAttribute('data-loading', 'false');
      });
  };
  
  // Load on click
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    btn.setAttribute('data-user-clicked', 'true');
    load();
  }, {once: true});
  
  // Fallback: idle-load after first interaction
  onFirstInteraction(() => onIdle(load, 2500));
}

/**
 * Initialize Reviews.io Lazy Loading
 * Loads reviews widget when scrolled into viewport
 */
function initReviewsLazyLoad() {
  const el = document.querySelector('[data-reviews-io]');
  if (!el) return;
  
  const io = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    
    if (!hasConsent('functional')) {
      el.innerHTML = '<p style="padding: 20px; text-align: center;">Reviews require consent to load.</p>';
      return;
    }
    
    el.setAttribute('data-loading', 'true');
    
    // Load Reviews.io script
    loadScript('https://widget.reviews.io/polaris/build.js', {id: 'reviews-io-script'})
      .then(() => {
        // Initialize ReviewsWidget if available
        if (window.ReviewsWidget) {
          // Clear skeleton
          el.innerHTML = '<div id="ReviewsWidget"></div>';
          
          // Get product data from element attributes
          const sku = el.getAttribute('data-sku') || '';
          
          // Merge base config with product-specific data
          const widgetConfig = {
            ...REVIEWS_CONFIG,
            options: {
              ...REVIEWS_CONFIG.options,
              product_review: {
                sku: sku,
                enable_rich_snippets: true
              }
            }
          };
          
          // Initialize widget
          try {
            new window.ReviewsWidget('#ReviewsWidget', widgetConfig);
            el.classList.add('loaded');
          } catch (err) {
            console.error('Failed to initialize Reviews.io widget:', err);
          }
        }
      })
      .catch(err => {
        console.error('Failed to load Reviews.io script:', err);
        el.setAttribute('data-loading', 'false');
      });
  }, {rootMargin: '200px 0px'});
  
  io.observe(el);
}

/**
 * Initialize Analytics Scripts (Clarity)
 * Loads after first interaction or idle period
 */
function initAnalytics() {
  let loaded = false;
  
  const load = () => {
    if (loaded) return;
    loaded = true;
    
    // Load Clarity if consent granted
    if (hasConsent('analytics')) {
      // Clarity queue already set up in theme.liquid, now load the actual script
      const clarityScript = document.createElement('script');
      clarityScript.type = 'text/javascript';
      clarityScript.async = true;
      clarityScript.src = 'https://www.clarity.ms/tag/opiz3uc5d9';
      clarityScript.id = 'clarity-script';
      
      if (!document.getElementById('clarity-script')) {
        document.head.appendChild(clarityScript);
      }
    }
  };
  
  // Strategy: prefer first interaction; fallback to idle after LCP window (~3s)
  onFirstInteraction(load);
  onIdle(load, 3000);
}

/**
 * Initialize Klaviyo Form Triggers
 * Delegates click handlers to open forms based on CSS classes
 */
function initKlaviyoTriggers() {
  // Map of selectors to Klaviyo form IDs
  const FORM_IDS = {
    membersOnly: 'QYh2M7',
    kneeHighs: 'T5cFza',
    socks: 'ShQRVh'
  };

  // Group selectors for readability and extensibility
  const SELECTORS = {
    // Historical individual classes
    membersOnly: [
      '.kform-membersonly-mobile',
      '.kform-membersonly-mobile2',
      '.kform-membersonly-desktop',
      '.kform-membersonly-desktop2',
      '.kform-trigger-membersonly'
    ],
    // Earlier generic waitlist classes (mapped to knee highs form)
    kneeHighs: [
      '.kform-waitlist-mobile',
      '.kform-waitlist-desktop',
      '.kform-waitlist-mobile-knee-highs',
      '.kform-waitlist-desktop-knee-highs'
    ],
    socks: [
      '.kform-waitlist-mobile-socks',
      '.kform-waitlist-desktop-socks'
    ]
  };

  // Build a single selector string for delegation
  const selectorToForm = new Map();
  Object.entries(SELECTORS).forEach(([key, arr]) => {
    const formId = FORM_IDS[key];
    arr.forEach(sel => selectorToForm.set(sel, formId));
  });
  const allSelectors = Array.from(selectorToForm.keys()).join(',');

  if (!allSelectors) return; // nothing to bind

  // Ensure Klaviyo queue exists
  window._klOnsite = window._klOnsite || [];

  // Single delegated click handler so late-inserted elements also work
  document.addEventListener('click', (evt) => {
    const target = evt.target.closest(allSelectors);
    if (!target) return;

    // Respect consent: treat Klaviyo as advertising/marketing
    if (!hasConsent('ads')) {
      // No-op if consent not granted. You can show UI prompting for consent here if desired.
      return;
    }

    evt.preventDefault();

    // Find which selector matched to determine form id
    let matchedFormId = null;
    for (const [sel, id] of selectorToForm.entries()) {
      if (target.matches(sel)) { matchedFormId = id; break; }
    }
    if (!matchedFormId) return;

    try {
      window._klOnsite.push(['openForm', matchedFormId]);
    } catch (e) {
      console.warn('Klaviyo openForm push failed:', e);
    }
  });
}

/**
 * Initialize all third-party gating on DOMContentLoaded
 */
function initThirdPartyGating() {
  initGorgiasFacade();
  initReviewsLazyLoad();
  initAnalytics();
  initKlaviyoTriggers();
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThirdPartyGating);
} else {
  initThirdPartyGating();
}

// Export for manual initialization if needed
export {initGorgiasFacade, initReviewsLazyLoad, initAnalytics, initKlaviyoTriggers, initThirdPartyGating};
