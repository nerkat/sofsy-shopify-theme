/* eslint-disable max-len */

/* eslint-disable require-jsdoc */
class SofsyProductDetail {
    constructor() {

        // if not product page - return
        if (!document.getElementById('json-variants')) return;

        this.initAll();

        window.addEventListener('load', () => {
            this.initAllLogic();
        });


    }

    initAllLogic() {

        // Initialize product media video observer (autoplay/pause on view)
        this.initProductGridVideoObserver();

        // if mobile, call 'SelectFirstTabOnMobile' method
        if (window.innerWidth <= 1024) {
            this.SelectFirstTabOnMobile();
        }

        this.scrollToTabs();
        // on 'cartChanged' event
        document.addEventListener('cartChanged', () => {
            this.updateProductQuantitySelector();
            window.initProductPriceProgression();
        });
        // on 'sizeChanged' event
        document.addEventListener('sizeChanged', () => {
            this.updateProductQuantitySelector();
            window.initProductPriceProgression();
        });

        this.reselectSizeAfterPageLoad();

        document.addEventListener('maxQtyEvent', (event) => {
            console.log(event)
            if (event.detail.type === 'plus') {
                if (event.detail.prevQty == event.detail.maxQty) {
                    this.displayInventoryMessage(event.detail.maxQty);
                }
            }
        });


        let _this = this;
        // on 'mobileGalleryLoaded'
        document.addEventListener('mobileGalleryLoaded', () => {
            _this.fadeAnimation(false);
        })


        window.addEventListener('scroll', this.handleStickyBuyButton);
        window.addEventListener('load', this.handleStickyBuyButton);
        window.addEventListener('resize', this.handleStickyBuyButton);

        document.addEventListener('sectionReloadFinished', () => {
            if (window.innerWidth <= 1024) {
                this.fixCssOnSwatchForIphone();
            };
            setTimeout(() => {
                this.handleStickyBuyButton();
            }, 10);
            // Re-init media wrapper aspect observer after dynamic section reloads
            this.initMediaWrapperAspectObserver();
            // Re-init product media video observer after dynamic section reloads
            this.initProductGridVideoObserver();
        });

        this.initReviewsIoRatings();
    }

    fixCssOnSwatchForIphone() {
        const el = document.querySelector('.color-swatch.--reset-list');
        el.style.setProperty('opacity', '0', 'important');
        el.style.setProperty('display', 'flex', 'important');
        el.offsetHeight;

        setTimeout(() => {
            el.style.setProperty('display', 'grid', 'important');
            el.style.setProperty('opacity', '1', 'important');
        }, 0);

    }

    handleStickyBuyButton = () => {
        const stickyButton = document.querySelector('.sticky-button-container');
        const realButton = document.querySelector('.product-form__submit_main');
        const realButtonRect = realButton.getBoundingClientRect();
        const buffer = 50; // px from bottom of screen before fading out

        if (realButtonRect.top < window.innerHeight - buffer) {
            stickyButton.style.opacity = 0;
            realButton.style.opacity = 1;
        } else {
            stickyButton.style.opacity = 1;
            realButton.style.opacity = 0;
        }
    }

    openQuanSizeSelectorPanel = (type) => {

        document.querySelector("body").classList.add('overflow-hidden-mobile');

        let bottomPanel = document.querySelector('.quan-size-selector .bottom-panel');
        if (type === 'sizeMode') {
            bottomPanel.classList.remove('quantityMode');
            bottomPanel.classList.add(type);
        }
        else if (type === 'quantityMode') {
            bottomPanel.classList.remove('sizeMode');
            bottomPanel.classList.add(type);
        }
        bottomPanel.classList.add('open');
    }

    fadeAnimation = (addClass) => {
        const gallery = document.querySelector('.product__media-wrapper');
        if (addClass) {
            gallery.classList.add('no-opacity');
        } else {
            setTimeout(() => {
                gallery.classList.remove('no-opacity');
            }, 300);
        }
    }

