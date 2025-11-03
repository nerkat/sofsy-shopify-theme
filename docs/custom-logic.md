# Custom Logic Documentation

This document provides short snippets and annotations for custom and non-standard Liquid and JS logic used in the project.

### Feature 1: Custom Liquid Filter
```liquid
{% assign filtered = collection.products | custom_filter: 'value' %}
```
- **Description:** This custom filter modifies the product collection based on specific criteria.

### Feature 2: AJAX Request in JS
```javascript
fetch('/path/to/resource')
  .then(response => response.json())
  .then(data => console.log(data));
```
- **Description:** This snippet demonstrates how to make an asynchronous request to retrieve data.

### Feature 3: Conditional Liquid Logic
```liquid
{% if product.available %}
  <p>This product is available!</p>
{% else %}
  <p>Sold out</p>
{% endif %}
```
- **Description:** Conditional rendering based on product availability.

### Feature 4: Combining Liquid and JS
```liquid
<script>
  const productData = {{ product | json }};
</script>
```
- **Description:** Passing Liquid variables to JS for dynamic behavior on the client side.