const purgecss = require('@fullhuman/postcss-purgecss').default;

module.exports = {
  plugins: [
    require('postcss-import'),
    require('postcss-nested'),
    require('postcss-custom-media'),
    require('autoprefixer'),
    ...(process.env.NODE_ENV === 'production'
      ? [
          purgecss({
            content: [
              './layout/**/*.liquid',
              './templates/**/*.liquid',
              './sections/**/*.liquid',
              './snippets/**/*.liquid',
              './assets/**/*.js',
              './js/**/*.js',
              './css/**/*.css',
            ],
            defaultExtractor: (content) =>
              content.match(/[\w-/:%]+(?<!:)/g) || [],
            safelist: {
              standard: [
                /splide.*/,
                /swiper.*/,
                /fade.*/,
                /active/,
                /open/,
              ],
              deep: [/^js-/, /^is-/], // Adjust to your class naming
            },
          }),
        ]
      : []),
  ],
};
