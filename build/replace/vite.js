import config from '../vite/conf.js'
import remoteViewer from './remote-viewer.js'

// Preserve the demo manifest keys used by Pug and the dev server. The mock
// terminal and database still run in the browser. Only the viewer uses Node.
const entries = new Map([
  ['entry-web/worker.js', 'worker.ts'],
  ['entry-web/basic.js', 'basic.ts'],
  ['entry-web/electerm.jsx', 'electerm.tsx']
])
config.plugins.unshift(remoteViewer(), {
  name: 'demo-remote-viewer',
  enforce: 'pre',
  transform (code, id) {
    const relative = id.split('/src/client/')[1]
    if (entries.has(relative)) return `import '/build/replace/${entries.get(relative)}'`
  }
})

export default config
