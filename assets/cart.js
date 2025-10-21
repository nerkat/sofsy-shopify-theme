const cartUpdateUrl = '/cart.json';
/* 10Jan
const cartUpdateDelay = 10000;
*/
const cartUpdateDelay = 3000;

class CartRemoveButton extends HTMLElement {
  constructor() {
    super();
    this.addEventListener("click", (event) => {
      event.preventDefault();
      const itemWithSize = document.querySelector('.cart-item-select[data-index="' + this.dataset.index + '"]');

      let data;

      if (itemWithSize) {
        data = itemWithSize;
      } else {
        data = document.querySelector('.product-option[data-index="' + this.dataset.index + '"]');
      }

      const cartItems = this.closest("cart-items");
      cartItems.updateQuantity(
        data.dataset.index,
        data.dataset.variantId,
        0,
        'minus').then(() => {
          // cartItems.updateTimelineStateStyle();
        });
    });
  }
}

customElements.define("cart-remove-button", CartRemoveButton);
class CartItems extends HTMLElement {
  constructor() {
    super();

    this.closeBtn = this.querySelector(".icon-close");
    this.openBtn = document.querySelectorAll("cart-toggle");
    this.overlay = document.querySelector(".cart-overlay");

    this.closeBtn.addEventListener("click", this.viewDrawer.bind(this));
    this.openBtn.forEach(button => {
      button.addEventListener("click", this.viewDrawer.bind(this));
    });
    this.overlay.addEventListener("click", this.overlayListener.bind(this));

    this.lineItemStatusElement = document.getElementById(
      "shopping-cart-line-item-status"
    );
    this.currentItemCount = Array.from(
      this.querySelectorAll('[name="updates[]"]')
    ).reduce(
      (total, quantityInput) => total + parseInt(quantityInput.value),
      0
    );

    this.debouncedOnChange = debounce((event) => {
      this.onChange(event);
    }, 300);

    this.addEventListener("change", this.debouncedOnChange.bind(this));
    this.cartFooter = document.getElementById("main-cart-footer");
    this.parsedId;
    this.openWithUrl = this.dataset.openCartWithUrl;

    if (this.openWithUrl == "true") {
      if (location.href.includes("/cart")) {
        this.viewDrawer();
      }
    }

    this.addDiscountIconEventListeners();

    this.addBonusDrawerEventListeners();

    this.addBonusProductEventListeners();

    this.addBonusDrawerCloseEventListeners();

    this.addBonusProductSelectEventListeners();

    this.cartTimelineUpdate();

    window.addEventListener("resize", this.cartTimelineUpdate);
  }

  updateTimelineStateStyle() {
    setTimeout(() => {
      const line = document.querySelector('.cart_timeline_line.active');
      const cartTimeline = this.querySelector('.cart_timeline');
      line.style.width = `calc(${Math.min(cartTimeline.dataset.bonusPercentage, 98)}%)`;
    }, 0);
  }

  overlayListener() {
    if (this.overlay.classList.contains("show-overlay")) {
      document.getElementById("bonus-drawer").classList.add("close-drawer");

      this.viewDrawer();
    }
  }

  viewDrawer() {
    this.classList.toggle("close-drawer");
    this.overlay.classList.toggle("show-overlay");
    document.querySelector("html").classList.toggle('overflow-hidden');
  }

  onChange(event) {
    if (event.target.classList.contains("cart-item-select")) {
      let quantity = parseInt(event.target.closest('.cart-item').querySelector('.quantity-select').dataset.quantity);
      let variantInventory = parseInt(event.target.selectedOptions[0].dataset.inventoryQuantity);
      if (quantity > variantInventory) {
        quantity = variantInventory;
      }
      this.updateQuantity(
        event.target.dataset.index,
        event.target.dataset.variantId,
        0,
        'minus',
        true
      ).then(() => {
        this.addProducts([event.target.value], quantity).then(() => {
          let bonuses = this.updateTimeline('plus');
          if (bonuses.length > 0) {
            this.addProducts(bonuses);
          }
        });
      });

    }
    else {
      let prevValue = event.target.dataset.prevValue;
      let value = event.target.selectedIndex + 1;

      let state;
      if (value > prevValue) {
        state = "plus";
      }
      if (value < prevValue) {
        state = "minus";
      }
      this.updateQuantity(
        event.target.dataset.index,
        event.target.dataset.variantId,
        event.target.value,
        state,
      );
      event.target.setAttribute("data-prev-value", value);
    }

  }

