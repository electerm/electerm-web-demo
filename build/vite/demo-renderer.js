import { dirname, resolve } from 'node:path'
import { normalizePath } from 'vite'
import { cwd } from './common.js'

// npm install refreshes electerm-react. Adapt imports inside that copy only,
// so the demo wrappers can still import the original components unchanged.
const renderer = normalizePath(resolve(cwd, 'src/client/electerm-react')) + '/'
const stubs = {
  'store/startup-tasks': 'desktop.js',
  'components/main/upgrade': 'desktop.js',
  'components/session/ssh-tunnel-control': 'ssh-tunnel.jsx',
  'components/terminal/xmodem-client': 'transfer-clients.js',
  'components/terminal/zmodem-client': 'transfer-clients.js',
  'components/terminal/trzsz-client': 'transfer-clients.js'
}
const views = {
  'setting-panel/setting-modal': 'SettingModal',
  'triggers/trigger-session-modal': 'TriggerSessionModal',
  'session/serial-control': 'SerialControl',
  'sidebar/sidebar-panel': 'SidebarPanel',
  'side-panel-r/side-panel-r': 'RightPanel',
  'tabs/add-btn-menu': 'AddBtnMenu',
  'tabs/no-session': 'NoSession',
  'sys-menu/sys-menu': 'SystemMenu',
  'session/session-menu-settings': 'SessionMenuSettings',
  'terminal/drop-file-modal': 'DropFileModal',
  'terminal/terminal-interactive-ui': 'TerminalInteractiveUI',
  'sftp/file-item': 'FileItem',
  'sftp/address-bar': 'AddressBar'
}
const viewPrefix = '\0demo-view:'
const viewModule = '/src/client/web-components/lazy-views.jsx'

export default function demoRenderer () {
  return {
    name: 'demo-renderer',
    enforce: 'pre',
    resolveId (source, importer) {
      if (!importer?.startsWith(renderer)) return
      // The monitor bar uses Sparkline at startup. Only its detail popovers
      // render a full Ant Design table.
      if (source === 'antd' && importer.endsWith('/remote-monitor/monitor-details.jsx')) {
        return viewPrefix + 'monitor'
      }
      if (!source.startsWith('.')) return
      const path = normalizePath(resolve(dirname(importer), source))
      if (!path.startsWith(renderer)) return
      const key = path.slice(renderer.length).replace(/\.jsx?$/, '')
      if (stubs[key]) return resolve(cwd, 'build/vite/fake-libs', stubs[key])
      // sftp-views imports this stylesheet along with the first visible rows.
      if (key === 'components/sftp/sftp.styl') return viewPrefix + 'sftp-style'
      const view = views[key.replace(/^components\//, '')]
      if (view) return viewPrefix + view
    },
    load (id) {
      if (!id.startsWith(viewPrefix)) return
      const view = id.slice(viewPrefix.length)
      if (view === 'sftp-style') return 'export {}'
      if (view === 'monitor') {
        return `export { Button, Popconfirm } from 'antd'
                export { Table } from '${viewModule}'`
      }
      return `export { ${view} as default } from '${viewModule}'`
    }
  }
}
