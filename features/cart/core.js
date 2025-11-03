/**
 * Cart Core - Tiny sitewide event bus
 * Provides cart update events for other features to subscribe to
 */

const listeners = {
    'cart:updated': [],
    'cart:item-added': [],
    'cart:item-removed': [],
};

/**
 * Subscribe to cart events
 * @param {string} event - Event name (cart:updated, cart:item-added, cart:item-removed)
 * @param {Function} callback - Callback function
 * @return {Function} Unsubscribe function
 */
export function subscribe(event, callback) {
    if (!listeners[event]) {
        console.warn(`[Cart Core] Unknown event: ${event}`);
        return () => {};
    }

    listeners[event].push(callback);

    // Return unsubscribe function
    return () => {
        const index = listeners[event].indexOf(callback);
        if (index > -1) {
            listeners[event].splice(index, 1);
        }
    };
}

/**
 * Publish cart event
 * @param {string} event - Event name
 * @param {*} data - Event data
 */
export function publish(event, data) {
    if (!listeners[event]) {
        console.warn(`[Cart Core] Unknown event: ${event}`);
        return;
    }

    listeners[event].forEach((callback) => {
        try {
            callback(data);
        } catch (err) {
            console.error('[Cart Core] Error in event listener:', err);
        }
    });
}

/**
 * Get current cart state
 * @return {Promise<Object>} Cart data
 */
export async function getCart() {
    try {
        const response = await fetch('/cart.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (err) {
        console.error('[Cart Core] Failed to fetch cart:', err);
        throw err;
    }
}

/**
 * Initialize cart core
 * Sets up global cart event hooks
 */
export function init() {
    console.log('[Cart Core] Initialized');

    // Hook into Shopify's cart update events if available
    if (typeof Shopify !== 'undefined' && Shopify.onCartUpdate) {
        const original = Shopify.onCartUpdate;
        Shopify.onCartUpdate = function(...args) {
            publish('cart:updated', args[0]);
            if (original) {
                original.apply(this, args);
            }
        };
    }

    // Expose API globally for legacy compatibility
    if (!window.cartCore) {
        window.cartCore = {
            subscribe,
            publish,
            getCart,
        };
    }
}