    initAll() {

        window.sessionStorage.getItem('defaultSliderIndex') !== null ? window.sessionStorage.removeItem('defaultSliderIndex') : null

        // Reveal the product gallery with fade animation
        const gallery = document.querySelector('.product__media-wrapper');
        if (gallery && gallery.classList.contains('no-opacity')) {
            gallery.classList.remove('no-opacity');
        }

        this.productInfoElm = [...document.querySelectorAll('.product__info-wrapper')];
        this.productInfoElm.forEach((el) => this.init(el));
        this.sizeOnHover();
        this.notifyMeButtonInit();
        this.notifyMeSendForm();
        this.swatchOnHover();
        this.mobileSizeMenu();
        // this.hideOnScroll();
        this.initIndulgenceNotice();
        this.initBottomPanel();
        this.scrollToTabs();
        this.openSizeGuideFromLink();
        // on window resize
        window.addEventListener('resize', () => {
            // set the scroll again to the active slide
            const unified = document.querySelector('.product-gallery');
            const activeRoot = unified || Array.from(document.querySelectorAll('.sliderDesktop')).find(el => isVisible(el));
            const item = activeRoot?.querySelector?.('.product__media-item.is-active');
            if (item) {
                item.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
        });

        this.activateMobileDetailsDrawer();

        document.addEventListener('sectionReloadFinished', () => {
            // reactivate details drawer on section reload
            this.activateMobileDetailsDrawer();
            // reinit size guide opener
            this.openSizeGuideFromLink();
        });

        this.updateProductQuantitySelector();

        // Initialize media wrapper aspect observer
        this.initMediaWrapperAspectObserver();

    }

    initReviewsIoRatings() {
        setTimeout(() => {
            document.body.classList.remove('pre-load');
            // init reviews after reloading the section
            eval(document.getElementById('reviewsScript')?.innerHTML);
        }, 500);
        setTimeout(function () {
            var _document$getElementC;
            // Init secondary reviews after reloading the section
            eval((_document$getElementC = document.getElementById('reviewsSecondaryScript')) === null || _document$getElementC === void 0 ? void 0 : _document$getElementC.innerHTML);
        }, 500);
        // Add rating snippet reinitialization
        setTimeout(function () {
            // Clear existing rating snippets and add fade-out class
            const ratingSnippets = document.querySelectorAll('.ruk_rating_snippet');
            ratingSnippets.forEach(snippet => {
                snippet.classList.add('no-opacity');
                snippet.innerHTML = '';
            });

            // Reinitialize rating snippet
            if (typeof ratingSnippet === 'function') {
                ratingSnippet("ruk_rating_snippet", {
                    store: "sofsy.com",
                    mode: "stars_only",
                    color: "#000000",
                    linebreak: false,
                    text: "Reviews",
                    singularText: "Review",
                    lang: "en",
                    usePolaris: false,
                    showEmptyStars: false,
                    removeBrackets: true
                });

                // Remove no-opacity class with the same timing
                setTimeout(() => {
                    ratingSnippets.forEach(snippet => {
                        snippet.classList.remove('no-opacity');
                    });

                    // Reinitialize click event for reviews scroll
                    const starsReviewsClickable = document.querySelector('.stars-reviews-clickable');

                    if (starsReviewsClickable) {
                        // Remove any existing click listeners to prevent duplicates
                        const newStarsReviewsClickable = starsReviewsClickable.cloneNode(true);
                        starsReviewsClickable.parentNode.replaceChild(newStarsReviewsClickable, starsReviewsClickable);

                        // Add new click listener
                        newStarsReviewsClickable.addEventListener('click', function (e) {

                            e.preventDefault();

                            if (window.innerWidth <= 1024) {
                                // get .reviews-accordion-content parent and add 'accordion-content--active' class
                                const reviewsAccordionToggle = document.querySelector('.reviews-accordion-content').parentElement.previousElementSibling;
                                // get pre-sibling anchor and add 'accordion-content--active' class
                                if (reviewsAccordionToggle && !reviewsAccordionToggle.classList.contains('active')) {
                                    reviewsAccordionToggle.click();
                                }

                                setTimeout(() => {
                                    reviewsAccordionToggle.scrollIntoView({ behavior: 'smooth' });
                                }, 350);
                            }
                            else {
                                document.querySelector('.modal-opener-reviews').click();
                            }
                        });
                    }
                }, 300);
            }
        }, 500);
    }

    // Toggle 'is-tall' based on media wrapper aspect ratio (< 2/3) using window resize
    initMediaWrapperAspectObserver = () => {

        try {
            // Clean up any previous observers/listeners (sections can be reloaded)
            if (this._mediaWrapperRO) {
                // legacy clean-up if previously using ResizeObserver
                try { this._mediaWrapperRO.disconnect(); } catch (_) { }
                this._mediaWrapperRO = null;
            }
            if (this._mediaWrapperResizeHandler) {
                window.removeEventListener('resize', this._mediaWrapperResizeHandler);
                this._mediaWrapperResizeHandler = null;
            }

            // Prefer the more specific selector when available
            const el = document.querySelector('.grid__item.product__media-wrapper') ||
                document.querySelector('.product__media-wrapper');

            if (!el) return;

            const check = () => {
                const rect = el.getBoundingClientRect();
                const width = rect?.width || 0;
                const height = rect?.height || 0;
                if (!width || !height) return;
                document.body.classList.toggle('is-tall', width / height < 2 / 3);
            };

            // Save and attach handler so we can remove it on subsequent inits
            this._mediaWrapperResizeHandler = () => {
                check();
            };
            window.addEventListener('resize', this._mediaWrapperResizeHandler);

            // Run once immediately
            check();
        } catch (e) {
            // Silently ignore to avoid breaking PDP
            console.warn('initMediaWrapperAspectObserver error:', e);
        }
    }

    // Observe product media videos and play/pause based on viewport visibility
    initProductGridVideoObserver = () => {
        try {
            // Clean up any previous observer
            if (this._videoIO) {
                try { this._videoIO.disconnect(); } catch (_) { }
                this._videoIO = null;
            }

            const videos = document.querySelectorAll('.product-media-video video');
            if (!videos || !videos.length) return;

            const observerOptions = {
                root: null,
                rootMargin: '200px 0px',
                threshold: [0, 0.25, 0.5, 1]
            };

            const onIntersect = (entries) => {
                entries.forEach((entry) => {
                    const vid = entry.target;
                    if (!vid) return;
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
                        const playPromise = vid.play();
                        if (playPromise && typeof playPromise.catch === 'function') {
                            playPromise.catch(() => { });
                        }
                    } else {
                        try { vid.pause(); } catch (_) { }
                    }
                });
            };

            this._videoIO = new IntersectionObserver(onIntersect, observerOptions);

            videos.forEach((vid) => {
                try { vid.setAttribute('muted', ''); vid.muted = true; } catch (_) { }
                try { vid.setAttribute('playsinline', ''); vid.playsInline = true; } catch (_) { }
                try { vid.setAttribute('preload', 'none'); } catch (_) { }

                // Avoid double-binding on section reload
                if (!vid.dataset.ioStyled) {
                    try {
                        const wrapper = vid.closest('.product-media-video');
                        if (wrapper) {
                            const cs = getComputedStyle(wrapper);
                            if (cs.position === 'static') wrapper.style.position = 'relative';
                        }

                        const poster = vid.getAttribute('poster');
                        if (poster && wrapper && !wrapper.querySelector('.js-video-poster-overlay')) {
                            // Create an overlay using the poster that will fade OUT once video can play
                            const overlay = document.createElement('div');
                            overlay.className = 'js-video-poster-overlay';
                            overlay.style.position = 'absolute';
                            overlay.style.top = '0';
                            overlay.style.right = '0';
                            overlay.style.bottom = '0';
                            overlay.style.left = '0';
                            overlay.style.backgroundImage = `url("${poster}")`;
                            overlay.style.backgroundSize = 'cover';
                            overlay.style.backgroundPosition = 'center';
                            overlay.style.backgroundRepeat = 'no-repeat';
                            overlay.style.transition = 'opacity .25s ease';
                            overlay.style.opacity = '1';
                            overlay.style.display = 'block';
                            overlay.style.pointerEvents = 'none';
                            overlay.style.zIndex = '1';
                            wrapper.appendChild(overlay);

                            const fadeOut = () => {
                                overlay.style.opacity = '0';
                                overlay.addEventListener('transitionend', () => {
                                    try { overlay.remove(); } catch (_) {}
                                }, { once: true });
                            };
                            // Fade when ready/playing
                            vid.addEventListener('playing', fadeOut, { once: true });
                            vid.addEventListener('canplay', fadeOut, { once: true });
                        } else {
                            // Fallback: if no poster, prevent blank flicker by fading IN the video itself
                            const existingTransition = getComputedStyle(vid).transition || '';
                            if (!existingTransition.includes('opacity')) {
                                vid.style.transition = (existingTransition ? existingTransition + ', ' : '') + 'opacity .2s ease';
                            }
                            vid.style.opacity = '0';
                            const reveal = () => { vid.style.opacity = '1'; };
                            vid.addEventListener('canplay', reveal, { once: true });
                            vid.addEventListener('loadeddata', reveal, { once: true });
                        }

                        vid.dataset.ioStyled = '1';
                    } catch (_) { }
                }

                // Ensure initial state matches visibility (pause by default)
                try { vid.pause(); } catch (_) { }
                this._videoIO.observe(vid);
            });
        } catch (e) {
            // Silently ignore to avoid breaking PDP
            console.warn('initProductGridVideoObserver error:', e);
        }
    }

