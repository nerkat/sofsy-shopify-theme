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

if (!customElements.get('product-modal') && document.getElementById('main-product')) {

    customElements.define('product-modal', class ProductModal extends ModalDialog {
        constructor() {
            super();
            this.slider = null;
            // if screen width is bigger than 989px, reset 'transfrom' property of the image, on resieze & load
            // window.addEventListener('load', () => {
            //     if (window.innerWidth > 989) {
            //         this.querySelectorAll('.product-media-modal__content .carousel-cell img').forEach((element) => {
            //             element.style.transform = 'none';
            //         });
            //     }
            // });
            // window.addEventListener('resize', () => {
            //     if (window.innerWidth > 989) {
            //         this.querySelectorAll('.product-media-modal__content .carousel-cell img').forEach((element) => {
            //             element.style.transform = 'none';
            //         });
            //     }
            // });
        }

        init(el, index) {
            let showArrows = true;
            let destroy = true;

            if (el.dataset.showArrows === "false") {
                showArrows = false;
            }

            if (el.dataset.hasSingleSkinImg === "false") {
                destroy = false;
            }
            this.slider = new Splide(el, {
                pagination: false,
                drag: false,
                arrows: showArrows,
                destroy: destroy,
                start: index,
                type: 'loop',
                arrowPath: 'M1.24796 20.2188L0.466675 19.3713L8.90411 10.2188L0.466675 1.06625L1.24796 0.21875L10.4667 10.2188L1.24796 20.2188Z'
            })

            this.slider.on('ready', () => {
                this.initVideoSlide(el);
            });

            this.slider.on('mounted', () => {
                this.initVideoSlide(el);
            });

            this.slider.mount();

            this.querySelectorAll('.product-media-modal__content .carousel-cell img').forEach((element) => {
                if (window.innerWidth >= 1025) {
                    element.addEventListener('mousemove', getVerticalPositionPercentage);
                }
                // Drag handling for zoomed images disabled to allow native pinch/scroll
                // element.addEventListener('touchstart', handleTouchStart);
                // element.addEventListener('touchmove', scrollImageOnMobile);
                // element.addEventListener('touchend', handleTouchEnd);
                // element.addEventListener('touchcancel', handleTouchEnd);
            });
        }

        initVideoSlide(element) {
            element.querySelectorAll('.splide__slide.is-active').forEach(slide => {
                const videoOverlay = slide.querySelector('.video-overlay');
                videoOverlay?.addEventListener('click', () => {
                    this.hide();
                    const slideMediaId = slide.querySelector('deferred-media').getAttribute('data-media-id');
                    const mainGalleryVideoOpener = document.querySelector(`.product__media-toggle[data-media-id="${slideMediaId}"]`);

                    if (mainGalleryVideoOpener.classList.contains('--is-active')) {
                        mainGalleryVideoOpener.classList.remove('--is-active');
                    }
                });
            });
        }

        hide() {
            super.hide();
            this.slider.destroy()
            this.slider = null;
        }

        show(opener) {
            super.show(opener);
            this.showActiveMedia();
            this.scrollSlidesToCenter();
        }

        scrollSlidesToCenter() {
            this.querySelectorAll('.carousel-cell').forEach((element) => {
                element.scrollLeft = element.scrollWidth / 2 - element.clientWidth / 2;
            });
        }

        showActiveMedia() {
            this.querySelectorAll('.splide.active').forEach((element) => {
                element.classList.remove('active');
            })
            const activeMedia = this.querySelector(`[data-media-id="${this.openedBy.getAttribute("data-media-id")}"]`);
            if (activeMedia === null) return;
            const activeMediaTemplate = activeMedia.querySelector('template');
            const activeMediaContent = activeMediaTemplate ? activeMediaTemplate.content : null;
            const splideInstances = document.querySelectorAll('.product-media-modal__content.splide');

            // Prefer unified gallery if present
            const unifiedSlider = document.querySelector('.product-gallery');
            if (unifiedSlider) {
                const unifiedSlides = unifiedSlider.querySelectorAll('.splide__slide:not(.splide__slide--clone)');
                if (unifiedSlides.length > 1) {
                    activeProductGallerySlide = unifiedSlider.querySelector('.splide__slide.is-active');
                } else if (unifiedSlides.length === 1) {
                    activeProductGallerySlide = unifiedSlides[0];
                }
            } else {
                // Fallback to legacy split sliders
                const mobileSliders = document.querySelectorAll('.main-mobile-slider');
                const mainMobileSlider = Array.from(mobileSliders).find(el => isVisible(el));

                const desktopSliders = document.querySelectorAll('.sliderDesktop');
                const sliderComponentActive = Array.from(desktopSliders).find(el => isVisible(el));

                const allMobileSlides = mainMobileSlider?.querySelectorAll('.splide__slide') || [];

                if (window.innerWidth <= 988 && mainMobileSlider) {
                    if (allMobileSlides.length > 1) {
                        activeProductGallerySlide = mainMobileSlider.querySelector('.splide__slide.is-active');
                    } else if (allMobileSlides.length === 1) {
                        activeProductGallerySlide = allMobileSlides[0];
                    }
                } else if (sliderComponentActive) {
                    activeProductGallerySlide = sliderComponentActive.querySelector('.splide__slide.is-active');
                }
            }

            let activeMediaHTMLElement;
            if (activeProductGallerySlide.querySelector('video')) {
                activeMediaHTMLElement = 'video';
            } else if (activeProductGallerySlide.querySelector('img')) {
                activeMediaHTMLElement = 'img';
            }

            const targetMediaIdAttribute = activeProductGallerySlide.dataset.mediaId;
            const match = targetMediaIdAttribute.match(/\d+(?=\D*$)/);
            const targetMediaId = match ? match[0] : null;

            // Find the index of the target media ID in the carousel
            const carouselCells = document.querySelector(`.product-media-modal__dialog.--is-active ${activeMediaHTMLElement}[data-media-id="${targetMediaId}"]`).closest('.splide').querySelectorAll('.splide__slide:not(.splide__slide--clone)');

            let index = 0
            carouselCells.forEach((element, i) => {
                if (element.firstElementChild.dataset.mediaId == targetMediaId) {
                    index = i;
                }
            });

            // Initialize the slider with the index of the clicked image
            splideInstances.forEach((splideInstance) => {
                if (splideInstance) {
                    this.init(splideInstance, index);
                }
            });

            const container = this.querySelector('[role="document"]');
            container.scrollLeft = (activeMedia.width - container.clientWidth) / 2;

            if (activeMedia.nodeName == 'DEFERRED-MEDIA' && activeMediaContent && activeMediaContent.querySelector('.js-youtube'))
                activeMedia.loadContent();
        }
    });
}
