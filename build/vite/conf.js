import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd, version } from './common.js'
import { resolve } from 'path'
import def from './def.js'
import demoRenderer from './demo-renderer.js'
import remoteHost from './remote-host.js'

function buildInput () {
  return {
    electerm: resolve(cwd, 'src/client/entry-web/electerm.jsx'),
    basic: resolve(cwd, 'src/client/entry-web/basic.js'),
    worker: resolve(cwd, 'src/client/entry-web/worker.js')
  }
}
const fakePath = resolve(cwd, 'build/vite/fake-libs')
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    demoRenderer(),
    remoteHost(),
    react({ include: /\.(mdx|js|jsx|ts|tsx|mjs)$/ })
  ],
  define: def,
  publicDir: false,
  legacy: {
    inconsistentCjsInterop: true
  },
  root: resolve(cwd),
  build: {
    emptyOutDir: false,
    cssCodeSplit: true,
    manifest: true,
    outDir: resolve(cwd, 'public'),
    rolldownOptions: {
      input: buildInput(),
      output: {
        // Group the static dependencies of each entry, leaving dependencies
        // used exclusively by dynamic imports in their own chunks. The mock
        // server runs in both the page and worker and must stay DOM-free.
        codeSplitting: {
          groups: [
            { name: 'demo', test: /\/demo\/ws\.js$/ },
            { name: 'basic', test: /\/entry-web\/basic\.js$/ },
            { name: 'react', test: /\/node_modules\/(react|react-dom|scheduler)\// },
            { name: 'xterm', test: /\/node_modules\/@xterm\/|\/fake-libs\/xterm-addon\.js$/ },
            { name: 'ui', test: /\/antd\/es\/(button|tooltip|popover|dropdown|input|select|modal|spin)\/index\.js$/ },
            { name: 'store', test: /\/web-components\/web-store\.js$/ },
            { name: 'terminal', test: /\/terminal\/terminal\.jsx$/ },
            { name: 'renderer', test: /\/web-components\/web-main\.jsx$/ },
            { name: 'monitor', test: /\/remote-monitor\/remote-monitor-bar\.jsx$/ }
          ]
        },
        format: 'esm',
        entryFileNames: `js/[name]-${version}-[hash].js`,
        chunkFileNames: `chunk/[name]-${version}-[hash].js`,
        assetFileNames: chunkInfo => {
          const { name } = chunkInfo
          if (/\.(png|jpe?g|gif|svg|webp|ico|bmp)$/i.test(name)) {
            return `images/${name}`
          } else if (name && name.endsWith('.css')) {
            return `css/[name]-${version}-[hash][extname]`
          } else {
            return 'assets/[name]-[hash][extname]'
          }
        },
        dir: resolve(cwd, 'public')
      }
    }
  },
  resolve: {
    alias: {
      manate: '@electerm/manate',
      '@xterm/addon-image': resolve(fakePath, 'xterm-addon.js'),
      '@xterm/addon-ligatures': resolve(fakePath, 'xterm-addon.js'),
      // '@xterm/addon-unicode11': resolve(fakePath, 'xterm-addon.js'),
      '@xterm/addon-webgl': resolve(fakePath, 'xterm-addon.js'),
      'react-markdown': resolve(fakePath, 'react-markdown.jsx'),
      // Demo has no real RDP/VNC/SPICE server, use tiny fake libs so the
      // real heavy clients (noVNC ~800KB, ironrdp WASM several MB,
      // spice-html5) are never bundled. The session components are
      // lazy-loaded, so these fakes keep those chunks tiny too.
      // Must alias both the bare specifier (used by dynamic import()) and
      // the deep core path.
      '@novnc/novnc': resolve(fakePath, 'novnc-entry.js'),
      '@novnc/novnc/core/rfb.js': resolve(fakePath, 'novnc.js'),
      '@novnc/novnc/core/rfb': resolve(fakePath, 'novnc.js'),
      'ironrdp-wasm': resolve(fakePath, 'ironrdp-wasm.js'),
      'spice-client': resolve(fakePath, 'spice-client.js'),
      'zmodem-ts/dist/zsentry.js': resolve(fakePath, 'zmodem.js')
    }
  }
})
