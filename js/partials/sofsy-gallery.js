function init() {
    let clientY = 0;
    window.addEventListener('mousemove', (e) => {
        clientY = e.clientY;
    });

    // Select all the images within the carousel cells of the product media modal
    document.querySelectorAll('.product-media-modal__content.carousel .carousel-cell img').forEach((img) => {
    // Add event listener for click to handle modal close and other actions
        img.addEventListener('click', function() {
            onCarouselCellClick(this);
        });
    });

    // Select all the videos within the carousel cells of the product media modal
    document.querySelectorAll('.product-media-modal__content.carousel .carousel-cell .video-overlay').forEach((video) => {
    // Add event listener for click to handle modal close and other actions
        video.addEventListener('click', function() {
            onCarouselCellClick(this);
        });
    });
}


function onCarouselCellClick(element) {
    // Close the modal if it is open
    const modal = document.querySelector('.product-media-modal[open]');
    if (modal) {
        modal.removeAttribute('open');
    }

    element.style.transform = '';

    // Reset overflow style on the document element
    document.documentElement.style.overflow = '';

    // Remove the data-modal-open attribute from the body
    document.body.removeAttribute('data-modal-open');
    // Remove the '--is-active' class from any active product media toggle items
    for (const activeItem of document.querySelectorAll('.product__media-toggle.--is-active')) {
        activeItem.classList.remove('--is-active');
    }
}

/* Set active skin from localStorage */
onload = (function() {
    init();
})();

document.addEventListener('sectionReloadFinished', () => {
    init();
});
