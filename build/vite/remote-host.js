import { resolve } from 'node:path'
import { normalizePath } from 'vite'
import { cwd } from './common.js'

const renderer = normalizePath(resolve(cwd, 'src/client/electerm-react')) + '/'
const demoHost = '/src/client/demo/remote-host.js'

// Keep the renderer's host UI, but only simulate sharing in this page.
// The desktop startup component remains disabled.
const changes = new Map([
  ['common/left-sidebar-icon-defs.js', [
    ['text: terminalRemoteLabel, desktopOnly: true', 'text: terminalRemoteLabel'],
    ["return defaults.map(id => id === 'remoteHost' ? 'terminalThemes' : id)", 'return defaults']
  ]],
  ['common/setting-list.js', [
    ['...(window.et.isWebApp ? [] : [{ id: settingRemoteId, title: terminalRemoteLabel }])', '{ id: settingRemoteId, title: terminalRemoteLabel }']
  ]],
  ['store/setting.js', [
    [/if \(window\.et\.isWebApp\)\s+return;(?=\s+if \([^)]*settingRemoteId\))/, '']
  ]],
  ['components/setting-panel/tab-settings.jsx', [
    ['sid === settingRemoteId && !window.et.isWebApp', 'sid === settingRemoteId']
  ]],
  ['components/sys-menu/menu-btn.jsx', [
    [/if \(!window\.et\.isWebApp\) \{(?=\s+items\.push\(\{\s+key: 'remoteHost')/, '{']
  ]],
  ['components/bookmark-form/config/electerm-remote.js', [
    ['extra: !window.et.isWebApp && createElement', 'extra: createElement']
  ]],
  ['components/session/session.jsx', [
    ['const desktopViewers = {', `import { isDemoRemote } from '${demoHost}'
const DemoRemoteSession = lazy(() => import('/src/client/demo/remote-session.jsx'))
const desktopViewers = {`],
    ['if (isDesktopViewer(type)) {', `if (isDesktopViewer(type)) {
      if (type === terminalRemoteType && isDemoRemote(tab)) {
        return <LazyBoundary><DemoRemoteSession {...this.props} fullscreenIcon={this.fullscreenIcon} /></LazyBoundary>
      }`]
  ]],
  ['components/electerm-remote/remote-settings.jsx', [
    ["import { internetServer, savePreferences, setPassword, startHost, stopHost, trustHostServer } from './host'",
      `import { internetServer, trustHostServer } from './host'
import { savePreferences, setPassword, startHost, stopHost } from '${demoHost}'`],
    // The simulated host never uses the viewer's saved server identities.
    ["{network === 'custom' && idle && <TrustedServers revision={trustRevision} hideIP={hideIP}/>}", ''],
    ["<Radio.Group aria-label={e('mode')}", `<div role='note'>
          {window.store.config.language?.startsWith('zh')
            ? '演示模式 · 连接为模拟状态，屏幕不会被共享。'
            : 'Demo mode · Connections are simulated. Your screen stays private.'}
        </div>
        <Radio.Group aria-label={e('mode')}`]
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
