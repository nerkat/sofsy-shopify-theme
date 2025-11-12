/* eslint-disable max-len */
/* eslint-disable require-jsdoc */
import Splide from '@splidejs/splide';
import '@splidejs/splide/css';

let lastTranslateY = 0;
let rafId = null;

function getVerticalPositionPercentage(event, amplificationFactor = 1.3) {
    // Get the target image element
    const img = event.target;

    // Get the height of the image and its parent container
    const imgHeight = img.offsetHeight;
    const containerHeight = img.parentElement.offsetHeight;

    // Calculate the excess height
    const excessHeight = Math.max(0, imgHeight - containerHeight);

    // Get the vertical position of the container's center
    const containerRect = img.parentElement.getBoundingClientRect();
    const containerCenterY = containerRect.top + (containerHeight / 2);

    // Calculate the vertical position of the mouse as a percentage of the container's height
    let verticalPositionPercent = ((event.clientY - containerCenterY) / containerHeight) * 100;

    // Invert the percentage to move the image up when the mouse is higher
    verticalPositionPercent = -verticalPositionPercent;

    // Calculate the initial translateY value
    let translateY = verticalPositionPercent / 100 * excessHeight;

    // Apply the amplification factor and ensure the translation is within bounds
    translateY *= amplificationFactor;
    // Expand the boundary by 1px to account for potential gaps
    translateY = Math.max(Math.min(translateY, (excessHeight / 2) - 1), -(excessHeight / 2) + 1);

    // Round translateY to the nearest pixel
    translateY = Math.round(translateY);

    // Only update the transform if translateY has changed
    if (translateY !== lastTranslateY) {
        lastTranslateY = translateY;

        // Cancel the previous animation frame if it exists
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
        }

        // Request a new animation frame
        rafId = requestAnimationFrame(() => {
            const debouncedTranslate = debounce((translateY) => {
                img.style.transform = `translateY(${translateY}px)`;
            }, 100);

            debouncedTranslate(translateY);
        });
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// function scrollImageOnMobile(event) {
//     event.preventDefault();
//     // Get the target image element
//     const img = event.target;

//     // Get the parent container element
//     const parentContainer = img.parentNode;

//     // Calculate the maximum scrollable values
//     const rect = img.getBoundingClientRect();
//     const scaledWidth = rect.width;
//     const scaledHeight = rect.height;

//     const maxScrollX = (scaledWidth - parentContainer.offsetWidth) / 2;
//     const maxScrollY = (scaledHeight - parentContainer.offsetHeight) / 2;

//     // Get the touch position coordinates
//     const touchX = event.touches[0].clientX;
//     const touchY = event.touches[0].clientY;

//     // Retrieve the stored drag data from the image's dataset
//     const lastTouchX = img.dataset.lastTouchX ? parseFloat(img.dataset.lastTouchX) : touchX;
//     const lastTouchY = img.dataset.lastTouchY ? parseFloat(img.dataset.lastTouchY) : touchY;
//     const transX = img.dataset.transX ? parseFloat(img.dataset.transX) : 0;
//     const transY = img.dataset.transY ? parseFloat(img.dataset.transY) : 0;
//     const scaleAmount = window.zoomLevel

//     // Calculate the scroll amounts based on touch movement and the stored drag data
//     let scrollX = transX + (touchX - lastTouchX);
//     let scrollY = transY + (touchY - lastTouchY);

//     if (scrollX < -maxScrollX) {
//         scrollX = -maxScrollX;
//     } else if (scrollX > maxScrollX) {
//         scrollX = maxScrollX;
//     }

//     if (scrollY < -maxScrollY) {
//         scrollY = -maxScrollY;
//     } else if (scrollY > maxScrollY) {
//         scrollY = maxScrollY;
//     }

//     // Apply the scroll amounts using transform: translate
//     img.style.transform = `translate3d(${scrollX}px, ${scrollY}px, 0px) scale(${scaleAmount})`;

//     // Store the updated drag data in the image's dataset
//     img.dataset.lastTouchX = touchX;
//     img.dataset.lastTouchY = touchY;
//     img.dataset.transX = scrollX;
//     img.dataset.transY = scrollY;
// }

function handleTouchStart(event) {
    // Get the target image element
    const img = event.target;
    // Store the initial touch position in the image's dataset
    img.dataset.lastTouchX = event.touches[0].clientX;
    img.dataset.lastTouchY = event.touches[0].clientY;
}

function handleTouchEnd(event) {
    // Get the target image element
    const img = event.target;

    // Remove the stored drag data when touch ends
    delete img.dataset.lastTouchX;
    delete img.dataset.lastTouchY;
}

