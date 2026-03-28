import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue2';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@interfaces': path.resolve(__dirname, './src/interfaces'),
      '@constants': path.resolve(__dirname, './src/constants'),
      '@plugins': path.resolve(__dirname, './src/plugins'),
      '@mixins': path.resolve(__dirname, './src/mixins'),
      '@components': path.resolve(__dirname, './src/components'),
    },
  },
});