    init() {

        let activeSkinType = localStorage.getItem('activeSkin');

        // Convert skin type into number, so its easier to use it with for loops in liquid for showing Skin Type related information

        const skinTypeList = ['dark', 'medium', 'light'];

        skinTypeList.forEach((item, index) => {
            if (activeSkinType !== 'default' && activeSkinType === item) {
                activeSkinType = index;
            } else if (activeSkinType === 'default') {
                activeSkinType = 'default';
            }
        });


        const thumbnailAction = () => {
            document.querySelectorAll('.thumbnail-vertical-slider .thumbnail').forEach(item => {
                item.addEventListener('click', (e) => {
                    window.dispatchEvent(
                        new CustomEvent("thumbnailClicked", {
                            bubbles: true,
                            detail: { index: Number(item.parentElement.getAttribute('data-media-position')) }
                        })
                    );
                });
            });
        };

        // Show only information based on skinType

        const toggleInfoBasedOnSkinType = (activeSkinType) => {
            // Convert skin type into number, so its easier to use it with for loops in liquid for showing Skin Type related information

            var skinTypeList = ['dark', 'medium', 'light'];
            skinTypeList.forEach(function (item, index) {
                if (activeSkinType !== 'default' && activeSkinType === item) {
                    activeSkinType = index;
                } else if (activeSkinType === 'default') {
                    activeSkinType = 'default';
                }
            });

            const items = document.querySelectorAll('[data-skin-type]');
            const activeItems = document.querySelectorAll('[data-skin-type="' + activeSkinType + '"]');

            items.forEach((item, index) => {
                item.classList.add('hidden');
            });

            activeItems.forEach((item, index) => {
                item.classList.remove('hidden');
            });
        };

        // Filter skin Images

        const filterSkinImages = (activeSkin) => {
            const allImages = document.querySelectorAll('.skinPickerImage');
            allImages.forEach((image) => {
                const skins = image.getAttribute('data-imageSkin').split('|');
                if (activeSkin == 'all') {
                    if (image.classList.contains('skinPickerImage_card')) {
                        if (image.classList.contains('skinPickerImage_card--default')) image.classList.add('--skinpicker-image-visible');
                    } else image.classList.add('--skinpicker-image-visible');
                } else if (skins.includes(activeSkin)) image.classList.add('--skinpicker-image-visible');
                else image.classList.remove('--skinpicker-image-visible');
            });
        };

        // Show product information based on selected product size

        const toggleInfoBasedOnProductSize = (sizeIndex) => {
            const activeSize = {
                name: '',
                index: '',
            };
            const dataElement = document.getElementById('json-variants')
            if (dataElement === null) return
            const data = JSON.parse(dataElement.textContent);

            // Get active Variant from URL

            const queryString = window.location.search;
            const urlParams = new URLSearchParams(queryString);
            const activeVariant = urlParams.get('variant');

            if (activeVariant != null) {
                // Match active Variant with the list of variants and get active Size

                let matchedVariantIndex = '';

                const matchedVariant = data.find(function ({ id }, index) {
                    return id == activeVariant;
                });

                matchedVariantIndex = data.findIndex(({ id }) => {
                    return id == activeVariant;
                });

                if (matchedVariant) {
                    activeSize.name = matchedVariant.option1;
                }

                // Get passed index via click or from Variant match
                if (sizeIndex != null) {
                    activeSize.index = sizeIndex;
                } else {
                    activeSize.index = matchedVariantIndex;
                }
            } else {
                // Or get default size istead
                activeSize.name = data[0].option1;
                activeSize.index = 0;
            }

            // Toggle content based on selected size

            const submitButton = document.querySelector('.product-form__submit:not(.notify-me-button)');
            const notifyMeButton = document.querySelector('.notify-me-button');


            // if screen size is larger than 988px (only relavent for desktop UI)
            if (window.innerWidth > 988) {
                if (sizeIndex != null) {
                    if (data[sizeIndex].available) {
                        submitButton.removeAttribute('disabled');
                        notifyMeButton.classList.add('hidden');
                    }
                    else {
                        submitButton.setAttribute('disabled', 'disabled');
                        notifyMeButton.classList.remove('hidden');
                    }
                }
            }
        };

        // Run functions on size Change

        const toggleInfoBasedOnProductSizeListeners = (sizeIndex) => {
            const sizeButton = document.querySelectorAll('[data-size]');

            sizeButton.forEach((item, index) => {
                item.addEventListener('click', (event) => {
                    document.body.classList.remove('body-fixed');
                    toggleInfoBasedOnProductSize(index);
                });
            });
        };

        toggleInfoBasedOnSkinType(activeSkinType);
        toggleInfoBasedOnProductSize();
        toggleInfoBasedOnProductSizeListeners();
        thumbnailAction();


        // Get siblings

        const getSiblings = (elem) => {
            // Setup siblings array and get the first sibling
            const siblings = [];
            let sibling = elem.parentNode.firstChild;

            // Loop through each sibling and push to the array
            while (sibling) {
                if (sibling.nodeType === 1 && sibling !== elem) {
                    siblings.push(sibling);
                }
                sibling = sibling.nextSibling;
            }

            return siblings;
        };

        // Size guide chart tabs

        // Toggle tables

        const toggleVisibility = (targetId) => {
            const targetElement = document.querySelectorAll('.' + targetId);

            targetElement.forEach((item, index) => {
                item.classList.toggle('--active');
            });
        };

        const initTabs = () => {
            const tabItems = document.querySelectorAll('[data-toggle-table]');

            tabItems.forEach((item, index) => {
                item.addEventListener('click', (event) => {
                    event.preventDefault();

                    // Toggle active class for clicked element
                    const siblings = getSiblings(item);

                    siblings.forEach((item, index) => {
                        item.classList.remove('--active');
                    });

                    item.classList.add('--active');

                    // Get target class from data attribute

                    const targetElement = event.target.dataset.toggleTable;

                    // Toggle it

                    toggleVisibility(targetElement);
                });
            });
        };

        initTabs();



        const changeUrl = (pageUrl) => {
            const newURL = window.location.origin + pageUrl;
            window.history.pushState({}, '', newURL);
        };

        const reloadSections = async (pageUrl) => {
            const sectionsToReload = document.querySelectorAll('[data-reload-with-section-api="true"]');


            let sectionIds = '';

            sectionsToReload.forEach((item, index) => {
                if (index == 0) {
                    sectionIds = item.dataset.section;
                } else {
                    sectionIds = sectionIds + ',' + item.dataset.section;
                }
            });

            function handleResponse() {

                let itemsProcessed = 0;
                localStorage.setItem('selectedSize', '');
                document.querySelectorAll('variant-radios input').forEach((item, index) => {
                    if (item.checked) {
                        localStorage.setItem('selectedSize', item.value);
                    }
                });

                // Find the element with the tag <product-modal>
                const productModals = document.querySelectorAll('product-modal');

                // Check if the element exists
                for (const productModal of productModals) {
                    // Remove the element from its parent node
                    productModal.parentNode.removeChild(productModal);
                }

                sectionsToReload.forEach((item, index, array) => {

                    let element = document.querySelector('#shopify-section-' + item.dataset.section);

                    let newContent = document.createElement('div');

                    const thisSection = JSON.parse(request.responseText);

                    newContent.innerHTML = thisSection[item.dataset.section];
                    newContent = newContent.querySelector('#shopify-section-' + item.dataset.section);


                    element.parentNode.replaceChild(newContent, element);

                    itemsProcessed++;

                    if (itemsProcessed === array.length) {

                        const activeSkinType = localStorage.getItem('activeSkin');

                        changeUrl(pageUrl);
                        filterSkinImages(activeSkinType);

                        toggleInfoBasedOnSkinType(activeSkinType);
                        toggleInfoBasedOnProductSize();
                        toggleInfoBasedOnProductSizeListeners();
                        thumbnailAction();

                        // Remove and add script files

                        const scripts = document.querySelectorAll('.script-reload');

                        scripts.forEach((item, index) => {
                            const elemSrc = item.getAttribute('src');

                            item.setAttribute('src', '');
                            item.setAttribute('src', (elemSrc + 'B'));
                        });
                    }
                });

                window.initProductPriceProgression();


                document.dispatchEvent(new Event('colorSwatchChange'));
                document.dispatchEvent(new Event('sectionReloadFinished'));

                const selectedIndex = this.reselectSizeAfterLoad();

                toggleInfoBasedOnProductSize(selectedIndex);

                this.swatchOnHover();

                this.mobileSizeMenu();

                this.sizeOnHover();

                this.notifyMeButtonInit();
                this.notifyMeSendForm();
                this.scrollToTabs();
                // this.hideOnScroll();
                this.initIndulgenceNotice();
                this.initBottomPanel();

                initTabs();


                let slideToShow;

                const unified = document.querySelector('.product-gallery');
                if (unified) {
                    slideToShow = unified.querySelector('.splide__slide.is-active img') || unified.querySelector('.splide__slide img');
                } else {
                    if (window.innerWidth <= 1024) {
                        const mobileSliders = document.querySelectorAll('.main-mobile-slider');
                        const mainMobileSlider = Array.from(mobileSliders).find(el => isVisible(el));
                        slideToShow = mainMobileSlider?.querySelector('.splide__slide.is-active img') || document.querySelector('.main-mobile-slider .splide__slide.is-active img');
                    }
                    else {
                        const desktopSliders = document.querySelectorAll('.sliderDesktop');
                        const sliderComponentActive = Array.from(desktopSliders).find(el => isVisible(el));
                        slideToShow = sliderComponentActive?.querySelector('.splide__slide.is-active img');
                    }
                }


                if (slideToShow) {
                    slideToShow.addEventListener('load', function () {
                        if (slideToShow.complete) {
                            // this.fadeAnimation(false);
                        }
                    })
                }


                window.initProdcutPageSwatches();

                this.initReviewsIoRatings();
            }


            const request = new XMLHttpRequest();
            document.body.classList.add('pre-load');
            request.onload = handleResponse.bind(this, request);
            request.open('GET', window.location.origin + pageUrl + '&sections=' + sectionIds, true);
            request.send();

        };

        // Get section on color swatch click

        let _this = this;

        document.addEventListener('click', function (event) {
            if (!event.target.matches('.color-swatch__item a')) return;
            const pageUrl = event.target.dataset.productUrl;

            event.preventDefault();

            let activeSlider = document.querySelector('.product-gallery');
            if (!activeSlider) {
                if (window.innerWidth >= 989) {
                    const desktopSliders = document.querySelectorAll('.sliderDesktop');
                    activeSlider = Array.from(desktopSliders).find(el => isVisible(el));
                } else {
                    const mobileSliders = document.querySelectorAll('.main-mobile-slider');
                    activeSlider = Array.from(mobileSliders).find(el => isVisible(el));
                }
            }

            let slides = activeSlider.querySelectorAll('.splide__slide:not(.splide__slide--clone)'),
                activeElementIndex;

            slides.forEach((element, index) => {
                if (element.classList.contains('is-active')) {
                    activeElementIndex = index;
                }
            });


            window.sessionStorage.setItem('defaultSliderIndex', activeElementIndex)

            _this.fadeAnimation(true);
            reloadSections(pageUrl);

            // custom event colorSwatchChange
            document.dispatchEvent(new CustomEvent('colorSwatchChange'));
        }, false);


        // register to 'skinPickerChange' event

        document.addEventListener('skinPickerChange', () => {
            // TODO: return when skin picker is back
            // this.fadeAnimation(false);

            let activeSkinType = localStorage.getItem('activeSkin');

            // Convert skin type into number, so its easier to use it with for loops in liquid for showing Skin Type related information

            const skinTypeList = ['dark', 'medium', 'light'];

            skinTypeList.forEach((item, index) => {
                if (activeSkinType !== 'default' && activeSkinType === item) {
                    activeSkinType = index;
                } else if (activeSkinType === 'default') {
                    activeSkinType = 'default';
                }
            });

            toggleInfoBasedOnSkinType(activeSkinType);
        });

        document.body.addEventListener('click', function (event) {
            const targetElement = event.target;
            const notifyMePopup = document.querySelector('.klaviyo-back-in-stock-form');
            const html = document.querySelector('html');
            if (notifyMePopup) {
                if (!targetElement.closest('.klaviyo-back-in-stock-form .body') && !targetElement.closest('.notify-me-button')) {
                    notifyMePopup.classList.remove('--active');

                    if (targetElement.classList.contains('icon-close') && html.classList.contains('overflow-hidden')) {
                        html.classList.remove('overflow-hidden');
                    }
                }
            }
        });
    }

