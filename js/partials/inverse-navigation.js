/* eslint-disable require-jsdoc */

// We want to change navigation color scheme based on current section in viewport.

const inverseNavigation = () => {
    let invertNavigation = false;
    let elem = [];
    const trackedElements = ['.--invert-navigation'];

    const isElementInViewport = (classNames) => {
        classNames.forEach((item, index) => {
            elem = document.querySelectorAll(item);
            if (elem.length != 0) {
                elem.forEach((el, index) => {
                    const rect = el.getBoundingClientRect();
                    if (rect.top <= 0) {
                        if (rect.top <= 0 && rect.bottom >=0 ) {
                            invertNavigation = true;
                        } else {
                            invertNavigation = false;
                        }
                    } else if (index === 0) {
                        invertNavigation = false;
                    }
                });
            }
        });
    };
    const setNavigationState = () => {
        if (elem.length != 0) {
            const bodyElement = document.querySelector('body');
            if (invertNavigation === true) {
                bodyElement.classList.add('inversed-navigation');
                bodyElement.classList.remove('not-index');
            } else {
                bodyElement.classList.remove('inversed-navigation');
                bodyElement.classList.add('not-index');
            }
        }
    }
    document.addEventListener('scroll', (event) => {
        isElementInViewport(trackedElements);
        setNavigationState();
    });
    
    isElementInViewport(trackedElements);
}

inverseNavigation();