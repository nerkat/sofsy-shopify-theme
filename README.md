# Sofsy Shopify Theme

A custom Shopify theme for Sofsy, featuring a multi-skin product gallery system, Reviews.io integration, and modular section architecture with performance-optimized lazy loading.

---

## Project Overview

### Purpose

This theme powers the Sofsy e-commerce store, providing a refined shopping experience for hosiery and intimate apparel products. It includes custom product galleries that adapt to different skin tones, allowing customers to visualize products on models with similar complexions.

### Key Features

- **Multi-Skin Product Gallery**: Products display images for light, medium, and dark skin tones. Customers can select their preference, and the gallery dynamically updates via localStorage-persisted settings.
- **Splide Carousel Integration**: All sliders and carousels are powered by [Splide.js](https://splidejs.com/) (v4.1.4), including the main product gallery, featured collection sliders, and slideshow sections.
- **Modular Section Architecture**: Sections are independently styled and scripted. CSS and JS are compiled per-section to minimize bundle size on pages that don't use all features.
- **Metafields/Metaobjects Support**: Product data such as color swatches, size charts, and skin-specific gallery images are managed via Shopify metafields (`meta.sofsy_*` namespace).
- **Color Swatch System**: Products within a parent-child relationship display color swatches populated from metafields, enabling easy navigation between color variants.
- **Size Chart Rendering**: Dynamic size charts with metric/imperial toggle, pulling data from product metafields (`custom.sofsy_size_chart_data`).
- **Reviews.io Integration**: Product reviews and ratings are loaded via lazy-loaded widgets with IntersectionObserver, ensuring they don't block initial page load.
- **Performance Optimizations**: Third-party scripts (Gorgias Chat, Clarity Analytics, Klaviyo) are deferred until user interaction or idle time, with consent-based gating.
- **Wishlist Functionality**: Custom wishlist implementation with localStorage persistence.
- **Localization Support**: Over 30 language locale files for international markets.

---

## Development Environment

### Required Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | 18.x+ recommended | JavaScript runtime |
| **npm** | 8.x+ | Package management |
| **Shopify CLI** | Latest | Theme development and deployment |
| **Vite** | 6.x | Build tool for JS/CSS compilation |

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sofsy-shopify-theme

# Install dependencies
npm install
```

### Development Commands

```bash
# Start development server (runs Shopify theme dev + Vite watch)
npm run dev
# or
npm start

# Run Shopify theme preview only
npm run theme

# Build assets for development (non-minified)
npm run build

# Build assets for production (minified)
npm run build:prod
```

### Shopify CLI Commands

```bash
# Push theme to Shopify
npm run theme:push

# Pull theme from Shopify
npm run theme:pull

# Open theme preview in browser
npm run theme:open
```

### Linting

```bash
# Run ESLint and Stylelint
npm run lint

# Auto-fix linting issues
npm run lint:fix
```

### Build Output

Vite compiles source files from `js/` and `css/` directories into the `assets/` folder:

- **JS Entry**: `js/theme.js` → `assets/bundle.js`
- **CSS Entry**: `css/theme.css` → `assets/style.css`
- **Section Scripts**: `js/sections/*.js` → `assets/*-script.js`
- **Section Styles**: `css/sections/*.css` → `assets/*-style.css`

The `assets/` folder contains both compiled output and static files (fonts, SVG icons, images).

---

## Project Structure

```
sofsy-shopify-theme/
├── js/                          # JavaScript source files
│   ├── theme.js                 # Main entry point
│   ├── components/              # Reusable UI components
│   │   ├── ProductForm.js
│   │   ├── SofsyProductDetail.js
│   │   ├── SofsyProductGallery.js
│   │   ├── SofsySlideshow.js
│   │   └── ...
│   ├── partials/                # Utility modules
│   │   ├── sofsy-skinPicker.js  # Multi-skin selection logic
│   │   ├── third-party-gating.js # Deferred script loading
│   │   ├── third-party-loader.js # Script loader utilities
│   │   ├── wishlist.js
│   │   └── ...
│   └── sections/                # Section-specific scripts
│       ├── featured-collection.js
│       ├── sofsy-slides.js
│       └── ...
│
├── css/                         # CSS source files
│   ├── theme.css                # Main entry point (imports all)
│   ├── defs/                    # Variables and definitions
│   │   └── _variables.css
│   ├── partials/                # Shared styles
│   │   ├── _navigation.css
│   │   ├── _skin-picker.css
│   │   ├── third-party-facades.css
│   │   └── ...
│   ├── pages/                   # Page-specific styles
│   │   ├── _product.css
│   │   ├── _collection.css
│   │   └── ...
│   └── sections/                # Section-specific styles
│       ├── sofsy-section-main-product.css
│       └── ...
│
├── assets/                      # Compiled output + static assets
│   ├── bundle.js                # Compiled main JS
│   ├── style.css                # Compiled main CSS
│   ├── *.woff2                  # Font files
│   └── *.svg                    # Icons and flags
│
├── sections/                    # Shopify section Liquid files
│   ├── main-product.liquid
│   ├── header.liquid
│   ├── footer.liquid
│   ├── sofsy-featured-collection.liquid
│   └── ...
│
├── snippets/                    # Reusable Liquid snippets
│   ├── product-gallery.liquid
│   ├── sofsy-color-swatches.liquid
│   ├── sofsy-skin-picker.liquid
│   ├── size-chart.liquid
│   ├── reviews.io.liquid
│   └── ...
│
├── templates/                   # Shopify page templates
│   ├── product.json
│   ├── collection.json
│   ├── index.json
│   └── customers/
│
├── layout/                      # Theme layout files
│   ├── theme.liquid
│   └── password.liquid
│
├── locales/                     # Translation files
│   ├── en.default.json
│   ├── de.json
│   ├── fr.json
│   └── ...
│
├── config/                      # Theme settings
│   ├── settings_schema.json
│   └── settings_data.json
│
├── vite.config.mjs              # Vite build configuration
├── package.json                 # NPM dependencies and scripts
├── .eslintrc.json               # ESLint configuration
├── .stylelintrc.json            # Stylelint configuration
└── postcss.config.js            # PostCSS configuration
```

### Code Flow

```
Source Files (js/, css/)
        ↓
    Vite Build
        ↓
Compiled Assets (assets/*.js, assets/*.css)
        ↓
  Shopify Theme
        ↓
   Live Store
```

---

## Custom Functionality Overview

### Product Gallery System

**Files**: `js/components/sofsyProductGallery.js`, `snippets/product-gallery.liquid`

- Unified Splide slider that swaps slide content based on the active skin selection
- Skin-specific images are stored in `<template>` tags to prevent preloading unused media
- Supports vertical wheel scrolling on desktop, horizontal swipe on mobile
- Progress bar indicates current position within the gallery
- Thumbnail strip with active indicator that follows selection

### Multi-Skin Logic

**Files**: `js/partials/sofsy-skinPicker.js`, `snippets/sofsy-skin-picker.liquid`

- Three skin tone options: `dark`, `medium`, `light` (plus `default` for random assignment)
- Selection is persisted to `localStorage` under the key `activeSkin`
- When a logged-in customer changes their skin preference, it's synced to their Shopify customer metafield via a cloud function
- On collection pages, `useRandomShades` setting distributes skin tones evenly across product cards
- Body class (`skin-dark`, `skin-medium`, `skin-light`, `skin-random`) controls CSS visibility rules

### Color Swatch System

**Files**: `snippets/sofsy-color-swatches.liquid`

- Products link to parent products via metafield `meta.sofsy_parent_product`
- Parent products contain child references in `meta.sofsy_child_products`
- Each child product has color metadata: `sofsy_colour_display_name`, `sofsy_colour_code`, `sofsy_filter_colour_swatch`
- Swatches render inline CSS for background colors based on metafield hex values
- Clicking a swatch triggers Section Rendering API to reload product info without full page navigation

### Size Chart Rendering

**Files**: `snippets/size-chart.liquid`, `js/components/SofsyProductDetail.js`

- Size data pulled from `product.metafields.custom.sofsy_size_chart_data` (JSON metaobject)
- Supports separate tables for men and women
- Metric (cm/kg) and imperial (inches/lb) toggle
- Tab switching handled via data attributes and CSS class toggling

### Reviews.io Integration

**Files**: `snippets/reviews.io.liquid`, `snippets/reviews.io.rating.liquid`, `js/partials/third-party-gating.js`

- Reviews widget loads only when the review section enters viewport (IntersectionObserver with 200px rootMargin)
- Skeleton placeholder displays while loading
- Configuration includes header summary, filtering options, and review display settings
- Rating snippet initializes separately for star display in product info
- Widget re-initializes on variant change or section reload events

### Performance Features

**Files**: `js/partials/third-party-gating.js`, `js/partials/third-party-loader.js`

| Feature | Implementation |
|---------|----------------|
| **Lazy Loading** | Reviews.io and product gallery images load via IntersectionObserver |
| **Deferred Scripts** | Gorgias Chat, Clarity Analytics, and Klaviyo load on first user interaction or idle timeout |
| **Consent Gating** | Scripts check `hasConsent()` before loading (functional, analytics, ads categories) |
| **Idle-Until-Urgent** | Uses `requestIdleCallback` with fallback to `setTimeout` |
| **Splide Configuration** | Optimized settings per breakpoint; wheel scrolling disabled on mobile |
| **Video Autoplay** | Product videos pause when out of viewport, play when visible |
| **CSS Code Splitting** | Section styles load only on pages that use them (via media="print" onload pattern) |

### Additional Components

| Component | File | Description |
|-----------|------|-------------|
| **Cart Drawer** | `sections/cart-drawer.liquid` | Slide-out cart with bonus product logic |
| **Wishlist** | `js/partials/wishlist.js` | localStorage-based favorites system |
| **Size Quiz** | `js/components/SofsySizeQuiz.js` | Interactive size recommendation flow |
| **Navigation** | `js/partials/navigation.js`, `js/partials/inverse-navigation.js` | Sticky header with scroll-direction awareness |
| **Newsletter** | `js/partials/newsletter.js` | Email signup with validation |
| **Reviews Drawer** | `js/partials/sofsy-reviewsDrawer.js` | Mobile reviews panel |

---

## Developer Notes (Critical)

### ⚠️ Source Code Development Only

**All development must be done using the source files in `js/` and `css/` directories.**

Never edit:
- Files in `assets/` that are compiled (e.g., `bundle.js`, `style.css`, `*-script.js`, `*-style.css`)
- Code directly in the Shopify admin theme editor

### Why This Matters

1. **Build Pipeline Overwrites**: Running `npm run build` or `npm run dev` will overwrite any manual changes to compiled files in `assets/`.

2. **Desync Risk**: Editing compiled files creates a disconnect between source and production code. Future developers won't find your changes in the source files.

3. **Minification Loss**: Production builds minify code. Editing the minified output is error-prone and loses formatting.

4. **Version Control**: Only source files should be tracked for meaningful diffs. Compiled assets are build artifacts.

### Correct Workflow

```bash
# 1. Make changes in js/ or css/ directories
# 2. Run the dev server to see changes
npm run dev

# 3. Build for production before deployment
npm run build:prod

# 4. Push theme to Shopify
npm run theme:push
```

### Section-Specific Files

When adding functionality to a specific section:

1. Create the script in `js/sections/<section-name>.js`
2. Import Splide or other dependencies as needed
3. Vite will automatically compile it to `assets/<section-name>-script.js`
4. Link the compiled asset in the section's Liquid file

---

## Known Limitations / Next Steps

### Current Limitations

- **Video Poster Overlays**: Product video poster overlays are created dynamically in JS; could be improved with native HTML poster handling
- **Section Reload Re-initialization**: Multiple component re-initializations on section reload events could be consolidated
- **Rating Snippet**: Uses `eval()` for re-initialization after section reload, which should be refactored
- **Bundle Size**: The main `bundle.js` includes all component code; further code splitting by route could improve performance
- **Consent Management**: The `hasConsent()` helper defaults to permissive mode when no consent system is active

### Potential Optimizations

- [ ] Implement dynamic imports for route-specific components
- [ ] Add service worker for offline caching of static assets
- [ ] Convert remaining inline styles to CSS custom properties
- [ ] Consolidate duplicate event listener patterns across components
- [ ] Add automated tests for critical JS functionality

---

## Dependencies

### Runtime Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@splidejs/splide` | ^4.1.4 | Carousel/slider functionality |
| `gsap` | ^3.10.4 | Animation library |
| `axios` | ^1.6.2 | HTTP client |
| `headroom.js` | ^0.12.0 | Hide header on scroll |
| `@floating-ui/dom` | ^0.4.5 | Tooltip/popover positioning |
| `libphonenumber-js` | ^1.11.4 | Phone number validation |
| `@barba/core` | ^2.9.7 | Page transitions |
| `foundation-sites` | ^6.7.4 | CSS framework utilities |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `vite` | ^6.3.5 | Build tool |
| `sass` | ^1.89.2 | SCSS compilation |
| `eslint` | ^8.14.0 | JavaScript linting |
| `stylelint` | ^14.7.1 | CSS/SCSS linting |
| `postcss` | ^8.5.6 | CSS transformations |
| `concurrently` | ^7.1.0 | Run multiple npm scripts |

---

## License

ISC License - See package.json for details.
