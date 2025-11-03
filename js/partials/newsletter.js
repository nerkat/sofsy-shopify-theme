/* eslint-disable require-jsdoc */

class LocalizationForm extends HTMLElement {
    constructor() {
        super();
        this.elements = {
            input: this.querySelector('input[name="locale_code"], input[name="country_code"]'),
            button: this.querySelector('button'),
            panel: this.querySelector('.disclosure__list-wrapper'),
        };
        this.elements.button.addEventListener('click', this.openSelector.bind(this));
        this.elements.button.addEventListener('focusout', this.closeSelector.bind(this));
        this.addEventListener('keyup', this.onContainerKeyUp.bind(this));

        this.querySelectorAll('a').forEach((item) => item.addEventListener('click', this.onItemClick.bind(this)));
    }

    hidePanel() {
        this.elements.button.setAttribute('aria-expanded', 'false');
        this.elements.panel.setAttribute('hidden', true);
    }

    onContainerKeyUp(event) {
        if (event.code.toUpperCase() !== 'ESCAPE') return;

        this.hidePanel();
        this.elements.button.focus();
    }

    onItemClick(event) {
        event.preventDefault();
        const form = this.querySelector('form');
        this.elements.input.value = event.currentTarget.dataset.value;
        if (form) form.submit();
    }

    openSelector() {
        this.elements.button.focus();
        this.elements.panel.toggleAttribute('hidden');
        this.elements.button.setAttribute('aria-expanded', (this.elements.button.getAttribute('aria-expanded') === 'false').toString());
    }

    closeSelector(event) {
        const shouldClose = event.relatedTarget && event.relatedTarget.nodeName === 'BUTTON';
        if (event.relatedTarget === null || shouldClose) {
            this.hidePanel();
        }
    }
}

customElements.define('localization-form', LocalizationForm);

const newsletterInput = document.getElementById('NewsletterForm--footer');
const newsletterButton = document.getElementById('Subscribe--footer');
const privacyCheckbox = document.querySelector('.privacy-checkbox');
const checkbox = document.querySelector('#privacyPolicyCheckbox');
const checkbox_error = document.querySelector('.checkbox-error');

newsletterInput.value = '';

newsletterInput.addEventListener('change', (event) => {
    const input = event.target;
    if (input.value != '') {
        input.classList.add('field__input--filled');
    } else {
        input.classList.remove('field__input--filled');
    }
});

/**
 * Validates e-mail
 * @constructor
 * @param {boolean} inlineValidation Add a class to the whole form so we can
 *  hide,show elements if email is valid or not .
 */
function validateNewsletterForm(inlineValidation) {
    const email = newsletterInput.value;

    const label = document.querySelector('.footer__newsletter .field__label');
    const filter = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

    if (inlineValidation !== true) {
        if (filter.test(email)) {
            newsletterInput.classList.remove('field__input--error');
            label.innerHTML = newsletterLabel;
            return true;
        } else {
            newsletterInput.classList.add('field__input--error');
            label.innerHTML = newsletterError;
            return false;
        }
    } else {
        const newsletterForm = document.getElementById('ContactFooter');
        if (filter.test(email)) {
            newsletterForm.classList.add('--email-is-valid');
            newsletterInput.classList.remove('field__input--error');
            label.innerHTML = newsletterLabel;
        } else {
            newsletterForm.classList.remove('--email-is-valid');
        }
    }
}

newsletterInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        validateNewsletterForm();
        validateCheckbox();

        if (validateNewsletterForm() === false) {
            e.preventDefault();
        }
    }
});

newsletterInput.addEventListener('blur', function() {
    validateNewsletterForm();
});

newsletterInput.addEventListener('input', (event) => {
    // if input is empty, remove error class and change label text back to default
    if (newsletterInput.value === '') {
        newsletterInput.classList.remove('field__input--error');
        const label = document.querySelector('.footer__newsletter .field__label');
        label.innerHTML = newsletterLabel;
    }
    validateNewsletterForm(true);
});

newsletterButton?.addEventListener('click', function(event) {
    event.preventDefault();
    validateNewsletterForm();
    validateCheckbox();

    if (validateNewsletterForm() === false || validateCheckbox() === false) {
        return false;
    } else {
        const form = document.querySelector('#ContactFooter');
        const formData = new FormData(form);

        fetch('/contact#ContactFooter', {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest', // This header can be useful for backend logic
            },
        })
            .then((response) => response.text()) // Use .text() if the response is HTML
            .then((data) => {
            // Parse HTML response and display messages accordingly
                const parser = new DOMParser();
                const doc = parser.parseFromString(data, 'text/html');

                const errorElement = doc.querySelector('.newsletter-form__message--error');
                const successElement = doc.querySelector('.newsletter-form__message--success');

                if (errorElement) {
                    document.getElementById('ContactFooter-error').style.opacity = 1;
                } else if (successElement) {
                    document.getElementById('ContactFooter-success').style.opacity = 1;
                }
            })
            .catch((error) => {
                console.error('Error:', error);
            });
    }
});

checkbox.addEventListener('change', validateCheckbox);

function validateCheckbox() {
    const newsletterCheckbox = document.getElementById('NewsletterPrivacPolicyCheckbox');

    if (!checkbox.checked) {
        newsletterCheckbox.classList.add('error');
        checkbox_error.style.display = 'block';
        return false;
    } else {
        newsletterCheckbox.classList.remove('error');
        checkbox_error.style.display = 'none';
        return true;
    }
}
