import {remove} from '@splidejs/splide/src/js/utils';
import {waitForElm} from './waitForElm.js';

function positionWishlistButton() {
    const wishlistButton = document.querySelector('.shopify-app-block wishlist-button-block')?.parentElement;
    if (!wishlistButton) {
        return;
    }

    const productImageGallery = document.querySelector('.product__media-wrapper');

    if (wishlistButton && productImageGallery) {
        productImageGallery.appendChild(wishlistButton);
    }
}

if (window.innerWidth < 990) {
    positionWishlistButton();

    document.addEventListener('colorSwatchChange', () => {
        setTimeout(() => {
            positionWishlistButton();
        }, 900);
    });
}

window.addEventListener('resize', () => {
    if (window.innerWidth < 990) {
        positionWishlistButton();
    }
});
// WISHLIST PAGE

// Function to get the wishlist product map from the page
const getWishlistProductMap = () => {
    const wishlistProductMapElement = document.querySelector('#wishlist-product-map');
    // If the element is not found, log an error and return an empty object
    if (!wishlistProductMapElement) {
        console.error('Wishlist product map not found');
        return {};
    }
    // Parse the JSON content of the element into an object and return it
    return JSON.parse(wishlistProductMapElement.textContent);
};

const getWishlistProductSize = (item) => {
    const sizeSwatchContainer = item.querySelector('.wk-option-swatches');
    sizeSwatchContainer.classList.add('hidden');

    const selectedSizeInput = sizeSwatchContainer.querySelector('input[type="radio"][checked]');

    if (!selectedSizeInput) {
        return;
    } else {
        return selectedSizeInput.value;
    }
};

// Function to update a single wishlist item
const updateWishlistItem = (item, wishlistProductMap) => {
    // Select the product title element
    const productTitleElement = item.querySelector('.wk-text-link');
    // If the element is not found, log an error and return
    if (!productTitleElement) {
        console.error('Product title element not found');
        return;
    }

    // Get the product title
    const productTitle = productTitleElement.textContent.trim();
    // Get the product details from the wishlist product map
    const productDetails = wishlistProductMap[productTitle];
    // If the product details are not found, log an error and return
    if (!productDetails) {
        console.error(`Product details not found for title: ${productTitle}`);
        return;
    }

    // Get the product variant title
    const productVariantTitle = productTitle.split(productDetails.product_parent_title)[1];
    // Create a new span element for the product variant subtext
    const productVariantSubtext = document.createElement('span');
    productVariantSubtext.classList.add('wk-product-subtext');
    productVariantSubtext.textContent = productVariantTitle;

    // create a new span element for the product color swatch
    const productColorSwatch = document.createElement('span');
    productColorSwatch.classList.add('wk-product-color-swatch');
    productColorSwatch.style.backgroundColor = productDetails.product_color_swatch;
    productVariantSubtext.appendChild(productColorSwatch);

    // Get the product size
    const productSize = getWishlistProductSize(item);
    // If the product size is found, create a new span element for the product size
    if (productSize) {
        const productSizeSpan = document.createElement('span');
        productSizeSpan.classList.add('wk-product-size');
        productSizeSpan.textContent = `Size ${productSize}`;
        productVariantSubtext.appendChild(productSizeSpan);
    }

    // Update the product title element text content to the product parent title
    productTitleElement.textContent = productDetails.product_parent_title;
    // Insert the product variant subtext span element after the product title element
    productTitleElement.insertAdjacentElement('afterend', productVariantSubtext);
};

const toggleWishlistCardOpacity = (wishlistCardEl) => {
    const wishlistCard = wishlistCardEl.querySelector('.wk-product-card');
    wishlistCard.classList.add('--active');

    const removeButton = wishlistCardEl.querySelector('remove-button button');
    let isManualTrigger = false;

    removeButton?.addEventListener('click', (event) => {
        if (isManualTrigger) {
            isManualTrigger = false;
            return;
        }
        event.preventDefault();
        event.stopPropagation();

        wishlistCard.classList.remove('--active');

        setTimeout(() => {
            isManualTrigger = true;

            removeButton.click();
        }, 300);
    });
};

const updateWishlistPageItems = () => {
    const wishlistPage = document.querySelector('wishlist-page');
    if (!wishlistPage) return;

    // Wait for the wishlist product card title elements to be available
    waitForElm('wishlist-product-card remove-button .wk-icon').then(() => {
        const wishlistProductMap = getWishlistProductMap();
        const wishlistPageItems = wishlistPage.querySelectorAll('wishlist-product-card');

        wishlistPageItems.forEach((item) => {
            updateWishlistItem(item, wishlistProductMap);

            toggleWishlistCardOpacity(item);
        });
    });
};

updateWishlistPageItems();

// When creating account after adding to wishlist, remove the return_to input
// This is to ensure the form is validated before submitting
const createAccountForm = document.querySelector('#create_customer');
if (createAccountForm) {
    waitForElm('#create_customer input[name="return_to"]').then(() => {
        const redirectInput = createAccountForm.querySelector('input[name="return_to"]');
        redirectInput?.remove();
    });
}