  getSectionsToRender() {
    return [
      {
        id: "cart-drawer",
        section: document.getElementById("cart-drawer").dataset.id,
        selector: ".js-contents",
      },
      {
        id: "cart-live-region-text",
        section: "cart-live-region-text",
        selector: ".shopify-section",
      },
      {
        id: "cart_timeline",
        section: document.getElementById("cart-drawer").dataset.id,
        selector: "#cart_timeline",
      }
    ];
  }

  renderContents(parsedState) {
    this.parsedId = parsedState.product_id;

    this.classList.toggle("is-empty", parsedState.item_count === 0);
    if (this.cartFooter)
      this.cartFooter.classList.toggle(
        "is-empty",
        parsedState.item_count === 0
      );

    this.getSectionsToRender().forEach((section) => {
      const elementToReplace =
        document.getElementById(section.id).querySelector(section.selector) ||
        document.getElementById(section.id);
      const newHtml = this.getSectionInnerHTML(
        parsedState.sections[section.section],
        section.selector
      );
      if (section.id == "cart_timeline") {
        this.handleTimeLineUpdate(newHtml);
      } else {
        elementToReplace.innerHTML = newHtml
      }
    });

    this.updateLiveRegions();
    const lineItem = document.getElementById(`CartItem-1`);
    if (lineItem && lineItem.querySelector(`[name="${name}"]`)) {
      lineItem.querySelector(`[name="${name}"]`).focus();
    }
    this.disableLoading();
  }

  addProducts(variantsId, quantity, isTimelineUpdate) {
    return new Promise((resolve, reject) => {
      if (!quantity) {
        quantity = 1;
      }
      const cart_timeline_dataset = document.getElementsByClassName("cart_timeline")[0].dataset
      const bonusTwoId = parseInt(cart_timeline_dataset.bonusTwoId);
      const bonusThreeId = parseInt(cart_timeline_dataset.bonusThreeId);

      let items = [];
      let attributes = {};

      variantsId.forEach(function (id, index) {

        let properties = {};
        if (id == bonusTwoId) {
          properties['_isBonusTwo'] = true;
          attributes['_bonusTwoId'] = id;
        }
        if (id == bonusThreeId) {
          properties['_isBonusThree'] = true;
          attributes['_bonusThreeId'] = id;
        }

        items[index] = { quantity: quantity, id: id, properties: properties };

      });

      if (isTimelineUpdate) {
        const timeline = this.querySelector(".cart_timeline");
        let bonusPercentage = timeline.dataset.bonusPercentage;
        // for timeline animation to work properly - need to know what was the previous bonus state
        attributes = {
          "_previousBonusPercentage": bonusPercentage
        };
      }


      let formData = {
        sections: this.getSectionsToRender().map((section) => section.section),
        sections_url: window.location.pathname,
        items: items,
        attributes: attributes
      };

      const body = JSON.stringify(formData);

      fetch(`${routes.cart_add_url} `, { ...fetchConfig(), ...{ body } })
        .then((response) => response.json())
        .then((response) => {
          this.renderContents(response);

          // re-register bonus drawer event listeners
          this.addBonusDrawerEventListeners();
          // update bag count on cart icon button
          this.updateBagCount();
          this.cartTimelineUpdate();
          // fire 'cartChanged' event
          document.dispatchEvent(new CustomEvent('cartChanged', {}));
          resolve(response);
          this.handleCartDataUpdate(cartUpdateDelay);
        })
        .catch((error) => {
          this.handleCartDataUpdate(cartUpdateDelay);
        });
    });
  }

