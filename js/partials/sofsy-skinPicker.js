/* eslint-disable require-jsdoc */
import Splide from '@splidejs/splide';
import '@splidejs/splide/css';

/* When select new skin */


document.addEventListener('click', function(event) {
    if (event.target.matches('.sofsy-perfect-shade-picker__item')) {
        event.preventDefault();

        const activeItem = event.target;

        let changeSkin = true;

        if (activeItem.matches('.mobile-skin-picker')) {
            if (window.innerWidth < 989) {
                changeSkin = false;
            }
        }

        if (changeSkin) {
            let activeSkin = '';
            /* Get Active Skin Color and set to local storage */

            if (!activeItem.classList.contains('sofsy-perfect-shade-picker__item-active')) {
                activeSkin = activeItem.getAttribute('data-skin');
            } else {
                activeSkin = 'default';
            }

            setActiveSkinType(activeSkin);
        }

        return false;
    }
}, false);

function setActiveSkinType(activeSkin, shouldSetImage = true) {
    // Set previous skin
    const previousActiveSkin = localStorage.getItem('activeSkin');

    localStorage.setItem('activeSkin', activeSkin);
    // Set active image in drawer
    if (shouldSetImage) {
        window.setActiveSkinImage();
    }

    /* Remove All Active Skins Picker Options */
    var items = document.querySelectorAll('.sofsy-perfect-shade-picker__item-active');
    items.forEach((item) => {
        item.classList.remove('sofsy-perfect-shade-picker__item-active');
    });

    /* Make all selected Skins active */
    var items = document.querySelectorAll('[data-sofsyShadeItem][data-skin*="' + activeSkin + '"]');
    items.forEach((item) => {
        item.classList.add('sofsy-perfect-shade-picker__item-active');
    });

    /* Change Customer's metafield */
    if (typeof customerHash !== 'undefined') {
        fetch('https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/ShopifyChangeUserMetafield', {
            method: 'POST',
            mode: 'cors',
            body: JSON.stringify({request: customerHash + '|' + activeSkin}),
        })
            .then((response) => response.json())
            .then((data) => {
                console.log('Success:', data);
            })
            .catch((error) => {
                console.error('Error:', error);
            });
    }

    /* Show/hide images */
    setActiveSlider(activeSkin, previousActiveSkin);
    // setActiveSlider('medium', previousActiveSkin);

    document.dispatchEvent(new Event('skinPickerChange'));

    // Add/Remove default class to pickers
    setDefaultSkinType();
}

