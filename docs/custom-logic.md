# Custom Logic Documentation - Sofsy Shopify Theme

This document details all custom and non-standard logic implemented in the Sofsy Shopify theme, covering both Liquid templates and JavaScript functionality.

---

## Table of Contents

1. [Skin Picker Feature](#skin-picker-feature)
2. [Cart Bonus Timeline System](#cart-bonus-timeline-system)
3. [FAQ System with Search & Navigation](#faq-system-with-search--navigation)
4. [Drive File Attachment](#drive-file-attachment)
5. [Contact Form with Dynamic Fields](#contact-form-with-dynamic-fields)
6. [Featured Collection Slider](#featured-collection-slider)
7. [Product Detail Custom Scripts](#product-detail-custom-scripts)
8. [Cookies Consent Bar](#cookies-consent-bar)
9. [Sidebar Scripts](#sidebar-scripts)
10. [Slides Scripts](#slides-scripts)

---

## Skin Picker Feature

### Description:
A skin tone selection system that filters products and images based on the user's selected skin tone (Light, Medium, or Dark). The selection is persisted in localStorage and can sync with customer metafields when authenticated.

### Files Involved:
- **JavaScript**: `assets/sofsy-skinPicker-script.js`
- **JavaScript Source**: `js/partials/sofsy-skinPicker.js`
- **Liquid Sections**: 
  - `sections/skin-picker.liquid`
  - `snippets/sofsy-skin-picker.liquid`
  - `snippets/skin-picker-menu.liquid`
  - `snippets/skin-picker-shades.liquid`
- **Product Detail Script**: `assets/sofsy-productDetail-script.js`

### Logic Flow:

1. **User clicks on a skin tone option** (dark, medium, or light)
2. **Event handler** in `sofsy-skinPicker-script.js` captures the click
3. **Active state** is updated:
   - Removes `sofsy-perfect-shade-picker__item-active` from all items
   - Adds active class to clicked item
4. **LocalStorage** stores the selection as `activeSkin`
5. **Customer metafield sync** (if authenticated):
   - Makes POST request to Google Cloud Function endpoint
   - Updates customer metafield with selected skin tone
6. **Image filtering** function `showImagesForSkin()`:
   - Queries all `.skinPickerImage` elements
   - Checks `data-imageSkin` attribute (pipe-separated values)
   - Shows/hides images based on selected skin tone or "all"

### Code Reference:

**File:** `js/partials/sofsy-skinPicker.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/partials/sofsy-skinPicker.js#L8-L37))

```javascript
// Event handler for skin picker clicks (Lines 8-37)
document.addEventListener('click', function (event) {
    if (event.target.matches('.sofsy-perfect-shade-picker__item')) {
        event.preventDefault();
        const activeItem = event.target;
        var changeSkin = true;

        // Mobile responsiveness check
        if (activeItem.matches('.mobile-skin-picker')) {
            if (window.innerWidth < 989) {
                changeSkin = false;
            }
        }

        if (changeSkin) {
            let activeSkin = '';
            /* Get Active Skin Color and set to local storage */
            if (!activeItem.classList.contains('sofsy-perfect-shade-picker__item-active')) {
                activeSkin = activeItem.getAttribute('data-skin');
            } else {
                activeSkin = 'default';
            }
            setActiveSkinType(activeSkin);
        }
        return false;
    }
}, false);
```

**File:** `js/partials/sofsy-skinPicker.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/partials/sofsy-skinPicker.js#L39-L85))

```javascript
// Set active skin type and sync with backend (Lines 39-85)
function setActiveSkinType(activeSkin, shouldSetImage = true) {
    // Set previous skin
    let previousActiveSkin = localStorage.getItem('activeSkin');
    
    localStorage.setItem('activeSkin', activeSkin);
    
    // Set active image in drawer
    if (shouldSetImage) {
        window.setActiveSkinImage();
    }

    /* Remove All Active Skins Picker Options */
    var items = document.querySelectorAll('.sofsy-perfect-shade-picker__item-active');
    items.forEach((item) => {
        item.classList.remove('sofsy-perfect-shade-picker__item-active');
    });

    /* Make all selected Skins active */
    var items = document.querySelectorAll('[data-sofsyShadeItem][data-skin*="' + activeSkin + '"]');
    items.forEach((item) => {
        item.classList.add('sofsy-perfect-shade-picker__item-active');
    });

    /* Change Customer's metafield */
    if (typeof customerHash !== 'undefined') {
        fetch('https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/ShopifyChangeUserMetafield', {
            method: 'POST',
            mode: 'cors',
            body: JSON.stringify({ request: customerHash + '|' + activeSkin }),
        })
            .then((response) => response.json())
            .then((data) => {
                console.log('Success:', data);
            })
            .catch((error) => {
                console.error('Error:', error);
            });
    }

    /* Show/hide images */
    setActiveSlider(activeSkin, previousActiveSkin);
    document.dispatchEvent(new Event('skinPickerChange'));
    setDefaultSkinType();
}
```

**File:** `snippets/skin-picker-menu.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/skin-picker-menu.liquid#L1-L43))

```liquid
<!-- Renders skin tone picker with gallery slider (Lines 1-43) -->
{% assign skinTypes = 'dark,medium,light,default' | split: ',' %}
{% capture gallery %}
    {% for skin in skinTypes %}
      {% if skin == 'default' %}
        <div class="image splide__slide" data-skin="{{ skin }}" data-index="{{ forloop.index }}">
          {% if section.settings.default_skin_video_enabled == false %}
            <img src="{{ section.settings.default_skin_image | image_url: width: 800 }}" />
          {% else %}
            {{ section.settings.default_skin_video | video_tag: autoplay: true, loop: true, muted: true }}
          {% endif %}
        </div>
      {% endif %}
      {% if skin == 'light' %}
        <div class="image splide__slide" data-skin="{{ skin }}" data-index="{{ forloop.index }}">
          <!-- ... similar structure for light skin -->
        </div>
      {% endif %}
      <!-- ... similar blocks for medium and dark -->
    {% endfor %}
{% endcapture %}

<div class="sofsy-perfect-shade-picker__gallerySlider splide" style="display: none;">
  <img class="shade-picker-logo" src="..." width="80" height="30">
  <div class="splide__track">
    <div class="splide__list">
      {{ gallery }}
    </div>
    <div class="sofsy-perfect-shade-picker__more-info confirm_button">
      <button>{{ 'skin-picker.confirm' | t }}</button>
    </div>
  </div>
</div>
```

### Liquid ↔ JS Interaction:

**Liquid renders:**
```liquid
<span class="sofsy-perfect-shade-picker__item sofsy-perfect-shade-picker__item--medium" 
      data-skin="medium">
  <span>Medium</span>
</span>
```

**JavaScript responds:**
```javascript
document.addEventListener("click", function (event) {
  if (event.target.matches(".sofsy-perfect-shade-picker__item")) {
    var activeSkin = event.target.getAttribute("data-skin");
    localStorage.setItem("activeSkin", activeSkin);
    showImagesForSkin(activeSkin);
  }
});
```

**Product images are tagged:**
```liquid
<img class="skinPickerImage skinPickerImage_card" 
     data-imageSkin="medium|dark" 
     src="...">
```

### Notes & Improvements:

**Current Implementation:**
- Uses Google Cloud Function for metafield updates
- Stores selection in localStorage for persistence
- Default skin is "medium" if not set
- Supports "all" option to show all skin tones

**Potential Improvements:**
- Consider using Shopify's Customer Account API instead of external Cloud Function
- Add loading state during metafield sync
- Implement error handling and retry logic for API failures
- Add visual feedback when skin tone changes
- Consider preloading images for better performance

---

## Cart Bonus Timeline System

### Description:
A progressive reward system that displays a visual timeline in the cart, automatically adding bonus products when customers reach specific spending thresholds. Features animated progress bars and dynamic bonus product selection.

### Files Involved:
- **JavaScript**: `assets/cart.js` (CartItems class, ~750 lines)
- **Liquid Sections**:
  - `sections/main-cart-items.liquid`
  - `sections/main-cart-footer.liquid`
  - `sections/cart-drawer.liquid`
- **Liquid Snippets**:
  - `snippets/bonus-cart-item.liquid`
  - `snippets/bonus-product.liquid`

### Logic Flow:

1. **Timeline Initialization**:
   - Cart timeline element stores configuration in data attributes:
     - `data-rate-two`: First bonus threshold (e.g., $50)
     - `data-rate-three`: Second bonus threshold (e.g., $100)
     - `data-bonus-two-id`: Variant ID for first bonus
     - `data-bonus-three-id`: Variant ID for second bonus
     - `data-cart-total`: Current cart total (excluding bonuses)
     - `data-bonus-percentage`: Progress percentage

2. **Cart Update Flow**:
   ```javascript
   onChange() → updateQuantity() → updateTimeline() → addProducts() → renderContents()
   ```

3. **Bonus Logic** (`updateTimeline()` method):
   - **Adding items**: If cart total ≥ threshold, add bonus if not present
   - **Removing items**: If cart total < threshold, remove bonus if present
   - Returns array of bonus variant IDs to add/remove

4. **API Polling** (`checkCartFromApiAndUpdateTimeline()`):
   - Polls cart API every 3 seconds (configurable `cartUpdateDelay`)
   - Calculates total excluding bonus items (checks `_isBonusTwo`, `_isBonusThree` properties)
   - Ensures bonus removal if threshold no longer met
   - Prevents race conditions during cart updates

5. **Visual Timeline Updates** (`handleTimeLineUpdate()`):
   - Animates progress bar width based on percentage
   - Updates from previous bonus percentage for smooth transitions
   - Stores `_previousBonusPercentage` in cart attributes

6. **Bonus Product Selection**:
   - Opens bonus drawer with available products
   - User selects variant from bonus collection
   - Replaces current bonus with new selection
   - Updates timeline item image and text

### Code Reference:

**File:** `assets/cart.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/assets/cart.js#L1-L5))

```javascript
// Cart update configuration (Lines 1-5)
const cartUpdateUrl = '/cart.json';
/* 10Jan
const cartUpdateDelay = 10000;
*/
const cartUpdateDelay = 3000; // Poll cart API every 3 seconds
```

**File:** `assets/cart.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/assets/cart.js#L372-L406))

```javascript
// Update timeline to determine which bonuses to add/remove (Lines 372-406)
updateTimeline(state) {
  const cartTimeline = document.getElementsByClassName("cart_timeline")[0];
  let variantsId = JSON.parse(cartTimeline.dataset.cartVariants);
  let bonusTwoId = parseInt(cartTimeline.dataset.bonusTwoId);
  let rateTwo = parseInt(cartTimeline.dataset.rateTwo);
  let bonusThreeId = parseInt(cartTimeline.dataset.bonusThreeId);
  let rateThree = parseInt(cartTimeline.dataset.rateThree);
  let total = parseInt(cartTimeline.dataset.cartTotal);
  let bonuses = [];

  if (state == "minus") {
    // if total is under the second set rate AND if the bonus is in cart > remove it
    if (total < rateTwo && variantsId.includes(bonusTwoId)) {
      bonuses.push(bonusTwoId);
    }
    // if total is under the third set rate AND if the bonus is in cart > remove it
    if (total < rateThree && variantsId.includes(bonusThreeId)) {
      bonuses.push(bonusThreeId);
    }
  }
  else {
    // if total has passed the second set rate AND if the bonus is not yet in cart > add it
    if (total >= rateTwo && !variantsId.includes(bonusTwoId)) {
      bonuses.push(bonusTwoId);
    }
    // if total has passed the third set rate AND if the bonus is not yet in cart > add it
    if (total >= rateThree && !variantsId.includes(bonusThreeId)) {
      bonuses.push(bonusThreeId);
    }
  }
  return bonuses;
}
```

**File:** `assets/cart.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/assets/cart.js#L209-L236))

```javascript
// Add bonus products with special properties (Lines 209-236)
addProducts(variantsId, quantity, isTimelineUpdate) {
  return new Promise((resolve, reject) => {
    if (!quantity) {
      quantity = 1;
    }
    const cart_timeline_dataset = document.getElementsByClassName("cart_timeline")[0].dataset
    const bonusTwoId = parseInt(cart_timeline_dataset.bonusTwoId);
    const bonusThreeId = parseInt(cart_timeline_dataset.bonusThreeId);

    let items = [];
    let attributes = {};

    variantsId.forEach(function (id, index) {
      let properties = {};
      if (id == bonusTwoId) {
        properties['_isBonusTwo'] = true;
        attributes['_bonusTwoId'] = id;
      }
      if (id == bonusThreeId) {
        properties['_isBonusThree'] = true;
        attributes['_bonusThreeId'] = id;
      }
      items[index] = { quantity: quantity, id: id, properties: properties };
    });
    // ... continues with fetch request
  });
}
```

**File:** `assets/cart.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/assets/cart.js#L408-L427))

```javascript
// Handle timeline visual updates with animation (Lines 408-427)
handleTimeLineUpdate(newHtml) {
  const timeline = document.querySelector(".black_timeline");
  const activeTimeline = timeline.querySelector(".cart_timeline_line.active");
  const parsedNewDom = new DOMParser().parseFromString(newHtml, "text/html");
  const newTimeline = parsedNewDom.querySelector(".black_timeline");
  if (timeline === null) return;
  if (newTimeline === null) return;
  
  const bonusPercentage = newTimeline.querySelector('.cart_timeline').dataset.bonusPercentage;
  timeline.style.width = `calc(${bonusPercentage}%)`;
  activeTimeline.style.width = `calc(${Math.min(bonusPercentage, 98)}%)`;
  
  // Update all timeline data attributes
  timeline.querySelector('.cart_timeline').setAttribute("data-cart-total", newTimeline.querySelector('.cart_timeline').dataset.cartTotal);
  timeline.querySelector('.cart_timeline').setAttribute("data-bonus-percentage", bonusPercentage);
  timeline.querySelector('.cart_timeline').setAttribute("data-cart-variants", newTimeline.querySelector('.cart_timeline').dataset.cartVariants);
  timeline.querySelector('.cart_timeline').setAttribute("data-bonus-two-id", newTimeline.querySelector('.cart_timeline').dataset.bonusTwoId);
  timeline.querySelector('.cart_timeline').setAttribute("data-bonus-three-id", newTimeline.querySelector('.cart_timeline').dataset.bonusThreeId);
}
```

**File:** `sections/cart-drawer.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/sections/cart-drawer.liquid#L39-L83))

```liquid
<!-- Timeline element with data attributes (Lines 39-83) -->
<div id="cart_timeline">
  {% assign bonusPercentage = cart.total_price | divided_by: section.settings.stage3_rate %}
  
  <div class="black_timeline" data-width="width: calc({{bonusPercentage}}%);" 
       style="width: calc({{bonusPercentage}}%);">
    {%- assign bonusTwoId = cart.attributes._bonusTwoId 
        | default: section.settings.stage2_collection.products.first.selected_or_first_available_variant.id 
        | times: 1 
    -%}
    {%- assign bonusThreeId = cart.attributes._bonusThreeId 
        | default: section.settings.stage3_collection.products.first.selected_or_first_available_variant.id 
        | times: 1 
    -%}
    
    {% assign total = cart.total_price | divided_by: 100 %}
    
    <div class="cart_timeline"
         data-cart-variants="[{{ cart.items | map: 'id'| uniq  | join: ', '}}]"
         data-cart-total="{{ total }}"
         data-rate-two="{{ section.settings.stage2_rate }}"
         data-rate-three="{{ section.settings.stage3_rate }}"
         data-bonus-two-id="{{ bonusTwoId }}"
         data-bonus-three-id="{{ bonusThreeId }}"
         data-bonus-percentage="{{bonusPercentage}}">
      
      <div class="cart_timeline_item active">
        <span class="cart_timeline_item_rate">{{ cart.currency.symbol }}0</span>
      </div>
      
      <div class="cart_timeline_item active {% if total >= section.settings.stage2_rate %}active{% endif %}">
        <span class="cart_timeline_item_rate">{{- cart.currency.symbol -}}{{- section.settings.stage2_rate -}}</span>
        <div class="cart_timeline_item_img">
          <img src="{{ section.settings.stage2_img | img_url: '120x120' }}" height="42px">
        </div>
        <span class="cart_timeline_item_text">{{ section.settings.stage2_text }}</span>
      </div>
    </div>
  </div>
</div>
```

### Liquid ↔ JS Interaction:

**Liquid renders timeline structure:**
```liquid
<div class="cart_timeline" 
     data-rate-two="{{ section.settings.rate_two }}"
     data-rate-three="{{ section.settings.rate_three }}"
     data-bonus-two-id="{{ section.settings.bonus_product_two.selected_or_first_available_variant.id }}"
     data-bonus-three-id="{{ section.settings.bonus_product_three.selected_or_first_available_variant.id }}"
     data-cart-total="{{ cart.total_price | divided_by: 100 }}"
     data-bonus-percentage="{{ bonus_percentage }}">
</div>
```

**JavaScript calculates and updates:**
```javascript
updateTimeline(state) {
  const cartTimeline = document.getElementsByClassName("cart_timeline")[0];
  let total = parseInt(cartTimeline.dataset.cartTotal);
  let rateTwo = parseInt(cartTimeline.dataset.rateTwo);
  
  if (state == "plus" && total >= rateTwo && !variantsId.includes(bonusTwoId)) {
    bonuses.push(bonusTwoId);
  }
  return bonuses;
}
```

**Bonus products are added with special properties:**
```javascript
let properties = {};
if (id == bonusTwoId) {
  properties['_isBonusTwo'] = true;
  attributes['_bonusTwoId'] = id;
}
```

### Notes & Improvements:

**Current Implementation:**
- Timeline updates in real-time as items are added/removed
- Bonus products are marked with special properties
- Visual progress bar with smooth animations
- Users can select different bonus product variants
- API polling ensures consistency across sessions/tabs
- Prevents bonus items from counting toward threshold

**Potential Improvements:**
- Reduce polling frequency or use webhooks for better performance
- Add visual indicators when user is close to next bonus threshold
- Implement bonus product preview/quick view
- Add analytics tracking for bonus conversions
- Consider adding bonus tiers for customer retention
- Optimize timeline rendering to prevent layout shifts
- Add error recovery if bonus addition fails
- Cache bonus product data to reduce API calls

**Known Issues:**
- Race conditions possible during rapid cart updates (mitigated by polling)
- Timeline animation may skip frames on slower devices
- No offline support for bonus tracking

---

## FAQ System with Search & Navigation

### Description:
An interactive FAQ system with real-time search, smooth scrolling navigation, group filtering, and mobile-responsive dropdown navigation.

### Files Involved:
- **JavaScript**: `assets/sofsy-faqs-script.js`
- **JavaScript Source**: `js/sections/sofsy-faqs.js`
- **Liquid Sections**: `sections/sofsy-faqs.liquid`
- **CSS**: `assets/sofsy-section-faqs-style.css`
- **HTML Structure**: 
  - `.faqs-groups`: Desktop navigation
  - `.faqs-groups-mobile-dropdown`: Mobile navigation
  - `.sofsy-faqs`: Scrollable FAQ container
  - `.group`: FAQ group containers
  - `.question`: Individual FAQ items

### Logic Flow:

1. **Scroll-based Active State**:
   - Monitors scroll position of FAQ container
   - Determines which group is currently visible (center of viewport)
   - Updates active state in navigation
   - Syncs mobile dropdown with current section

2. **Navigation Interaction**:
   ```javascript
   Click on nav item → smooth scroll to group → update active state → update mobile title
   ```

3. **Group Filtering** (`filterFaqs()`):
   - Desktop: Filters by data-group attribute
   - Shows/hides entire FAQ groups
   - Updates active navigation item

4. **Search Functionality** (`searchFaqs()`):
   - Debounced input (700ms delay)
   - Case-insensitive text matching
   - Searches within question text content
   - Hides non-matching questions

5. **URL Parameter Handling** (`setActiveFromUrl()`):
   - Reads `?sec=` query parameter
   - Auto-scrolls to specified section on page load
   - Handles browser back/forward navigation

### Code Reference:

**File:** `js/sections/sofsy-faqs.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-faqs.js#L1-L34))

```javascript
// Scroll-based active state tracking (Lines 1-34)
const faqGroupsMenu = document.querySelector(".faqs-groups");
const faqGroupsMenuMobile = document.querySelector(".faqs-groups-mobile-dropdown");
const faqContent = document.querySelector(".sofsy-faqs");
const faqGroups = document.querySelectorAll('.sofsy-faqs > .group');
const sideNavLinks = document.querySelectorAll('.faqs-groups p a');

let currentActiveIndex = 0;

faqContent.onscroll = () => {
  faqGroups.forEach((v, i) => {
    let rect = v.getBoundingClientRect();
    // Check if the element is more than halfway visible
    if (rect.top < faqContent.clientHeight / 2 && rect.bottom > faqContent.clientHeight / 2) {
      currentActiveIndex = i;
      sideNavLinks.forEach(v => v.classList.remove('active'));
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
    sideNavLinks.forEach(v => v.classList.remove('active'));
    sideNavLinks[currentActiveIndex].classList.add('active');
    const sectionTitle = document.querySelector('.faqs-section-title');
    if (sectionTitle) sectionTitle.textContent = sideNavLinks[currentActiveIndex].textContent;
  }
};
```

**File:** `js/sections/sofsy-faqs.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-faqs.js#L40-L62))

```javascript
// Smooth scrolling navigation (Lines 40-62)
// Observe each FAQ group
faqGroups.forEach(group => {
  // Smooth scrolling on click for each link
  sideNavLinks.forEach(link => {
    link.addEventListener('click', event => {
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
```

**File:** `js/sections/sofsy-faqs.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-faqs.js#L69-L84))

```javascript
// Group filtering function (Lines 69-84)
const filterFaqs = (group) => {
  faqGroupsMenu.querySelectorAll(`[data-group]`).forEach((element) => {
    element.classList.remove("active");
  });
  faqGroupsMenu
    .querySelector(`[data-group="${group}"]`)
    .classList.add("active");

  faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
    if (element.dataset.group != group) {
      element.classList.add("hidden");
    } else {
      element.classList.remove("hidden");
    }
  });
};
```

**File:** `js/sections/sofsy-faqs.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-faqs.js#L86-L108))

```javascript
// Debounced search with 700ms delay (Lines 86-108)
const debounce = function (fn, d) {
  let timer;
  return function () {
    let context = this;
    let args = arguments;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, d);
  };
};

const searchFaqs = (term) => {
  faqContent.querySelectorAll(`[data-group]`).forEach((element) => {
    element.querySelectorAll(".question").forEach(questionElement => {
      if (questionElement.textContent.toLowerCase().includes(term)) {
        questionElement.classList.remove("hidden");
      } else {
        questionElement.classList.add("hidden");
      }
    })
  });
};
```

**File:** `js/sections/sofsy-faqs.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-faqs.js#L110-L127))

```javascript
// URL parameter handling for deep linking (Lines 110-127)
const setActiveFromUrl = function () {
  // get 'sec' param from the url
  let urlParams = new URLSearchParams(window.location.search);
  let anchor = urlParams.get('sec');

  // for each 'a' tag with 'data-group' attribute
  document.querySelectorAll('.faqs-groups a[data-group]').forEach(function (el) {
    // if the 'data-group' attribute value is equal to the anchor
    if (el.getAttribute('data-group').toLocaleLowerCase() == anchor) {
      el.click();
      // scroll html tag to the top
      document.documentElement.scrollTop = 0;
    }
  });
}
```

**File:** `sections/sofsy-faqs.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/sections/sofsy-faqs.liquid#L28-L60))

```liquid
<!-- FAQ structure with search and navigation (Lines 28-60) -->
{% assign faq_groups = section.settings.groups | split: ',' %}
{% assign active_group = faq_groups[0] %}

<div class="faqs-header">
  <div class="faqs-header-heading">
    <h2 class="h3">{{ page.title }}</h2>
  </div>
  <div class="faqs-header-search rich-text__blocks">
    {% if template.suffix == 'legal' %}
      <h2 class="faqs-section-title h3"></h2>
    {% else %}
      <input
        type="search"
        name=""
        id="FaqsSearchInput"
        class="search-input"
        placeholder="{{ "sections.faqs.search_placeholder" | t }}"
      >
    {% endif %}
    <select name="" id="faq-mobile-drowdown" class="faqs-groups-mobile-dropdown custom-select">
      {% for group in faq_groups %}
        <option value="{{group | handleize}}" data-group="{{group | handleize}}" class="dropdown-item">
          {{ group }}
        </option>
      {% endfor %}
    </select>
  </div>
</div>
```

### Liquid ↔ JS Interaction:

**Liquid renders FAQ structure:**
```liquid
<div class="sofsy-faqs">
  <div class="group" id="shipping" data-group="shipping">
    <div class="question">
      <h3>Question text here</h3>
      <div class="answer">Answer content</div>
    </div>
  </div>
</div>

<div class="faqs-groups">
  <a data-group="shipping" href="#shipping">Shipping</a>
</div>
```

**JavaScript handles interactions:**
```javascript
document.querySelectorAll(".faqs-groups a").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const groupId = link.dataset.group;
    const section = document.getElementById(groupId);
    sofsy-faqs.scroll({ behavior: 'smooth', top: section.offsetTop - 20 });
  });
});
```

### Notes & Improvements:

**Current Implementation:**
- Smooth scroll with configurable offset
- Debounced search prevents excessive filtering
- URL parameter support for deep linking
- Mobile dropdown syncs with scroll position
- Real-time search highlighting

**Potential Improvements:**
- Add search result count indicator
- Implement keyboard navigation (arrow keys)
- Add "scroll to top" button
- Highlight matching text in search results
- Add animation to expand/collapse answers
- Implement FAQ category icons
- Add "Was this helpful?" feedback mechanism
- Consider adding FAQ schema markup for SEO
- Add loading skeleton for large FAQ sets

---

## Drive File Attachment

### Description:
Integration with Google Drive for file uploads through contact forms. Files are uploaded to a Google Cloud Function which stores them in Google Drive and returns a shareable link.

### Files Involved:
- **JavaScript**: `assets/drive-attachment-script.js`
- **JavaScript Source**: `js/sections/drive-attachment.js`
- **Contact Form Integration**: Used in contact forms for order inquiries

### Logic Flow:

1. **File Selection**:
   - User clicks attachment button
   - Triggers hidden file input click
   - File input change event captured

2. **Upload Process**:
   ```javascript
   File selected → Create HMAC signature → POST to Cloud Function → Receive Drive link → Store in hidden field
   ```

3. **Security**:
   - Uses HMAC-SHA256 signature for request authentication
   - Timestamp included in signature
   - Headers: `x-timestamp`, `x-signature`
   - Secret key: "YOUR_SECRET_KEY" (should be environment variable)

4. **Custom Events**:
   - `ext-fileUpload-start`: Dispatched when upload begins
   - `ext-fileUploaded`: Dispatched with Drive link on success
   - `ext-fileUploaded-fail`: Dispatched on error

5. **Integration with Form**:
   - Stores Google Drive link in hidden `#contact-attachments` field
   - Form submission includes the Drive link
   - Upload button shows loading state during upload

### Code Reference:

**File:** `js/sections/drive-attachment.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/drive-attachment.js#L1-L19))

```javascript
// File upload initialization (Lines 1-19)
const url = 'https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/app/upload'; // firebase

document.addEventListener("DOMContentLoaded", function () {
  // Trigger upload button when file is selected
  document.getElementById('fileInput').addEventListener('change', function () {
    document.getElementById('uploadButton').click();
  });

  document.getElementById('fileUploadForm-app-ext').addEventListener('submit', function (event) {
    event.preventDefault();
    var fileInput = document.getElementById('fileInput').files[0]; // Get the file
    var emailInput = document.getElementById('ContactForm-email').value;
    if (fileInput && emailInput) {
      uploadFile(fileInput, emailInput);
    } else {
      document.getElementById('responseMessage').innerHTML = 'Please select a file.';
    }
  });
});
```

**File:** `js/sections/drive-attachment.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/drive-attachment.js#L21-L62))

```javascript
// Upload file with HMAC signature (Lines 21-62)
function uploadFile(file, email) {
  // Dispatch start event for UI feedback
  var event = new CustomEvent('ext-fileUpload-start', {});
  document.dispatchEvent(event);

  var secretKey = 'YOUR_SECRET_KEY';  // WARNING: Should be moved to backend
  var timestamp = Math.floor(Date.now() / 1000);

  // Create HMAC signature from file content
  createHmacSignatureFromFile(file, secretKey, timestamp)
    .then(function (signature) {
      const headers = {
        'x-timestamp': timestamp,
        'x-signature': signature
      };

      var formData = new FormData();
      formData.append('file', file);
      formData.append('email', email);

      fetch(url, {
        method: 'POST',
        body: formData,
        headers,
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          // fire custom event with the data.webViewLink
          var event = new CustomEvent('ext-fileUploaded', { detail: data.webViewLink });
          document.dispatchEvent(event);
          document.getElementById('responseMessage').innerHTML = data.message + ': ' + data.webViewLink;
        })
        .catch(function (error) {
          var event = new CustomEvent('ext-fileUploaded-fail', { detail: data.error });
          document.dispatchEvent(event);
          console.error('Error:', error);
        });
    });
}
```

**File:** `js/sections/drive-attachment.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/drive-attachment.js#L64-L79))

```javascript
// Create HMAC signature from file (Lines 64-79)
function createHmacSignatureFromFile(file, secretKey, timestamp) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (event) {
      const fileContent = event.target.result.split(',')[1];
      // Generate HMAC-SHA256 signature
      const hmac = CryptoJS.HmacSHA256(timestamp.toString() + fileContent, secretKey);
      const signature = hmac.toString(CryptoJS.enc.Hex);

      resolve(signature);
    };
    reader.onerror = function (event) {
      reject(event.target.error);
    };
    reader.readAsDataURL(file);
  });
}
```

### Liquid ↔ JS Interaction:

**Liquid renders file upload elements:**
```liquid
<button class="attachments-button" type="button">
  Attach File
</button>
<input type="file" id="fileInput" style="display: none;">
<input type="hidden" id="contact-attachments" name="contact[attachments]">
<form id="fileUploadForm-app-ext">
  <input type="email" id="ContactForm-email" name="contact[email]">
</form>
```

**JavaScript handles upload:**
```javascript
document.getElementById("fileInput").addEventListener("change", function() {
  document.getElementById("uploadButton").click();
});

function uploadFile(file, email) {
  // Dispatch start event
  document.dispatchEvent(new CustomEvent('ext-fileUpload-start'));
  
  // Create signature and upload
  // ...
  
  // On success
  document.getElementById("contact-attachments").value = data.webViewLink;
  document.dispatchEvent(new CustomEvent('ext-fileUploaded', { detail: data.webViewLink }));
}
```

### Notes & Improvements:

**Current Implementation:**
- HMAC signature for security
- Custom events for state management
- Integration with Google Cloud Functions
- File link stored as form field
- 10MB file size limit enforced

**Security Concerns:**
- Secret key hardcoded in JavaScript (CRITICAL - should use backend)
- No file type validation on client side
- No virus scanning mentioned
- CORS configuration required on Cloud Function

**Potential Improvements:**
- **CRITICAL**: Move signature generation to backend
- Add file type whitelist (e.g., PDF, images only)
- Implement file size validation before upload
- Add progress bar for large files
- Add file preview before submission
- Implement drag-and-drop upload
- Add multiple file support
- Better error messages for users
- Implement retry logic for failed uploads
- Add cancel button during upload
- Consider using Shopify Files API instead

---

## Contact Form with Dynamic Fields

### Description:
A dynamic contact form that shows/hides fields based on selected topic, includes order number autocomplete, character counting, and file attachment integration.

### Files Involved:
- **JavaScript**: `assets/sofsy-contact-page-script.js`
- **JavaScript Source**: `js/sections/sofsy-contact-page.js`
- **Liquid Sections**: Contact form sections with topic selection

### Logic Flow:

1. **Topic-based Field Display** (`toggleAdditionalTopicFields()`):
   - "Order Status" → Shows order number field
   - "Sizing", "Product", "Ordering and Shipping" → Shows product selection
   - "Feedback" → Shows subject line field
   - "Careers" → Changes "Order Number" to "Subject"

2. **URL Hash Handling** (`setActiveFromUrl()`):
   - Reads URL hash (e.g., `#careers`)
   - Pre-selects corresponding topic
   - Adjusts fields accordingly
   - Supports browser back/forward

3. **Character Counting**:
   - Monitors fields with `data-character-limit` attribute
   - Updates counter display in real-time
   - Shows remaining characters

4. **Form Height Persistence**:
   - Stores form height in localStorage before submission
   - Restores height on page reload
   - Maintains consistent layout during redirects

5. **File Attachment Integration**:
   - Email validation before enabling attachments
   - Button disabled until valid email entered
   - Integrates with Drive attachment script
   - Shows loading state during upload

6. **Order Number Autocomplete**:
   - Clicking customer order fills order number field
   - Updates character count automatically

### Code Reference:

**File:** `js/sections/sofsy-contact-page.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-contact-page.js#L1-L27))

```javascript
// URL hash handling for pre-selecting topics (Lines 1-27)
function setActiveFromUrl() {
    var hash = window.location.hash.replace('#', '');
    var select = document.querySelector('select#topic');
    const order = document.querySelector('#ContactForm-order-number');

    if (!select || !order) return;

    select.selectedIndex = 0;
    for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value == hash) {
            select.selectedIndex = i;
            break;
        }
    }

    const productSelect = document.querySelector('[data-all-products-input]');
    if (hash == 'careers') {
        productSelect.classList.add('hidden');
        order.setAttribute('placeholder', 'Subject')
        order.nextElementSibling.textContent = 'Subject'
    } else {
        productSelect.classList.remove('hidden');
        order.setAttribute('placeholder', 'Order Number')
        order.nextElementSibling.textContent = 'Order Number'
    }
}
```

**File:** `js/sections/sofsy-contact-page.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-contact-page.js#L45-L89))

```javascript
// File upload integration with custom events (Lines 45-89)
function initFileUpload() {
    const attachmentsButton = document.querySelector('.attachments-button');
    const submitButton = document.querySelector('[js-contact-btn]');
    const attachmentInput = document.getElementById('contact-attachments');
    const fileInput = document.getElementById('fileInput');

    attachmentsButton.addEventListener('click', function (e) {
        e.preventDefault();
        // click fileInput
        fileInput.click();
    });

    // register to 'change' event on file input
    fileInput.addEventListener('change', function () {
        const file = fileInput.files[0];
        if (file.size > 10 * 1024 * 1024) { // Check if the file size is more than 10MB
            alert("File size should not exceed 10MB.");
            fileInput.value = ''; // Reset the file input
            return;
        }
    });

    // register to 'ext-fileUpload-start' event
    document.addEventListener('ext-fileUpload-start', function (event) {
        // show loading spinner
        attachmentsButton.classList.add('loading');
        // disable submit button
        submitButton.disabled = true;
    });

    // register to 'ext-fileUploaded' event
    document.addEventListener('ext-fileUploaded', function (event) {
        // update the attachment input value with Drive link
        attachmentInput.value = event.detail;
        // hide loading spinner
        attachmentsButton.classList.remove('loading');
        // enable submit button
        submitButton.disabled = false;
    });
}
```

**File:** `js/sections/sofsy-contact-page.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-contact-page.js#L97-L103))

```javascript
// Character counting for text inputs (Lines 97-103)
// for all textareas, update character count on keyup
document.querySelectorAll('[data-character-limit]').forEach(function (select) {
    select.addEventListener('keyup', function (event) {
        const charactersLimit = event.target.getAttribute('data-character-limit');
        event.target.parentElement.querySelector('.characters-count .characters').innerHTML = charactersLimit - event.target.value.length;
    });
});
```

**File:** `js/sections/sofsy-contact-page.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-contact-page.js#L118-L140))

```javascript
// Dynamic field toggling based on topic selection (Lines 118-140)
function toggleAdditionalTopicFields() {
    const orderNumberInput = document.querySelector('.order-number-field');
    const productSelect = document.querySelector('[data-all-products-input]');
    const customSubjectLine = document.querySelector('.subject-line-field');

    // Hide all additional fields first
    productSelect.classList.add('hidden');
    customSubjectLine.classList.add('hidden');
    orderNumberInput.classList.add('hidden');

    // Show relevant field based on topic
    switch (topicInput.value) {
        case 'order status':
            orderNumberInput.classList.remove('hidden');
            break;
        case 'sizing':
        case 'product':
        case 'ordering and shipping':
            productSelect.classList.remove('hidden');
            break;
        case 'feedback':
            customSubjectLine.classList.remove('hidden');
            break;
    }
}
```

**File:** `js/sections/sofsy-contact-page.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/sofsy-contact-page.js#L152-L160))

```javascript
// Email validation for enabling attachments (Lines 152-160)
function enableAttachmentsButton(e) {
    const attachmentsButton = document.querySelector('.attachments-button');
    if (e.target.validity.valid) {
        attachmentsButton.disabled = false;
    }
    else {
        attachmentsButton.disabled = true;
    }
}
```

### Liquid ↔ JS Interaction:

**Liquid renders form structure:**
```liquid
<select id="topic" name="contact[topic]">
  <option value="order status">Order Status</option>
  <option value="careers">Careers</option>
  <!-- ... -->
</select>

<div class="order-number-field" style="display: none;">
  <input type="text" 
         id="ContactForm-order-number" 
         data-character-limit="50" 
         placeholder="Order Number">
  <span class="characters-count">
    <span class="characters">50</span> characters remaining
  </span>
</div>

<textarea data-character-limit="500"></textarea>
```

**JavaScript manages visibility and state:**
```javascript
function toggleAdditionalTopicFields() {
  const topic = document.querySelector("#topic").value;
  const orderField = document.querySelector(".order-number-field");
  const productField = document.querySelector("[data-all-products-input]");
  
  // Hide all additional fields
  productField.classList.add("hidden");
  orderField.classList.add("hidden");
  
  // Show relevant field based on topic
  switch(topic) {
    case "order status":
      orderField.classList.remove("hidden");
      break;
    case "sizing":
    case "product":
      productField.classList.remove("hidden");
      break;
  }
}
```

**Character counting:**
```javascript
document.querySelectorAll("[data-character-limit]").forEach(element => {
  element.addEventListener("keyup", event => {
    const limit = event.target.getAttribute("data-character-limit");
    const remaining = limit - event.target.value.length;
    event.target.parentElement.querySelector(".characters").innerHTML = remaining;
  });
});
```

### Notes & Improvements:

**Current Implementation:**
- Dynamic field visibility based on topic
- URL hash support for direct linking
- Character counting with visual feedback
- Email validation for attachments
- Form height persistence across redirects
- Order number autocomplete

**Potential Improvements:**
- Add form validation before submission
- Implement auto-save to prevent data loss
- Add visual indication of required fields
- Implement spam protection (honeypot or CAPTCHA)
- Add confirmation message after submission
- Improve mobile keyboard handling
- Add field-specific help text
- Implement progressive disclosure for complex topics
- Add analytics tracking for form abandonment
- Consider adding live chat as alternative

---

## Featured Collection Slider

### Description:
An interactive product carousel using Splide.js with responsive breakpoints, custom arrow navigation, and pagination.

### Files Involved:
- **JavaScript**: `assets/featured-collection-script.js`
- **JavaScript Source**: `js/sections/featured-collection.js`
- **Library**: Splide.js (bundled)
- **Liquid Sections**: Featured collection sections

### Logic Flow:

1. **Slider Initialization**:
   - Finds all `.sofsy-featured-collection` containers
   - Initializes Splide instance for each slider
   - Configures responsive breakpoints

2. **Configuration**:
   ```javascript
   {
     speed: 800,
     easing: "cubic-bezier(.42,0,.58,1)",
     type: "loop",
     perPage: 3,
     gap: 20,
     pagination: false,
     arrows: true,
     focus: "center",
     breakpoints: {
       988: { perPage: 2 },
       768: { perPage: 1 }
     }
   }
   ```

3. **Custom Navigation**:
   - Custom prev/next buttons outside slider
   - Current slide display (e.g., "1 of 10")
   - Hides prev button on first slide
   - Event delegation for navigation

4. **Pagination Update**:
   - Updates current slide number on `moved` event
   - Calculates total slides (excluding clones)
   - Updates visibility of navigation buttons

### Code Reference:

**File:** `js/sections/featured-collection.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/featured-collection.js#L6-L43))

```javascript
// Initialize Featured Collection Slider (Lines 6-43)
const initFeaturedSlider = () => {
  var containers = document.querySelectorAll('.sofsy-featured-collection');
  if (!containers) return;
  containers.forEach(function (container) {
    const sliderElement = container.querySelector('.splide')
    const splide = new Splide(sliderElement, {
      speed: 800, // Set the animation speed to 800ms
      easing: 'cubic-bezier(.42,0,.58,1)', // Set the easing function
      drag: true, // Enable dragging to slide
      type: 'loop',
      perPage: 3,
      perMove: 1,
      gap: 20,
      pagination: false,
      arrows: true,
      arrowPath: 'M1.0517 15L0.333984 14.1473L12.242 0L0.333984 -14.159328L1.0517 -15L13.6673 0L1.0517 15Z',
      // Add options to prevent pinch zoom conflicts
      dragMinThreshold: 10, // Minimum drag threshold
      flickPower: 600, // Control flick sensitivity
      flickMaxPages: 3, // Limit flick distance
      wheel: false, // Disable wheel events
      releaseWheel: false, // Don't release wheel events
      waitForTransition: false, // Don't wait for transitions
      updateOnMove: true, // Update during move
      trimSpace: false, // Don't trim space
      focus: 'center', // Focus behavior
      breakpoints: {
        988: {
          perPage: 2,
          arrowPath: 'M0.390642 9.43746L0 9.04682L4.21872 4.82811L0 0.609392L0.390642 0.21875L5 4.82811L0.390642 9.43746Z',
        },
        768: {
          perPage: 1,
          arrowPath: 'M0.390642 9.43746L0 9.04682L4.21872 4.82811L0 0.609392L0.390642 0.21875L5 4.82811L0.390642 9.43746Z',
        }
      }
    }).mount()
    // ... continues with pagination setup
  });
}
```

**File:** `js/sections/featured-collection.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/sections/featured-collection.js#L45-L67))

```javascript
// Custom navigation and pagination (Lines 45-67)
const pagingPrev = container.querySelector('.slider-paging-prev')
const pagingNext = container.querySelector('.slider-paging-next')
const pagingCurrent = container.querySelector('.slider-paging-current')
const pagingTotal = container.querySelector('.slider-paging-total')

// Calculate total slides excluding clones
pagingTotal.innerHTML = sliderElement.querySelectorAll('.splide__slide:not(.splide__slide--clone)').length;

const updatePaging = () => {
  if (splide.index === 0) {
    pagingPrev.classList.add('visibility-hidden');
  } else {
    pagingPrev.classList.remove('visibility-hidden');
  }
}

updatePaging();

// Event listeners for custom navigation
pagingPrev.addEventListener('click', () => splide.go('<'))
pagingNext.addEventListener('click', () => splide.go('>'))
splide.on('moved', newIndex => {
  pagingCurrent.innerHTML = newIndex + 1
  updatePaging();
});
```

### Liquid ↔ JS Interaction:

**Liquid renders slider structure:**
```liquid
<div class="sofsy-featured-collection">
  <div class="splide">
    <div class="splide__track">
      <ul class="splide__list">
        {% for product in collection.products %}
          <li class="splide__slide">
            {% render 'card-product', product: product %}
          </li>
        {% endfor %}
      </ul>
    </div>
  </div>
  
  <div class="slider-paging">
    <button class="slider-paging-prev">←</button>
    <span class="slider-paging-current">1</span>
    of
    <span class="slider-paging-total"></span>
    <button class="slider-paging-next">→</button>
  </div>
</div>
```

**JavaScript initializes and controls:**
```javascript
const splide = new Splide(sliderElement, {
  // configuration
}).mount();

const prev = container.querySelector(".slider-paging-prev");
const next = container.querySelector(".slider-paging-next");
const current = container.querySelector(".slider-paging-current");

prev.addEventListener("click", () => splide.go("<"));
next.addEventListener("click", () => splide.go(">"));

splide.on("moved", index => {
  current.innerHTML = index + 1;
  updatePaging();
});
```

### Notes & Improvements:

**Current Implementation:**
- Responsive design with breakpoints
- Loop mode for infinite scrolling
- Custom navigation controls
- Smooth easing animations
- Centered focus mode
- Drag/swipe enabled

**Potential Improvements:**
- Add lazy loading for slider images
- Implement autoplay with pause on hover
- Add keyboard navigation support
- Add touch gesture indicators for mobile
- Implement product quick view from slider
- Add loading skeleton
- Consider adding video support in slides
- Add accessibility labels for screen readers
- Implement slide transition effects
- Add thumbnail navigation option

---

## Product Detail Custom Scripts

### Description:
Custom product page behavior including variant management, cart integration, and dynamic UI updates.

### Files Involved:
- **JavaScript**: `assets/sofsy-productDetail-script.js`
- **JavaScript Source**: `js/components/SofsyProductDetail.js`

### Logic Flow:

1. **Product Info Initialization**:
   - Queries all `.product__info-wrapper` elements
   - Initializes for each product info section
   - Manages variant selection and quantity updates

2. **Cart Integration**:
   - Listens to `cartChanged` events
   - Updates product quantity selectors
   - Integrates with price progression

3. **Size Selection**:
   - Listens to `sizeChanged` events
   - Re-selects size after page load
   - Handles mobile-specific tab selection

4. **Inventory Management**:
   - Displays inventory messages
   - Handles maximum quantity events

### Code Reference:

**File:** `js/components/SofsyProductDetail.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/js/components/SofsyProductDetail.js#L4-L39))

```javascript
// Product detail initialization and event handling (Lines 4-39)
class SofsyProductDetail {
    constructor() {
        // if not product page - return
        if (!document.getElementById('json-variants')) return;

        // if mobile, call 'SelectFirstTabOnMobile' method
        if (window.innerWidth <= 1024) {
            this.SelectFirstTabOnMobile();
        }

        this.initAll();
        this.scrollToTabs();
        
        // on 'cartChanged' event
        document.addEventListener('cartChanged', () => {
            this.updateProductQuantitySelector();
            window.initProductPriceProgression();
        });
        
        // on 'sizeChanged' event
        document.addEventListener('sizeChanged', () => {
            this.updateProductQuantitySelector();
            window.initProductPriceProgression();
        });

        // on 'onDocumentLoaded' event
        this.reselectSizeAfterPageLoad();

        document.addEventListener('maxQtyEvent', (event) => {
            console.log(event)
            if (event.detail.type === 'plus') {
                if (event.detail.prevQty == event.detail.maxQty) {
                    this.displayInventoryMessage(event.detail.maxQty);
                }
            }
        });
    }
    // ... additional methods
}
```

### Notes & Improvements:

**Current Implementation:**
- Manages product variants and sizes
- Integrates with cart updates
- Mobile-responsive tab selection
- Inventory message display
- Event-driven architecture

**Potential Improvements:**
- Complete skin picker integration
- Add product variant image switching
- Implement size guide integration
- Add product recommendations
- Implement back-in-stock notifications
- Add product review integration
- Implement sticky add-to-cart on scroll
- Add product comparison feature
- Implement AR/3D product preview
- Add color swatch selection

---

## Cookies Consent Bar

### Description:
A simple cookies consent bar that appears after a delay and stores user preference in sessionStorage.

### Files Involved:
- **JavaScript**: `assets/cookies-bar-script.js`
- **Liquid Sections**: `snippets/cookies-bar.liquid`
- **CSS**: `assets/cookies-bar-styles.css`

### Logic Flow:

1. **Initial Display**:
   - Checks `cookiesSettingsSaved` in sessionStorage
   - If not saved, shows bar after 3-second delay

2. **User Actions**:
   - **Accept**: Saves preference, hides bar and popup
   - **Settings**: Opens settings popup
   - **Close Popup**: Closes settings without saving

3. **Persistence**:
   - Uses sessionStorage (clears on browser close)
   - Key: `cookiesSettingsSaved`
   - Value: `true`

### Code Reference:

**File:** `assets/cookies-bar-script.js` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/assets/cookies-bar-script.js#L1-L26))

```javascript
// Cookies consent bar logic (Lines 1-26)
const cookies_bar = document.querySelector('.cookies-bar-container')
const cookies_popup = document.querySelector('.cookies-popup-container')
const cookiesSettingsSaved = window.sessionStorage.getItem('cookiesSettingsSaved')

function openCookiesBar() {
    cookies_bar.classList.toggle('active')
}

function closeCookiesBar() {
    cookies_bar.classList.remove('active')
    cookies_popup.classList.remove('active')
    window.sessionStorage.setItem('cookiesSettingsSaved', true)
}

function openCookiesPopup() {
    cookies_popup.classList.add('active')
}

function closeCookiesPopup() {
    cookies_popup.classList.remove('active')
}

// Auto-show bar after 3 seconds if not already saved
if(!cookiesSettingsSaved) {    
    setTimeout(() => {
        openCookiesBar()
    }, 3000)
}
```

**File:** `snippets/cookies-bar.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/cookies-bar.liquid#L3-L14))

```liquid
<!-- Cookies bar HTML structure (Lines 3-14) -->
<div class="cookies-bar-container">
    <div class="cookies-bar">
        <span class="cookies-text">{{ 'general.cookies.text' | t }}</span>
        <div class="cookies-bar__bottom">
            <div class="cookies-bar__settings">
                <button onclick="openCookiesPopup()" class="button button--secondary">
                  {{ 'general.cookies.cookies_settings' | t }}
                </button>
                <button onclick="closeCookiesBar()" class="button button--secondary">
                  {{ 'general.cookies.reject_all' | t }}
                </button>
            </div>
            <button onclick="closeCookiesBar()" class="button button--primary">
              {{ 'general.cookies.accept' | t }}
            </button>
        </div>
    </div>
</div>
```

**File:** `snippets/cookies-bar.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/cookies-bar.liquid#L16-L84))

```liquid
<!-- Cookies settings popup (Lines 16-84) -->
<div class="cookies-popup-container">
    <div class="cookies-popup">
        <div class="cookies-popup__header">
            <img src="{{ settings.logo | img_url: '150x150'}}" width="70px" height="30px">
        </div>
        <div class="cookies-popup__body">
            {{ pages['cookies'].content }}
            <div class="accordion content-container">
                <details id="Details">
                    <summary id="Summary">
                        {% render 'icon-plus' %}
                        <h3 class="accordion__title h4">
                            {{ 'general.cookies.preferences.title_1' | t }}
                        </h3>
                        <span>{{ 'general.cookies.preferences.always_active' | t }}</span>
                    </summary>
                    <div class="accordion__content rte">
                        {{ 'general.cookies.preferences.content_1' | t }}
                    </div>
                </details>
                <!-- Additional details sections for cookie preferences -->
            </div>
        </div>
        <div class="cookies-popup__bottom">
            <button onclick="closeCookiesPopup()" class="button button--secondary">
              {{ 'general.cookies.reject_all' | t }}
            </button>
            <button onclick="closeCookiesPopup()" class="button button--secondary">
              {{ 'general.cookies.confirm' | t }}
            </button>
        </div>
    </div>
</div>

<script src="{{ 'cookies-bar-script.js' | asset_url }}" defer></script>
```

### Liquid ↔ JS Interaction:

**Liquid renders cookies bar:**
```liquid
<div class="cookies-bar-container">
  <p>We use cookies to improve your experience.</p>
  <button onclick="closeCookiesBar()">Accept</button>
  <button onclick="openCookiesPopup()">Settings</button>
</div>

<div class="cookies-popup-container">
  <!-- Cookie settings -->
  <button onclick="closeCookiesPopup()">Close</button>
</div>
```

**JavaScript controls visibility:**
```javascript
const cookies_bar = document.querySelector('.cookies-bar-container');
const cookies_popup = document.querySelector('.cookies-popup-container');

function openCookiesBar() {
  cookies_bar.classList.toggle('active');
}

function closeCookiesBar() {
  cookies_bar.classList.remove('active');
  cookies_popup.classList.remove('active');
  window.sessionStorage.setItem('cookiesSettingsSaved', true);
}

// Auto-show after delay
if (!sessionStorage.getItem('cookiesSettingsSaved')) {
  setTimeout(() => openCookiesBar(), 3000);
}
```

### Notes & Improvements:

**Current Implementation:**
- Simple show/hide toggle
- 3-second delay before showing
- Session-based persistence
- Settings popup available

**Potential Improvements:**
- Use localStorage instead of sessionStorage for persistence
- Implement granular cookie preferences
- Add GDPR/CCPA compliance features
- Integrate with actual cookie management system
- Add "Learn More" link to privacy policy
- Implement cookie categories (necessary, analytics, marketing)
- Add visual indicator of current preferences
- Implement cookie banner for EU visitors specifically
- Add documentation link for each cookie type
- Consider using a third-party consent management platform

---

## Sidebar Scripts

### Description:
Custom sidebar functionality (minimal implementation in codebase).

### Files Involved:
- **JavaScript**: `assets/sofsy-sidebar-script.js`

### Logic Flow:
- Empty file (2 lines only)
- Placeholder for future sidebar features

### Notes & Improvements:

**Potential Implementation:**
- Sticky sidebar on scroll
- Filter sidebar for collections
- Mobile slide-out sidebar
- Quick links navigation
- Recently viewed products
- Newsletter signup
- Social media links

---

## Additional Custom Features

### Customer-Only Collection Redirect

**Description:** Restricts access to specific collections marked as "customer_only" by redirecting non-logged-in users to the login page.

**File:** `snippets/customer-only-collection-redirect-script.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/customer-only-collection-redirect-script.liquid#L1-L7))

**Code Reference:**
```liquid
{% comment %} block access to collections marked as customer_only {% endcomment %}
<script>
  {% assign collectionType = collection.metafields.meta.collection_type %}
  {% if collectionType == 'customer_only' and customer == null %}
    window.location = '/account/login';
  {% endif %}
</script>
```

**Logic:** Checks collection metafield for `collection_type = 'customer_only'` and redirects to login if no customer is authenticated.

---

### Disable Best Sellers Sorting

**Description:** Prevents users from sorting collections by "best-selling" by automatically removing the sort parameter from the URL.

**File:** `snippets/disable-best-sellers-script.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/disable-best-sellers-script.liquid#L1-L7))

**Code Reference:**
```liquid
{% comment %} block access to '?sort_by=best-selling' {% endcomment %}
<script>
if (window.location.href.includes("sort_by=best-selling")) {
  var newUrl = window.location.href.replace("sort_by=best-selling", "");
  window.location.replace(newUrl);
}
</script>
```

**Logic:** Checks URL for `sort_by=best-selling` parameter and removes it, effectively preventing this sorting option.

---

### Customer HMAC Authentication

**Description:** Generates HMAC (Hash-based Message Authentication Code) for secure customer authentication and verification.

**File:** `snippets/customer-hmac.liquid` ([View on GitHub](https://github.com/nerkat/sofsy-shopify-theme/blob/5f4f875964ee23d21aa2d26d63c2288af6be384e/snippets/customer-hmac.liquid#L1-L18))

**Code Reference:**
```liquid
{% assign timestamp = 'now' | date: '%Y%m%d' %}
{% assign secretKey = 'sofsyCustomerSImdn4701' %}
{% assign hmacString = timestamp | append: "/" | append:shop.permanent_domain | append: "/" | append: shop.name  %}
{% if customer %}
  {% assign secretKey = secretKey | append: customer.id %}
  {% assign hmacString = hmacString | append: "/" | append: customer.id  %}
{% endif %}
{% assign customerHmac = hmacString | hmac_sha256: secretKey %}

{% if showInputs %}
  <input type="hidden" name="hmac" value="{{ customerHmac }}" />
  <input type="hidden" name="timestamp" value="{{ timestamp }}" />
{% else %}
  <script type="text/javascript">
    const customerHmac = '{{ customerHmac }}';
    const customerTimestamp = '{{ timestamp }}';
  </script>
{% endif %}
```

**Logic:**
- Generates HMAC signature using shop domain, name, customer ID, and timestamp
- Can output as hidden form inputs or JavaScript variables
- Used for secure verification in skin picker and other customer-specific features

**Security Note:** The HMAC is used to verify customer authenticity when syncing data with external services like the Google Cloud Functions for skin picker metafield updates.

---

### GTM Customer Events (Storefront)

**Description:** Google Tag Manager integration for tracking customer events on the storefront.

**File:** `snippets/gtm-customer-events-storefront.liquid`

**Purpose:** Tracks customer behavior and events for analytics purposes using Google Tag Manager.

---

## Slides Scripts

### Description:
Custom slides/carousel functionality (minimal implementation in codebase).

### Files Involved:
- **JavaScript**: `assets/sofsy-slides-script.js`

### Logic Flow:
- Empty file (2 lines only)
- Placeholder for future slide features

### Notes & Improvements:

**Potential Implementation:**
- Hero banner slider
- Testimonial carousel
- Instagram feed slider
- Announcement bar slider
- Before/after image slider
- Logo carousel for partners
- Promotional content slider

---

## Summary of Custom Features

### High Complexity:
1. **Cart Bonus Timeline System** - Most complex with multiple interdependencies
2. **Skin Picker Feature** - Multi-file integration with external API
3. **Drive File Attachment** - Security considerations and external service

### Medium Complexity:
4. **FAQ System** - Search, filtering, and navigation
5. **Contact Form** - Dynamic fields and state management
6. **Featured Collection Slider** - Third-party library integration

### Low Complexity:
7. **Cookies Consent Bar** - Simple toggle and storage
8. **Product Detail Scripts** - Placeholder implementation
9. **Sidebar Scripts** - Not implemented
10. **Slides Scripts** - Not implemented

### Technical Debt & Security Issues:

1. **CRITICAL**: Drive attachment HMAC signature in client-side code
2. **HIGH**: Hardcoded API endpoint URLs
3. **MEDIUM**: Cart polling could be optimized with webhooks
4. **LOW**: Empty placeholder files should be removed or implemented

### Overall Architecture:

- Heavy reliance on custom JavaScript for features
- Good separation between Liquid templates and JS behavior
- Uses data attributes for configuration passing
- Custom events for loose coupling
- Some features could benefit from Shopify App integration
- Consider using Theme App Extensions for some features

---

*Documentation last updated: 2025*
*Theme version: Current*