  // handle cart update from api
  // if no delay is passed, it calls function immediately
  handleCartDataUpdate(delay) {
    if (delay) {
      setTimeout(() => {
        this.checkCartFromApiAndUpdateTimeline();
      }, cartUpdateDelay);
    } else {
      this.checkCartFromApiAndUpdateTimeline();
    }
  }

  shouldChangeBonus(totalPrice, cartItemsFromApi, bonusId, rate) {
    // if total price form API is bigger than rate, and bonusId is present in Api response and we dont have bonuse present in html, we should add bonus again
    const shouldAddBonus = totalPrice >= rate && cartItemsFromApi.some(item => item.id === bonusId) && document.querySelector('div[data-cartItem-id="' + bonusId + '"]') === null;
    // if total price form API is smaller than rate, and bonusId is not present in Api response and we still have bonuse present in html, we should remove
    const shouldRemoveBonus = totalPrice < rate && cartItemsFromApi.some(item => item.id !== bonusId) && document.querySelector('div[data-cartItem-id="' + bonusId + '"]') !== null;

    let result = 'none';

    if (shouldAddBonus) {
      result = 'add';
    }

    if (shouldRemoveBonus) {
      result = 'remove';
    }

    return result;
  }

  /*
    checkCartFromApiAndUpdateTimeline() {
      return new Promise(() => {
        // fetch data from API
        fetch(cartUpdateUrl, { ...fetchConfig() })
          .then((response) => response.json())
          .then((response) => {
  
            // get timeline data from actual html
            const timeline = this.querySelector(".cart_timeline");
            const maximumRate = timeline.dataset.rateThree;
            const newTotalPrice = response.total_price / 100;
            const bonusTwoId = parseInt(timeline.dataset.bonusTwoId);
            const bonusThreeId = parseInt(timeline.dataset.bonusThreeId);
            const rateTwo = parseInt(timeline.dataset.rateTwo);
            const rateThree = parseInt(timeline.dataset.rateThree);
  
            const newBonusPercentage = Math.floor(
              newTotalPrice / (maximumRate / 100)
            );
  
            const productsToAdd = [];
            const productsToRemove = [];
  
            // are bonuses updated?
            const isBonusTwoUpdated = this.shouldChangeBonus(newTotalPrice, response.items, bonusTwoId, rateTwo);
            const isBonusThreeUpdated = this.shouldChangeBonus(newTotalPrice, response.items, bonusThreeId, rateThree);
  
            // proces bonus changes
            if (isBonusTwoUpdated !== 'none') {
              if (isBonusTwoUpdated === 'add') {
                productsToAdd.push(bonusTwoId);
              } else {
                productsToRemove.push(bonusTwoId);
              }
            }
            if (isBonusThreeUpdated !== 'none') {
              if (isBonusThreeUpdated === 'add') {
                productsToAdd.push(bonusThreeId);
              } else {
                productsToRemove.push(bonusThreeId);
              }
            }
  
            // add missing bonuses
            if (productsToAdd.length > 0) {
              this.addProducts(productsToAdd, '1');
            }
  
            // remove bonuses if needed
            if (productsToRemove.length > 0) {
              this.updateQuantityMultiItems(productsToRemove, [0], ["minus"], [], false, true);
            }
  
            // if yes we update Timeline too.
            if (productsToAdd.length > 0 || productsToRemove.length > 0) {
              timeline.dataset.cartTotal = newTotalPrice;
              timeline.dataset.bonusPercentage = newBonusPercentage;
              this.handleTimeLineUpdate(this.querySelector(".cart_timeline"));
            }
          })
          .catch((error) => {
            // if something goes wrong we call function again with delay
            this.checkCartFromApiAndUpdateTimeline(cartUpdateDelay);
          });
      });
    }
  */

