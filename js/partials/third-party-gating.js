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
    },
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
            id: 'gorgias-chat-widget-install-v3',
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
            .catch((err) => {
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

    const io = new IntersectionObserver((entries) => {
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
                                enable_rich_snippets: true,
                            },
                        },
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
            .catch((err) => {
                console.error('Failed to load Reviews.io script:', err);
                el.setAttribute('data-loading', 'false');
            });
    }, {rootMargin: '200px 0px'});

    io.observe(el);
}

/**
 * Initialize Analytics Scripts (FB Pixel, Clarity)
 * Loads after first interaction or idle period
 */
function initAnalytics() {
    let loaded = false;

    const load = () => {
        if (loaded) return;
        loaded = true;

        // Load FB Pixel if consent granted
        if (hasConsent('ads')) {
            loadScript('https://connect.facebook.net/en_US/fbevents.js', {id: 'fb-pixel'})
                .then(() => {
                    // FB Pixel should already have buffer queue from theme.liquid
                    // The official script will replay buffered events
                })
                .catch((err) => console.error('Failed to load FB Pixel:', err));
        }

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
 * Initialize all third-party gating on DOMContentLoaded
 */
function initThirdPartyGating() {
    initGorgiasFacade();
    initReviewsLazyLoad();
    initAnalytics();
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThirdPartyGating);
} else {
    initThirdPartyGating();
}

// Export for manual initialization if needed
export {initGorgiasFacade, initReviewsLazyLoad, initAnalytics, initThirdPartyGating};
