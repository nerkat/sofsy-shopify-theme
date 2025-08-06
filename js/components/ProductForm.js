// Check if 'product-form' is not already a defined custom element
if (!customElements.get("product-form")) {

    // Define 'product-form' as a new custom element
    customElements.define(
        "product-form",

        // 'ProductForm' extends from the base HTMLElement class
        class ProductForm extends HTMLElement {
            constructor() {
                // Call the constructor of the parent class (HTMLElement)
                super();

                // Initialize form, cartItems, and submitButton for the component
                this.form = this.querySelector("form");
                this.form.querySelector("[name=id]").disabled = false;
                // Add an event listener to the form to handle submit events
                this.form.addEventListener("submit", this.onSubmitHandler.bind(this));
                this.cartItems = document.querySelector("cart-items");
                this.submitButton = this.querySelector('[type="submit"]');
            }

            // Lifecycle callback that is called when the custom element is added to the DOM
            connectedCallback() {
                // Handle sold out message when the element is added to the DOM
                this.handleSoldOutMessage();

                // Check if a variant is already selected
                this.checkForSelecedVariant();
            }

            // Event handler for form submission
            onSubmitHandler(evt) {
                evt.preventDefault(); // Prevent default form submission behavior
                // If submitButton is disabled, return
                if (this.submitButton.getAttribute("aria-disabled") === "true") return;

                this.handleErrorMessage(); // Handle form submission errors

                // Add loading state to submitButton
                this.submitButton.setAttribute("aria-disabled", true);
                this.submitButton.classList.add("loading");
                this.querySelector(".loading-overlay__spinner").classList.remove("hidden");

                // Retrieve product quantity from the input
                let quantity = document.querySelector(".quantity__input").value;

                // Add the product(s) to the cart and handle the response
                this.cartItems.addProducts([this.dataset.id], quantity, true).then((response) => {
                    // Handle server-side errors
                    if (response.status) {
                        this.handleErrorMessage(response.description);

                        const soldOutMessage =
                            this.submitButton.querySelector(".sold-out-message");
                        if (!soldOutMessage) return;
                        // If product is sold out, show the sold out message and disable the submit button
                        this.submitButton.setAttribute("aria-disabled", true);
                        this.submitButton.querySelector("span").classList.add("hidden");
                        soldOutMessage.classList.remove("hidden");
                        this.error = true;
                        return;
                    }

                    // If no server-side error, process the successful addition of the product(s) to the cart
                    this.error = false;
                    const quickAddModal = this.closest("quick-add-modal");
                    if (quickAddModal) {
                        document.body.addEventListener(
                            "modalClosed",
                            () => {
                                setTimeout(() => {
                                    // Update the cart contents after the modal is closed
                                    this.cartItems.renderContents(response);
                                });
                            },
                            { once: true }
                        );
                        quickAddModal.hide(true);
                    } else {
                        // If there's no modal, update the cart contents immediately
                        this.cartItems.renderContents(response);
                    }
                    this.cartItems.viewDrawer();
                })
                    .finally(() => {
                        let bonuses = this.cartItems.updateTimeline('plus');
                        if (bonuses.length > 0) {
                            // If there are bonuses, add them to the cart
                            this.cartItems.addProducts(bonuses).then((response) => {
                                // Update timeline state style after bonuses have been added
                                this.cartItems.updateTimelineStateStyle();
                                this.submitButton.classList.remove("loading");
                                if (!this.error) this.submitButton.removeAttribute("aria-disabled");
                                this.querySelector(".loading-overlay__spinner").classList.add("hidden");
                            });
                        }
                        else {
                            // If there are no bonuses, just update the timeline state style
                            this.cartItems.updateTimelineStateStyle();
                            this.submitButton.classList.remove("loading");
                            if (!this.error) this.submitButton.removeAttribute("aria-disabled");
                            this.querySelector(".loading-overlay__spinner").classList.add("hidden");
                        }

                    });

            }

            // Handle form submission errors
            handleErrorMessage(errorMessage = false) {
                this.errorMessageWrapper =
                    this.errorMessageWrapper ||
                    this.querySelector(".product-form__error-message-wrapper");
                if (!this.errorMessageWrapper) return;
                this.errorMessage =
                    this.errorMessage ||
                    this.errorMessageWrapper.querySelector(
                        ".product-form__error-message"
                    );

                this.errorMessageWrapper.toggleAttribute("hidden", !errorMessage);

                // Update the error message if there is one
                if (errorMessage) {
                    this.errorMessage.textContent = errorMessage;
                }
            }

            // Handle sold out message for the product
            handleSoldOutMessage() {
                // Attach an event listener to each variant radio input
                document.querySelectorAll(".product__info-container variant-radios input").forEach((input) => {
                    input.addEventListener("change", () => {
                        // Retrieve the variant information from the variant radios
                        let radios = document.querySelector('variant-radios');
                        let variants = JSON.parse(radios.querySelector('[type="application/json"]').textContent);
                        let selectedVariant = null;
                        variants.forEach((variant) => {
                            // Identify the selected variant
                            if (variant.title == input.value) {
                                selectedVariant = variant;
                            }
                        });

                        // If a variant is selected, update the product form and the price
                        if (selectedVariant && selectedVariant.available) {
                            this.dataset.id = selectedVariant.id;
                            document.querySelector('#product_form_id').classList.add('size-selected');
                            document.querySelectorAll('#product_form_id .product-form__submit').forEach((button) => {
                                button.disabled = false;
                            });

                            window.initProdcutPageSwatches();
                        }
                        if (selectedVariant && !selectedVariant.available) {
                            radios.selectFirstAvailableVariant();
                        }

                    });
                });
            }

            checkForSelecedVariant() {
                let radios = document.querySelector('variant-radios');
                let variants = JSON.parse(radios.querySelector('[type="application/json"]').textContent);
                let selectedVariant = null;
                variants.forEach((variant) => {
                    // Identify the selected variant
                    if (variant.title == radios.querySelector('input:checked')?.value) {
                        selectedVariant = variant;
                    }
                });

                if (selectedVariant && selectedVariant.available) {
                    this.dataset.id = selectedVariant.id;
                    document.querySelector('#product_form_id').classList.add('size-selected');

                    document.querySelectorAll('#product_form_id .product-form__submit').forEach((button) => {
                        button.disabled = false;
                    });

                    try {
                        window.initProdcutPageSwatches();
                    }
                    catch (e) {
                        console.error("Error initializing product page swatches:", e);
                    }
                }
                if (selectedVariant && !selectedVariant.available) {
                    radios.selectFirstAvailableVariant();
                }
            }
        }
    );
}