  checkCartFromApiAndUpdateTimeline() {
    return new Promise(() => {
      fetch(cartUpdateUrl, { ...fetchConfig() })
        .then((response) => response.json())
        .then(async (response) => {  // Make this async to handle the sequence
          const timeline = this.querySelector(".cart_timeline");
          const bonusTwoId = parseInt(timeline.dataset.bonusTwoId);
          const rateTwo = parseInt(timeline.dataset.rateTwo);

          // 1. Calculate real total WITHOUT bonus items first
          const itemTotal = response.items.reduce((acc, item) => {
            // Only count non-bonus items
            if (!item.properties || (!item.properties._isBonusTwo && !item.properties._isBonusThree)) {
              acc += item.final_line_price / 100;
            }
            return acc;
          }, 0);

          // 2. Immediately remove bonus if below threshold
          if (itemTotal < rateTwo) {
            const bonusExists = document.querySelector(`div[data-cartItem-id="${bonusTwoId}"]`);
            if (bonusExists) {
              await this.updateQuantityMultiItems([bonusTwoId], [0], ["minus"], [], false, true);
            }
          }

          // 3. Update display with correct total
          timeline.dataset.cartTotal = itemTotal;
          timeline.dataset.bonusPercentage = Math.floor(
            itemTotal / (timeline.dataset.rateThree / 100)
          );

          this.handleTimeLineUpdate(this.querySelector(".cart_timeline"));
        })
        .catch((error) => {
          console.error("Error in cart update:", error);
          setTimeout(() => {
            this.checkCartFromApiAndUpdateTimeline();
          }, 3000);
        });
    });
  }

  updateBagCount() {
    let item_count = Array.from(
      document.querySelectorAll('.quantity-select[data-quantity]')
    ).reduce(
      (total, quantityInput) => {
        if (!quantityInput.disabled) {
          return total + parseInt(quantityInput.value);
        }

        return total;
      }, 0
    );
    const cartCount = document.querySelector('cart-toggle span');
    cartCount.innerHTML = 'Bag&nbsp;(' + item_count + ')';

    const cartCountMobileEls = document.querySelectorAll('cart-toggle .mobile-cart span');
    cartCountMobileEls.forEach(element => {
      element.innerHTML = item_count;
    });
  }

  updateTimeline(state) {
    const cartTimeline = document.getElementsByClassName("cart_timeline")[0];
    let variantsId = JSON.parse(cartTimeline.dataset.cartVariants);
    let bonusTwoId = parseInt(cartTimeline.dataset.bonusTwoId);
    let rateTwo = parseInt(cartTimeline.dataset.rateTwo);
    let bonusThreeId = parseInt(cartTimeline.dataset.bonusThreeId);
    let rateThree = parseInt(cartTimeline.dataset.rateThree);
    let total = parseInt(cartTimeline.dataset.cartTotal);
    let bonuses = [];

    if (state == "minus") {
      // if total is under the second set rate AND if the bonus is in cart > remove it
      if (total < rateTwo && variantsId.includes(bonusTwoId)) {
        bonuses.push(bonusTwoId);
      }
      // if total is under the third set rate AND if the bonus is in cart > remove it
      if (total < rateThree && variantsId.includes(bonusThreeId)) {
        bonuses.push(bonusThreeId);
      }
    }
    else {
      // if total has passed the second set rate AND if the bonus is not yet in cart > add it
      if (total >= rateTwo && !variantsId.includes(bonusTwoId)) {
        bonuses.push(bonusTwoId);
      }

      // if total has passed the third set rate AND if the bonus is not yet in cart > add it
      if (total >= rateThree && !variantsId.includes(bonusThreeId)) {
        bonuses.push(bonusThreeId);
      }
    }

    return bonuses;

  }

