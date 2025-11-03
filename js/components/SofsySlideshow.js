import Splide from '@splidejs/splide';
import '@splidejs/splide/css';

const init = () => {
    const slideshows = document.querySelectorAll('.sofsy-slideshow .splide');
    slideshows.forEach((slideshow) => {
        const slider = new Splide(slideshow, {
            pagination: true,
            arrows: false,
            drag: true,
            type: 'loop',
        });
        slider.mount();
    });
};
const sofsySlideshow = init();
export default sofsySlideshow;
