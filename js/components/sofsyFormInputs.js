/**
 * This script is designed to handle form validation for a contact form.
 *
 * Features:
 * 1. Validates individual input fields for emptiness.
 * 2. Validates all input fields when the form's submit button is clicked.
 * 3. Removes hidden input fields from the form before submission.
 *
 * Primary Functions:
 * - inputCheck(input): Checks and updates the validation state of a single input field.
 * - checkInputs(): Validates all input fields present on the page.
 * - initContactFormFields(): Sets up the event listeners for validation.
 * - removeHiddenInputsFromForm(): Removes hidden input fields from the form before submission.
 */


const inputCheck = (input) => {
    if (input.type === 'search' || !input.required) return;

    const inputParentElement = input.id === 'RegisterForm-phone' ? document.querySelector('.phone-fields') : input.parentNode;

    if (input.value === '') {
        inputParentElement.classList.add('field--with-error');
    } else if (input.type === 'email' && input.value !== '') {
        // Regular expression for email validation
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regex.test(input.value)) {
            inputParentElement.classList.add('field--with-error', 'field--invalid-email');
        } else {
            inputParentElement.classList.remove('field--with-error', 'field--invalid-email');
        }
    } else {
        inputParentElement.classList.remove('field--with-error');
    }
};

const checkLabel = (input) => {
    if (input.value === '') {
        input.parentNode.classList.remove('field--filled');
    } else {
        input.parentNode.classList.add('field--filled');
    }
};

const checkInputs = () => {
    const inputs = document.querySelectorAll('input.field__input');
    inputs.forEach((input) => {
        inputCheck(input);
        checkLabel(input);
    });
};

const formEmailInput = document.querySelector('#ContactForm-email');

if (formEmailInput?.value !== '') {
    formEmailInput?.addEventListener('blur', function() {
        inputCheck(this);
        checkLabel(this);
    });
}

// Remove hidden inputs from the form before submission
const removeHiddenInputsFromForm = () => {
    const hiddenInputs = document.querySelectorAll('.sofsy-contact-container .field.hidden');
    hiddenInputs.forEach((input) => {
        input.parentNode.removeChild(input);
    });
};

const initContactFormFields = () => {
    const button = document.querySelector('.sofsy-contact-container button[type=\'submit\']');
    if (button === null) return;
    button.addEventListener('click', (e) => {
        checkInputs();
        const errors = document.querySelectorAll('.sofsy-contact-container .field--with-error:not(.hidden)');
        if (errors.length === 0) {
            removeHiddenInputsFromForm();
        } else {
            e.preventDefault();
        }
    });
};

initContactFormFields();