  handleTimeLineUpdate(newHtml) {
    const timeline = document.querySelector(".black_timeline");
    const activeTimeline = timeline.querySelector(".cart_timeline_line.active");
    const parsedNewDom = new DOMParser()
      .parseFromString(newHtml, "text/html");
    const newTimeline = parsedNewDom.querySelector(".black_timeline");
    if (timeline === null) return;
    if (newTimeline === null) return;
    const bonusPercentage = newTimeline.querySelector('.cart_timeline').dataset.bonusPercentage;
    timeline.style.width = `calc(${bonusPercentage}%)`;
    activeTimeline.style.width = `calc(${Math.min(bonusPercentage, 98)}%)`;
    timeline.querySelector('.cart_timeline').setAttribute("data-cart-total", newTimeline.querySelector('.cart_timeline').dataset.cartTotal);
    timeline.querySelector('.cart_timeline').setAttribute("data-bonus-percentage", newTimeline.querySelector('.cart_timeline').dataset.bonusPercentage);
    timeline.querySelector('.cart_timeline').setAttribute("data-cart-variants", newTimeline.querySelector('.cart_timeline').dataset.cartVariants);
    timeline.querySelector('.cart_timeline').setAttribute("data-bonus-two-id", newTimeline.querySelector('.cart_timeline').dataset.bonusTwoId);
    timeline.querySelector('.cart_timeline').setAttribute("data-bonus-three-id", newTimeline.querySelector('.cart_timeline').dataset.bonusThreeId);
    timeline.querySelector('.cart_timeline').setAttribute("data-rate-two", newTimeline.querySelector('.cart_timeline').dataset.rateTwo);
    timeline.querySelector('.cart_timeline').setAttribute("data-rate-three", newTimeline.querySelector('.cart_timeline').dataset.rateThree);

  }

  updateQuantityMultiItems(variantsIds, quantities, names, lines, isSizeChange, skipTimelineUpdate = false) {
    return new Promise((resolve, reject) => {
      let attributes = {};
      if (!skipTimelineUpdate) {

        const timeline = this.querySelector(".cart_timeline");
        let bonusPercentage = timeline.dataset.bonusPercentage;

        // for timeline animation to work properly - need to know what was the previous bonus state
        attributes = {
          "_previousBonusPercentage": bonusPercentage
        };
      }

      let formData = {
        sections: this.getSectionsToRender().map((section) => section.section),
        sections_url: window.location.pathname,
        updates: {},
        attributes: attributes
      };

      variantsIds.forEach(function (id, index) {
        formData['updates'][parseInt(id)] = quantities[index];
      });

      const body = JSON.stringify(formData);

      return fetch(`${routes.cart_update_url} `, { ...fetchConfig(), ...{ body } })
        .then((response) => {
          return response.text();

        })
        .then((state) => {
          const parsedState = JSON.parse(state);
          this.parsedId = parsedState.product_id;

          if (!isSizeChange) {
            this.classList.toggle("is-empty", parsedState.item_count === 0);

            if (this.cartFooter)
              this.cartFooter.classList.toggle(
                "is-empty",
                parsedState.item_count === 0
              );


            this.getSectionsToRender().forEach((section) => {
              const elementToReplace =
                document
                  .getElementById(section.id)
                  .querySelector(section.selector) ||
                document.getElementById(section.id);
              const newHtml = this.getSectionInnerHTML(
                parsedState.sections[section.section],
                section.selector
              );
              if (section.id == "cart_timeline") {
                this.handleTimeLineUpdate(newHtml);
              } else {
                elementToReplace.innerHTML = newHtml
              }
            });

            names.forEach(function (name, index) {
              this.updateLiveRegions();
              if (!lines) {
                return;
              }
              const lineItem = document.getElementById(`CartItem-${lines[index]}`);
              if (lineItem && lineItem.querySelector(`[name="${name}"]`))
                lineItem.querySelector(`[name="${name}"]`).focus();
              this.disableLoading();
            }.bind(this));
          }
          this.updateBagCount();
          this.addBonusDrawerEventListeners();
          // fire 'cartChanged' event
          document.dispatchEvent(new CustomEvent('cartChanged', {}));
          resolve(state);
          this.handleCartDataUpdate(cartUpdateDelay);
        })

        .catch((e) => {
          this.querySelectorAll(".loading-overlay").forEach((overlay) =>
            overlay.classList.add("hidden")
          );
          document.getElementById("cart-errors").textContent =
            window.cartStrings.error;
          this.disableLoading();

          this.handleCartDataUpdate(cartUpdateDelay);
        });
    });
  }

