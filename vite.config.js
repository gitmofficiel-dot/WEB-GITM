import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { handleContentFeed } from './public/content-feed.js'

const contentApi = {
  name: 'gitm-content-api',
  configureServer(server) {
    server.middlewares.use('/api/content', async (req, res) => {
      const response = await handleContentFeed(new Request(`http://localhost/api/content${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`, { method: req.method }));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
    });
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    contentApi,
    react(),
    VitePWA({
      workbox: { skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true, globIgnores: ['**/_worker.js', '**/content-feed.js', '**/ai-proxy.js', '**/mcp-server.js'], navigateFallback: null }, // Deep-link navigations (dashboard/editor) must reach the server SPA fallback; a stale precache navigation handler made new-tab deep links fail with ERR_FAILED while in-app navigation worked.
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'logo.png'],
      manifest: {
        name: 'GITM Innovation Tech',
        short_name: 'GITM',
        description: 'GITM - Groupe Innovation Technologique Maroc',
        theme_color: '#0F2A4A',
        background_color: '#FFFFFF',
        display: 'standalone',
        icons: [
          {
            src: 'logo.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  build: {
    chunkSizeWarningLimit: 1000,
    // Vite/Rolldown otherwise re-adds the heavy charts/editor vendor chunks
    // to the initial load as preload imports of the entry chunk, even though
    // the editors are lazy-loaded (verified over three builds). Disabling
    // modulePreload keeps them out of the initial load; they are still fetched
    // on demand when an /editor/* or dashboard route opens. The entry chunk's
    // own static imports (react, vendor, firebase, icons, motion) still load.
    modulePreload: false,
    rollupOptions: {
      output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            // Exact package name (scoped or not). The old substring checks
            // (id.includes('react')) matched every package with 'react' in
            // its name - lucide-react, react-quill-new, @monaco-editor/react,
            // react-leaflet, @react-three/* - and forced their code into the
            // initial react-vendor chunk, although they are only used by
            // lazy-loaded routes. Splitting them out keeps them out of the
            // home page's initial JS; they load only when their route opens.
            const parts = id.split('node_modules/').pop().split('/');
            const pkg = parts[0].startsWith('@') ? parts[0] + '/' + parts[1] : parts[0];
            const inGroup = (names) => names.includes(pkg);
            if (inGroup(['three', '@react-three/fiber', '@react-three/drei', 'three-stdlib', 'three-mesh-bvh', 'troika-three-text', '@monogrid/gainmap-js', '@mediapipe/tasks-vision', 'camera-controls', 'detect-gpu', 'maath', 'meshline', 'stats-gl', 'stats.js', 'suspend-react', 'tunnel-rat', '@use-gesture/react', 'glsl-noise', 'zustand'])) return 'three-vendor';
            if (inGroup(['react-quill-new', 'quill', 'quill-delta', '@monaco-editor/react', '@monaco-editor/loader', 'monaco-editor'])) return 'editor-vendor';
            if (inGroup(['react-leaflet', '@react-leaflet/core', 'leaflet'])) return 'maps-vendor';
            if (pkg === 'recharts' || pkg.startsWith('d3-')) return 'charts-vendor';
            if (pkg === 'firebase' || pkg.startsWith('@firebase/')) return 'firebase-vendor';
            if (inGroup(['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler'])) return 'react-vendor';
            if (pkg === 'lucide-react') return 'icons-vendor';
            if (pkg.startsWith('@radix-ui/')) return 'radix-vendor';
            if (inGroup(['framer-motion', 'motion-dom', 'motion-utils'])) return 'motion-vendor';
            if (pkg === 'qrcode.react' || pkg === 'qrcode') return 'qrcode-vendor';
            return 'vendor';
          },

      }
    }
  }
})
