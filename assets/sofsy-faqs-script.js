var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const faqGroupsMenu = document.querySelector(".faqs-groups");
const faqGroupsMenuMobile = document.querySelector(
  ".faqs-groups-mobile-dropdown"
);
const faqContent = document.querySelector(".sofsy-faqs");
const faqGroups = document.querySelectorAll(".sofsy-faqs > .group");
const sideNavLinks = document.querySelectorAll(".faqs-groups p a");
let currentActiveIndex = 0;
faqContent.onscroll = () => {
  faqGroups.forEach((v, i) => {
    let rect = v.getBoundingClientRect();
    if (rect.top < faqContent.clientHeight / 2 && rect.bottom > faqContent.clientHeight / 2) {
      currentActiveIndex = i;
      sideNavLinks.forEach((v2) => v2.classList.remove("active"));
      sideNavLinks[i].classList.add("active");
      const sectionTitle = document.querySelector(".faqs-section-title");
      if (sectionTitle) sectionTitle.textContent = sideNavLinks[i].textContent;
    }
  });
  const lastItem = faqGroups[faqGroups.length - 1];
  const lastItemRect = lastItem.getBoundingClientRect();
  if (lastItemRect.bottom <= faqContent.clientHeight) {
    currentActiveIndex = faqGroups.length - 1;
    sideNavLinks.forEach((v) => v.classList.remove("active"));
    sideNavLinks[currentActiveIndex].classList.add("active");
    const sectionTitle = document.querySelector(".faqs-section-title");
    if (sectionTitle) sectionTitle.textContent = sideNavLinks[currentActiveIndex].textContent;
  }
};
faqGroups.forEach((group) => {
  sideNavLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const targetId = link.dataset.group;
      const targetSection = document.getElementById(targetId);
      const sectionTitle = document.querySelector(".faqs-section-title");
      if (sectionTitle) sectionTitle.textContent = link.textContent;
      faqContent.scroll({
        behavior: "smooth",
        top: targetSection.offsetTop - 20
      });
    });
    if (link.classList.contains("active")) {
      const sectionTitle = document.querySelector(".faqs-section-title");
      if (sectionTitle) sectionTitle.textContent = link.textContent;
    }
  });
});
faqGroupsMenuMobile.addEventListener("change", (event) => {
  let group = event.target.value;
  filterFaqs(group);
});
const filterFaqs = /* @__PURE__ */ __name((group) => {
  faqGroupsMenu.querySelectorAll(`[data-group]`).forEach((element) => {
    element.classList.remove("active");
  });
  faqGroupsMenu.querySelector(`[data-group="${group}"]`).classList.add("active");
  faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
    if (element.dataset.group != group) {
      element.classList.add("hidden");
    } else {
      element.classList.remove("hidden");
    }
  });
}, "filterFaqs");
const debounce = /* @__PURE__ */ __name(function(fn, d) {
  let timer;
  return function() {
    let context = this;
    let args = arguments;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, d);
  };
}, "debounce");
const searchFaqs = /* @__PURE__ */ __name((term) => {
  faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
    element.querySelectorAll(".question").forEach((questionElement) => {
      if (questionElement.textContent.toLowerCase().includes(term)) {
        questionElement.classList.remove("hidden");
      } else {
        questionElement.classList.add("hidden");
      }
    });
  });
}, "searchFaqs");
const setActiveFromUrl = /* @__PURE__ */ __name(function() {
  let urlParams = new URLSearchParams(window.location.search);
  let anchor = urlParams.get("sec");
  document.querySelectorAll(".faqs-groups a[data-group]").forEach(function(el) {
    if (el.getAttribute("data-group").toLocaleLowerCase() == anchor) {
      el.click();
      document.documentElement.scrollTop = 0;
    }
  });
}, "setActiveFromUrl");
const faqSearchInput = document.querySelector("#FaqsSearchInput");
if (faqSearchInput) {
  faqSearchInput.addEventListener("keydown", debounce((event) => {
    event.preventDefault();
    let term = event.target.value;
    searchFaqs(term.toLowerCase());
  }, 700));
}
document.addEventListener("DOMContentLoaded", function() {
  setActiveFromUrl();
});
window.addEventListener("popstate", function(event) {
  setActiveFromUrl();
});
//# sourceMappingURL=sofsy-faqs-script.js.map
