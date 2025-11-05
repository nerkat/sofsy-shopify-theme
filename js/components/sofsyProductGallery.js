import Splide, { DEFAULTS } from '@splidejs/splide'
import '@splidejs/splide/css'

const initMobileGallery = () => {

    moveIndicatorTo();
    const elements = document.querySelectorAll('.main-mobile-slider');
    const defaultSliderIndex = window.sessionStorage.getItem('defaultSliderIndex') || 0
    let startIndex = parseInt(defaultSliderIndex, 10)

    elements.forEach(element => {
        let destroy = true;

        if (element.dataset.hasSingleSkinImg === "false") {
            destroy = false;
        }

        const slider = new Splide(element, {
            pagination: false,
            arrows: true,
            type: 'slide',
            destroy: destroy,
            start: startIndex,
            perPage: 1,
            drag: true,
            rewind: false,
            rewindByDrag: false,
            // Make touch drags less sensitive to avoid collisions with pinch gestures
            dragMinThreshold: { touch: 10, mouse: 0 },
            arrowPath: 'M1.24796 20.2188L0.466675 19.3713L8.90411 10.2188L0.466675 1.06625L1.24796 0.21875L10.4667 10.2188L1.24796 20.2188Z'
        })

        slider.on('ready', () => {
            const posters = element.querySelectorAll('.deferred-media__poster.loaded')
            posters.forEach(poster => {
                poster.classList.remove('loaded')
            })

            element.querySelectorAll('.splide__slide.is-active').forEach(el => {
                const video = el.querySelector('.deferred-media__poster')
                if (video !== null) {
                    window.dispatchEvent(new CustomEvent('videoPlay', { detail: { el: video } }))
                }
            })

            // get first thumb li in uk and add .selected class to it
            document.querySelectorAll('.thumbnail-list__item').forEach(thumbnail => {
                thumbnail.classList.remove('selected');
                if (thumbnail.dataset.mediaPosition == startIndex) {
                    thumbnail.classList.add('selected');
                    moveIndicatorTo(thumbnail);
                };
                thumbnail.addEventListener('click', (e) => {
                    //  for overflow slides; scroll to the thumbnail within its container
                    const thumbnailContainer = thumbnail.closest('.thumbnail-vertical-slider');
                    if (thumbnailContainer) {
                        const containerRect = thumbnailContainer.getBoundingClientRect();
                        const thumbnailRect = thumbnail.getBoundingClientRect();
                        const targetScrollLeft = thumbnailContainer.scrollLeft + (thumbnailRect.left - containerRect.left) - (containerRect.width / 2) + (thumbnailRect.width / 2);

                        // Clamp the target scroll position to valid bounds
                        const maxScrollLeft = thumbnailContainer.scrollWidth - thumbnailContainer.clientWidth;
                        const clampedTargetScrollLeft = Math.max(0, Math.min(targetScrollLeft, maxScrollLeft));

                        // Only animate if there's actually a meaningful distance to scroll
                        const currentScrollLeft = thumbnailContainer.scrollLeft;
                        const distance = clampedTargetScrollLeft - currentScrollLeft;

                        if (Math.abs(distance) < 5) {
                            // Already close enough, no need to scroll
                            return;
                        }

                        // Custom smooth scroll animation to avoid parent scrolling
                        const duration = 300; // milliseconds
                        const startTime = performance.now();

                        function animateScroll(currentTime) {
                            const elapsed = currentTime - startTime;
                            const progress = Math.min(elapsed / duration, 1);

                            // Easing function (ease-out)
                            const easeProgress = 1 - Math.pow(1 - progress, 3);

                            thumbnailContainer.scrollLeft = currentScrollLeft + (distance * easeProgress);

                            if (progress < 1) {
                                requestAnimationFrame(animateScroll);
                            }
                        }

                        requestAnimationFrame(animateScroll);
                    }
                });

            })


        })

        slider.on('moved', (newIndex) => {
            element.querySelectorAll('.splide__slide.is-active').forEach(el => {
                const video = el.querySelector('.deferred-media__poster')
                if (video !== null) {
                    window.dispatchEvent(new CustomEvent('videoPlay', { detail: { el: video } }))
                }
            })

            //add .selected to thumbnail
            const thumbnails = document.querySelectorAll('.thumbnail-list__item')
            thumbnails.forEach(thumbnail => {
                thumbnail.classList.remove('selected');
                if (thumbnail.dataset.mediaPosition == newIndex) {
                    thumbnail.classList.add('selected');
                    moveIndicatorTo(thumbnail);
                }
            });
        })

        document.addEventListener('skinPickerChange', () => {
            slider.refresh();
            slider.go(0);
        });

        window.addEventListener('thumbnailClicked', e => {
            if (slider.root.classList.contains('slider-active')) {
                slider.go(e.detail.index);
            }
        });


        slider.mount()

        // Disable slider dragging during multi-touch (pinch) and keep it off
        // until page scaling has settled to avoid twitch during pinch-out.
        const root = slider.root;
        let pinching = false;
        let scaleActive = false;
        let activeTouches = 0;
        let reenableTimer = null;
        const vv = window.visualViewport;

        const disableDrag = () => slider.Components?.Drag?.disable(true);
        const enableDrag = () => slider.Components?.Drag?.disable(false);

        function scheduleEnable() {
            clearTimeout(reenableTimer);
            reenableTimer = setTimeout(function tryEnable() {
                const scale = vv ? (vv.scale || 1) : 1;
                const scaleOk = Math.abs(scale - 1) < 0.01;
                if (!scaleActive && activeTouches <= 1 && scaleOk) {
                    enableDrag();
                    pinching = false;
                } else {
                    reenableTimer = setTimeout(tryEnable, 120);
                }
            }, 120);
        }

        function onTouchStartOrMove(e) {
            if (!e.touches) return;
            activeTouches = e.touches.length;
            if (activeTouches > 1) {
                pinching = true;
                disableDrag();
            }
        }

        function onTouchEndOrCancel(e) {
            activeTouches = e.touches ? e.touches.length : 0;
            if (pinching) {
                // Don’t immediately re-enable; wait for page scale to settle
                scheduleEnable();
            }
        }

        root.addEventListener('touchstart', onTouchStartOrMove, { passive: true });
        root.addEventListener('touchmove', onTouchStartOrMove, { passive: true });
        root.addEventListener('touchend', onTouchEndOrCancel, { passive: true });
        root.addEventListener('touchcancel', onTouchEndOrCancel, { passive: true });
        // iOS gesture events (Safari/Chrome on iOS)
        root.addEventListener('gesturestart', () => {
            scaleActive = true;
            pinching = true;
            disableDrag();
        }, { passive: true });
        root.addEventListener('gesturechange', (e) => {
            // keep disabled while scale deviates from 1
            scaleActive = Math.abs((e.scale || 1) - 1) > 0.02;
        }, { passive: true });
        root.addEventListener('gestureend', () => {
            scaleActive = false;
            scheduleEnable();
        }, { passive: true });
    })

    setTimeout(function () {
        const toggler = document.querySelector('.product-extra-infos__main h3');
        if (!toggler) return;
        const wrapper = toggler.closest('.product-extra-infos');
        const infosContainer = document.querySelector('.product-extra-infos__details');
        const html = document.querySelector('html');

        function showHideElements() {
            wrapper.classList.toggle('overlay-shown');
            infosContainer.classList.toggle('hidden');
            html.classList.toggle('overflow-hidden');
        }

        toggler.addEventListener('click', showHideElements)

        wrapper.addEventListener('click', function (event) {
            if (!event.target.closest('.product-extra-infos__details') && event.target != toggler) {
                showHideElements();
            }
        });
    }, 1500)

    // fire custome evnt 'mobileGalleryLoaded' when the mobile gallery is loaded
    document.dispatchEvent(new CustomEvent('mobileGalleryLoaded'));
}

