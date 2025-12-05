# Sofsy Theme – Developer Handover Summary

This document provides a comprehensive overview of the Sofsy custom Shopify theme architecture, functionality, and integration details for developers taking over or extending the project.

---

## Table of Contents

1. [Theme Architecture & File Structure](#1-theme-architecture--file-structure)
2. [Custom Functionality Overview](#2-custom-functionality-overview)
3. [Key Sections, Components & Front-End Modules](#3-key-sections-components--front-end-modules)
4. [Product Page System](#4-product-page-system)
5. [Dependencies, Libraries & Helpers](#5-dependencies-libraries--helpers)
6. [Integration Details](#6-integration-details)
7. [Known Limitations & Optimization Areas](#7-known-limitations--optimization-areas)
8. [Instructions to Continue & Extend the Theme](#8-instructions-to-continue--extend-the-theme)
9. [Related Documentation](#9-related-documentation)

---

## 1. Theme Architecture & File Structure

The Sofsy theme is organized following Shopify conventions with additional custom structures:

```
sofsy-shopify-theme/
├── assets/                  # Compiled JS/CSS bundles, fonts, images, SVG icons
├── config/                  # Theme settings (settings_schema.json, settings_data.json)
├── css/                     # Source SCSS files
│   ├── defs/               # CSS variable definitions
│   ├── pages/              # Page-specific styles
│   ├── partials/           # Reusable style partials
│   ├── sections/           # Section-specific styles
│   └── theme.css           # Main CSS entry point
├── js/                      # Source JavaScript
│   ├── components/         # Vue/JS components (ProductGallery, ProductForm, etc.)
│   ├── partials/           # Utility modules (navigation, drawer, wishlist, etc.)
│   ├── sections/           # Section-specific scripts
│   ├── libs.js             # Library imports
│   └── theme.js            # Main JS entry point
├── layout/                  # Theme layouts (theme.liquid, password.liquid)
├── locales/                 # Translation files
├── sections/                # Shopify sections (header, footer, product, etc.)
├── snippets/                # Reusable Liquid snippets
└── templates/               # Page templates (JSON and Liquid)
```

### Key Entry Points

- **JavaScript**: `js/theme.js` - Imports and initializes all JS modules
- **CSS**: `css/theme.css` - Main stylesheet importing all partials
- **Layout**: `layout/theme.liquid` - Main theme wrapper with dynamic asset loading
- **Config**: `config/settings_schema.json` - Theme customization settings

---

## 2. Custom Functionality Overview

### JavaScript Scripts

The theme uses modular ES6 JavaScript with Vite as the build tool:

- **Dynamic product gallery** - Splide-powered carousel with skin-switching support
- **Color swatches** - Product family linking via metafields
- **Reviews integration** - Reviews.io facade with lazy loading
- **Third-party gating** - Performance optimization for analytics scripts
- **Wishlist functionality** - Customer favorites management
- **Size quiz** - Interactive size selection guide
- **Custom select dropdowns** - Styled form elements

### Metafields & Metaobjects

The theme makes extensive use of metafields for dynamic content:

| Namespace | Key | Purpose |
|-----------|-----|---------|
| `meta` | `sofsy_parent_product` | Links child products to parent for color families |
| `meta` | `sofsy_child_products` | List of child products for a parent |
| `meta` | `sofsy_colour_display_name` | Product color display name |
| `meta` | `sofsy_colour_code` | Product color code |
| `meta` | `sofsy_filter_colour_swatch` | Swatch color value |
| `meta` | `sofsy_colour_swatch_bright_colour` | Swatch border color |
| `meta` | `sofsy_default_parent_product` | Default parent for URL generation |
| `meta` | `sofsy_skin1_model_wearing_xx` | Model wearing info per skin tone |
| `custom` | `sofsy_size_chart_data` | Size chart JSON data |
| `custom` | `bonus_product_image` | Cart bonus product image |
| `customer` | `selected_skin` | Customer's selected skin tone preference |

### Liquid Logic

Complex Liquid logic areas include:

- **Product color relationships** - Parent/child product linking in `snippets/sofsy-color-swatches.liquid`
- **Customer HMAC security** - Secure customer identification in `layout/theme.liquid`
- **Dynamic CSS variables** - Theme color customization in `layout/theme.liquid`
- **Conditional asset loading** - Context-based script/style loading
- **Faceted filtering** - Advanced collection filtering in `snippets/facets.liquid`

---

## 3. Key Sections, Components & Front-End Modules

### Major Sections

| Section File | Purpose |
|--------------|---------|
| `header.liquid` | Site navigation, mega menu, search |
| `footer.liquid` | Footer links, newsletter, social icons |
| `main-product.liquid` | Product detail page layout |
| `cart-drawer.liquid` | Slide-out cart with bonus products |
| `featured-collection.liquid` | Product carousels |
| `sofsy-slides.liquid` | Custom slideshow section |
| `skin-picker.liquid` | Skin tone selection UI |
| `predictive-search.liquid` | AJAX search with product families |
| `sofsy-perfect-match.liquid` | Product cross-linking |

### JavaScript Components

Located in `js/components/`:

| Component | Purpose |
|-----------|---------|
| `sofsyProductGallery.js` | Unified Splide gallery with skin switching |
| `ProductForm.js` | Add to cart form handling |
| `SofsyProductDetail.js` | Product page interactions |
| `SofsySizeQuiz.js` | Interactive size selection |
| `SofsySlideshow.js` | Homepage slideshow |
| `SofsyProductAndVideo.js` | Product video section |
| `sofsyFormInputs.js` | Form validation and formatting |

### Reusable Snippets

| Snippet | Purpose |
|---------|---------|
| `sofsy-color-swatches.liquid` | Product color swatch display |
| `sofsy-skin-picker.liquid` | Skin tone selector |
| `size-chart.liquid` | Size chart modal content |
| `price.liquid` | Price formatting with currency |
| `card-product.liquid` | Product card display |
| `reviews.io.liquid` | Reviews.io facade |
| `reviews.io.rating.liquid` | Star rating display |
| `facets.liquid` | Collection filtering UI |
| `header-icons.liquid` | Cart, search, account icons |

---

## 4. Product Page System

### Gallery

The product gallery (`js/components/sofsyProductGallery.js`) features:

- **Splide carousel** - Vertical scroll on desktop, horizontal swipe on mobile
- **Skin-based image switching** - Templates per skin tone with smooth transitions
- **Touch/pinch handling** - Zoom support with drag guards
- **Thumbnail navigation** - Visual indicator for active slide
- **Video autoplay** - Videos play when slide becomes active

### Color Swatches

Implemented in `snippets/sofsy-color-swatches.liquid`:

- Products linked as "families" via `sofsy_parent_product` and `sofsy_child_products` metafields
- Each color variant is a separate product
- URL parameters (`?parent=`) track navigation between colors
- Dynamic label display on hover

### Reviews

Reviews.io integration (`snippets/reviews.io.liquid`):

- Facade pattern for lazy loading
- Skeleton UI while loading
- Loaded via viewport intersection in `third-party-gating.js`
- SKU-based review fetching

### Size Chart

Modal-based size chart (`snippets/size-chart.liquid`):

- Data from `custom.sofsy_size_chart_data` metafield
- Metric/imperial unit switching
- Gender-based sizing (men/women tabs)
- Model wearing information per skin tone

### Add to Cart

Cart functionality (`assets/cart.js`):

- AJAX add to cart
- Cart drawer updates
- Bonus product logic based on cart total
- Quantity updates and removal

---

## 5. Dependencies, Libraries & Helpers

### NPM Dependencies

**Production:**
- `@splidejs/splide` (^4.1.4) - Carousel/slider
- `axios` (^1.6.2) - HTTP client
- `gsap` (^3.10.4) - Animations
- `headroom.js` (^0.12.0) - Header show/hide on scroll
- `libphonenumber-js` (^1.11.4) - Phone number validation
- `@barba/core` (^2.9.7) - Page transitions (if used)
- `@floating-ui/dom` (^0.4.5) - Tooltip positioning

**Development:**
- `vite` (^6.3.5) - Build tool
- `eslint` (^8.14.0) - JavaScript linting
- `stylelint` (^14.7.1) - CSS linting
- `sass` (^1.89.2) - SCSS compilation
- `swiper` (^8.1.4) - Alternative slider
- `vue` (^3.2.33) - Vue components
- `postcss` plugins - CSS processing

### External Services

- **Reviews.io** - Product reviews (loaded via third-party gating)
- **Gorgias** - Customer support chat
- **Microsoft Clarity** - Analytics (consent-gated)
- **Facebook Pixel** - Marketing (consent-gated)
- **Google Tag Manager** - Analytics container

### Helper Modules

Located in `js/partials/`:

- `waitForElm.js` - Promise-based element waiting
- `animationLoad.js` - Page load animations
- `gorgiasChatOverrides.js` - Chat customization
- `third-party-gating.js` - Deferred script loading with consent
- `third-party-loader.js` - Script injection utilities

---

## 6. Integration Details

### Reviews.io

```javascript
// Configuration in theme.liquid or via Liquid
// API loaded via third-party-gating.js after interaction/idle
// Widget container: [data-reviews-io]
```

### Third-Party Script Loading

Performance-optimized loading in `js/partials/third-party-gating.js`:

1. Scripts queued on page load
2. Loaded after first user interaction or idle timeout
3. Consent checking before analytics scripts
4. Queue buffers for FB Pixel and Clarity

### Metafield Access

Via Shopify admin or API:

```liquid
{% comment %} Product metafields {% endcomment %}
{{ product.metafields.meta.sofsy_parent_product.value }}
{{ product.metafields.custom.sofsy_size_chart_data.value }}

{% comment %} Customer metafields {% endcomment %}
{{ customer.metafields.customer.selected_skin }}
```

### Theme Settings

Defined in `config/settings_schema.json`:

- Color schemes and gradients
- Typography settings
- Layout dimensions
- Social media links
- Custom settings (skin picker, support hours)

---

## 7. Known Limitations & Optimization Areas

### Performance

- [ ] Some third-party scripts may need further lazy-loading optimization
- [ ] Image optimization could be enhanced with modern formats (AVIF, WebP)
- [ ] Critical CSS extraction may improve LCP

### Code Quality

- [ ] Check for and resolve TODO/FIXME comments in JS and Liquid
- [ ] Review metafield usage for potential redundancy
- [ ] Consider consolidating similar snippets

### Accessibility

- [ ] Ensure keyboard navigation works for all interactive elements
- [ ] Review ARIA labels and roles
- [ ] Test with screen readers

### Mobile Optimization

- [ ] Touch interaction testing
- [ ] Viewport-specific layout issues
- [ ] Gallery swipe behavior refinement

### Platform Limitations

- Limited server-side validation (Shopify platform restriction)
- Metafield complexity may impact editor UX
- Section API reloading can cause layout shifts

---

## 8. Instructions to Continue & Extend the Theme

### Development Workflow

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```
   This runs Shopify CLI theme dev alongside Vite watch.

3. **Build for production:**
   ```bash
   npm run build:prod
   ```

4. **Lint code:**
   ```bash
   npm run lint
   ```

### Adding New Sections

1. Create Liquid file in `/sections/`
2. Add corresponding SCSS in `/css/sections/`
3. Add JavaScript (if needed) in `/js/sections/`
4. Register in `settings_schema.json` if configurable
5. Import CSS/JS in theme entry points

### Adding New Snippets

1. Create in `/snippets/`
2. Render with `{% render 'snippet-name', param: value %}`
3. Keep logic modular and reusable

### Extending JavaScript

1. Create module in `/js/components/` or `/js/partials/`
2. Import in `/js/theme.js`
3. Follow existing patterns for initialization

### Metafield Extensions

1. Define metafields via Shopify admin
2. Reference in Liquid: `{{ object.metafields.namespace.key.value }}`
3. Document new metafields in this guide

### Testing Checklist

- [ ] Test on multiple browsers (Chrome, Safari, Firefox, Edge)
- [ ] Test on mobile devices
- [ ] Verify cart functionality
- [ ] Check Reviews.io integration
- [ ] Validate color swatch navigation
- [ ] Test skin picker transitions
- [ ] Confirm analytics events fire correctly

---

## 9. Related Documentation

- **[README.md](../README.md)** - Overview of complex logic locations
- **Shopify Theme Docs** - https://shopify.dev/docs/themes
- **Splide Documentation** - https://splidejs.com/
- **Reviews.io API** - Consult Reviews.io documentation

---

_Last updated: December 2024_

For questions or issues, refer to inline code comments or contact the previous development team.
