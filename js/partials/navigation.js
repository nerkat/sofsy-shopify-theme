/* eslint-disable require-jsdoc */

import { waitForElm } from './waitForElm.js';

function openSofsySkinPicker() {
    const thisElements = document.querySelectorAll('.sofsy-perfect-shade-picker--header');

    function showSofySkinPicker() {
        if (window.setActiveSkinImage !== undefined) {
            window.setActiveSkinImage();
        }

        const skinPickerMenu = document.querySelector('.skin-picker-menu-section');
        if (skinPickerMenu) {
            skinPickerMenu.classList.toggle('--active');
        }

        // Toggle class also in the header
        thisElements.forEach(thisElement => {
            thisElement.classList.toggle('--active');
        });

        const body = document.querySelector('body');
        const hasActiveDrawer = document.querySelector('.skin-picker-menu-section.--active');
        if (hasActiveDrawer) {
            if (document.querySelector('body').classList.contains('drawer-menu-opened')) {
                body.classList.add('drawer-skinPicker-opened', 'drawer-skinPicker-withOpenMenu');
            }
            body.classList.add('drawer-skinPicker-opened');
        } else {
            body.classList.remove('drawer-skinPicker-opened', 'drawer-skinPicker-withOpenMenu');
        }

        const header = document.querySelector('.header.--animate-fadein');
        if (header) {
            setTimeout(function () {
                header.classList.remove('--animate-fadein');
                document.querySelector('#drawer-toggle .header__icon').classList.remove('--is-active');
                document.querySelector('body').classList.remove('drawer-menu-opened', 'menu-open');
            }, 500);
        }
    }

    document.body.addEventListener('click', function (event) {
        const thisElement = event.target.closest('.sofsy-perfect-shade-picker__item') || event.target.closest('.sofsy-perfect-shade-picker.mobile-skin-picker') || event.target.matches('.sofsy-perfect-shade-picker.mobile-skin-picker')
        if (!thisElement) return;
        event.preventDefault();
        let openPopup = true;
        if (window.innerWidth >= 989) {
            openPopup = false;
        }
        if (openPopup) {
            showSofySkinPicker();

            // Scroll to top using gsap
            gsap.to(window, { duration: 1, scrollTo: 0 });
        }
    });
}

function closeSofsySkinPicker() {

    const skinPickerMenu = document.querySelector('.skin-picker-menu-section');
    if (skinPickerMenu) {
        skinPickerMenu.classList.toggle('--active');
    }

    document.querySelector('body').classList.remove('drawer-skinPicker-opened', 'drawer-skinPicker-withOpenMenu');
    document.querySelector("html").classList.remove('overflow-hidden');
    document.querySelector('.header').removeAttribute('data-menu-open');
}

window.closeSofsySkinPicker = closeSofsySkinPicker;

function accordionMenu() {
    document.addEventListener('click', function (event) {
        if (!event.target.classList.contains('accordion-toggle')) return;

        event.preventDefault();

        const toggle = event.target;
        const content = document.querySelector(toggle.hash);
        if (!content) return;

        const isOpen = content.classList.contains('accordion-content--active');
        const allAccordions = document.querySelectorAll('.product-accordion .accordion-content');

        // Close all other accordions (at the same time)
        allAccordions.forEach((item) => {
            if (item !== content && item.classList.contains('accordion-content--active')) {
                const otherToggle = document.querySelector(`.accordion-toggle[href="#${item.id}"]`);
                item.style.maxHeight = item.scrollHeight + 'px';
                requestAnimationFrame(() => {
                    item.style.maxHeight = '0px';
                    item.classList.remove('accordion-content--active');
                    otherToggle?.classList.remove('active');
                });
            }
        });

        // Toggle clicked item
        if (!isOpen) {
            toggle.classList.add('active');
            content.classList.add('accordion-content--active');
            content.style.maxHeight = content.scrollHeight + 'px';

            content.addEventListener('transitionend', function handler() {
                if (content.classList.contains('accordion-content--active')) {
                    content.style.maxHeight = 'none';
                }
                content.removeEventListener('transitionend', handler);
            });
        } else {
            toggle.classList.remove('active');
            content.style.maxHeight = content.scrollHeight + 'px';
            requestAnimationFrame(() => {
                content.style.maxHeight = '0px';
                content.classList.remove('accordion-content--active');
            });
        }

        setTimeout(() => {
            window.dispatchEvent(new Event('accordion-toggle'));
        }, 400);
    });
}


