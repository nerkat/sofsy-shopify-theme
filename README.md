# Overview of Complex Logic in the Sofsy Shopify Theme

This document lists and describes all significant locations in the `sofsy-shopify-theme` repository where complex or custom logic is implemented in Liquid, JavaScript, or through advanced metafield usage. This should help developers and maintainers quickly identify key logic areas for debugging, refactoring, or feature extension.

---

## 1. Product Color Relationship Logic

**Files:**
- `snippets/sofsy-color-swatches.liquid`
- `snippets/sub-product-logic.liquid`
- `sections/predictive-search.liquid`
- `templates/search.fetch.liquid`

**Description:**  
Implements the system where each product color is a separate product, but products are grouped as "families" via metafields:
- Uses metafields like `sofsy_parent_product`, `sofsy_child_products`, and color-specific metafields to relate and display products.
- Custom logic for swatch display, linking, and selection.
- Handles parent/child URL redirection and dynamic search/collection filtering.

---

## 2. Customer-Specific Logic & Security

**File:**
- `layout/theme.liquid`

**Description:**  
- Generates a secure HMAC hash for logged-in customers using `customer.id` and a secret key.
- Stores and retrieves custom customer metafields (like `selected_skin`) to/from `localStorage` for personalized UI.
- Example:
  ```liquid
  {% if customer %}
    {% assign timestamp = 'now' | date: '%Y%m%d' %}
    {% assign secretKey = 'sofsyCustomerQqNIGyVPXLt' | append: customer.id %}
    {% assign hash = timestamp | append: customer.id | hmac_sha256: secretKey %}
    ...
    localStorage.setItem("activeSkin",'{{ customer.metafields.customer.selected_skin }}');
  {% endif %}
  ```

---

## 3. Dynamic Theme Colors & CSS Variables

**File:**
- `layout/theme.liquid`

**Description:**  
- Dynamically sets CSS custom properties for theme color palettes, gradients, and other visual settings using Liquid and theme settings.
- Supports fallbacks and color objects with `.red`, `.green`, `.blue` properties.

---

## 4. Asset and Script Loading Based on Context

**File:**
- `layout/theme.liquid`

**Description:**  
- Loads JS/CSS assets conditionally based on the template context (e.g., product page, homepage, 404).
- Example:
  ```liquid
  {% if template contains 'product' %}
    {{ 'sofsy-section-main-product-style.css' | asset_url | stylesheet_tag }}
    ...
  {% endif %}
  ```

---

## 5. Dynamic Body Classes and Data Attributes

**File:**
- `layout/theme.liquid`

**Description:**  
- Builds `<body>` classes and data attributes based on user and page context (template name, customer status, collection, etc.).

---

## 6. JavaScript Localization and UI Strings

**File:**
- `layout/theme.liquid`

**Description:**  
- Exposes translation strings and other UI-related constants to the global JS scope for use in scripts and UI components.

---

## 7. Advanced Faceted Filtering UI

**File:**
- `snippets/facets.liquid`

**Description:**  
- Implements advanced filtering UI for collections/search, including price range, sort order, and no-JS fallbacks.

---

## 8. Dynamic Product Linking in Sections

**File:**
- `sections/sofsy-perfect-match.liquid`

**Description:**  
- Dynamically links to other products based on section settings, with support for conditional styling and new-tab links.

---

## 9. Highly Dynamic Section Schemas

**Files:**
- `sections/featured-product.liquid`
- `sections/product-recommendations.liquid`
- `sections/custom-liquid.liquid`

**Description:**  
- Large, configurable settings objects for each section, enabling highly dynamic layouts, color schemes, video/image options, and more.
- Some sections (like recommendations) include custom JavaScript for lazy loading and UI interactivity.

---

## 10. Miscellaneous Theme-Wide Logic

**File:**
- `layout/theme.liquid`

**Description:**  
- Implements the "Perfect Shade" and "Skin Picker" drawers.
- Handles homepage-specific and 404-specific UI adjustments.
- Redirects users away from the cart in certain conditions.

---

## 11. Predictive Search and Result Filtering

**Files:**
- `sections/predictive-search.liquid`
- `templates/search.fetch.liquid`

**Description:**  
- Complex logic for searching, filtering, and grouping results by product family and parent/child status.
- Dynamically renders UI elements and search results based on groupings and metafield data.

---

## How to Use This Document

- Use section headers to jump to the logic area you’re working on.
- Refer to file and line numbers for quick access.
- If you’re adding new complex logic, please update this document!

---

_Last updated: 2025-07-25_
## Related Documentation

- **[Custom Logic Documentation](docs/custom-logic.md)** - Detailed documentation of all custom features and logic
- **[PDP Performance Action Report](docs/perf/pdp-action-report.md)** - Comprehensive performance optimization guide for Product Detail Pages
- **[Investigation Reports](docs/investigations/README.md)** - Technical investigations and root cause analyses
  - [iOS Pinch Zoom Crash Investigation](docs/investigations/ios-pinch-zoom-quick-reference.md) - Analysis and fixes for iOS zoom-related crashes
