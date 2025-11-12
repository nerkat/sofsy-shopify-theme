import Splide from '@splidejs/splide'
import '@splidejs/splide/css'

// Unified Product Gallery: single Splide instance that switches skins via templates

function getOptions(isDesktop) {

    return isDesktop
        ? {
            type: 'slide',
            pagination: false,
            arrows: false,
            direction: 'ttb',
            wheel: true,
            height: '100svh',
            speed: 700,
            wheelSleep: 1000,
            easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
        }
        : {
            type: 'slide',
            pagination: false,
            arrows: true,
            perPage: 1,
            drag: true,
            rewind: false,
            rewindByDrag: false,
            dragMinThreshold: { touch: 10, mouse: 0 },
            arrowPath: 'M1.24796 20.2188L0.466675 19.3713L8.90411 10.2188L0.466675 1.06625L1.24796 0.21875L10.4667 10.2188L1.24796 20.2188Z'
        };
}

function selectActiveSkin() {
    const stored = localStorage.getItem('activeSkin');
    // default to first configured skin if none
    return stored || 'dark';
}

function moveIndicatorTo(thumb) {
    if (!thumb) {
        const thumbs = document.querySelectorAll('.thumbnail-list__item');
        thumb = Array.from(thumbs).find((el) => isVisible(el));
    }
    if (!thumb) return;
    const scrollContainer = thumb.closest('.thumbnail-vertical-slider');
    if (!scrollContainer) return;
    const indicator = scrollContainer.querySelector('.thumb-indicator');
    if (!indicator) return;
    const thumbRect = thumb.getBoundingClientRect();
    const containerRect = scrollContainer.getBoundingClientRect();
    const offsetLeft = thumbRect.left - containerRect.left + scrollContainer.scrollLeft;
    const centerOffset = offsetLeft + thumb.offsetWidth / 2 - indicator.offsetWidth / 2;
    indicator.style.transform = `translateX(${centerOffset}px)`;
}

function bindThumbSelection(startIndex) {
    document.querySelectorAll('.thumbnail-list__item').forEach((thumbnail) => {
        thumbnail.classList.remove('selected');
        if (Number(thumbnail.dataset.mediaPosition) === Number(startIndex)) {
            thumbnail.classList.add('selected');
            moveIndicatorTo(thumbnail);
        }
        // Ensure the indicator follows on click
        thumbnail.addEventListener('click', () => moveIndicatorTo(thumbnail));
    });
}

function updateProgressBar(rootEl, splide) {
    const bar = rootEl.querySelector('.pdp-slider-progress-bar');
    if (!bar) return;
    const end = splide?.Components?.Controller?.getEnd?.() + 1 || 1;
    const rate = Math.min(((splide?.index || 0) + 1) / end, 1);
    bar.style.height = String(100 * rate) + '%';
    const slideCount = rootEl.querySelectorAll('li.splide__slide').length;
    bar.parentElement.style.opacity = slideCount <= 1 ? 0 : 1;
}

