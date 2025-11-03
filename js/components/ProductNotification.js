import {
    isValidPhoneNumber,
    AsYouType,
} from 'libphonenumber-js';

/**
 * This script is designed to handle the "Notify Me" modal for products that are out of stock.
 *
 * Features:
 * 1. Validates input fields when they lose focus or when the notification button is clicked.
 *    - Specifically checks if the email field is empty or doesn't contain the "@" symbol.
 * 2. Submits the form data to an external service (Klaviyo) when the form is submitted.
 *    - Uses AJAX to asynchronously send the form data.
 *    - Displays success or error messages based on the response.
 *
 * Primary Functions:
 * - check(input): Validates individual input fields.
 * - initFields(): Initializes event listeners for input field validation.
 * - initForm(): Handles form submission, AJAX requests, and user feedback.
 */

const checkInputs = (input) => {
    if (input.value === '' || input.value.includes('@') === false) {
        input.classList.add('field--with-error');
    } else {
        input.classList.remove('field--with-error');
    }
};

/**
 * Validate the provided input field. Checks for non-empty values and correct email format.
 *
 * @param input - The input field to validate.
 */
const check = (input) => {
    // Check if input is empty and update error class accordingly
    if (input.value === '') {
        input.parentNode.classList.add('field--with-error');
    } else {
        input.parentNode.classList.remove('field--with-error');
    }

    // Check if email input has a valid format
    if (input.getAttribute('name') === 'email') {
        checkInputs(input);
    }
};

/**
 * Initialize event listeners for a collection of input fields.
 * On the "blur" event (when an input field loses focus), it validates the input
 * and updates its label accordingly.
 *
 * @param inputs - A collection of input fields to initialize.
 */
const initFields = (inputs) => {
    inputs.forEach((input) => {
        input.addEventListener('blur', () => {
            check(input);
        });
    });
};

const showFormMsg = (container, messageClass) => {
    container.querySelectorAll('.errorMessage').forEach((el) => el.style.opacity = 0);
    container.querySelector(messageClass).style.opacity = 1;
};

const hideFormOnSuccess = (container) => {
    container.querySelector('.product-popup-modal__content-info').style.opacity = 0;
    container.querySelector('button.button.button--full-width.button--primary').style.opacity = 0;
};

// Success/Error message persists when drawer is opened again
const resetForm = (container) => {
    // reset the form fields
    container.querySelector('.product-popup-modal__content-info').style.opacity = 1;
    container.querySelectorAll('.errorMessage').forEach((el) => el.style.opacity = 0);
    container.reset();
};

document.addEventListener('desktopNotifyMeOpened', (event) => {
    const desktopForm = document.querySelector('#PopupModal-productDrawer .notify-me-modal form');
    resetForm(desktopForm);
});

document.addEventListener('mobileNotifyMeOpened', (event) => {
    const mobileForm = document.querySelector('#PopupModal-productDrawer-mobile-notify .notify-me-modal form');
    resetForm(mobileForm);
});
/**
 * Handle the form submission.
 * This function sends the form data to Klaviyo using AJAX and
 * updates the UI based on the response.
 */
const handleSubmit = (container, selectedVariant) => {
    const emailInput = container.querySelector('input[name="email"]');
    const phoneMessage = container.querySelector('.phone-message');
    const countryCode = container.querySelector('select[name="countryCode"]');
    const phone = container.querySelector('input[name="phone"]');
    const selectedCountryCode = countryCode.options[countryCode.selectedIndex];
    const countryCodeName = selectedCountryCode.dataset.country;
    const phoneNumber = `${Number(countryCode.value)} ${Number(phone.value)}`;
    const formattedPhoneNumber = new AsYouType().input(phoneNumber);
    const isPhoneValid = isValidPhoneNumber(`+${formattedPhoneNumber}`, countryCodeName);

    if (isPhoneValid) {
        phoneMessage.classList.add('hidden');

        const options = {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'revision': '2024-07-15',
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                data: {
                    type: 'back-in-stock-subscription',
                    attributes: {
                        profile: {
                            data: {
                                type: 'profile',
                                attributes: {email: `${emailInput.value}`, phone_number: `+${formattedPhoneNumber}`},
                            },
                        },
                        channels: ['EMAIL', 'SMS'],
                    },
                    relationships: {
                        variant: {data: {type: 'catalog-variant', id: `$shopify:::$default:::${selectedVariant.id}`}},
                    },
                },
            }),
        };

        fetch('https://a.klaviyo.com/client/back-in-stock-subscriptions/?company_id=VMQtQt', options)
            .then((response) => console.log(response))
            .catch((err) => console.error(err));
        hideFormOnSuccess(container);
        showFormMsg(container, '.success-message');
    } else {
        hideFormOnSuccess(container);
        showFormMsg(container, '.phone-message');
    }
};

/**
 * Initialize the form to handle its submission event.
 * The function sets up the necessary AJAX request to Klaviyo
 * and validates the email input before submission.
 */
const initForm = () => {
    const notifyMeForm = document.querySelectorAll('.notify-me-modal form');
    const handleFormSubmit = (form) => {
        form.addEventListener('submit', function(event) {
            event.preventDefault();
            form.reportValidity();

            // Parse variant data and select the variant matching the out-of-stock size
            const radios = document.querySelector('variant-radios');
            const variants = JSON.parse(radios.querySelector('[type="application/json"]').textContent);
            let selectedVariant = null;
            variants.forEach((variant) => {
                if (variant.title == form.querySelector('.oos-size').textContent) {
                    selectedVariant = variant;
                }
            });

            // Check email input validity
            const submit = handleSubmit(form, selectedVariant);
            // checkInputs(emailInput, submit)
        });
    };
    notifyMeForm.forEach(handleFormSubmit);
};


const initProductNotification = () => {
    const inputs = document.querySelectorAll('.notify-me-modal .field__input');
    const button = document.querySelector('.notify-me-modal button.button');

    if (button === null) return;

    button.addEventListener('click', () => {
        inputs.forEach((input) => {
            check(input);
        });
    });
    initFields(inputs);
    initForm();
};
initProductNotification();