  // developer note: this could be refactored
  updateQuantity(line, variantId, quantity, state, isSizeChange) {
    return new Promise((resolve, reject) => {

      this.enableLoading(line);
      // if adding quantity of item
      if (state == "plus") {
        this.updateQuantityMultiItems([variantId], [quantity, 0, 0], [state], [line], false).then(function () {
          let bonuses = this.updateTimeline(state);
          if (bonuses.length > 0) {
            this.addProducts(bonuses).then(function () {
              resolve();
            }.bind(this));
          }
          else {
            resolve();
          }
        }.bind(this));
      }
      // if subtracting quantity of item
      else {
        this.updateQuantityMultiItems([variantId], [quantity, 0, 0], [state], [line], isSizeChange).then(function () {
          let bonuses = this.updateTimeline(state);
          if (bonuses.length > 0) {
            this.updateQuantityMultiItems([...bonuses], [0, 0], ["minus", "minus"], [], isSizeChange, true).then(function () {
              resolve();
            });
          }
          else {
            resolve();
          }
        }.bind(this));
      }
    });
  }

  updateLiveRegions() {
    this.lineItemStatusElement.setAttribute("aria-hidden", true);

    const cartStatus = document.getElementById("cart-live-region-text");
    cartStatus.setAttribute("aria-hidden", false);

    setTimeout(() => {
      cartStatus.setAttribute("aria-hidden", true);
    }, 1000);

    this.addDiscountIconEventListeners();
  }

  getSectionInnerHTML(html, selector) {
    return new DOMParser()
      .parseFromString(html, "text/html")
      .querySelector(selector).innerHTML;
  }

  enableLoading(line) {
    document
      .getElementById("cart-drawer")
      .classList.add("cart__items--disabled");
    this.querySelectorAll(`#CartItem-${line} .loading-overlay`).forEach(
      (overlay) => overlay.classList.remove("hidden")
    );
    document.activeElement.blur();
    this.lineItemStatusElement.setAttribute("aria-hidden", false);
  }

  disableLoading() {
    document
      .getElementById("cart-drawer")
      .classList.remove("cart__items--disabled");
  }

  openBonusDrawer(e) {
    if (e.target.classList.contains("_isBonusTwo")) {
      document.getElementById("bonus-drawer").classList.add("bonus-collection-two-active");
      document.getElementById("bonus-drawer").classList.remove("bonus-collection-three-active");
    }
    if (e.target.classList.contains("_isBonusThree")) {
      document.getElementById("bonus-drawer").classList.add("bonus-collection-three-active");
      document.getElementById("bonus-drawer").classList.remove("bonus-collection-two-active");
    }
    document.getElementById("bonus-drawer").classList.remove("close-drawer");
  }

  closeBonusDrawer() {
    document.getElementById("bonus-drawer").classList.add("close-drawer");
  }

  addBonusDrawerEventListeners() {
    this.querySelectorAll(".open-bonus-drawer").forEach((button) => {
      button.addEventListener("click", this.openBonusDrawer);
    });
  }

