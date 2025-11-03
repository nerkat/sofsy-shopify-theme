/**
 * Feature-sliced lazy loading bootstrap
 * Detects features and dynamically imports only when needed
 */

// Feature flags with URL override support
function initFeatureFlags() {
    const urlParams = new URLSearchParams(window.location.search);

    window.__features = {
        featureSliced: urlParams.get('ff_featureSliced') === '1' || false,
        skinPicker: urlParams.get('ff_skinPicker') === '1' || false,
        gallery: urlParams.get('ff_gallery') === '1' || false,
        cartBonus: urlParams.get('ff_cartBonus') === '1' || false,
    };
}

// Utility: Run callback after LCP (Largest Contentful Paint)
function afterLCP(callback) {
    if (typeof PerformanceObserver === 'undefined') {
    // Fallback: run after load
        if (document.readyState === 'complete') {
            callback();
        } else {
            window.addEventListener('load', callback);
        }
        return;
    }

    let lcpFired = false;

    const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];

        if (!lcpFired && lastEntry) {
            lcpFired = true;
            observer.disconnect();
            // Run callback after a short delay to ensure LCP is fully rendered
            requestIdleCallback ? requestIdleCallback(callback) : setTimeout(callback, 100);
        }
    });

    try {
        observer.observe({type: 'largest-contentful-paint', buffered: true});

        // Fallback timeout in case LCP never fires
        setTimeout(() => {
            if (!lcpFired) {
                lcpFired = true;
                observer.disconnect();
                callback();
            }
        }, 5000);
    } catch (e) {
    // Browser doesn't support LCP, fallback
        callback();
    }
}

// Utility: Run callback when browser is idle
function onIdle(callback) {
    if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(callback);
    } else {
        setTimeout(callback, 1);
    }
}

// Utility: Ensure a function only runs once
function once(fn) {
    let ran = false;
    return function(...args) {
        if (!ran) {
            ran = true;
            return fn.apply(this, args);
        }
    };
}

// Utility: Check if user agent is a bot
function isBotUA() {
    const botPattern = /bot|crawler|spider|crawling/i;
    return botPattern.test(navigator.userAgent);
}

// Selectors helper functions
const q = (sel) => document.querySelector(sel);
const qa = (sel) => Array.from(document.querySelectorAll(sel));

/**
 * Initialize skin picker feature
 * Detects: .skin-picker, [data-skin-picker]
 */
function initSkin() {
    const elements = qa('.skin-picker,[data-skin-picker]');

    elements.forEach((el) => {
        if (el.__skinInit) return;
        el.__skinInit = true;

        import(/* webpackChunkName: "skin-picker" */ '../features/skinPicker/index.js')
            .then((m) => m.init(el))
            .catch((err) => console.error('Failed to load skin picker module:', err));
    });
}

/**
 * Initialize gallery feature
 * Detects: [data-product-gallery]
 */
function initGallery() {
    const el = q('[data-product-gallery]');

    if (!el || el.__galInit) return;
    el.__galInit = true;

    import(/* webpackChunkName: "pdp-gallery" */ '../features/gallery/index.js')
        .then((m) => m.init(el))
        .catch((err) => console.error('Failed to load gallery module:', err));
}

/**
 * Initialize cart bonus timeline feature
 * Detects: [data-cart-bonus-timeline], .CartDrawer, .template-cart
 */
function initCartBonus() {
    const el = q('[data-cart-bonus-timeline], .CartDrawer, .template-cart');

    if (!el || el.__cbInit) return;
    el.__cbInit = true;

    import(/* webpackChunkName: "cart-bonus" */ '../features/cart/bonusTimeline.js')
        .then((m) => m.init(el))
        .catch((err) => console.error('Failed to load cart bonus module:', err));
}

/**
 * Master switch: runs feature-sliced architecture
 */
function runFeatureSliced() {
    // Load tiny cart core (eager, sitewide event bus)
    import(/* webpackChunkName: "cart-core" */ '../features/cart/core.js')
        .then((m) => m.init())
        .catch((err) => console.error('Failed to load cart core:', err));

    // Defer UI features until after LCP to avoid performance regressions
    afterLCP(() => {
        if (window.__features.skinPicker !== false) initSkin();
        if (window.__features.gallery !== false) initGallery();
        if (window.__features.cartBonus !== false) initCartBonus();
    });
}

/**
 * Setup MutationObserver for Section Render API updates
 * Re-runs feature detection when DOM changes
 */
function setupSectionRenderObserver() {
    const FF = window.__features || {};

    if (!FF.featureSliced) return;

    const observer = new MutationObserver((mutations) => {
    // Debounce: only check once per animation frame
        if (observer._pending) return;
        observer._pending = true;

        requestAnimationFrame(() => {
            observer._pending = false;

            // Re-run feature detection (idempotent thanks to guards)
            if (FF.skinPicker !== false) initSkin();
            if (FF.gallery !== false) initGallery();
            if (FF.cartBonus !== false) initCartBonus();
        });
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
}

/**
 * Initialize bootstrap
 */
function init() {
    // Skip for bots to improve performance
    if (isBotUA()) {
        console.log('[Bootstrap] Bot detected, skipping feature-sliced loading');
        return;
    }

    initFeatureFlags();

    const FF = window.__features;

    // Log feature flags for debugging
    if (FF.featureSliced) {
        console.log('[Bootstrap] Feature-sliced mode enabled', FF);
    }

    // Run feature-sliced architecture if enabled
    if (FF.featureSliced) {
        runFeatureSliced();
        setupSectionRenderObserver();
    }
}

// Export utilities for use by features
export {afterLCP, onIdle, once, isBotUA, q, qa};

// Auto-initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
