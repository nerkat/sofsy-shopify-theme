var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
function onCarouselCellClick(element) {
  const modal = document.querySelector(".product-media-modal[open]");
  if (modal) {
    modal.removeAttribute("open");
  }
  element.style.transform = "";
  document.documentElement.style.overflow = "";
  document.body.removeAttribute("data-modal-open");
  const activeItems = document.querySelectorAll(".product__media-toggle.--is-active");
  activeItems.forEach((activeItem) => {
    activeItem.classList.remove("--is-active");
  });
}
__name(onCarouselCellClick, "onCarouselCellClick");
function setupGalleryListeners(root) {
  window.addEventListener("mousemove", (e) => {
    e.clientY;
  });
  const images = root.querySelectorAll(".product-media-modal__content.carousel .carousel-cell img");
  images.forEach((img) => {
    img.addEventListener("click", function() {
      onCarouselCellClick(this);
    });
  });
  const videos = root.querySelectorAll(".product-media-modal__content.carousel .carousel-cell .video-overlay");
  videos.forEach((video) => {
    video.addEventListener("click", function() {
      onCarouselCellClick(this);
    });
  });
}
__name(setupGalleryListeners, "setupGalleryListeners");
function setupLazyImages(root) {
  if (typeof IntersectionObserver === "undefined") {
    return;
  }
  const lazyImages = root.querySelectorAll("img[data-src]:not([data-product-gallery])");
  if (lazyImages.length === 0) return;
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.dataset.src;
        if (src) {
          img.src = src;
          img.removeAttribute("data-src");
        }
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: "50px 0px",
    // Start loading 50px before image is visible
    threshold: 0.01
  });
  lazyImages.forEach((img) => {
    imageObserver.observe(img);
  });
  root.__imageObserver = imageObserver;
}
__name(setupLazyImages, "setupLazyImages");
function init(root) {
  if (root.__galInit) {
    console.log("[Gallery] Already initialized for element");
    return;
  }
  console.log("[Gallery] Initializing");
  root.__galInit = true;
  setupGalleryListeners(root);
  setupLazyImages(root);
  document.addEventListener("sectionReloadFinished", () => {
    console.log("[Gallery] Section reloaded, re-initializing");
    setupGalleryListeners(root);
    setupLazyImages(root);
  });
}
__name(init, "init");
function destroy(root) {
  if (root.__imageObserver) {
    root.__imageObserver.disconnect();
    delete root.__imageObserver;
  }
  root.__galInit = false;
}
__name(destroy, "destroy");
export {
  destroy,
  init
};