// Desktop navigation

function toggleHoverClasses() {
    const allMenuItemsLinks = document.querySelectorAll('.parent__item');
    const parentItemA = document.querySelectorAll('.parent__item--a');
    const mobileParentItemA = document.querySelectorAll('.mobile__parent__item--a');
    const header = document.querySelector('header');
    const menuColumns = document.querySelectorAll('.child__column');

    let activeItem = null;
    parentItemA.forEach((item) => {
        item.addEventListener('mouseover', function (event) {

            if (item === activeItem) {
                return;
            }

            activeItem = item;
            hideSubmenu();
            header.querySelector('.header-overlay').style.minHeight = '0px';

            // Add active class to header in case a submenu is opened so we can play some animations
            let colunmHeight = 0
            if (item.closest('.parent__item').classList.value.includes('parent__item--has-submenu') && !item.closest('.parent__item').querySelector('.child').classList.value.includes('megaMenu')) {
                header.classList.add('--active-submenu');

                const menuChildren = item.closest('.parent__item').querySelectorAll('.child__column');
                let columnMaxChildren = null;
                menuChildren.forEach((item) => {
                    if (columnMaxChildren) {
                        if (item.children.length > columnMaxChildren.children.length) {
                            columnMaxChildren = item;
                        }
                    }
                    else {
                        columnMaxChildren = item;
                    }
                })

                columnMaxChildren.querySelectorAll('.child__item').forEach((item) => {
                    colunmHeight = colunmHeight + item.offsetHeight
                });
                const headerOverlayOffset = 80;
                let calcultedHeight = colunmHeight + headerOverlayOffset;
                if (calcultedHeight < 200) {
                    calcultedHeight = 200;
                }
                header.querySelector('.header-overlay').style.minHeight = calcultedHeight + 'px';
            }

            item.closest('.parent__item').classList.add('--active');
            const hoverColor = item.querySelector('span[data-hover-color]') ? item.querySelector('span[data-hover-color]').dataset.hoverColor : 'inherit';
            const handle = item.querySelector('span[data-hover-color]') ? item.querySelector('span[data-hover-color]').dataset.handle : 'inherit';

            toggleActiveClasses(hoverColor, item, true, handle);

            // Add classes to menu columns so we can animate them

            const menuColumns = item.closest('.parent__item').querySelectorAll('.child__column.sub-menu');

            let timeoutLength = 125;

            menuColumns.forEach((item) => {
                setTimeout(function () {
                    item.classList.add('--visible');
                }, timeoutLength);
                timeoutLength = timeoutLength + 125;
            });
        });
    });

    document.querySelector('header').addEventListener('mouseleave', function (event) {
        activeItem = null;
    });

    mobileParentItemA.forEach((item) => {
        item.addEventListener('click', function (event) {
            event.preventDefault();
            // Check if parent item already has --active class
            const isActive = item.closest('.parent__item').classList.contains('--active');

            if (!isActive) {
                // Remove --active from other parents
                const activeParent = document.querySelector('.--active-parent');
                if (activeParent) {
                    activeParent.classList.remove('--active-parent');
                }
                const itemParents = document.querySelectorAll('.sofsy-drawer-navigation-parents .parent__item');
                itemParents.forEach(parent => {
                    parent.classList.remove('--active');
                });

                // Remove --active from other submenus
                const allSubmenus = document.querySelectorAll('.sofsy-drawer-navigation-child-menu.--active');
                allSubmenus.forEach(submenu => {
                    submenu.classList.remove('--active');
                });

                item.closest('.parent__item').classList.add('--active');
                const handle = item.getAttribute('data-handle');
                const currentSubmenu = document.querySelector('.sofsy-drawer-navigation-child-menu[data-handle="' + handle + '"]');
                if (currentSubmenu) {
                    // Add --active to the current submenu
                    currentSubmenu.classList.add('--active');
                    document.querySelector('.menu-drawer__inner-container').scroll(0, 0)
                }
            }

            scrollToActiveChildMenu();
        });
    });

    const navigationChildrenContainerSelector = '.sofsy-drawer-navigation-children-container';
    let touchStartX = 0;
    let touchEndX = 0;
    let isSwipe = false;
    let resizeTimer;

    function scrollToActiveChildMenu() {
        const childMenu = document.querySelector('.sofsy-drawer-navigation-child-menu.--active');
        if (childMenu) {
            const childrenContainer = document.querySelector(navigationChildrenContainerSelector);
            const index = Array.from(childMenu.parentNode.children).indexOf(childMenu);
            const width = childMenu.offsetWidth;
            const offsetLeft = index * width;
            childrenContainer.scrollTo({
                left: offsetLeft,
                behavior: 'smooth'
            });
        }
    }

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);

        // Set a new timer to execute the code after a delay of 500 milliseconds
        resizeTimer = setTimeout(() => {
            scrollToActiveChildMenu();
        }, 300);
    });

    let scrolling = false;
    let scrollTimeout = null;
    document.querySelector('.menu-drawer').scrollBy(0, 100);
    document.querySelector('.menu-drawer').addEventListener('scroll', (event) => {
        console.log(event);
        scrolling = true;

        clearTimeout(scrollTimeout);

        // Set a new timeout
        scrollTimeout = setTimeout(() => {
            scrolling = false;
            console.log('User stopped scrolling');
        }, 1000);
    });

    document.addEventListener('touchstart', (event) => {
        if (event.target.closest(navigationChildrenContainerSelector) && !scrolling) {
            touchStartX = event.changedTouches[0].screenX;
            isSwipe = false; // Reset the flag when touch starts
        }
    });

    document.addEventListener('touchmove', (event) => {
        if (event.target.closest(navigationChildrenContainerSelector) && !scrolling) {
            const touchMoveX = event.changedTouches[0].screenX;
            const deltaX = touchMoveX - touchStartX;

            if (Math.abs(deltaX) > 10) {
                // If the touch move distance is larger than 10 pixels, consider it as a swipe
                isSwipe = true;
            }
        }
    });

    document.addEventListener('touchend', (event) => {
        const swipeThreshold = 105; // Define the swipe threshold value

        if (event.target.closest(navigationChildrenContainerSelector) && isSwipe && !scrolling) {
            touchEndX = event.changedTouches[0].screenX;
            const deltaX = touchEndX - touchStartX;

            // Check if the swipe distance is greater than the threshold
            if (Math.abs(deltaX) > swipeThreshold) {
                const childMenu = document.querySelector('.sofsy-drawer-navigation-child-menu.--active');

                if (childMenu) {
                    let prevNextChildMenu = null;

                    if (deltaX > 0) {
                        // Prev
                        prevNextChildMenu = childMenu.previousElementSibling;
                    } else {
                        // Next
                        prevNextChildMenu = childMenu.nextElementSibling;
                    }

                    if (prevNextChildMenu) {
                        const handle = prevNextChildMenu.getAttribute('data-handle');
                        const allSubmenus = document.querySelectorAll('.sofsy-drawer-navigation-child-menu.--active');
                        allSubmenus.forEach(submenu => {
                            submenu.classList.remove('--active');
                        });
                        mobileParentItemA.forEach((item) => {
                            const itemHandle = item.getAttribute('data-handle');
                            if (itemHandle === handle) {
                                item.parentNode.classList.add('--active');
                            } else {
                                item.parentNode.classList.remove('--active');
                            }
                        });
                        prevNextChildMenu.classList.add('--active');
                        scrollToActiveChildMenu();
                    }
                }
            }
        }
    });

    // Add hover classes to 1 level
    // Add hover classes to 2 level

    function toggleActiveClasses(colorOnHover, el, add, handle) {
        const dropdown = el.parentElement.querySelector('.child');
        if (!dropdown) return;
        const dropdownLinks = dropdown.querySelectorAll('.child__item--a span');
        const logo = document.querySelector('#sofsy-logotype');
        const headerElements = [
            document.querySelector('.headerLogoText'),
            document.querySelector('.account-link'),
            document.querySelector('.header__menu-item--search'),
            document.querySelector('cart-toggle')
        ];
        if (handle && handle != 'inherit') {
            logo.querySelector(".origin-logos").style.opacity = 0;
            logo.querySelector(".header__heading-" + handle) ? logo.querySelector(".header__heading-" + handle).style.opacity = 1 : null;
        }
        else {
            logo.querySelector(".origin-logos").style.opacity = 1;
            logo.querySelectorAll(".megaMenuLogo").forEach(el => el.style.opacity = 0);
        }

        let classToAdd = '';
        dropdown.dataset.class ? classToAdd = dropdown.dataset.class : null;


        if (add == true) {
            classToAdd ? dropdownLinks.forEach(el => el.classList.add(classToAdd)) : null;
            colorOnHover != '' ? parentItemA.forEach(el => el.setAttribute('style', `color: ${colorOnHover} !important`)) : null;
            headerElements.forEach(el => el != null ? el.setAttribute('style', `color:${colorOnHover} !important; border-bottom-color:${colorOnHover} !important`) : null);
        } else {
            colorOnHover != '' ? parentItemA.forEach(el => el.removeAttribute('style')) : null;
            headerElements.forEach(el => el != null ? el.removeAttribute('style') : null);
        }
    }

    parentItemA.forEach((item) => {
        changeHoverClasses(item);
    });

    function changeHoverClasses(item) {
        item.addEventListener('mouseover', function (event) {
            item.classList.remove('--item-out');
            item.classList.add('--item-hover');
        });

        item.addEventListener('mouseleave', function (event) {
            item.classList.add('--item-out');
            item.classList.remove('--item-hover');

            setTimeout(function () {
                item.classList.remove('--item-out');
            }, 300);
        });
    }

    function hideSubmenu() {
        header.classList.remove('--active-submenu');
        allMenuItemsLinks.forEach((item) => {
            item.classList.remove('--active');
            const parentItemLink = item.querySelector('.parent__item--a')
            parentItemLink ? toggleActiveClasses('initial', parentItemLink, false) : null
        });
        menuColumns.forEach((item) => {
            item.classList.remove('--visible');
        });
    }

    // Hide navigation, after user leaves the area of submenu overlay

    function hideInterval() {
        const header = document.querySelector('.header');
        const parent = document.querySelector('.parent');
        const child = document.querySelector('.child');
        const headerOverlay = document.getElementById('header-overlay');
        const childItems = document.querySelectorAll('.child__item');

        // We have to set a timeout and reset it everytime, we don't want the menu to be closed

        const menuTimeout = {
            hide() {
                hideSubmenu();
            },
            setup() {
                if (typeof this.timeoutID === 'number') {
                    this.cancel();
                }
                this.timeoutID = setTimeout(() => {
                    this.hide();
                }, 50);
            },
            cancel() {
                clearTimeout(this.timeoutID);
            },
        };
        headerOverlay.addEventListener('mouseleave', function (event) {
            menuTimeout.setup();
        });

        header.addEventListener('mouseleave', function (event) {
            menuTimeout.setup();
        });

        parent.addEventListener('mouseleave', function (event) {
            menuTimeout.setup();
        });

        headerOverlay.addEventListener('mouseover', function (event) {
            menuTimeout.cancel();
        });

        // Reset timeout

        header.addEventListener('mouseover', function (event) {
            menuTimeout.cancel();
        });

        parent.addEventListener('mouseover', function (event) {
            menuTimeout.cancel();
        });

        child.addEventListener('mouseover', function (event) {
            menuTimeout.cancel();
        });

        childItems.forEach((item) => {
            item.addEventListener('mouseover', function (event) {
                menuTimeout.cancel();
            });
        });

        // Reset on skinpicker mouse over as well

        const mainMenuSkinPicker = document.querySelector('.main-menu__skin-picker');

        if (mainMenuSkinPicker) {
            mainMenuSkinPicker.addEventListener('mouseover', function (event) {
                menuTimeout.cancel();
            });
        }
    }

    function hideMenuOnClickOutside() {
        const classNameSecondary = 'sofsy-perfect-shade-picker__item';

        const onClickOutside = (e) => {
            if (e.target.className.includes(classNameSecondary) === false) {
                hideSubmenu();
            }
        };

        window.addEventListener('click', onClickOutside);
    }
    hideInterval();
}