  // add event listeners to 'bonus-product__select' buttons
  addBonusProductEventListeners() {
    document.querySelectorAll(".bonus-product__select").forEach((button) => {
      button.addEventListener("click", e => {
        let id;
        // cart_timeline
        const cart_timeline = document.getElementById("cart_timeline").querySelector(".cart_timeline");
        if (e.target.classList.contains("collection-two")) {
          // get 'cart_timeline' 'data-bonus-two-id' data attribute
          id = cart_timeline.dataset.bonusTwoId;
        }
        if (e.target.classList.contains("collection-three")) {
          // get 'cart_timeline' 'data-bonus-two-id' data attribute
          id = cart_timeline.dataset.bonusThreeId;
        }
        // const dataset
        const dataset = e.target.dataset;

        // if product already selected
        if (dataset.variantId == id) {
          // close bonus drawer
          this.closeBonusDrawer();
          return;
        }
        // remove id bonusTwoId from cart
        this.updateQuantityMultiItems([id], [0], ["minus"]).then(function () {
          // set cartTimeline data attribute 'bonusTwoId' to dataset.variantId
          if (e.target.classList.contains("collection-two")) {
            document.getElementById("cart_timeline").querySelector(".cart_timeline").dataset.bonusTwoId = dataset.variantId;
          }
          if (e.target.classList.contains("collection-three")) {
            document.getElementById("cart_timeline").querySelector(".cart_timeline").dataset.bonusThreeId = dataset.variantId;
          }

          this.addProducts([dataset.variantId]).then(function () {
            if (e.target.classList.contains("collection-two")) {
              // set 'cart_timeline_item_img' src to dataset.bonusImg
              document.querySelectorAll(".cart_timeline_item_img")[1].src = dataset.bonusImage;
              // set 'cart_timeline_item_text' text to dataset.bonusText
              document.querySelectorAll(".cart_timeline_item_text")[1].textContent = dataset.bonusText;
            }
            if (e.target.classList.contains("collection-three")) {
              // set 'cart_timeline_item_img' src to dataset.bonusImg
              document.querySelectorAll(".cart_timeline_item_img")[2].src = dataset.bonusImage;
              // set 'cart_timeline_item_text' text to dataset.bonusText
              document.querySelectorAll(".cart_timeline_item_text")[2].textContent = dataset.bonusText;
            }

          }.bind(this));
        }.bind(this));

        // close bonus drawer
        this.closeBonusDrawer();

      });
    });
  }

  addBonusDrawerCloseEventListeners() {
    document.getElementById("bonus-drawer").querySelector(".icon-close").addEventListener("click", this.closeBonusDrawer);
  }

  closeBonusDrawer() {
    document.getElementById("bonus-drawer").classList.add("close-drawer");
  }

  // for all '.bonus-product-select' select element, add event listener on select
  addBonusProductSelectEventListeners() {
    document.querySelectorAll(".bonus-product-select").forEach((select) => {
      select.addEventListener("change", e => {
        let variantId = e.target.options[e.target.selectedIndex].value;
        let selectButton = e.target.closest(".bonus-product").querySelector(".bonus-product__select");
        selectButton.dataset.variantId = variantId;
      });
    });
  }

  // add event listener for discount icon
  addDiscountIconEventListeners() {
    this.discountAmountIcon = this.querySelector('.discount-total__icon');
    this.discountText = this.querySelector('.discount-info');

    if (!this.discountText || !this.discountAmountIcon) {
      return;
    }

    let isAnimating = false;

    this.discountAmountIcon.addEventListener("mouseenter", () => {
      if (isAnimating) return; // If the animation is already running, do nothing

      isAnimating = true;

      this.discountText.classList.remove('fade-out');
      this.discountText.classList.add('fade-in');

      setTimeout(() => {
        this.discountText.classList.remove('fade-in');
        this.discountText.classList.add('fade-out');

        isAnimating = false;
      }, 3000);
    });

    this.discountAmountIcon.addEventListener("touchstart", () => {
      if (isAnimating) return; // If the animation is already running, do nothing

      isAnimating = true;

      this.discountText.classList.remove('fade-out');
      this.discountText.classList.add('fade-in');

      setTimeout(() => {
        this.discountText.classList.remove('fade-in');
        this.discountText.classList.add('fade-out');

        isAnimating = false;
      }, 3000);
    });
  }

  cartTimelineUpdate() {
    const cartTimelineBlack = document.querySelector(".black_timeline .cart_timeline");
    const cartTimelineGray = document.querySelector(".gray_timeline .cart_timeline");
    // set black timeline width to gray timeline width (element width)
    if (cartTimelineBlack && cartTimelineGray) {
      cartTimelineBlack.style.width = cartTimelineGray.offsetWidth + "px";
    }
  }
}

customElements.define("cart-items", CartItems);
