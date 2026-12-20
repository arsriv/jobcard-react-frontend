import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { brand, titles } from './src/config/brand.js';

// Serve deep links on static hosts without relying on a dashboard rewrite.
// Every entry still loads the same React app and its authorization guards.
const staticRoutes = {
  name: 'deskrelay-static-routes',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'].source;
    for (const [route, title] of Object.entries(titles)) {
      if (route === '/') continue;
      const page = html
        .replace(/<title>.*?<\/title>/, '<title>' + brand.name + ' | ' + title + '</title>')
        .replace('rel="canonical" href="' + brand.site + '/"', 'rel="canonical" href="' + brand.site + route + '"');
      this.emitFile({ type: 'asset', fileName: route.slice(1) + '/index.html', source: page });
    }
    this.emitFile({ type: 'asset', fileName: '404.html', source: html });
  },
};

export default defineConfig({
  plugins: [react(), staticRoutes],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
