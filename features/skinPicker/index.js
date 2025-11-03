/**
 * Skin Picker Feature
 * Manages skin tone selection and image filtering with parent-class toggle pattern
 */

let initialized = false;

/**
 * Set active skin type and update UI
 * @param {string} activeSkin - Skin type (light, medium, dark, or default)
 * @param {boolean} shouldSetImage - Whether to update images
 */
function setActiveSkinType(activeSkin, shouldSetImage = true) {
    const previousActiveSkin = localStorage.getItem('activeSkin');

    localStorage.setItem('activeSkin', activeSkin);

    // Set active image in drawer (legacy compatibility)
    if (shouldSetImage && typeof window.setActiveSkinImage === 'function') {
        window.setActiveSkinImage();
    }

    // Remove all active states
    const activeItems = document.querySelectorAll('.sofsy-perfect-shade-picker__item-active');
    activeItems.forEach((item) => {
        item.classList.remove('sofsy-perfect-shade-picker__item-active');
    });

    // Make selected skin active
    const selectedItems = document.querySelectorAll(`[data-sofsyShadeItem][data-skin*="${activeSkin}"]`);
    selectedItems.forEach((item) => {
        item.classList.add('sofsy-perfect-shade-picker__item-active');
    });

    // Update customer metafield if logged in
    if (typeof customerHash !== 'undefined') {
        fetch('https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/ShopifyChangeUserMetafield', {
            method: 'POST',
            mode: 'cors',
            body: JSON.stringify({request: customerHash + '|' + activeSkin}),
        })
            .then((response) => response.json())
            .then((data) => console.log('[Skin Picker] Metafield updated:', data))
            .catch((error) => console.error('[Skin Picker] Metafield update error:', error));
    }

    // Show/hide images using parent-class toggle (avoid per-image DOM churn)
    setActiveSlider(activeSkin, previousActiveSkin);

    // Dispatch custom event for other features to listen
    document.dispatchEvent(new Event('skinPickerChange'));

    // Update default skin type classes
    setDefaultSkinType();
}

/**
 * Update default skin type class on pickers
 */
function setDefaultSkinType() {
    let activeSkin = localStorage.getItem('activeSkin');
    if (!activeSkin) {
        activeSkin = 'default';
    }

    const pickers = document.querySelectorAll('.sofsy-perfect-shade-picker');
    if (activeSkin !== 'default') {
        pickers.forEach((item) => {
            item.classList.remove('sofsy-perfect-shade-picker--defaultSelected');
        });
    } else {
        pickers.forEach((item) => {
            item.classList.add('sofsy-perfect-shade-picker--defaultSelected');
        });
    }
}

/**
 * Set active slider images based on skin type
 * Uses parent-class toggle to avoid DOM churn
 * @param {string} activeSkin - Skin type
 * @param {string} previousSkin - Previous skin type (optional)
 */
function setActiveSlider(activeSkin, previousSkin = null) {
    const availableOptions = ['light', 'medium', 'dark'];
    const randomSkin = availableOptions[Math.floor(Math.random() * availableOptions.length)];

    const originalActiveSkin = activeSkin;

    if (activeSkin === 'default' || activeSkin === 'null') {
        activeSkin = randomSkin;
    }

    localStorage.setItem('activeSkin', activeSkin);

    // Update mobile sliders
    const allSliders = document.querySelectorAll('.main-mobile-slider');
    allSliders.forEach((slider) => {
        const skin = slider.getAttribute('data-imageSkin');
        if (skin && skin.includes(activeSkin)) {
            slider.classList.add('slider-active');
        } else {
            slider.classList.remove('slider-active');
        }
    });

    // Update desktop sliders
    const allSliderComponents = document.querySelectorAll('.sliderDesktop');
    allSliderComponents.forEach((sliderComponent) => {
        const allPdpDesktopSlides = sliderComponent.querySelectorAll('.main-desktop-slider');
        allPdpDesktopSlides.forEach((slider) => {
            const skin = slider.getAttribute('data-imageSkin');
            if (skin && skin.includes(activeSkin)) {
                slider.classList.add('slider-active');
            } else {
                slider.classList.remove('slider-active');
            }
        });
    });

    // Update skin containers
    const skinContainers = document.querySelectorAll('[data-skin-container]');
    skinContainers.forEach((container) => {
        container.setAttribute('data-active-skin', activeSkin);
    });
}

/**
 * Handle skin picker item click
 * @param {Event} event - Click event
 */
function handleSkinClick(event) {
    if (!event.target.matches('.sofsy-perfect-shade-picker__item')) {
        return;
    }

    event.preventDefault();

    const activeItem = event.target;
    let changeSkin = true;

    // Mobile check
    if (activeItem.matches('.mobile-skin-picker')) {
        if (window.innerWidth < 989) {
            changeSkin = false;
        }
    }

    if (changeSkin) {
        let activeSkin = '';

        if (!activeItem.classList.contains('sofsy-perfect-shade-picker__item-active')) {
            activeSkin = activeItem.getAttribute('data-skin');
        } else {
            activeSkin = 'default';
        }

        setActiveSkinType(activeSkin);
    }

    return false;
}

/**
 * Initialize skin picker for a root element
 * @param {HTMLElement} root - Root element containing skin picker
 */
export function init(root) {
    if (root.__skinInit) {
        console.log('[Skin Picker] Already initialized for element');
        return;
    }

    console.log('[Skin Picker] Initializing');
    root.__skinInit = true;

    if (!initialized) {
    // Add global click listener (only once)
        document.addEventListener('click', handleSkinClick, false);
        initialized = true;
    }

    // Load active skin from localStorage on init
    const activeSkin = localStorage.getItem('activeSkin') || 'default';
    setActiveSlider(activeSkin);
    setDefaultSkinType();

    // Expose functions for legacy compatibility
    if (!window.skinPicker) {
        window.skinPicker = {
            setActiveSkinType,
            setActiveSlider,
            setDefaultSkinType,
        };
    }
}

/**
 * Cleanup/destroy skin picker
 */
export function destroy() {
    document.removeEventListener('click', handleSkinClick, false);
    initialized = false;
}