function setDefaultSkinType() {
    let activeSkin = localStorage.getItem('activeSkin');
    if (!activeSkin) {
        activeSkin = 'default';
    }

    /* Remove/Add All default selected to pickers */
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

/* Function to get random skin types */
function getRandomSkinTypes(products) {
    // Initialize an empty array to store product IDs
    const productsIds = [];

    // Iterate through each product in the array
    products.forEach((group, i) => {
        // Get the product ID from the data-product attribute
        const productId = group.getAttribute('data-product');
        // If the product ID is not already in the array, add it
        if (!productsIds.includes(productId)) {
            productsIds.push(productId);
        }
    });

    // Calculate the number of light, medium, and dark skin types (thirds) needed based on the number of products
    const numGroups = productsIds.length;
    const numLight = Math.floor(numGroups / 3);
    const numMedium = Math.floor(numGroups / 3);
    const numDark = numGroups - numLight - numMedium;

    // Create an array of the available skin types based on the number of light, medium, and dark skin types needed
    const originalAvailableOptions = [];
    for (let i = 0; i < numLight; i++) {
        originalAvailableOptions.push('light');
    }
    for (let i = 0; i < numMedium; i++) {
        originalAvailableOptions.push('medium');
    }
    for (let i = 0; i < numDark; i++) {
        originalAvailableOptions.push('dark');
    }

    // Initialize an empty object to store the randomly generated skin types for each product
    let productTypes = {};

    // Set a maximum number of tries to generate unique skin types for each product
    const maxTries = 100;
    let currentTry = 0;

    // Loop until unique skin types have been generated for each product or the maximum number of tries has been reached
    while (Object.keys(productTypes).length !== numGroups) {
        // Create a copy of the available skin types array to modify during each iteration
        const availableOptions = originalAvailableOptions.slice();
        // Loop through each product ID
        for (const productId of productsIds) {
            // Initialize a variable to store the randomly generated skin type for this product
            let skin = null;
            // Get the skin type for this product from local storage, if it exists
            const localstorageKey = productId + '_skinColor';
            const previousSkin = localStorage.getItem(localstorageKey);
            // If the product has a previous skin type, try to avoid using the same one
            if (previousSkin && previousSkin !== 'default') {
                const optionsWithoutPrevSkin = availableOptions.filter((option) => option !== previousSkin);
                if (optionsWithoutPrevSkin.length > 0) {
                    skin = optionsWithoutPrevSkin[Math.floor(Math.random() * optionsWithoutPrevSkin.length)];
                } else {
                    // If no other options available, use any available option
                    skin = availableOptions[Math.floor(Math.random() * availableOptions.length)];
                }
            }
            // If the product does not have a previous skin type, randomly select one from the available skin types
            else {
                skin = availableOptions[Math.floor(Math.random() * availableOptions.length)];
            }
            // If a skin type was selected for this product or the maximum number of tries has been reached, add it to the productTypes object
            if (skin || currentTry == maxTries) {
                availableOptions.splice(availableOptions.indexOf(skin), 1);
                productTypes[productId] = skin;
            }
            // If a skin type could not be selected for this product, reset the productTypes object and start over
            else {
                productTypes = {};
                break;
            }
        }
        // Increment the current try counter
        currentTry++;
    }

    // Return the object containing the randomly generated skin types for each product
    return productTypes;
}

window.getRandomSkinTypes = getRandomSkinTypes;

// Function to set the active slider
function setActiveSlider(activeSkin, previousSkin = null) {
    // create random skin from the available options: light, medium, dark
    const availableOptions = ['light', 'medium', 'dark'];
    const randomSkin = availableOptions[Math.floor(Math.random() * availableOptions.length)];

    // Store the original activeSkin value before modification
    const originalActiveSkin = activeSkin;

    if (activeSkin === 'default' || activeSkin === 'null') {
        activeSkin = randomSkin;
    }
    // set the active skin to local storage
    localStorage.setItem('activeSkin', activeSkin);

    // Select all elements with class "main-mobile-slider"
    const allSliders = document.querySelectorAll('.main-mobile-slider');
    // Loop through each element and check its data-imageSkin attribute
    allSliders.forEach((slider) => {
        const skin = slider.getAttribute('data-imageSkin');
        // If the attribute includes the activeSkin, add class "slider-active"
        if (skin.includes(activeSkin)) {
            slider.classList.add('slider-active');
        } else {
            // Otherwise, remove class "slider-active"
            slider.classList.remove('slider-active');
        }
    });

    // Select all elements with class "slider-component"
    const allSliderComponents = document.querySelectorAll('.sliderDesktop');

    // Loop through each element and check its data-imageSkin attribute
    allSliderComponents.forEach((sliderComponent) => {
        const skin = sliderComponent.getAttribute('data-imageSkin');
        // If the attribute includes the activeSkin, add class "slider-component-active"
        if (skin.includes(activeSkin)) {
            sliderComponent.classList.add('slider-component-active');
        } else {
            // Otherwise, remove class "slider-component-active"
            sliderComponent.classList.remove('slider-component-active');
        }
    });

    // Select all elements with class "product__media-item"
    const allSliderSliders = document.querySelectorAll('.product__media-item');

    // Loop through each element and check its data-imageSkin attribute
    allSliderSliders.forEach((sliderSlider) => {
        const skin = sliderSlider.getAttribute('data-imageSkin');
        // Protect LCP image element from being hidden
        const hasLcpImage = sliderSlider.querySelector('#pdp-lcp-image, [data-lcp="true"]');

        // If the attribute includes the activeSkin, add class "is-active"
        if (skin.includes(activeSkin)) {
            sliderSlider.classList.add('is-active');
        } else {
            // Don't remove is-active from LCP image container to keep it visible
            if (!hasLcpImage) {
                sliderSlider.classList.remove('is-active');
            }
        }
    });

    // Select all elements with class "thumbnail-list"
    const allThumbnailLists = document.querySelectorAll('.thumbnail-list');

    // Loop through each element and check its data-imageSkin attribute
    allThumbnailLists.forEach((thumbnailList) => {
        const skin = thumbnailList.getAttribute('data-imageSkin');
        // If the attribute includes the activeSkin, add class "thumbnail-list-active"
        if (skin.includes(activeSkin)) {
            thumbnailList.classList.add('thumbnail-list-active');
        } else {
            // Otherwise, remove class "thumbnail-list-active"
            thumbnailList.classList.remove('thumbnail-list-active');
        }
    });

    // Select all elements with class "product-media-modal__content.carousel"
    const allZoomSliders = document.querySelectorAll('.product-media-modal__content.carousel');

    // Loop through each element and check its data-imageSkin attribute
    allZoomSliders.forEach((slider) => {
        const skin = slider.getAttribute('data-imageSkin');
        // If the attribute includes the activeSkin, add class "thumbnail-list-active"
        if (skin.includes(activeSkin)) {
            slider.classList.add('--is-active');
        } else {
            // Otherwise, remove class "thumbnail-list-active"
            slider.classList.remove('--is-active');
        }
    });

    // Check if random skin types should be used and the original active skin was 'default'
    if (useRandomShades && originalActiveSkin === 'default') {
        // Get all the product groups that have a data-imagesGroupForSkin attribute
        const productGroups = document.querySelectorAll('[data-imagesGroupForSkin]');
        // Generate random skin types for each product group
        const productTypes = getRandomSkinTypes(productGroups);
        // Iterate through each product group and update the skin picker images
        productGroups.forEach((group, i) => {
            // Find the parent container for this product
            const container = group.closest('[data-skin-picker-container]');
            if (!container) return;

            // Get the group's product ID
            const productId = group.getAttribute('data-product');
            // Get the skin type for this group and save it to local storage
            const localstorageKey = productId + '_skinColor';
            const groupSkin = productTypes[productId] || 'default';

            // Simply store the new skin type
            if (groupSkin && groupSkin !== 'default') {
                localStorage.setItem(localstorageKey, groupSkin);

                // Remove all existing active-skin-* classes and add the new one
                container.classList.remove('active-skin-dark', 'active-skin-medium', 'active-skin-light', 'active-skin-default');
                container.classList.add(`active-skin-${groupSkin}`);
            }
        });
        return;
    }

    updateAllSkinPickerImages(activeSkin);
}

let splideShadesSlider = null;

function updateAllSkinPickerImages(activeSkin) {
    // Update all parent containers with the active-skin-* class
    const allContainers = document.querySelectorAll('[data-skin-picker-container]');

    allContainers.forEach((container) => {
        // Remove all existing active-skin-* classes
        container.classList.remove('active-skin-dark', 'active-skin-medium', 'active-skin-light', 'active-skin-default');

        // Add the new active-skin-* class
        container.classList.add(`active-skin-${activeSkin}`);
    });

    pruneHiddenImages();
}

window.setActiveSkinImage = function() {
    if (splideShadesSlider) {
        let activeSkin = localStorage.getItem('activeSkin');
        if (activeSkin) {
            const items = document.querySelectorAll('[data-sofsyShadeItem][data-skin="' + activeSkin + '"]');
            items.forEach((item) => {
                item.classList.add('sofsy-perfect-shade-picker__item-active');
            });
        } else activeSkin = 'default';
        const activeSlide = Array.from(splideShadesSlider.root.querySelectorAll('.splide__slide')).find((slide) => {
            const imageElement = slide.querySelector('.image img');
            const dataSkin = slide.getAttribute('data-skin');
            return dataSkin === activeSkin && !slide.classList.contains('splide__slide--clone');
        });
        const dots = splideShadesSlider.Components.Pagination.items;
        const activeDot = Array.from(dots).findIndex((item) => {
            return item.button.dataset.skin === activeSkin;
        });

        if (window.innerWidth > 989) {
            if (activeSlide) {
                const index = activeSlide.querySelector('img').getAttribute('data-index');
                splideShadesSlider.go(Number(index) - 1);
            }
        } else {
            if (activeDot) {
                splideShadesSlider.go(activeDot);
            }
        }
    }
};

function init() {
    let activeSkin = localStorage.getItem('activeSkin');

    if (activeSkin) {
        const items = document.querySelectorAll('[data-sofsyShadeItem]');
        items.forEach((item) => {
            item.classList.remove('sofsy-perfect-shade-picker__item-active');
            if (item.getAttribute('data-skin') === activeSkin) {
                item.classList.add('sofsy-perfect-shade-picker__item-active');
            }
        });
    } else activeSkin = 'default';
    /* Show/hide images */
    setActiveSlider(activeSkin);
    // setActiveSlider('medium');

    // Add/Remove default class to pickers
    setDefaultSkinType();

    if (!splideShadesSlider) {
        const shadesSlider = document.querySelector('.sofsy-perfect-shade-picker__gallerySlider');
        if (shadesSlider) {
            splideShadesSlider = new Splide(shadesSlider, {
                'type': 'fade',
                'rewind': true,
                'wrapAround': true,
                'pagination': true,
                'arrowPath': 'M1.34752 10L0.923767 9.57625L5.50002 5L0.923767 0.423749L1.34752 0L6.34752 5L1.34752 10Z',
            });
            splideShadesSlider.mount();
            // change svg container viewBox to match the arrow path
            splideShadesSlider.Components.Arrows.arrows.next.querySelector('svg').setAttribute('viewBox', '-10 -10 30 30');
            splideShadesSlider.Components.Arrows.arrows.prev.querySelector('svg').setAttribute('viewBox', '-10 -10 30 30');
            const skinTypes = getSkinTypes();
            splideShadesSlider.Components.Pagination.items.forEach((slide, i) => {
                slide.button.setAttribute('data-skin', skinTypes[i]);
            });
            window.setActiveSkinImage();
            shadesSlider.querySelector('.confirm_button').addEventListener('click', function() {
                const activeSlide = splideShadesSlider.Components.Pagination.items.filter((item) => {
                    return item.button.classList.contains('is-active');
                });

                if (activeSlide) {
                    const newSkin = activeSlide[0].button.getAttribute('data-skin');
                    setActiveSkinType(newSkin, true);
                    window.closeSofsySkinPicker();
                }
            });

            // shadesSlider.querySelector('.save_button').addEventListener('click', function () {
            //     const activeSlide = splideShadesSlider.Components.Pagination.items.filter(item => {
            //         return item.button.classList.contains('is-active')
            //     }).

            //     if (activeSlide) {
            //         const newSkin = activeSlide[0].button.getAttribute('data-skin');
            //         setActiveSkinType(newSkin, false);
            //         window.closeSofsySkinPicker();
            //     }
            // });
        }
    }
}

/* Set active skin from localStorage */
onload = (function() {
    init();
})();

// on filters render finish.
document.addEventListener('facetFilters:change', () => {
    init();
});

document.addEventListener('DOMContentLoaded', function(event) {
    setDefaultSkinType();
    // get element with attribute 'data-perfect-shade-popup' on click open popup with class 'sofsy-perfect-shade-picker__popup'
    const perfectShadePopup = document.querySelector('.sofsy-perfect-shade-picker__popup');
    const perfectShadePopupOpen = document.querySelector('[data-perfect-shade-popup]');
    // on click for perfectShadePopupOpen - toggle opacity for perfectShadePopup
    perfectShadePopupOpen.addEventListener('click', function() {
        // if opacity is 0 - set 1, else set 0
        if (perfectShadePopup.style.opacity == 0) {
            perfectShadePopup.style.opacity = 1;
            setTimeout(function() {
                perfectShadePopup.style.opacity = 0;
            }, 3000);
        } else {
            perfectShadePopup.style.opacity = 0;
        }
    });

    getSkinTypeFromParam();
});

document.addEventListener('sectionReloadFinished', () => {
    init();
});

let resizeTimer;

window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
});

