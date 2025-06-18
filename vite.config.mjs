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
    sourcemap: mode === 'development',
    minify: mode === 'production',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: mode === 'production',
      },
      mangle: mode === 'production',
      keep_fnames: mode === 'development',
      keep_classnames: mode === 'development',
    },
    rollupOptions: {
      input: {
        ...jsEntries,
        ...cssEntries,
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
  esbuild: {
    minify: mode === 'production',
    legalComments: 'none',
    keepNames: mode === 'development',
    sourcemap: mode === 'development',
  },
}));
