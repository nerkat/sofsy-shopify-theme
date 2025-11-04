var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
let initialized = false;
function setActiveSkinType(activeSkin, shouldSetImage = true) {
  const previousActiveSkin = localStorage.getItem("activeSkin");
  localStorage.setItem("activeSkin", activeSkin);
  if (shouldSetImage && typeof window.setActiveSkinImage === "function") {
    window.setActiveSkinImage();
  }
  const activeItems = document.querySelectorAll(".sofsy-perfect-shade-picker__item-active");
  activeItems.forEach((item) => {
    item.classList.remove("sofsy-perfect-shade-picker__item-active");
  });
  const selectedItems = document.querySelectorAll(`[data-sofsyShadeItem][data-skin*="${activeSkin}"]`);
  selectedItems.forEach((item) => {
    item.classList.add("sofsy-perfect-shade-picker__item-active");
  });
  if (typeof customerHash !== "undefined") {
    fetch("https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/ShopifyChangeUserMetafield", {
      method: "POST",
      mode: "cors",
      body: JSON.stringify({ request: customerHash + "|" + activeSkin })
    }).then((response) => response.json()).then((data) => console.log("[Skin Picker] Metafield updated:", data)).catch((error) => console.error("[Skin Picker] Metafield update error:", error));
  }
  setActiveSlider(activeSkin, previousActiveSkin);
  document.dispatchEvent(new Event("skinPickerChange"));
  setDefaultSkinType();
}
__name(setActiveSkinType, "setActiveSkinType");
function setDefaultSkinType() {
  let activeSkin = localStorage.getItem("activeSkin");
  if (!activeSkin) {
    activeSkin = "default";
  }
  const pickers = document.querySelectorAll(".sofsy-perfect-shade-picker");
  if (activeSkin !== "default") {
    pickers.forEach((item) => {
      item.classList.remove("sofsy-perfect-shade-picker--defaultSelected");
    });
  } else {
    pickers.forEach((item) => {
      item.classList.add("sofsy-perfect-shade-picker--defaultSelected");
    });
  }
}
__name(setDefaultSkinType, "setDefaultSkinType");
function setActiveSlider(activeSkin, previousSkin = null) {
  const availableOptions = ["light", "medium", "dark"];
  const randomSkin = availableOptions[Math.floor(Math.random() * availableOptions.length)];
  if (activeSkin === "default" || activeSkin === "null") {
    activeSkin = randomSkin;
  }
  localStorage.setItem("activeSkin", activeSkin);
  const allSliders = document.querySelectorAll(".main-mobile-slider");
  allSliders.forEach((slider) => {
    const skin = slider.getAttribute("data-imageSkin");
    if (skin && skin.includes(activeSkin)) {
      slider.classList.add("slider-active");
    } else {
      slider.classList.remove("slider-active");
    }
  });
  const allSliderComponents = document.querySelectorAll(".sliderDesktop");
  allSliderComponents.forEach((sliderComponent) => {
    const allPdpDesktopSlides = sliderComponent.querySelectorAll(".main-desktop-slider");
    allPdpDesktopSlides.forEach((slider) => {
      const skin = slider.getAttribute("data-imageSkin");
      if (skin && skin.includes(activeSkin)) {
        slider.classList.add("slider-active");
      } else {
        slider.classList.remove("slider-active");
      }
    });
  });
  const skinContainers = document.querySelectorAll("[data-skin-container]");
  skinContainers.forEach((container) => {
    container.setAttribute("data-active-skin", activeSkin);
  });
}
__name(setActiveSlider, "setActiveSlider");
function handleSkinClick(event) {
  if (!event.target.matches(".sofsy-perfect-shade-picker__item")) {
    return;
  }
  event.preventDefault();
  const activeItem = event.target;
  let changeSkin = true;
  if (activeItem.matches(".mobile-skin-picker")) {
    if (window.innerWidth < 989) {
      changeSkin = false;
    }
  }
  if (changeSkin) {
    let activeSkin = "";
    if (!activeItem.classList.contains("sofsy-perfect-shade-picker__item-active")) {
      activeSkin = activeItem.getAttribute("data-skin");
    } else {
      activeSkin = "default";
    }
    setActiveSkinType(activeSkin);
  }
  return false;
}
__name(handleSkinClick, "handleSkinClick");
function init(root) {
  if (root.__skinInit) {
    console.log("[Skin Picker] Already initialized for element");
    return;
  }
  console.log("[Skin Picker] Initializing");
  root.__skinInit = true;
  if (!initialized) {
    document.addEventListener("click", handleSkinClick, false);
    initialized = true;
  }
  const activeSkin = localStorage.getItem("activeSkin") || "default";
  setActiveSlider(activeSkin);
  setDefaultSkinType();
  if (!window.skinPicker) {
    window.skinPicker = {
      setActiveSkinType,
      setActiveSlider,
      setDefaultSkinType
    };
  }
}
__name(init, "init");
function destroy() {
  document.removeEventListener("click", handleSkinClick, false);
  initialized = false;
}
__name(destroy, "destroy");
export {
  destroy,
  init
};
