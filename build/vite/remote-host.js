import { resolve } from 'node:path'
import { normalizePath } from 'vite'
import { cwd } from './common.js'

// Expose the renderer's desktop icon defaults and settings only. Leave the
// desktop startup component disabled and keep outgoing viewer sessions intact.
const renderer = normalizePath(resolve(cwd, 'src/client/electerm-react')) + '/'
const demoHost = '/src/client/demo/remote-host.js'
const changes = new Map([
  ['common/left-sidebar-icon-defs.js', [
    ['text: terminalRemoteLabel, desktopOnly: true', 'text: terminalRemoteLabel'],
    ["return defaults.map(id => id === 'remoteHost' ? 'terminalThemes' : id)", 'return defaults']
  ]],
  ['common/setting-list.js', [
    ['...(window.et.isWebApp ? [] : [{ id: settingRemoteId, title: terminalRemoteLabel }])', '{ id: settingRemoteId, title: terminalRemoteLabel }']
  ]],
  ['store/setting.js', [
    ['if (window.et.isWebApp) return', '']
  ]],
  ['components/setting-panel/tab-settings.jsx', [
    ['sid === settingRemoteId && !window.et.isWebApp', 'sid === settingRemoteId']
  ]],
  ['components/sys-menu/menu-btn.jsx', [
    ['if (!window.et.isWebApp) {', '{']
  ]],
  ['components/bookmark-form/config/electerm-remote.js', [
    ['extra: !window.et.isWebApp && createElement', 'extra: createElement']
  ]],
  ['components/session/session.jsx', [
    ['const desktopViewers = {', `import { isDemoRemote } from '${demoHost}'
const DemoRemoteSession = lazy(() => import('/src/client/demo/remote-session.jsx'))
const desktopViewers = {`],
    ['if (remoteDesktopTypes.has(type)) {', `if (remoteDesktopTypes.has(type)) {
      if (type === terminalRemoteType && isDemoRemote(tab)) {
        return <LazyBoundary><DemoRemoteSession {...this.props} fullscreenIcon={this.fullscreenIcon} /></LazyBoundary>
      }`]
  ]],
  ['components/electerm-remote/remote-settings.jsx', [
    ["from './host'", `from '${demoHost}'`],
    ['<SettingsSection>', `<SettingsSection>
        <div role='note' className='preferences-row'>
          {window.store.config.language?.startsWith('zh')
            ? '演示模式 · 连接为模拟状态，屏幕不会被共享。'
            : 'Demo mode · Connections are simulated. Your screen stays private.'}
        </div>`]
  ]],
  ['components/electerm-remote/active-sessions.jsx', [
    ["import { disconnectSession } from './peer'", `import { disconnectSession } from './peer'
import { disconnectDemoSession } from '${demoHost}'`],
    ["disconnectSession(id, e('disconnected'))", "disconnectDemoSession(id) || disconnectSession(id, e('disconnected'))"]
  ]]
])

export default function remoteHost () {
  return {
    name: 'demo-remote-host',
    enforce: 'pre',
    transform (code, id) {
      if (!id.startsWith(renderer)) return
      const edits = changes.get(id.slice(renderer.length))
      if (!edits) return
      for (const [anchor, replacement] of edits) {
        if (code.split(anchor).length !== 2) this.error(`Remote host hook did not match ${anchor} in ${id}`)
        code = code.replace(anchor, replacement)
      }
      return code
    }
  }
}
