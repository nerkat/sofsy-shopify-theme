
import * as SplideModule from '@splidejs/splide';
const Splide = SplideModule.default;
import '@splidejs/splide/css';

const initFeaturedSlider = () => {
    const containers = document.querySelectorAll('.sofsy-featured-collection');
    if (!containers) return;
    containers.forEach(function(container) {
        const sliderElement = container.querySelector('.splide');
        const splide = new Splide(sliderElement, {
            speed: 800, // Set the animation speed to 800ms
            easing: 'cubic-bezier(.42,0,.58,1)', // Set the easing function to cubic-bezier(.42,0,.58,1)
            drag: true, // Enable dragging to slide
            type: 'loop',
            perPage: 3,
            perMove: 1,
            gap: 20,
            pagination: false,
            arrows: true,
            arrowPath: 'M1.0517 15L0.333984 14.1473L12.242 0L0.333984 -14.159328L1.0517 -15L13.6673 0L1.0517 15Z',
            // Add options to prevent pinch zoom conflicts
            dragMinThreshold: 10, // Minimum drag threshold
            flickPower: 600, // Control flick sensitivity
            flickMaxPages: 3, // Limit flick distance
            wheel: false, // Disable wheel events
            releaseWheel: false, // Don't release wheel events
            waitForTransition: false, // Don't wait for transitions
            updateOnMove: true, // Update during move
            trimSpace: false, // Don't trim space
            focus: 'center', // Focus behavior
            breakpoints: {
                988: {
                    perPage: 2,
                    arrowPath: 'M0.390642 9.43746L0 9.04682L4.21872 4.82811L0 0.609392L0.390642 0.21875L5 4.82811L0.390642 9.43746Z',
                },
                768: {
                    perPage: 1,
                    arrowPath: 'M0.390642 9.43746L0 9.04682L4.21872 4.82811L0 0.609392L0.390642 0.21875L5 4.82811L0.390642 9.43746Z',
                },
            },
        }).mount();

        const pagingPrev = container.querySelector('.slider-paging-prev');
        const pagingNext = container.querySelector('.slider-paging-next');
        const pagingCurrent = container.querySelector('.slider-paging-current');
        const pagingTotal = container.querySelector('.slider-paging-total');
        pagingTotal.innerHTML = sliderElement.querySelectorAll('.splide__slide:not(.splide__slide--clone)').length;

        const updatePaging = () => {
            if (splide.index === 0) {
                pagingPrev.classList.add('visibility-hidden');
            } else {
                pagingPrev.classList.remove('visibility-hidden');
            }
        };

        updatePaging();

        pagingPrev.addEventListener('click', () => splide.go('<'));
        pagingNext.addEventListener('click', () => splide.go('>'));
        splide.on('moved', (newIndex) => {
            pagingCurrent.innerHTML = newIndex + 1;
            updatePaging();
        });
    });
};

const featuredCollection = initFeaturedSlider();

export default featuredCollection;