document.addEventListener('cartChanged', () => {
    const active = localStorage.getItem('activeSkin') || 'default';
    // Apply after the next paint so DOM injected by the cart render is settled
    requestAnimationFrame(() => updateAllSkinPickerImages(active));
});


function getSkinTypeFromParam() {
    // the params will look like this - 5t=01 or 5t=01 or 5t=02
    const urlParams = new URLSearchParams(window.location.search);
    let skinType = urlParams.get('5t');
    switch (skinType) {
    case '03':
        skinType = 'light';
        break;
    case '02':
        skinType = 'medium';
        break;
    case '01':
        skinType = 'dark';
        break;
    default:
        skinType = null;
        break;
    }

    if (skinType) {
        setActiveSkinType(skinType);
    }
}

function getSkinTypes() {
    return ['dark', 'medium', 'light', null];
}

function inertImg(img) {
    if (!img) return;
    // Never touch the LCP image
    if (img.id === 'pdp-lcp-image' || img.hasAttribute('data-lcp')) return;

    if (!img.dataset.src) img.dataset.src = img.getAttribute('src') || '';
    if (!img.dataset.srcset) img.dataset.srcset = img.getAttribute('srcset') || '';
    img.removeAttribute('srcset');
    img.removeAttribute('src');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.willChange = 'auto';
}

