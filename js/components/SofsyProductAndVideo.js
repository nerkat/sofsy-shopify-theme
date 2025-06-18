/* eslint-disable max-len */
/* eslint-disable require-jsdoc */

class SofsyProductAndVideo {
    constructor() {
        this.initAll();
    }
    
    initAll() {
        this.productInfoElm = [...document.querySelectorAll('.sofsy-product-and-video')];
        this.productInfoElm.forEach((el) => this.init(el));
    }

    init(containerEl) {
        const autoplayVimeo = () => {
            const videoElm = document.querySelectorAll('.sofsy-product-and-video__video iframe');

            videoElm.forEach((item) => {
                
                let videoTag = item.getAttribute('src');
                
                if (videoTag === '') {
                    videoTag = item.getAttribute('data-video');
                } else {
                    item.setAttribute('data-video', videoTag);
                }

                // Because we changed the videos to Vimeo and shopify is using iframe by default, we restart the playback by replacing src

                // Best would be to use Vimeo API, rewrite the component so it can be manipulated easily

                item.setAttribute('src', '');

                item.setAttribute('src', videoTag);

            });

        };

        setTimeout(() => {
            autoplayVimeo();
        }, '500');
        
    }
}

const sofsyProductAndVideo = new SofsyProductAndVideo();

export default sofsyProductAndVideo;
