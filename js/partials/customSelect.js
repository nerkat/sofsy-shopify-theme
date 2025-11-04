/* eslint-disable max-len */
/* eslint-disable require-jsdoc */

function mobileSelect() {
    const activeLink = document.querySelector('.sofsy-secondary-navigation__linklist-item--active');
    const secondaryNavigation = document.querySelector('.sofsy-secondary-navigation__linklist');

    if (activeLink != null ) {
        activeLink.addEventListener('click', (e) => {
            secondaryNavigation.classList.toggle('active');
            e.preventDefault();
        });
    }
}

mobileSelect();
