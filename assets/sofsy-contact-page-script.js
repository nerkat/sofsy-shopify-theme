var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
function setActiveFromUrl() {
  var hash = window.location.hash.replace("#", "");
  var select = document.querySelector("select#topic");
  const order = document.querySelector("#ContactForm-order-number");
  if (!select || !order) return;
  select.selectedIndex = 0;
  for (var i = 0; i < select.options.length; i++) {
    if (select.options[i].value == hash) {
      select.selectedIndex = i;
      break;
    }
  }
  const productSelect = document.querySelector("[data-all-products-input]");
  if (hash == "careers") {
    productSelect.classList.add("hidden");
    order.setAttribute("placeholder", "Subject");
    order.nextElementSibling.textContent = "Subject";
  } else {
    productSelect.classList.remove("hidden");
    order.setAttribute("placeholder", "Order Number");
    order.nextElementSibling.textContent = "Order Number";
  }
}
__name(setActiveFromUrl, "setActiveFromUrl");
document.addEventListener("DOMContentLoaded", function() {
  initFileUpload();
  setActiveFromUrl();
  var savedFormHeight = localStorage.getItem("formHeight");
  if (savedFormHeight) {
    const contactForm2 = document.querySelector("#ContactForm");
    if (contactForm2) {
      contactForm2.style.height = savedFormHeight + "px";
    }
  }
});
function initFileUpload() {
  const attachmentsButton = document.querySelector(".attachments-button");
  const submitButton = document.querySelector("[js-contact-btn]");
  const attachmentInput = document.getElementById("contact-attachments");
  const fileInput = document.getElementById("fileInput");
  attachmentsButton.addEventListener("click", function(e) {
    e.preventDefault();
    fileInput.click();
  });
  fileInput.addEventListener("change", function() {
    const file = fileInput.files[0];
    if (file.size > 10 * 1024 * 1024) {
      alert("File size should not exceed 10MB.");
      fileInput.value = "";
      return;
    }
  });
  document.addEventListener("ext-fileUpload-start", function(event) {
    attachmentsButton.classList.add("loading");
    submitButton.disabled = true;
  });
  document.addEventListener("ext-fileUploaded", function(event) {
    attachmentInput.value = event.detail;
    attachmentsButton.classList.remove("loading");
    submitButton.disabled = false;
  });
}
__name(initFileUpload, "initFileUpload");
window.addEventListener("popstate", function(event) {
  setActiveFromUrl();
});
document.querySelectorAll("[data-character-limit]").forEach(function(select) {
  select.addEventListener("keyup", function(event) {
    const charactersLimit = event.target.getAttribute("data-character-limit");
    event.target.parentElement.querySelector(".characters-count .characters").innerHTML = charactersLimit - event.target.value.length;
  });
});
document.querySelectorAll(".customer_order").forEach(function(orderNumber) {
  orderNumber.addEventListener("click", function(event) {
    const savedOrderNumberTextLength = event.target.textContent.length;
    const orderNumberInput = document.querySelector(".order-number-field input");
    const charactersLimit = orderNumberInput.getAttribute("data-character-limit");
    orderNumberInput.parentElement.querySelector(".characters-count .characters").innerHTML = charactersLimit - savedOrderNumberTextLength;
  });
});
const topicInput = document.querySelector("#topic");
const emailInput = document.querySelector("#ContactForm-email");
function toggleAdditionalTopicFields() {
  const orderNumberInput = document.querySelector(".order-number-field");
  const productSelect = document.querySelector("[data-all-products-input]");
  const customSubjectLine = document.querySelector(".subject-line-field");
  productSelect.classList.add("hidden");
  customSubjectLine.classList.add("hidden");
  orderNumberInput.classList.add("hidden");
  switch (topicInput.value) {
    case "order status":
      orderNumberInput.classList.remove("hidden");
      break;
    case "sizing":
    case "product":
    case "ordering and shipping":
      productSelect.classList.remove("hidden");
      break;
    case "feedback":
      customSubjectLine.classList.remove("hidden");
      break;
  }
}
__name(toggleAdditionalTopicFields, "toggleAdditionalTopicFields");
document.addEventListener("DOMContentLoaded", function() {
  toggleAdditionalTopicFields();
});
toggleAdditionalTopicFields();
emailInput.addEventListener("keydown", enableAttachmentsButton);
topicInput.addEventListener("change", toggleAdditionalTopicFields);
function enableAttachmentsButton(e) {
  const attachmentsButton = document.querySelector(".attachments-button");
  if (e.target.validity.valid) {
    attachmentsButton.disabled = false;
  } else {
    attachmentsButton.disabled = true;
  }
}
__name(enableAttachmentsButton, "enableAttachmentsButton");
const contactForm = document.querySelector("#ContactForm");
if (contactForm) {
  contactForm.addEventListener("submit", function(event) {
    localStorage.setItem("formHeight", this.offsetHeight);
  });
}
//# sourceMappingURL=sofsy-contact-page-script.js.map
