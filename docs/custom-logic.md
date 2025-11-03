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
- **Liquid Sections**: FAQ sections with group structure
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
Custom product page behavior including skin picker integration and product information management.

### Files Involved:
- **JavaScript**: `assets/sofsy-productDetail-script.js`

### Logic Flow:

1. **Product Info Initialization**:
   - Queries all `.product__info-wrapper` elements
   - Initializes for each product info section

2. **Skin Picker Integration**:
   - Checks localStorage for `activeSkin` value
   - Logs status if no skin selection found
   - Integrates with skin picker system

### Liquid ↔ JS Interaction:

**Liquid renders product structure:**
```liquid
<div class="product__info-wrapper">
  <!-- Product details -->
</div>
```

**JavaScript initializes:**
```javascript
class ProductDetail {
  initAll() {
    this.productInfoElm = document.querySelectorAll(".product__info-wrapper");
    this.productInfoElm.forEach(element => this.init(element));
  }
  
  init(element) {
    if (!localStorage.getItem("activeSkin")) {
      console.log("Hello"); // Placeholder logic
    }
  }
}
```

### Notes & Improvements:

**Current Implementation:**
- Basic product info wrapper selection
- Placeholder for skin picker interaction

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
- **Liquid Sections**: Cookies bar section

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