function scrollToTop() {
    const viewPortPosition = window.scrollY;
    if (viewPortPosition > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function mountUnifiedGallery() {
    const container = document.querySelector('.product-gallery');
    if (!container) return;

    const listEl = container.querySelector('.splide__list');
    if (!listEl) return;

    const templates = Array.from(document.querySelectorAll('template[data-skin]'));
    const bySkin = new Map();
    templates.forEach((tpl) => bySkin.set(tpl.dataset.skin, tpl));

    let splide = null;
    let currentSkin = selectActiveSkin();
    if (!bySkin.has(currentSkin)) {
        currentSkin = bySkin.keys().next().value;
    }

    function setSlidesForSkin(skin) {
        currentSkin = skin;
        // Clear list
        while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
        const tpl = bySkin.get(skin);
        if (tpl) {
            const frag = tpl.content.cloneNode(true);
            listEl.appendChild(frag);
        }
    }

    function mount(startIndex = 0) {
        const isDesktop = window.innerWidth >= 989;
        const defaultSliderIndex = window.sessionStorage.getItem('defaultSliderIndex') || 0
        startIndex = parseInt(defaultSliderIndex, 10)
        splide = new Splide(container, { ...getOptions(isDesktop), start: startIndex });

        splide.on('mounted move', (newIndex) => {
            updateProgressBar(container, splide);
            if (isDesktop) scrollToTop();
            bindThumbSelection(newIndex);
            const slideEl = container.querySelectorAll('.splide__slide')[newIndex];
            const video = slideEl?.querySelector?.('video');
            if (video) {
                try { video.play(); } catch (_) { }
            }
        });

        window.addEventListener('thumbnailClicked', (e) => {
            if (!splide) return;
            if (isVisible(splide.root)) {
                splide.go(e.detail.index);
            }
        });

        splide.mount();

        // Touch/pinch drag guard
        const root = splide.root;
        let pinching = false;
        let scaleActive = false;
        let activeTouches = 0;
        let reenableTimer = null;
        const vv = window.visualViewport;
        const disableDrag = () => splide.Components?.Drag?.disable(true);
        const enableDrag = () => splide.Components?.Drag?.disable(false);
        function scheduleEnable() {
            clearTimeout(reenableTimer);
            reenableTimer = setTimeout(function tryEnable() {
                const scale = vv ? vv.scale || 1 : 1;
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
            if (pinching) scheduleEnable();
        }
        root.addEventListener('touchstart', onTouchStartOrMove, { passive: true });
        root.addEventListener('touchmove', onTouchStartOrMove, { passive: true });
        root.addEventListener('touchend', onTouchEndOrCancel, { passive: true });
        root.addEventListener('touchcancel', onTouchEndOrCancel, { passive: true });
        root.addEventListener(
            'gesturestart',
            () => {
                scaleActive = true;
                pinching = true;
                disableDrag();
            },
            { passive: true },
        );
        root.addEventListener(
            'gesturechange',
            (e) => {
                scaleActive = Math.abs((e.scale || 1) - 1) > 0.02;
            },
            { passive: true },
        );
        root.addEventListener(
            'gestureend',
            () => {
                scaleActive = false;
                scheduleEnable();
            },
            { passive: true },
        );
    }

    function remount(preserveIndex = 0) {
        if (splide) {
            try { splide.destroy(true); } catch (_) { }
            splide = null;
        }
        bindThumbSelection(preserveIndex);
        mount(preserveIndex);
        updateProgressBar(container, splide);
        // Reveal gallery after first mount
        const galleryWrap = document.querySelector('.product__media-wrapper');
        if (galleryWrap) galleryWrap.classList.remove('no-opacity');
        document.dispatchEvent(new CustomEvent('mobileGalleryLoaded'));
    }

    // Initial skin slides
    const defaultIndex = parseInt(window.sessionStorage.getItem('defaultSliderIndex') || '0', 10) || 0;
    setSlidesForSkin(currentSkin);
    bindThumbSelection(defaultIndex);
    remount(defaultIndex);

    // Respond to skin picker changes
    document.addEventListener('skinPickerChange', () => {
        const galleryEl = container; // .product-gallery
        if (!galleryEl) return;
        // Determine target skin safely
        let targetSkin = selectActiveSkin();
        if (!bySkin.has(targetSkin)) {
            targetSkin = bySkin.keys().next().value;
        }

        // Pause any playing video before transition (avoid audio bleed)
        try {
            const activeSlide = galleryEl.querySelector('.splide__slide.is-active');
            const vid = activeSlide?.querySelector('video');
            if (vid && !vid.paused) vid.pause();
        } catch (_) { }

        // Add transitioning + fade out classes
        galleryEl.classList.add('skin-transitioning', 'skin-transition-out');
        galleryEl.setAttribute('aria-hidden', 'true');

        const doSwap = () => {
            // Swap slides for new skin
            setSlidesForSkin(targetSkin);
            // Remount fresh starting at 0 for clarity on new skin
            remount(0);
            // Switch to fade-in state
            galleryEl.classList.remove('skin-transition-out');
            galleryEl.classList.add('skin-transition-in');
            galleryEl.removeAttribute('aria-hidden');
        };

        // After fade-out completes, perform swap
        const onTransitionEnd = (e) => {
            if (e.propertyName === 'opacity' && galleryEl.classList.contains('skin-transition-out')) {
                galleryEl.removeEventListener('transitionend', onTransitionEnd);
                doSwap();
            } else if (e.propertyName === 'opacity' && galleryEl.classList.contains('skin-transition-in')) {
                // Clean up after fade-in
                galleryEl.classList.remove('skin-transitioning', 'skin-transition-in');
                galleryEl.removeEventListener('transitionend', onTransitionEnd);
            }
        };
        galleryEl.addEventListener('transitionend', onTransitionEnd);

        // Safety timeout in case transitionend doesn't fire (e.g., reduced motion)
        setTimeout(() => {
            if (galleryEl.classList.contains('skin-transition-out')) {
                doSwap();
            }
            // Final cleanup fallback
            setTimeout(() => {
                galleryEl.classList.remove('skin-transitioning', 'skin-transition-in', 'skin-transition-out');
                galleryEl.removeAttribute('aria-hidden');
            }, 500);
        }, 420); // slightly longer than CSS duration (350ms)
    });

    // Resize: direction changes across breakpoint
    let lastIsDesktop = window.innerWidth >= 989;
    window.addEventListener('resize', () => {
        const nowIsDesktop = window.innerWidth >= 989;
        if (nowIsDesktop !== lastIsDesktop) {
            const preserveIndex = splide ? splide.index : 0;
            remount(preserveIndex);
            lastIsDesktop = nowIsDesktop;
        }
    });
}

function initProductGallery() {
    if (!document.getElementById('main-product')) return;
    mountUnifiedGallery();
    document.addEventListener('sectionReloadFinished', () => mountUnifiedGallery());
}

const sofsyProductGallery = initProductGallery();

export default sofsyProductGallery

