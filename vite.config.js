import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages, Netlify, and Vercel alike.
export default defineConfig({
  base: './',
  build: {
    target: 'es2019',
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        // Single small entry keeps Time-to-Interactive well under budget.
        manualChunks: undefined,
      },
    },
  },
});
