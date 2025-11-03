document.addEventListener('DOMContentLoaded', function(event) {
    // Select all filter links
    const filterLinks = document.querySelectorAll('.sofsy-product-type-nav__item a');
    // Set whether multiple product types can be selected at once
    const useMultipleTypes = false;
    // Get the current filterType from URL
    const urlParams = new URLSearchParams(window.location.search);
    let selectedProductTypes = [];
    const urlTypes = urlParams.getAll('filterType');
    // If a filter type exists in the URL, set it as the currently selected product types
    if (urlTypes.length) {
        selectedProductTypes = urlTypes[0].split(',');
    }

    // If filterType is not empty, filter products and set active classes
    if (selectedProductTypes.length) {
        filterProducts(selectedProductTypes);
        setActiveFilters(selectedProductTypes);
    } else {
    // If filterType is empty, show all products
        setActiveFilters([]);
    }


    // Remove loading attribute from any elements with a data-products-type-loading attribute
    document.querySelectorAll('[data-products-type-loading]').forEach(function(el) {
        el.removeAttribute('data-products-type-loading');
    });

    // Listen for click events on filter links
    filterLinks.forEach(function(link) {
        link.addEventListener('click', function(event) {
            event.preventDefault();

            // Get the currently selected product types
            let selectedProductTypes = [];
            filterLinks.forEach(function(link) {
                if (link.closest('li').classList.contains('sofsy-product-type-nav__item--active')) {
                    const selectedProductType = link.getAttribute('data-filter-type');
                    if (selectedProductType) {
                        selectedProductTypes.push(link.getAttribute('data-filter-type'));
                    }
                }
            });

            // Get the selected product type from the clicked link
            const selectedProductType = this.getAttribute('data-filter-type');
            if (!selectedProductType) {
                selectedProductTypes = [];
            } else {
                const index = selectedProductTypes.indexOf(selectedProductType);
                if (index !== -1) {
                    if (useMultipleTypes) {
                        selectedProductTypes.splice(index, 1);
                    } else {
                        selectedProductTypes = [];
                    }
                } else {
                    if (useMultipleTypes) {
                        selectedProductTypes.push(selectedProductType);
                    } else {
                        selectedProductTypes = [selectedProductType];
                    }
                }
            }

            // Filter the products and set active classes
            filterProducts(selectedProductTypes);
            setActiveFilters(selectedProductTypes);

            // Update the URL with the selected product types
            const urlParams = new URLSearchParams(window.location.search);
            const filterTypeParam = 'filterType';

            if (selectedProductTypes.length) {
                urlParams.set(filterTypeParam, selectedProductTypes.join(','));
            } else {
                urlParams.delete(filterTypeParam);
            }

            // Update the URL in the browser's address bar
            let newUrl = window.location.pathname;
            if (urlParams.toString()) {
                newUrl += '?' + decodeURIComponent(urlParams.toString());
            }
            history.pushState({}, '', newUrl);

            scrollSelectedToLeft();
        });
    });

    function scrollSelectedToLeft() {
        console.log('scrollSelectedToLeft');
        const selectedFilter = document.querySelector('.sofsy-product-type-nav__item--active');
        if (selectedFilter) {
            let selectedFilterPosition = selectedFilter.getBoundingClientRect().left;
            const filtersList = document.querySelector('.sofsy-product-type-nav');
            const filtersContainer = document.querySelector('.sofsy-pan-wrapper');
            // distanbce of left edge of selectedFilter from the left edge of filtersContainer
            selectedFilterPosition = selectedFilterPosition - filtersContainer.getBoundingClientRect().left;

            // scroll filtersContainer to the left until selectedFilter is all the way to the left
            const scrollAmount = selectedFilterPosition;
            filtersList.scrollTo({
                left: scrollAmount,
                behavior: 'smooth',
            });
        }
    }


    // This function filters products based on the selected product types.
    function filterProducts(selectedProductTypes) {
        const products = document.querySelectorAll('[data-product-type]');

        // Loop through each product and check if its product type is in the selected product types.
        products.forEach(function(product) {
            const productType = product.getAttribute('data-product-type');

            // If the product type is in the selected product types or no product types are selected, show the product.
            if (!selectedProductTypes.length || selectedProductTypes.includes(productType)) {
                product.removeAttribute('data-product-type-hidden');
            } else {
                // If the product type is not in the selected product types, hide the product.
                product.setAttribute('data-product-type-hidden', '');
            }
        });
    }

    // This function sets the active filters in the filter links.
    function setActiveFilters(selectedProductTypes) {
    // Update the menu collection title if it exists and multiple types are not allowed
        if (!useMultipleTypes) {
            const menuCollectionTitle = document.querySelector('.menu-collection-title');
            const menuCollectionFilter = document.querySelector('.menu-collection-filter');
            if (menuCollectionTitle) {
                if (selectedProductTypes.length) {
                    const title = selectedProductTypes.join(', ');
                    menuCollectionTitle.style.display = 'none';
                    menuCollectionFilter.innerHTML = title;
                    menuCollectionFilter.style.display = 'inline';
                } else {
                    menuCollectionTitle.style.display = 'inline';
                    menuCollectionFilter.style.display = 'none';
                }
            }
        }

        filterLinks.forEach(function(link) {
            const productType = link.getAttribute('data-filter-type');
            const parentListItem = link.closest('li');

            // If the filter link's product type is in the selected product types or no product types are selected, mark the filter link as active.
            if (selectedProductTypes.includes(productType) || (!selectedProductTypes.length && !productType)) {
                parentListItem.classList.add('sofsy-product-type-nav__item--active');
            } else {
                // If the filter link's product type is not in the selected product types, mark the filter link as inactive.
                parentListItem.classList.remove('sofsy-product-type-nav__item--active');
            }
        });
    }

    // Function that shows/hides an element based on scroll position
    function showHideProductTypesMenuOnScroll() {
    // Get the element that needs to be shown/hidden
        const productTypesFilter = document.querySelector('.sofsy-pan-wrapper');
        const filtersButton = document.querySelector('#main-collection-filters');

        // Get the element that will trigger the show/hide based on its position
        const elementToScroll = document.querySelectorAll('.sofsy-image-with-text')[0];

        if (!elementToScroll || !productTypesFilter) {
            return;
        }

        // Add an event listener for the window's scroll event
        window.addEventListener('scroll', function() {
            // Calculate the scroll position of the bottom of the viewport
            const windowBottom = window.scrollY + window.innerHeight;

            // Get the dimensions and position of elementToScroll relative to the viewport
            const elementToScrollRect = elementToScroll.getBoundingClientRect();

            // If the scroll position of the bottom of the viewport is greater than
            // the bottom position of the elementToScroll
            // we add the class '--hidden' to productTypesFilter
            if (windowBottom > (elementToScrollRect.bottom + window.scrollY)) {
                filtersButton.classList.add('--hidden');
                productTypesFilter.classList.add('--hidden');
            } else {
                // If not, we remove the '--hidden' class from productTypesFilter
                filtersButton.classList.remove('--hidden');
                productTypesFilter.classList.remove('--hidden');
            }
        });
    }


    showHideProductTypesMenuOnScroll();
});
