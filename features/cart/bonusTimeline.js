/**
 * Cart Bonus Timeline
 * Manages cart bonus timeline display and animations
 */

import {subscribe} from './core.js';

let initialized = false;
let unsubscribe = null;

/**
 * Update timeline width based on bonus percentage
 */
function updateTimelineWidth() {
    const cartTimelineBlack = document.querySelector('.black_timeline .cart_timeline');
    const cartTimelineGray = document.querySelector('.gray_timeline .cart_timeline');

    if (cartTimelineBlack && cartTimelineGray) {
        cartTimelineBlack.style.width = cartTimelineGray.offsetWidth + 'px';
    }
}

/**
 * Update timeline state based on bonus percentage
 */
function updateTimelineState() {
    setTimeout(() => {
        const line = document.querySelector('.cart_timeline_line.active');
        const cartTimeline = document.querySelector('.cart_timeline');

        if (line && cartTimeline) {
            const bonusPercentage = cartTimeline.dataset.bonusPercentage;
            line.style.width = `calc(${Math.min(bonusPercentage, 98)}%)`;
        }
    }, 0);
}

/**
 * Handle timeline HTML update from cart changes
 * @param {string} newHtml - New timeline HTML
 */
function handleTimelineUpdate(newHtml) {
    const timeline = document.querySelector('.black_timeline');

    if (!timeline) return;

    const activeTimeline = timeline.querySelector('.cart_timeline_line.active');
    const parsedNewDom = new DOMParser().parseFromString(newHtml, 'text/html');
    const newTimeline = parsedNewDom.querySelector('.black_timeline');

    if (!newTimeline) return;

    const bonusPercentage = newTimeline.querySelector('.cart_timeline').dataset.bonusPercentage;

    timeline.style.width = `calc(${bonusPercentage}%)`;
    if (activeTimeline) {
        activeTimeline.style.width = `calc(${Math.min(bonusPercentage, 98)}%)`;
    }

    const oldTimelineEl = timeline.querySelector('.cart_timeline');
    const newTimelineEl = newTimeline.querySelector('.cart_timeline');

    if (oldTimelineEl && newTimelineEl) {
    // Update all data attributes
        oldTimelineEl.setAttribute('data-cart-total', newTimelineEl.dataset.cartTotal);
        oldTimelineEl.setAttribute('data-bonus-percentage', newTimelineEl.dataset.bonusPercentage);
        oldTimelineEl.setAttribute('data-cart-variants', newTimelineEl.dataset.cartVariants);
        oldTimelineEl.setAttribute('data-bonus-two-id', newTimelineEl.dataset.bonusTwoId);
        oldTimelineEl.setAttribute('data-bonus-three-id', newTimelineEl.dataset.bonusThreeId);
        oldTimelineEl.setAttribute('data-rate-two', newTimelineEl.dataset.rateTwo);
        oldTimelineEl.setAttribute('data-rate-three', newTimelineEl.dataset.rateThree);
    }
}

/**
 * Initialize cart bonus timeline
 * @param {HTMLElement} root - Root element (cart drawer or cart page)
 */
export function init(root) {
    if (initialized) {
        console.log('[Cart Bonus Timeline] Already initialized');
        return;
    }

    console.log('[Cart Bonus Timeline] Initializing');
    initialized = true;

    // Initial update
    updateTimelineWidth();
    updateTimelineState();

    // Subscribe to cart updates
    unsubscribe = subscribe('cart:updated', (data) => {
        console.log('[Cart Bonus Timeline] Cart updated', data);
        updateTimelineWidth();
        updateTimelineState();
    });

    // Handle window resize
    const handleResize = () => {
        updateTimelineWidth();
    };

    window.addEventListener('resize', handleResize);

    // Store cleanup function on root element
    root.__bonusTimelineCleanup = () => {
        if (unsubscribe) {
            unsubscribe();
            unsubscribe = null;
        }
        window.removeEventListener('resize', handleResize);
        initialized = false;
    };

    // Expose update function for legacy compatibility
    if (!window.cartBonusTimeline) {
        window.cartBonusTimeline = {
            updateWidth: updateTimelineWidth,
            updateState: updateTimelineState,
            handleUpdate: handleTimelineUpdate,
        };
    }
}

/**
 * Cleanup/destroy timeline
 */
export function destroy(root) {
    if (root && root.__bonusTimelineCleanup) {
        root.__bonusTimelineCleanup();
    }
}