    activateMobileDetailsDrawer() {
        // activate Details drawer on page load
        if (window.innerWidth <= 988) {
            document.querySelectorAll('#PopupModal-productDrawer').forEach((modal, index) => {
                // add active class to the first tab
                if (index == 0) {
                    modal.setAttribute('open', '');
                    modal.querySelector('.product-popup-modal__content').classList.add('--is-active');
                }
            });
        }
    }

    initIndulgenceNotice() {
        var _this = this;
        this.indulgenceIcon = document.querySelector('.pp-indulgence-total__icon');
        this.indulgenceInfo = document.querySelector('.pp-indulgence-info');

        if (!this.indulgenceIcon || !this.indulgenceInfo) {
            return;
        }

        var isAnimating = false;

        var handleInteraction = function () {
            if (isAnimating) return;
            isAnimating = true;

            _this.indulgenceInfo.classList.remove('fade-out');
            _this.indulgenceInfo.classList.add('fade-in');

            setTimeout(function () {
                _this.indulgenceInfo.classList.remove('fade-in');
                _this.indulgenceInfo.classList.add('fade-out');
                isAnimating = false;
            }, 3000);
        };

        this.indulgenceIcon.addEventListener("mouseenter", handleInteraction);
        this.indulgenceIcon.addEventListener("touchstart", handleInteraction);

    }



