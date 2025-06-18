# sofsy

## Changelog

8.9

- Collection page - feeding testing data, connecting filters and small fixes
- Lookbook page - small fixes
- Main navigation
- Skinpicker in main navigation
- Image quality set for product card based on the layout
- Product page - animations and transitions

29.8
- Refactor desktop navigation, so we can run animations freely

## Changelog

23.8
- Search form
- Faq page
- Ajax Cart v 1.0
- Sizing Calculator now hidden on Product page, Until we have more requirements
- Vimeo Videos Everywhere, fixed autoplay
- Added some colors for testing, few fixes on color swatches

## Requirements

- Node.js and npm
- Make GNU

## Usage

1. Firstly, you will need to setup your development themekit environment. Create your `config.yml`
    from `config.yml.sample` (if you do not have one already):

    ```sh
    $ cp config.sample.yml config.yml
    ```
    and substitute the `<password>`,`<store-name>` and `<theme-id>` inside.

2. Then, install required dependencies:

    ```sh
    $ make install
    ```

3. Finally, you can start by running:

    ```sh
    $ make watch
    ```

    This will spin up the themekit with development environment and webpack watcher

## Linting

To lint your js and css files run:

```sh
$ make lint
```

## Deployment

You can build production files and zip everything by:

```sh
$ make zip
```


## Custom Features Documentation

### Color swatches

There is a snippet sofsy-color-swatches.liquid that is includes in collection item and on product detail page.

It expects, that you have products that belong to one product line / family.

#### Shopify admin requirements 

These products need to be tagged with "ProductLine:Product Line name" - for example for The rita, we need "ProductLine:The-Rita"

There has to be a smart collection with the same name (and collection handle) as the product Line - for example "The rita" in our case

This collection has to have a rule to include all products tagged with "ProductLine:The-Rita" as our product family example

Product color names and hex codes are setup in Header Section. This generates style snippet with all the available colors that are displayed as swatches.
