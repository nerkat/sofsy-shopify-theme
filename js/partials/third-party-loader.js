/**
 * Third-Party Script Loader Utilities
 * Provides functions for deferred loading of third-party scripts with consent handling
 */

/**
 * Load a script dynamically with idempotency check
 * @param {string} src - Script URL
 * @param {Object} options - Loading options
 * @param {string} options.id - Element ID to prevent duplicates
 * @param {boolean} options.async - Async loading (default: true)
 * @param {boolean} options.defer - Defer loading (default: true)
 * @param {Object} options.attrs - Additional attributes
 * @return {Promise} - Resolves when script loads
 */
export function loadScript(src, {id, async=true, defer=true, attrs={}} = {}) {
    if (id && document.getElementById(id)) return Promise.resolve();
    return new Promise((res, rej) => {
        const s = document.createElement('script');
        if (id) s.id = id;
        s.src = src;
        s.async = async;
        s.defer = defer;
        Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
        s.onload = () => res();
        s.onerror = rej;
        document.head.appendChild(s);
    });
}

/**
 * Idle-until-urgent gate (falls back to setTimeout)
 * @param {Function} cb - Callback to execute
 * @param {number} t - Timeout in ms (default: 1500)
 * @return {number} - Request ID or timeout ID
 */
export const onIdle = (cb, t=1500) => {
    if ('requestIdleCallback' in window) return requestIdleCallback(cb, {timeout: t});
    return setTimeout(cb, t);
};

/**
 * First-interaction promise (scroll/click/touch/keydown)
 * @param {Function} cb - Callback to execute on first interaction
 */
export function onFirstInteraction(cb) {
    const once = () => {
        ['scroll', 'click', 'touchstart', 'keydown'].forEach((e)=>window.removeEventListener(e, once, {passive: true}));
        cb();
    };
    ['scroll', 'click', 'touchstart', 'keydown'].forEach((e)=>window.addEventListener(e, once, {passive: true}));
}

/**
 * Consent helper - checks if user has given consent for a category
 * @param {string} category - Consent category ('ads', 'analytics', 'functional')
 * @return {boolean} - Whether consent is granted
 */
export function hasConsent(category) {
    // Check if consent state exists in window
    const consentState = window.__consentState || {};

    // If no consent system is active, default to permissive mode
    // This ensures functionality is not broken when consent management is not yet implemented
    // To change this behavior, set window.__consentRequiredByDefault = true
    if (Object.keys(consentState).length === 0) {
        return !window.__consentRequiredByDefault;
    }

    return !!consentState[category];
}

/**
 * Set consent state (to be called by consent manager)
 * @param {Object} state - Consent state object with categories
 */
export function setConsentState(state) {
    window.__consentState = state;
    // Dispatch event so scripts can react to consent changes
    window.dispatchEvent(new CustomEvent('consentChanged', {detail: state}));
}