function moveIndicatorTo(thumb) {
    if (!thumb) {
        // If no thumb is provided, find the first thumbnail
        const thumbs = document.querySelectorAll('.thumbnail-list__item');
        thumb = Array.from(thumbs).find(el => isVisible(el));
    }
    const scrollContainer = thumb.closest('.thumbnail-vertical-slider');
    const indicator = scrollContainer.querySelector('.thumb-indicator');

    const thumbRect = thumb.getBoundingClientRect();
    const containerRect = scrollContainer.getBoundingClientRect();

    const offsetLeft = thumbRect.left - containerRect.left + scrollContainer.scrollLeft;

    // Center the indicator to the thumb
    const centerOffset = offsetLeft + (thumb.offsetWidth / 2) - (indicator.offsetWidth / 2);

    indicator.style.transform = `translateX(${centerOffset}px)`;
}

const fadeInAnimation = () => {
    const gallery = document.querySelector('.product__media-wrapper');
    if (gallery) {
        gallery.classList.remove('no-opacity');
    }
}

const initDesktopGallery = () => {
    const elements = document.querySelectorAll('.sliderDesktop')

    elements.forEach(element => {
        const bar = element.querySelector('.pdp-slider-progress-bar')
        const defaultSliderIndex = window.sessionStorage.getItem('defaultSliderIndex') || 0
        const startIndex = parseInt(defaultSliderIndex, 10)
        const slider = new Splide(element, {
            type: 'slide',
            pagination: false,
            arrows: false,
            direction: 'ttb',
            wheel: true,
            height: '100svh',
            speed: 700,
            wheelSleep: 1000,
            easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
            start: startIndex,
        })

        slider.on('mounted move', (newIndex) => {
            const end = slider.Components.Controller.getEnd() + 1
            const rate = Math.min((slider.index + 1) / end, 1)
            bar.style.height = String(100 * rate) + '%'
            const newEl = element.querySelectorAll('.splide__slide')[newIndex]
            if (newEl) {
                const newElVideo = newEl.querySelector('video')
                if (newElVideo) {
                    newElVideo.play()
                }
            }

            const slideCount = element.querySelectorAll('li.splide__slide').length;

            // hide the progress bar if there is no scroll
            if (slideCount <= 1) {
                bar.parentElement.style.opacity = 0;
            } else {
                bar.parentElement.style.opacity = 1;
            }

            scrollToTop();
        })

        window.addEventListener('thumbnailClicked', e => {

            if (isVisible(slider.root)) {
                slider.go(e.detail.index)
            }
        })

        slider.mount()
    })

    setTimeout(fadeInAnimation, 300)
}

const scrollToTop = () => {
    // Get the current viewport position
    const viewPortPosition = window.scrollY;
    // if the viewport is not at the top and the user is scrolling the gallery,
    // scroll to the top of the page
    if (viewPortPosition > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

const initSliders = el => window.innerWidth < 989 ? initMobileGallery(el) : initDesktopGallery(el)

const initProductGallery = () => {
    // if id="main-product" not found, return
    if (!document.getElementById('main-product')) return;

    initSliders()
    document.addEventListener('sectionReloadFinished', () => initSliders())
}

const sofsyProductGallery = initProductGallery()

export default sofsyProductGallery

