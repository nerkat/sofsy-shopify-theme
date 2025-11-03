import { defineConfig } from 'vite';
import path from 'path';
import glob from 'fast-glob';

const jsEntries = {
  bundle: path.resolve(__dirname, './js/theme.js'),
  ...Object.fromEntries(
    glob.sync('./js/sections/*.js').map((file) => [
      path.basename(file, '.js') + '-script',
      path.resolve(__dirname, file),
    ])
  ),
};

const cssEntries = {
  style: path.resolve(__dirname, './css/theme.css'),
  ...Object.fromEntries(
    glob.sync('./css/sections/*.css').map((file) => [
      path.basename(file, '.css') + '-style',
      path.resolve(__dirname, file),
    ])
  ),
};

export default defineConfig(({ mode }) => ({
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    cssCodeSplit: true,
    sourcemap: false,
    minify: mode === 'production', // ✅ minify in prod
    rollupOptions: {
      input: {
        ...jsEntries,
        ...cssEntries,
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
        // Manual chunks for feature-sliced architecture
        manualChunks: (id) => {
          // Cart core - tiny sitewide event bus
          if (id.includes('features/cart/core')) {
            return 'cart-core';
          }
          // Cart bonus timeline
          if (id.includes('features/cart/bonusTimeline')) {
            return 'cart-bonus';
          }
          // Skin picker
          if (id.includes('features/skinPicker')) {
            return 'skin-picker';
          }
          // PDP gallery
          if (id.includes('features/gallery')) {
            return 'pdp-gallery';
          }
          // Shared utilities
          if (id.includes('shared/utils')) {
            return 'shared';
          }
        },
      },
    },
  },
  esbuild: {
    minify: mode === 'production', // ✅ only minify in prod
    legalComments: 'none',
    keepNames: true,
    sourcemap: false,
  },
}));
