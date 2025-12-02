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
    per_page: 15,
    // Ensure header (rating summary, counts, buttons) is shown
    header: {
      enable_summary: true,
      enable_ratings: true,
      enable_attributes: true,
      enable_image_gallery: false,
      enable_percent_recommended: false,
      enable_write_review: true,
      enable_ask_question: true,
      enable_sub_header: true,
      rating_decimal_places: 1,
      use_write_review_button: true
    },
    // Filtering: only show star rating filter (no Sort, no other filters)
    filtering: {
      enable: true,
      enable_text_search: false,
      enable_sorting: false,
      enable_product_filter: false,
      enable_media_filter: false,
      enable_overall_rating_filter: true,
      enable_language_filter: false,
      enable_language_filter_language_change: false,
      enable_ratings_filters: false,
      enable_attributes_filters: false
    },
    // Review item content toggles: restore details visible in list
    reviews: {
      enable_avatar: false,
      enable_reviewer_name: true, // user name
      enable_reviewer_address: true,
      reviewer_address_format: 'city, country',
      enable_verified_badge: true, // verified purchase badge
      enable_subscriber_badge: true,
      review_content_filter: 'undefined',
      enable_reviewer_recommends: true,
      enable_attributes: true,
      enable_product_name: true,
      enable_review_title: true,
      enable_replies: true,
      enable_images: true, // media images
      enable_ratings: true,
      enable_share: false,
      enable_helpful_vote: true, // show Was this helpful?
      enable_helpful_display: true, // show X people found this helpful
      enable_report: false,
      enable_date: true,
      enable_third_party_source: true
    }
  },
  // Default widget CSS variables (can be overridden per-element via JSON config)
  styles: {
    '--common-button-font-size': '10px',
    '--common-button-font-weight': '700',
    '--common-button-letter-spacing': '1px',
    '--common-button-text-transform': 'uppercase',
    '--primary-button-bg-color': 'transparent',
    '--primary-button-text-color': '#000',
    '--author-font-size': '12px',
    '--author-text-transform': 'uppercase',
    '--common-button-font-size': '10px',
    '--common-button-border-width': '0.5px'
  }
};

// Keep a shared promise so multiple re-inits don't race while script loads
let reviewsScriptPromise = null;
let reviewsRewireAttached = false;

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
 * Binds IntersectionObserver to any [data-reviews-io] under the provided root (default: document)
 * Re-entrant and safe to call after partial re-renders (variant change, section load, etc.)
 */
