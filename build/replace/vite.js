import config from '../vite/conf.js'
import remoteViewer from './remote-viewer.js'

// The demo replaces window.WebSocket with FakeWs. Capture the browser
// constructor before that assignment for the local viewer only.
config.plugins.unshift(remoteViewer(), {
  name: 'demo-remote-viewer',
  enforce: 'pre',
  transform (code, id) {
    if (!id.endsWith('/src/client/web-components/web-api.js')) return
    return `import { onRemoteDesktop, remoteViewer, remoteViewerActivity, remoteViewerError } from '/build/replace/client.js'
` + code.replace('window.api = {', 'window.api = { onRemoteDesktop, remoteViewerActivity, remoteViewerError,')
      .replace("if (func === 'initCommandLine')", "if (func === 'remoteDesktop') return remoteViewer(...args)\n    if (func === 'initCommandLine')")
  }
})

export default config