// Set width of child menu container based on users resolution to match the main nav
function setWidth(boxWidth, childMenu) {
    childMenu.forEach((item) => {
        item.setAttribute('style', 'width:' + boxWidth + 'px;');
    });
}

function setChildMenuWidth() {
    const parentMenu = document.querySelector('.parent');
    const childMenu = document.querySelectorAll('.child');
    let boxWidth = parentMenu.offsetWidth;
    // as long as the width id bigger than 20 (sometimes on mac we get 4 instead of 0 as a starting point), we can set the width of the child menu
    if (boxWidth > 20) {
        setWidth(boxWidth, childMenu);
    }
    // if the width is smaller than 20, we have to wait for the width to be set
    else {
        setTimeout(function () {
            setChildMenuWidth();
        }, 100);
    }

}

// Mobile nav

function animateDrawerMenuItems() {
    const allMenuItems = document.querySelectorAll('.sofsy-drawer-navigation-parent__item');
    const mainMenuItemsPrimary = document.querySelectorAll('.sofsy-drawer-navigation-parent__item--primary');
    const mainMenuItemsSecondary = document.querySelectorAll('.sofsy-drawer-navigation-parent__item--secondary');
    const mainMenuItemsChildren = document.querySelectorAll('.sofsy-drawer-navigation-child__item');

    const mainMenuToggle = document.querySelector('.header__icon--menu');
    const header = document.querySelector('.header');
    const body = document.querySelector('body');

    function toggleClasses() {
        const isOpened = mainMenuToggle.classList.contains('--is-active');
        body.classList.remove('drawer-skinPicker-opened', 'drawer-skinPicker-withOpenMenu');
        allMenuItems.forEach((item) => {
            item.classList.remove('--animate-reveal');
        });
        if (isOpened !== true) {
            let timeoutLength = 450;
            allMenuItems.forEach((item) => {
                setTimeout(function () {
                    item.classList.add('--animate-reveal');
                }, timeoutLength);
                timeoutLength = timeoutLength + 50;
            });

            mainMenuToggle.classList.add('--is-active');

            // Fade in Drawer

            header.classList.add('--animate-fadein');

            header.setAttribute('data-menu-open', '');

            // Add support classes to body
            document.querySelector("html").classList.add('overflow-hidden');
            body.classList.add('drawer-menu-opened');
            body.classList.add('menu-open');
        } else {
            setTimeout(function () {
                mainMenuToggle.classList.remove('--is-active');

                // Fade out Drawer

                header.classList.add('--animate-fadeout');

                header.removeAttribute('data-menu-open');

                // Remove support classes to body

                document.querySelector("html").classList.remove('overflow-hidden');
                body.classList.remove('drawer-menu-opened');
                body.classList.remove('menu-open');

                setTimeout(function () {
                    header.classList.remove('--animate-fadein');
                    header.classList.remove('--animate-fadeout');
                }, 550);
            }, 250);
        }
    }

    function slideInSubmenu() {
        const backArrow = document.getElementById('menu-drawer-back');
        const headerLogo = document.getElementById('sofsy-logotype');
        const searchForm = document.querySelector('.search');
        const searchInput = document.querySelector('.search-drawer .search__input');
        const searchSuggestions = document.querySelector('.predictive-search-suggestions');

        mainMenuItemsChildren.forEach((item) => {
            item.addEventListener('click', function (event) {
                event.stopPropagation();
            });
        });

        function hideMainMenuItems() {
            // Hide all parent items

            allMenuItems.forEach((item) => {
                item.classList.add('--is-hidden');
            });

            // Deactivate logotype in header

            headerLogo.classList.add('--is-hidden');

            setTimeout(function () {
                // Reveal back arrow

                backArrow.classList.add('--is-active');
            }, 350);
        }

        function openSlideInSubmenu(thisItem) {
            hideMainMenuItems();
            hideSecondaryMenuItems();
            // Activate submenu of clicked item

            setTimeout(function () {
                thisItem.classList.toggle('--is-active');
            }, 350);
        }

        function hideSecondaryMenuItems() {
            allMenuItems.forEach((item) => {
                if (item.classList.value.includes('--is-active')) {
                    item.classList.remove('--is-active');
                }
            });
        }

        function resetForm() {
            searchForm.reset();
            document.querySelector('predictive-search').removeAttribute('results');
        }

        function closeSlideInSubmenu() {
            hideSecondaryMenuItems();
            resetForm();

            let timeoutLength = 250;

            allMenuItems.forEach((item) => {
                setTimeout(function () {
                    item.classList.remove('--is-hidden');
                }, timeoutLength);

                timeoutLength = timeoutLength + 50;
            });

            backArrow.classList.remove('--is-active');

            setTimeout(function () {
                headerLogo.classList.remove('--is-hidden');
            }, 350);
        }

        mainMenuItemsPrimary.forEach((item) => {
            item.addEventListener('click', function (event) {
                openSlideInSubmenu(item);
            });
        });

        // Go back to level 1, reverse animations

        backArrow.addEventListener('click', function (event) {
            // Clear search

            closeSlideInSubmenu();

            // Hide suggestions

            searchSuggestions.classList.remove('--is-active');
            document.querySelector('#predictive-search-results-list').classList.remove('--is-active');
            document.querySelector('predictive-search').setAttribute('open', false);


        });

        // Display search suggestions on search input focus

        searchInput.addEventListener('focus', function (event) {
            // Hide main menu items and reveal back arrow
            hideMainMenuItems();
            hideSecondaryMenuItems();

            // Display suggestions
            setTimeout(function () {
                searchSuggestions.classList.add('--is-active');
            }, 350);
        });
    }

    function openSubmenu() {
        mainMenuItemsSecondary.forEach((item) => {
            item.addEventListener('click', function (event) {
                item.classList.toggle('--is-active');
            });
        });
    }

    openSubmenu();
    slideInSubmenu();

    mainMenuToggle.addEventListener('click', function (event) {
        if (body.classList.contains('drawer-skinPicker-opened')) {
            closeSofsySkinPicker();
            return;
        }
        toggleClasses();
    });
}