function initReviewsLazyLoad(root = document) {
  const els = root.querySelectorAll('[data-reviews-io]');
  if (!els || els.length === 0) return;

  // Ensure the Reviews.io script loads only once and share the same promise
  const ensureReviewsScript = () => {
    if (window.ReviewsWidget) return Promise.resolve();
    if (reviewsScriptPromise) return reviewsScriptPromise;
    reviewsScriptPromise = loadScript('https://widget.reviews.io/polaris/build.js', {id: 'reviews-io-script'});
    return reviewsScriptPromise;
  };

  // Unique container ids for multiple widgets on the same page
  let widgetCounter = 0;

  els.forEach((el) => {
    // Skip if already mounted or already bound to an observer
    if (el.classList.contains('reviews-mounted') || el.hasAttribute('data-reviews-bound')) return;
    el.setAttribute('data-reviews-bound', '1');

    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();

      if (!hasConsent('functional')) {
        el.innerHTML = '<p style="padding: 20px; text-align: center;">Reviews require consent to load.</p>';
        return;
      }

      el.setAttribute('data-loading', 'true');

      ensureReviewsScript()
        .then(() => {
          if (window.ReviewsWidget) {
            // Create or reuse a unique container inside this element
            let containerId;
            const explicitContainerId = el.getAttribute('data-container-id');
            if (explicitContainerId) {
              containerId = explicitContainerId;
              // Ensure container exists; don't clobber existing children unnecessarily
              let explicitEl = el.querySelector(`#${explicitContainerId}`);
              if (!explicitEl) {
                const div = document.createElement('div');
                div.id = containerId;
                el.appendChild(div);
              }
            } else {
              const existing = el.querySelector('[id^="ReviewsWidget-"]');
              if (existing) {
                containerId = existing.id;
              } else {
                widgetCounter += 1;
                containerId = `ReviewsWidget-${widgetCounter}`;
                el.innerHTML = `<div id=\"${containerId}\"></div>`;
              }
            }

            // Get product data from element attributes
            const sku = el.getAttribute('data-sku') || el.dataset.sku || '';

            // Optional overrides from data attributes
            const perPageAttr = el.getAttribute('data-per-page');
            const typesAttr = el.getAttribute('data-types');
            const layoutAttr = el.getAttribute('data-layout');
            const richSnippetsAttr = el.getAttribute('data-rich-snippets'); // 'true'/'false'

            const optionsOverrides = {};
            if (perPageAttr) optionsOverrides.per_page = parseInt(perPageAttr, 10) || perPageAttr;
            if (typesAttr) optionsOverrides.types = typesAttr;
            if (layoutAttr) optionsOverrides.layout = layoutAttr;

            // Build product_review config, allowing enable_rich_snippets override
            const productReviewConfig = {
              sku: sku,
              enable_rich_snippets: richSnippetsAttr ? richSnippetsAttr === 'true' : true
            };

            // Allow JSON config overrides via child script tag
            let parsedOverrides = {};
            const cfgScript = el.querySelector('script[type="application/json"][data-reviews-config]');
            if (cfgScript) {
              try { parsedOverrides = JSON.parse(cfgScript.textContent || '{}'); } catch (e) { parsedOverrides = {}; }
            }

            // Merge base config with per-element overrides and optional JSON config
            const widgetConfig = {
              ...REVIEWS_CONFIG,
              ...(parsedOverrides.store ? { store: parsedOverrides.store } : {}),
              ...(parsedOverrides.widget ? { widget: parsedOverrides.widget } : {}),
              options: {
                ...REVIEWS_CONFIG.options,
                ...(parsedOverrides.options || {}),
                ...optionsOverrides,
                product_review: {
                  ...(parsedOverrides.options && parsedOverrides.options.product_review ? parsedOverrides.options.product_review : {}),
                  ...productReviewConfig
                }
              },
              styles: {
                ...(REVIEWS_CONFIG.styles || {}),
                ...(parsedOverrides.styles || {})
              },
              translations: {
                ...(REVIEWS_CONFIG.translations || {}),
                ...(parsedOverrides.translations || {})
              }
            };

            // Initialize widget for this container
            try {
              new window.ReviewsWidget(`#${containerId}`, widgetConfig);
              // Remove skeleton if present and clear loading state, but do not hide the wrapper
              const skeleton = el.querySelector('.ReviewsFacade__skeleton');
              if (skeleton) skeleton.remove();
              el.setAttribute('data-loading', 'false');
              el.classList.add('reviews-mounted');
            } catch (err) {
              console.error('Failed to initialize Reviews.io widget:', err);
              el.setAttribute('data-loading', 'false');
            }
          } else {
            // Script loaded but widget API not available
            el.setAttribute('data-loading', 'false');
          }
        })
        .catch(err => {
          console.error('Failed to load Reviews.io script:', err);
          el.setAttribute('data-loading', 'false');
        });
    }, {rootMargin: '200px 0px'});

    io.observe(el);
  });
}

// Debounce utility to prevent thrashing on rapid DOM mutations
function debounce(fn, wait = 100) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(null, args), wait);
  };
}

// Re-wire reviews observers after Shopify partial re-renders or variant changes
function attachReviewsRewireHandlers() {
  if (reviewsRewireAttached) return;
  reviewsRewireAttached = true;

  const reinit = debounce(() => initReviewsLazyLoad(), 120);

  // Common Shopify events for dynamic section/variant updates
  const events = [
    'shopify:section:load',
    'shopify:section:select',
    'shopify:section:reorder',
    'product:variant-change',
    'variant:change',
    'variant:changed',
    'theme:variant:change'
  ];
  events.forEach(evt => document.addEventListener(evt, () => reinit()));

  // Observe DOM for added [data-reviews-io] nodes after AJAX renders
  const mo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes && m.addedNodes.forEach(node => {
        if (!(node instanceof Element)) return;
        if (node.matches && node.matches('[data-reviews-io]')) { reinit(); return; }
        if (node.querySelector && node.querySelector('[data-reviews-io]')) { reinit(); return; }
      });
    }
  });
  mo.observe(document.documentElement, {childList: true, subtree: true});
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
  attachReviewsRewireHandlers();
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