function activateImg(img) {
    if (!img) return;
    // Never touch the LCP image
    if (img.id === 'pdp-lcp-image' || img.hasAttribute('data-lcp')) return;

    // restore sources
    if (img.dataset.srcset) img.setAttribute('srcset', img.dataset.srcset);
    if (img.dataset.src) img.setAttribute('src', img.dataset.src);
    img.decoding = 'async';
}

function pruneHiddenImages(root = document) {
    // All containers with skin picker images
    const containers = root.querySelectorAll('[data-skin-picker-container]');

    containers.forEach((container) => {
        // Determine active skin from container class
        let activeSkin = null;
        if (container.classList.contains('active-skin-dark')) activeSkin = 'dark';
        else if (container.classList.contains('active-skin-medium')) activeSkin = 'medium';
        else if (container.classList.contains('active-skin-light')) activeSkin = 'light';
        else if (container.classList.contains('active-skin-default')) activeSkin = 'default';

        // Process all skin picker images in this container
        const skinImages = container.querySelectorAll('.skinPickerImage');
        skinImages.forEach((skinImage) => {
            const imgs = skinImage.querySelectorAll('img');
            const imageSkin = skinImage.getAttribute('data-imageSkin');
            const active = imageSkin && imageSkin.includes(activeSkin);
            imgs.forEach((img) => active ? activateImg(img) : inertImg(img));
        });
    });

    // Do the same for product media blocks if they contain <img>
    const media = root.querySelectorAll('.product__media-item');
    media.forEach((block) => {
        const imgs = block.querySelectorAll('img');
        const active = block.classList.contains('is-active');
        imgs.forEach((img) => active ? activateImg(img) : inertImg(img));
    });
}
