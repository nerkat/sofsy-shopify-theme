/**
 * Product Gallery Feature
 * Manages product media modal interactions
 * Uses Intersection Observer to avoid swapping LCP images post-paint
 */

let initialized = false;
let clientY = 0;

/**
 * Handle carousel cell click (image or video)
 * @param {HTMLElement} element - Clicked element
 */
function onCarouselCellClick(element) {
    // Close the modal if it is open
    const modal = document.querySelector('.product-media-modal[open]');
    if (modal) {
        modal.removeAttribute('open');
    }

    element.style.transform = '';

    // Reset overflow style on the document element
    document.documentElement.style.overflow = '';

    // Remove the data-modal-open attribute from the body
    document.body.removeAttribute('data-modal-open');

    // Remove the '--is-active' class from any active product media toggle items
    const activeItems = document.querySelectorAll('.product__media-toggle.--is-active');
    activeItems.forEach((activeItem) => {
        activeItem.classList.remove('--is-active');
    });
}

/**
 * Setup gallery event listeners
 * @param {HTMLElement} root - Root gallery element
 */
function setupGalleryListeners(root) {
    // Track mouse position for potential zoom features
    window.addEventListener('mousemove', (e) => {
        clientY = e.clientY;
    });

    // Select all the images within the carousel cells of the product media modal
    const images = root.querySelectorAll('.product-media-modal__content.carousel .carousel-cell img');
    images.forEach((img) => {
    // Add event listener for click to handle modal close and other actions
        img.addEventListener('click', function() {
            onCarouselCellClick(this);
        });
    });

    // Select all the videos within the carousel cells of the product media modal
    const videos = root.querySelectorAll('.product-media-modal__content.carousel .carousel-cell .video-overlay');
    videos.forEach((video) => {
    // Add event listener for click to handle modal close and other actions
        video.addEventListener('click', function() {
            onCarouselCellClick(this);
        });
    });
}

/**
 * Use Intersection Observer to delay non-critical image loading
 * Ensures LCP image is never swapped post-paint
 * @param {HTMLElement} root - Root gallery element
 */
function setupLazyImages(root) {
    if (typeof IntersectionObserver === 'undefined') {
    // Fallback for browsers without IntersectionObserver
        return;
    }

    const lazyImages = root.querySelectorAll('img[data-src]:not([data-product-gallery])');

    if (lazyImages.length === 0) return;

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const src = img.dataset.src;

                if (src) {
                    img.src = src;
                    img.removeAttribute('data-src');
                }

                observer.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px 0px', // Start loading 50px before image is visible
        threshold: 0.01,
    });

    lazyImages.forEach((img) => {
        imageObserver.observe(img);
    });

    // Store observer for cleanup
    root.__imageObserver = imageObserver;
}

/**
 * Initialize product gallery
 * @param {HTMLElement} root - Root element with [data-product-gallery]
 */
export function init(root) {
    if (root.__galInit) {
        console.log('[Gallery] Already initialized for element');
        return;
    }

    console.log('[Gallery] Initializing');
    root.__galInit = true;

    // Setup gallery event listeners
    setupGalleryListeners(root);

    // Setup lazy image loading (avoids LCP swap)
    setupLazyImages(root);

    initialized = true;

    // Listen for section reloads (Section Render API)
    document.addEventListener('sectionReloadFinished', () => {
        console.log('[Gallery] Section reloaded, re-initializing');
        // Re-run setup for newly injected content
        setupGalleryListeners(root);
        setupLazyImages(root);
    });
}

/**
 * Cleanup/destroy gallery
 * @param {HTMLElement} root - Root element
 */
export function destroy(root) {
    if (root.__imageObserver) {
        root.__imageObserver.disconnect();
        delete root.__imageObserver;
    }

    root.__galInit = false;
}
