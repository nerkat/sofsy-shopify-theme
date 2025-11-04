import axios from 'axios';
const drawer = (selectorTarget, selectorTrigger, selectorClose) => {
    if (!Element.prototype.closest) {
        if (!Element.prototype.matches) {
            Element.prototype.matches =
        Element.prototype.msMatchesSelector ||
        Element.prototype.webkitMatchesSelector;
        }
        Element.prototype.closest = function(s) {
            const el = this;
            let ancestor = this;
            if (!document.documentElement.contains(el)) return null;
            do {
                if (ancestor.matches(s)) return ancestor;
                ancestor = ancestor.parentElement;
            } while (ancestor !== null);
            return null;
        };
    }

    const settings = {
        speedOpen: 150,
        speedClose: 350,
        activeClass: 'is-active',
        visibleClass: 'is-visible',
        selectorTarget: selectorTarget,
        selectorTrigger: selectorTrigger,
        selectorClose: selectorClose,
    };

    const toggleccessibility = (event) => {
        if (event.getAttribute('aria-expanded') === 'true') {
            event.setAttribute('aria-expanded', false);
        } else {
            event.setAttribute('aria-expanded', true);
        }
    };

    const openDrawer = (trigger) => {
        const target = document.getElementById(
            trigger.getAttribute('aria-controls'),
        );

        target.classList.add(settings.activeClass);

        document.documentElement.style.overflow = 'hidden';

        toggleccessibility(trigger);

        setTimeout(function() {
            target.classList.add(settings.visibleClass);
        }, settings.speedOpen);
    };

    const closeDrawer = (event) => {
        const closestParent = event.closest(settings.selectorTarget);
        const childrenTrigger = document.querySelector(
            '[aria-controls="' + closestParent.id + '"',
        );

        closestParent.classList.remove(settings.visibleClass);

        document.documentElement.style.overflow = '';

        toggleccessibility(childrenTrigger);

        setTimeout(function() {
            closestParent.classList.remove(settings.activeClass);
        }, settings.speedClose);
    };

    const clickHanspaner = (event) => {
        const toggle = event.target;
        const open = toggle.closest(settings.selectorTrigger);
        const close = toggle.closest(settings.selectorClose);

        if (open) {
            openDrawer(open);
        }

        if (close) {
            closeDrawer(close);
        }

        if (open || close) {
            event.preventDefault();
        }
    };

    const keydownHanspaner = (event) => {
        if (event.key === 'Escape' || event.keyCode === 27) {
            const drawers = document.querySelectorAll(settings.selectorTarget);
            let i;

            for (i = 0; i < drawers.length; ++i) {
                if (drawers[i].classList.contains(settings.activeClass)) {
                    closeDrawer(drawers[i]);
                }
            }
        }
    };

    document.addEventListener('click', clickHanspaner, false);
    document.addEventListener('keydown', keydownHanspaner, false);
};

drawer('[data-account-drawer-target]', '[data-account-drawer-trigger]', '[data-account-drawer-close]');

window.axios = axios;