// We need to save what item from main navigation was clicked last time,
// so i can display correct breadcrumbs in the navigation on /collections/accessories page

function saveParentNavigationReferer() {
    const parentItems = document.querySelectorAll('.parent__item--a');
    const childItems = document.querySelectorAll('.child__item--a');

    parentItems.forEach((item) => {
        item.addEventListener('click', function (event) {
            // if item contains data attribute has-children set to true return
            if (item.dataset.hasChildren !== 'true') return;
            event.preventDefault();
            const itemTitle = item.querySelector('span').innerHTML;
            sessionStorage.setItem("navigationReferer", itemTitle);
        });
    });

    childItems.forEach((item) => {
        item.addEventListener('click', function (event) {
            const parentItem = item.closest('.parent__item');
            const itemTitle = parentItem.querySelector('span').innerHTML;
            sessionStorage.setItem("navigationReferer", itemTitle);
        });
    });
}

function hideNavigationBreadcrumb() {
    if (window.location.href.indexOf("collections/accessories") > -1) {
        const navigationReferer = sessionStorage.getItem("navigationReferer");
        const hosieryItem = document.querySelector('.parent__item--hosiery');
        const lingerieItem = document.querySelector('.parent__item--lingerie');

        if (navigationReferer != null && navigationReferer === 'Lingerie') {
            lingerieItem.querySelector('.list-menu__item--collection-title').style.display = 'inline';
        } else if (navigationReferer != null) {
            hosieryItem.querySelector('.list-menu__item--collection-title').style.display = 'inline';
        }
    }
}

waitForElm('.parent').then((elm) => {
    setChildMenuWidth();
});

addEventListener('resize', (event) => {
    setChildMenuWidth();
});

window.addEventListener('load', function (event) {
    hideNavigationBreadcrumb();
});

saveParentNavigationReferer();
toggleHoverClasses();
openSofsySkinPicker();
accordionMenu();

// Drawer menu

animateDrawerMenuItems();