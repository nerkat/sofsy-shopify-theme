/* eslint-disable max-len */
/* eslint-disable require-jsdoc */

class DetailsModal extends HTMLElement {
    constructor() {
        super();
        this.detailsContainer = this.querySelector('details');
        this.summaryToggle = this.querySelector('summary');

        this.detailsContainer.addEventListener(
            'keyup',
            (event) => event.code.toUpperCase() === 'ESCAPE' && this.close(),
        );
        this.summaryToggle.addEventListener(
            'click',
            this.onSummaryClick.bind(this),
        );
        this.querySelector('button[type="button"]').addEventListener(
            'click',
            this.close.bind(this),
        );

        this.summaryToggle.setAttribute('role', 'button');
    }

    isOpen() {
        return this.detailsContainer.hasAttribute('open');
    }

    onSummaryClick(event) {
        event.preventDefault();
        event.target.closest('details').hasAttribute('open') ?
            this.close() :
            this.open(event);
    }

    onBodyClick(event) {
        if (!this.contains(event.target) || event.target.classList.contains('modal-overlay')) this.close(false);
    }

    open(event) {
        this.onBodyClickEvent =
            this.onBodyClickEvent || this.onBodyClick.bind(this);
        event.target.closest('details').setAttribute('open', true);
        setTimeout(() => {
            event.target.closest('details').classList.add('--is-active');
            document.querySelector('html').classList.add('menu-open');
        }, 50);
        document.querySelector('html').addEventListener('click', this.onBodyClickEvent);
        document.querySelector('html').classList.add('overflow-hidden');

        trapFocus(
            this.detailsContainer.querySelector('[tabindex="-1"]'),
            this.detailsContainer.querySelector('input:not([type="hidden"])'),
        );
    }

    close(focusToggle = true) {
        setTimeout(() => {
            this.detailsContainer.removeAttribute('open');
            document.querySelector('html').classList.remove('menu-open');
        }, 800);

        removeTrapFocus(focusToggle ? this.summaryToggle : null);

        this.detailsContainer.classList.remove('--is-active');
        document.querySelector('html').removeEventListener('click', this.onBodyClickEvent);
        document.documentElement.classList.remove('overflow-hidden');
    }
}

customElements.define('details-modal', DetailsModal);
