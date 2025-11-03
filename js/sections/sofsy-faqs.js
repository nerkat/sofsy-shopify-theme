const faqGroupsMenu = document.querySelector('.faqs-groups');
const faqGroupsMenuMobile = document.querySelector(
    '.faqs-groups-mobile-dropdown',
);
const faqContent = document.querySelector('.sofsy-faqs');
const faqGroups = document.querySelectorAll('.sofsy-faqs > .group');
const sideNavLinks = document.querySelectorAll('.faqs-groups p a');

let currentActiveIndex = 0;

faqContent.onscroll = () => {
    faqGroups.forEach((v, i) => {
        const rect = v.getBoundingClientRect();
        // Check if the element is more than halfway visible
        if (rect.top < faqContent.clientHeight / 2 && rect.bottom > faqContent.clientHeight / 2) {
            currentActiveIndex = i;
            sideNavLinks.forEach((v) => v.classList.remove('active'));
            sideNavLinks[i].classList.add('active');
            const sectionTitle = document.querySelector('.faqs-section-title');
            if (sectionTitle) sectionTitle.textContent = sideNavLinks[i].textContent;
        }
    });

    // Special check for the last item
    const lastItem = faqGroups[faqGroups.length - 1];
    const lastItemRect = lastItem.getBoundingClientRect();
    if (lastItemRect.bottom <= faqContent.clientHeight) {
        currentActiveIndex = faqGroups.length - 1;
        sideNavLinks.forEach((v) => v.classList.remove('active'));
        sideNavLinks[currentActiveIndex].classList.add('active');
        const sectionTitle = document.querySelector('.faqs-section-title');
        if (sectionTitle) sectionTitle.textContent = sideNavLinks[currentActiveIndex].textContent;
    }
};


// Observe each FAQ group
faqGroups.forEach((group) => {
    // Smooth scrolling on click for each link
    sideNavLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = link.dataset.group;
            const targetSection = document.getElementById(targetId);

            const sectionTitle = document.querySelector('.faqs-section-title');
            if (sectionTitle) sectionTitle.textContent = link.textContent;

            faqContent.scroll({
                behavior: 'smooth',
                top: targetSection.offsetTop - 20,
            });
        });
        if (link.classList.contains('active')) {
            const sectionTitle = document.querySelector('.faqs-section-title');
            if (sectionTitle) sectionTitle.textContent = link.textContent;
        }
    });
});

faqGroupsMenuMobile.addEventListener('change', (event) => {
    const group = event.target.value;
    filterFaqs(group);
});

const filterFaqs = (group) => {
    faqGroupsMenu.querySelectorAll(`[data-group]`).forEach((element) => {
        element.classList.remove('active');
    });
    faqGroupsMenu
        .querySelector(`[data-group="${group}"]`)
        .classList.add('active');

    faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
        if (element.dataset.group != group) {
            element.classList.add('hidden');
        } else {
            element.classList.remove('hidden');
        }
    });
};

const debounce = function(fn, d) {
    let timer;
    return function() {
        const context = this;
        const args = arguments;
        clearTimeout(timer);
        timer = setTimeout(() => {
            fn.apply(context, args);
        }, d);
    };
};

const searchFaqs = (term) => {
    faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
        element.querySelectorAll('.question').forEach((questionElement) => {
            if (questionElement.textContent.toLowerCase().includes(term)) {
                questionElement.classList.remove('hidden');
            } else {
                questionElement.classList.add('hidden');
            }
        });
    });
};

const setActiveFromUrl = function() {
    // get 'sec' param from the url
    const urlParams = new URLSearchParams(window.location.search);
    const anchor = urlParams.get('sec');


    // for each 'a' tag with 'data-group' attribute
    document.querySelectorAll('.faqs-groups a[data-group]').forEach(function(el) {
    // if the 'data-group' attribute value is equal to the anchor
        if (el.getAttribute('data-group').toLocaleLowerCase() == anchor) { // click the 'a' tag
            el.click();
            // scroll html tag to the top
            document.documentElement.scrollTop = 0;
        }
    });
};
const faqSearchInput = document.querySelector('#FaqsSearchInput');
if (faqSearchInput) {
    faqSearchInput.addEventListener('keydown', debounce((event) => {
        event.preventDefault();
        const term = event.target.value;
        searchFaqs(term.toLowerCase());
    }, 700));
}

// run the function on page load
document.addEventListener('DOMContentLoaded', function() {
    setActiveFromUrl();
});

// run the function on hash change
window.addEventListener('popstate', function(event) {
    setActiveFromUrl();
});