    initBottomPanel() {
        let quantityDropDown = document.querySelector('.drop-selector-quantity');
        let sizeDropDown = document.querySelector('.drop-selector-size');
        let backdrop = document.querySelector('.quan-size-selector .panel-backdrop');
        let sizeRadios = document.querySelectorAll('.size-selector input');
        let sizeLabel = document.querySelectorAll('.size-selector label');
        let quantityRadios = document.querySelectorAll('.quantity-selector input');
        let quantityInput = document.querySelector(".quantity__input");
        let productForm = document.querySelector("product-form");
        let productFormButtons = document.querySelectorAll(".product-form__buttons");

        productFormButtons.forEach((productFormButton, index) => {
            productFormButton.addEventListener('click', (e) => {
                let button = productFormButton.querySelector('.product-form__submit');
                if (button.hasAttribute('disabled')) {
                    this.openQuanSizeSelectorPanel('sizeMode');
                }
            });
        });

        sizeLabel.forEach((label, index) => {
            label.addEventListener('click', (e) => {
                if (e.target.classList.contains('product-unavailable__label-mobile')) {
                    this.outOfStockTriggerMobile(label);
                }
            });
        });

        sizeDropDown.addEventListener('click', (e) => {
            this.openQuanSizeSelectorPanel('sizeMode');
            e.stopPropagation();
            e.preventDefault();
        });

        quantityDropDown.addEventListener('click', (e) => {
            this.openQuanSizeSelectorPanel('quantityMode');
            e.stopPropagation();
            e.preventDefault();
        });

        sizeRadios.forEach((radio, index) => {
            radio.addEventListener('change', (e) => {

                this.initMiniSizeInfo();
                sizeDropDown.querySelector('span').innerHTML = e.target.value;

                // switch buy button text
                document.querySelectorAll('button.product-form__submit .select-size-overlay').forEach((item) => {
                    item.style.opacity = 0;
                });
                document.querySelectorAll('button.product-form__submit .sofsy-add-to-cart__price').forEach((item) => {
                    item.style.opacity = 1;
                });
                document.querySelectorAll('button.product-form__submit').forEach((item) => {
                    // remove disabled attribute
                    item.removeAttribute('disabled');
                });

                this.updateProductQuantitySelector();

                // set from id to variant id
                productForm.dataset.id = e.target.dataset.variantId;

            });
        });

        quantityRadios.forEach((radio, index) => {
            radio.addEventListener('change', (e) => {
                quantityDropDown.querySelector('.drop-selector-quantity-pairs').innerHTML = e.target.dataset.title;
                quantityDropDown.querySelector('.drop-selector-quantity-price').innerHTML = e.target.dataset.price;
                quantityInput.value = e.target.value;
            });
        });

        backdrop.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            document.querySelector('.bottom-panel').classList.remove('open');
            document.querySelector("body").classList.remove('overflow-hidden-mobile');

        });
    }

    initMiniSizeInfo() {
        const items = document.querySelectorAll('[data-size-id]');
        let selected = document.querySelector('variant-radios input:checked')?.value || document.querySelector('.bottom-panel .size-selector input:checked')?.value;
        items.forEach((item, index) => {
            item.classList.add('hidden');
            if (item.dataset.sizeId == selected) {
                item.classList.remove('hidden');
            }
        });
    }

    reselectSizeAfterPageLoad() {

        const queryString = window.location.search;
        const urlParams = new URLSearchParams(queryString);
        const activeVariantId = urlParams.get('variant');

        document.querySelectorAll('variant-radios input').forEach((item, index) => {
            // Only change selection and dispatch change if the target is not already selected
            if (activeVariantId && item.dataset.variantId == activeVariantId && !item.checked) {
                item.checked = true;
                var event = new Event('change', {
                    bubbles: true,
                    cancelable: true
                });

                item.dispatchEvent(event);
                this.initMiniSizeInfo();
            }

        });
    }

    reselectSizeAfterLoad = () => {
        let selectedSize = localStorage.getItem('selectedSize');
        let selectedIndex = null;
        document.querySelectorAll('variant-radios input').forEach((item, index) => {
            if (item.value == selectedSize) {
                item.checked = true;
                var event = new Event('change', {
                    bubbles: true,
                    cancelable: true
                });
                item.dispatchEvent(event);
                this.initMiniSizeInfo();
                selectedIndex = index;
            }
        });
        return selectedIndex;
    }

    sizeOnHover = () => {
        const self = this;
        document.querySelectorAll('variant-radios label').forEach((item, index) => {
            item.addEventListener('mouseover', function (e) {
                const items = document.querySelectorAll('[data-size-id]');
                items.forEach((item, index) => {
                    item.classList.add('hidden');
                    if (item.dataset.sizeId == e.target.dataset.size || item.dataset.sizeId == e.target.parentElement.dataset.size) {
                        item.classList.remove('hidden');
                    }
                });
            });
            item.addEventListener('mouseout', function (e) {
                self.initMiniSizeInfo();
            });
        });
    }

    swatchOnHover = () => {
        document.querySelectorAll('.color-swatch__item a').forEach((item, index) => {
            item.addEventListener('mouseover', function (e) {
                const items = document.querySelectorAll('.color-swatch-wrapper .color-swatch__label');
                items.forEach((item, index) => {
                    item.classList.add('hidden');
                    if (item.innerHTML.trim() == e.target.innerHTML.trim()) {
                        item.classList.remove('hidden');
                    }
                });
            });
            item.addEventListener('mouseout', function (e) {
                const items = document.querySelectorAll('.color-swatch-wrapper .color-swatch__label');
                items.forEach((item, index) => {
                    item.classList.add('hidden');
                    if (item.classList.contains('--active')) {
                        item.classList.remove('hidden');
                    }
                });
            });
        });
    }

    outOfStockTrigger = button => {
        // Find the main popup modal, the tabs and the close button
        const popupModal = document.querySelector('#PopupModal-productDrawer');
        const modalContentTabs = document.querySelectorAll('.modal-tab-content');
        const closeButton = document.querySelector('#ModalClose-productDrawer');

        modalContentTabs.forEach(tab => {
            // If the tab is not the notification modal, remove the active class
            if (!tab.classList.contains('notify-me-modal')) {
                tab.classList.remove('--is-active');
                popupModal.classList.remove('--is-notify');
            } else {
                // Show the notification modal tab and the popup modal
                tab.classList.add('--is-active');
                popupModal.setAttribute('open', '');
                popupModal.classList.add('--is-active');
                popupModal.classList.add('--is-notify');
                popupModal.querySelector('.product-popup-modal__content').classList.add('--is-active');
                popupModal.style.zIndex = '99999999999';
                // Set the size in the notification modal
                tab.querySelector('.oos-size').innerText = button.dataset.size;
                // Prevent scrolling on the body
            }
        });

        // Dispatch an event to reset notify me form when the popup is opened
        document.dispatchEvent(new Event('desktopNotifyMeOpened'));

        closeButton.addEventListener('click', () => {
            // Reset the popup modal and notification modal
            popupModal.classList.remove('--is-active');
            setTimeout(() => {
                popupModal.style.zIndex = null;
                popupModal.classList.remove('--is-notify');
            }, 500);
        });
    }

    outOfStockTriggerMobile = button => {
        // Find the main popup modal, the tabs and the close button
        const popupModal = document.querySelector('#PopupModal-productDrawer-mobile-notify');
        const modalContentTab = popupModal.querySelector('.modal-tab-content');
        const closeButton = popupModal.querySelector('#ModalClose-productDrawer-mobile-notify');

        // Show the notification modal tab and the popup modal
        modalContentTab.classList.add('--is-active');
        popupModal.setAttribute('open', '');
        popupModal.classList.add('--is-active');
        popupModal.classList.add('--is-notify');
        popupModal.querySelector('.product-popup-modal__content').classList.add('--is-active');
        popupModal.style.zIndex = '9999999999';
        // Set the size in the notification modal
        modalContentTab.querySelector('.oos-size').innerText = button.dataset.size;

        // Dispatch an event to reset notify me form when the popup is opened
        document.dispatchEvent(new Event('mobileNotifyMeOpened'));

        closeButton.addEventListener('click', () => {
            // Reset the popup modal and notification modal
            popupModal.classList.remove('--is-active');
            setTimeout(() => {
                popupModal.style.zIndex = null;
                popupModal.classList.remove('--is-notify');
            }, 500);
        });
    }

    mobileSizeMenu = () => {
        const sizeSelectorBtn = document.querySelector('#size-selector-menu');
        const sizeSelectorBtnOverlay = sizeSelectorBtn?.querySelector('.select-size-overlay');
        const atcBtnText = sizeSelectorBtn?.querySelector('.sofsy-add-to-cart__price')
        const sizeMenu = document.querySelector('.size-selector-menu');
        const sizeMenuContent = document.querySelector('.size-selector-menu .menu-content');
        const variants = document.querySelectorAll('.variants-item');

        const variantDataJson = JSON.parse(document.getElementById('json-variants').textContent);

        if (sizeSelectorBtn) {
            sizeSelectorBtn.addEventListener('click', function () {
                // get current value of quantity input
                const quantityInputValue = document.querySelector('quantity-input input').value;
                // loop thru the variants
                variants.forEach(variant => {
                    const variantId = parseInt(variant.dataset.id);
                    // get all variant data from the JSON object
                    const variantData = variantDataJson.find(variant => variant.id === variantId);
                    const inventoryQuantity = variantData.inventory_quantity;
                    const availabilityMsg = variant.querySelector('.variant-availability-msg-mobile');

                    // if the variant is out of stock, return
                    if (!availabilityMsg) return;

                    if (!availabilityMsg.classList.contains('visibility-hidden')) {
                        availabilityMsg.classList.add('visibility-hidden');
                    };

                    // check if the variant is already in the cart
                    const cartItems = document.querySelectorAll('.cart-item');
                    let matchingVariant = null;
                    cartItems.forEach(cartItem => {
                        const cartItemId = parseInt(cartItem.dataset.cartitemId);
                        if (cartItemId === variantId) {
                            matchingVariant = cartItem;
                        }
                    });

                    let availability = inventoryQuantity;

                    // if the variant is in the cart, calculate the availability
                    if (matchingVariant) {
                        const cartItemQuantity = parseInt(matchingVariant.querySelector('.quantity-select').value);
                        availability = inventoryQuantity - cartItemQuantity;
                    }

                    // update the availability message with the new availability
                    availabilityMsg.querySelector('.item-count').innerText = availability;

                    if (availability === 0) {
                        variant.classList.add('unavailable');
                    }

                    // if the quantity input is greater than the availability, show the message
                    if (availability < quantityInputValue) {
                        availabilityMsg.classList.remove('visibility-hidden');
                    }
                });
                if (sizeMenu.classList.contains('active')) {
                    document.body.classList.remove("body-fixed");
                    document.querySelector("body").classList.remove('overflow-hidden-mobile');
                    sizeSelectorBtnOverlay.style.opacity = 0;
                    atcBtnText.style.opacity = 1;
                    sizeMenuContent.classList.remove("active");
                    setTimeout(() => {
                        sizeMenu.classList.remove('active');
                    }, 500);
                } else {
                    document.body.classList.remove("body-fixed");
                    document.querySelector("body").classList.add('overflow-hidden-mobile');
                    sizeSelectorBtnOverlay.style.opacity = 1;
                    atcBtnText.style.opacity = 0;
                    sizeMenu.classList.add('active');
                    sizeMenuContent.classList.add("active");
                }

                // on open variant drawer - scroll up
                const variantsLists =
                    document.getElementsByClassName("variants-list");
                for (const variantList of variantsLists) {
                    variantList.scrollTo({
                        top: 0,
                        behavior: "smooth",
                    });
                }
            });

            // click on size chooser overlay
            document.querySelector('.size-selector-menu').addEventListener('click', function () {
                if (sizeMenu.classList.contains('active')) {
                    document.querySelector("body").classList.remove('overflow-hidden-mobile');
                    sizeSelectorBtnOverlay.style.opacity = 0;
                    atcBtnText.style.opacity = 1;
                    sizeMenuContent.classList.remove('active');
                    document.body.classList.remove('body-fixed');
                    setTimeout(() => {
                        sizeMenu.classList.remove("active");
                    }, 500);
                } else {
                    document.querySelector("body").classList.add('overflow-hidden-mobile');
                    sizeMenu.classList.add('active');
                    document.body.classList.add('body-fixed');
                    setTimeout(() => {
                        sizeMenuContent.classList.remove("active");
                    }, 500);
                }
            });

            document.querySelectorAll('.notify-me-button').forEach(btn => {
                btn.addEventListener('click', function () {
                    sizeSelectorBtnOverlay.style.opacity = 0;
                    atcBtnText.style.opacity = 1;
                });
            });

            document.querySelector('.menu-content').addEventListener('click', function (e) {
                e.stopPropagation();
                e.preventDefault();
            });

            const cartItems = document.querySelector("cart-items");

            variants.forEach(variant => {
                variant.addEventListener('click', () => {
                    if (variant.classList.contains('out-of-stock')) {
                        this.outOfStockTriggerMobile(variant);
                        document.body.classList.remove('body-fixed');
                        document.querySelector('html').classList.remove('overflow-hidden');
                        document.querySelector('body').classList.remove('overflow-hidden-mobile');
                        return;
                    }
                    let quantity = document.querySelector(".quantity__input").value;

                    const variantId = parseInt(variant.dataset.id);
                    // get all variant data from the JSON object
                    const variantData = variantDataJson.find(variant => variant.id === variantId);
                    if (parseInt(quantity) > variantData.inventory_quantity) {
                        quantity = variantData.inventory_quantity;
                    }

                    sizeMenuContent.classList.remove("active");
                    setTimeout(() => {
                        sizeMenu.classList.remove("active");
                    }, 500);

                    cartItems.addProducts([variant.dataset.id], quantity).then((response) => {
                        sizeMenuContent.classList.remove("active");
                        setTimeout(() => {
                            sizeMenu.classList.remove("active");
                        }, 500);
                        document.querySelector("html").classList.toggle('overflow-hidden');
                        sizeSelectorBtnOverlay.style.opacity = 0;
                        atcBtnText.style.opacity = 1;
                        cartItems.viewDrawer();
                    }).finally(() => {
                        let bonuses = cartItems.updateTimeline('plus');
                        if (bonuses.length > 0) {
                            // If there are bonuses, add them to the cart
                            cartItems.addProducts(bonuses).then((response) => {
                                // Update timeline state style after bonuses have been added
                                cartItems.updateTimelineStateStyle();
                            });
                        }
                        else {
                            // If there are no bonuses, just update the timeline state style
                            cartItems.updateTimelineStateStyle();
                        }

                    });
                });
            });
        }
    };

    notifyMeButtonInit = () => {

        // Get all buttons with the class 'product-unavailable__label'
        const outOfStockButtons = document.querySelectorAll('.product-unavailable__label');

        outOfStockButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.outOfStockTrigger(button);
            });
        });
    }

    notifyMeSendForm = () => {
        const notifyMeForm = document.querySelector('.klaviyo-back-in-stock-form form');
        if (notifyMeForm) {
            notifyMeForm.addEventListener('submit', function (event) {
                event.preventDefault();

                const emailInput = document.querySelector('input[name="email"]');
                const variantInput = document.querySelector('input[name="variant"]');
                const successMessage = document.querySelector('.klaviyo-back-in-stock-form .success-message');
                const errorMessage = document.querySelector('.klaviyo-back-in-stock-form .error-message');

                const email = emailInput.value;
                const variantId = variantInput.value;

                const formData = new URLSearchParams({
                    a: "VMQtQt",
                    email: email,
                    variant: variantId,
                    platform: "shopify"
                });

                fetch("https://a.klaviyo.com/onsite/components/back-in-stock/subscribe", {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: formData.toString()
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success === true) {
                            successMessage.style.display = 'block';
                            notifyMeForm.style.display = 'none';
                        } else {
                            errorMessage.style.display = 'block';
                        }
                    })
                    .catch(error => {
                        errorMessage.style.display = 'block';
                    });
            });
        }
    }

    scrollToTabs = () => {
        // on tab click - scroll page to tabs
        document.querySelectorAll('#tabsModals modal-opener button').forEach((item, index) => {
            item.addEventListener('click', function () {
                if (window.innerWidth > 988) {
                    return;
                }
                let tabsElement = document.querySelector('#tabsModals');
                let elementPosition = tabsElement.getBoundingClientRect().top + window.pageYOffset;
                let offsetPosition = elementPosition - 60;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            });
        });
    }

    // hideOnScroll = () => {
    //     const mobileTitle = document.querySelector('.product__title--mobile');

    //     if (mobileTitle) {
    //         const skinPicker = mobileTitle.querySelector('.sofsy-perfect-shade-picker');
    //         const swatchScrollBtn = mobileTitle.querySelector('#swatchesScrollButton');
    //         let factor = 100;

    //         if (window.scrollY <= factor) {
    //             skinPicker.classList.remove('hide');
    //             swatchScrollBtn.classList.remove('hide');
    //         } else {
    //             skinPicker.classList.add('hide');
    //             swatchScrollBtn.classList.add('hide');
    //         }

    //         window.addEventListener('scroll', () => {

    //             if (window.scrollY <= factor) {
    //                 skinPicker.classList.remove('hide');
    //                 swatchScrollBtn.classList.remove('hide');
    //             } else {
    //                 skinPicker.classList.add('hide');
    //                 swatchScrollBtn.classList.add('hide');
    //             }
    //         });
    //     }
    // }

    scrollToTabs = () => {
        const swatchesScrollButton = document.querySelector('#swatchesScrollButton');

        if (swatchesScrollButton) {
            document.querySelector('#swatchesScrollButton').onclick = () => {
                // Select the element with the class '.product__title--mobile'
                var element = document.querySelector('.product__title--mobile');

                // Define an offset value. This will be subtracted from the final scroll position to leave some space above the element
                var offset = 35;

                // Get the top position of the body element relative to the viewport
                var bodyRect = document.body.getBoundingClientRect().top;

                // Get the top position of the '.product__title--mobile' element relative to the viewport
                var elementRect = element.getBoundingClientRect().top;

                // Calculate the position of the '.product__title--mobile' element relative to the body by subtracting the body's top position from the element's top position
                var elementPosition = elementRect - bodyRect;

                // Calculate the final scroll position by subtracting the offset from the element's position
                var offsetPosition = elementPosition - offset;

                // Scroll to the final position smoothly
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth',
                });
            };
        }
    };

    openSizeGuideFromLink = () => {
        const sizeGuideLinks = document.querySelectorAll('a[href="#sizeDrawer"]');
        sizeGuideLinks.forEach((sizeGuideLink) => {
            if (sizeGuideLink) {
                sizeGuideLink.addEventListener('click', (e) => {
                    e.preventDefault();

                    let isMobile = window.innerWidth <= 988;

                    const sizeGuideLinkTarget = isMobile ? '.size-selector-menu .size-guide-opener button' : '.sofsy-product-info .size-guide-opener button'

                    // Simulate click on the size guide opener button
                    document.querySelector(sizeGuideLinkTarget).click();

                    // Scroll to the size guide
                    const sizeGuide = document.querySelector('.product-popup-modal__content.--is-active');
                    if (sizeGuide && !isMobile) {
                        sizeGuide.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            }
        });
    }

    updateProductQuantitySelector = function () {

        // Do not reselect size here to avoid recursive 'change' -> 'sizeChanged' loops

        const selectedVariant = this.getSelectedVariant();

        if (selectedVariant === null) return;

        // get the quantity selector
        let quantitySelector = document.querySelector('.quantity__input');

        // get the varaint inventory quantity
        let variantInventoryQuantity = selectedVariant.inventory_quantity;

        // set the quantity selector max value to the variant inventory quantity
        quantitySelector.setAttribute('max', variantInventoryQuantity);

        // if the quantity selector max value is greater than the quantity selector data-max value
        let newMax = variantInventoryQuantity;

        // check how many prodcuts with the same prodcut id are in the cart
        let totalQuantityInCart = 0;

        document.querySelector('cart-items').querySelectorAll('.cart-item-select').forEach((item, index) => {
            let itemQuantity = parseInt(item.closest('.cart-item__info-container').querySelector('.quantity-select').value);
            if (item.dataset.variantId == selectedVariant.id) {
                totalQuantityInCart += itemQuantity;
            }
        });

        // remove amount of products with the same product id from the new max value
        newMax -= totalQuantityInCart;

        // if the new max value is less than 1
        if (newMax < 0) {
            newMax = 0;
        }

        // Set the quantity selector max value to the variant inventory quantity
        quantitySelector.setAttribute('max', newMax);

        if (quantitySelector.value > newMax) {
            this.displayInventoryMessage(newMax);
            quantitySelector.value = newMax;
        }
    }

    displayInventoryMessage(maxQuantity) {
        const variantAvailabilityMsg = document.querySelector('.variant-availability-msg');

        const selectedVariant = this.getSelectedVariant();
        const itemCount = maxQuantity > 1 ? `${maxQuantity} units` : `${maxQuantity} unit`;
        variantAvailabilityMsg.querySelector('.item-count').innerText = itemCount;
        variantAvailabilityMsg.querySelector('.option-title').innerText = selectedVariant.title;

        variantAvailabilityMsg.classList.add('fade-in-out');

        setTimeout(() => {
            variantAvailabilityMsg.classList.remove('fade-in-out');
        }, 3000);
    }

    getSelectedVariant = () => {
        let variants = JSON.parse(document.getElementById('json-variants').textContent);
        let selectedVariant = null;
        // get selected variant
        document.querySelectorAll('variant-radios input').forEach((item, index) => {
            if (item.checked) {
                selectedVariant = variants[index];
            }
        });
        return selectedVariant;
    }

    SelectFirstTabOnMobile = () => {
        const tabs = document.querySelectorAll('.modal-opener-list__wrapper button.product-popup-modal__button');
        tabs.forEach((tab, index) => {
            if (index == 0) {
                tab.classList.add('--is-active');
            } else {
                tab.classList.remove('active');
            }
        });
    }
}

const sofsyProductDetail = new SofsyProductDetail();

export default sofsyProductDetail;
