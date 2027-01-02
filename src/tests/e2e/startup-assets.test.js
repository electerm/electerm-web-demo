import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { startupAssets } from '../../../build/vite/startup-assets.js'

test('production startup keeps optional views, styles and catalogs lazy', async () => {
  // Build in memory so the test works on a fresh install and leaves public/
  // alone. Inspect actual chunks, including the worker's shared mock server.
  const { output } = await build({
    configFile: 'build/replace/vite.js',
    logLevel: 'error',
    build: { write: false }
  })
  const files = new Map(output.map(file => [file.fileName, file]))
  const manifest = JSON.parse(files.get('.vite/manifest.json').source)
  const { scripts, modules, styles, fonts, worker } = startupAssets(manifest)

  assert.deepEqual(scripts.map(file => files.get(file).name), ['basic', 'electerm'])
  assert.equal(files.get(worker).name, 'worker')
  assert.ok(fonts.some(file => file.endsWith('.woff2')))
  assert.ok(styles.some(file => file.includes('xterm')))
  for (const file of [...modules, ...styles, ...fonts]) assert.ok(files.has(file), file)
  // The sidebar button is visible before the system menu is opened. Without
  // these rules its 1024px SVG pushes every other icon below the viewport.
  const css = styles.map(file => files.get(file).source).join('\n')
  assert.ok(css.includes('.sidebar-bar'))
  assert.ok(/\.menu-control\s*\{[^}]*height:\s*28px/.test(css), 'Missing sidebar menu button size')
  assert.ok(/\.menu-logo svg\s*\{[^}]*height:\s*100%/.test(css), 'Missing sidebar logo size')
  for (const file of modules) {
    for (const dep of files.get(file).imports) assert.ok(modules.includes(dep), dep)
  }

  const startup = new Set([...modules, worker])
  for (const file of startup) {
    for (const dep of files.get(file).imports) startup.add(dep)
  }
  const initial = [...startup].flatMap(file => files.get(file).moduleIds)
  assert.ok(initial.some(id => id.includes('/@xterm/xterm/')))
  assert.ok(initial.some(id => id.endsWith('/en_us.mjs')))
  assert.ok(initial.some(id => id.endsWith('/remote-monitor-bar.jsx')))
  // Keep the host simulation available without eagerly loading its UI.
  assert.ok(initial.some(id => id.endsWith('/sidebar/left-sidebar-icons.jsx')))
  assert.ok(initial.some(id => id.endsWith('/demo/remote-host.js')))
  const settings = '/electerm-remote/remote-settings.jsx'
  assert.ok(output.some(file => file.moduleIds?.some(id => id.endsWith(settings))))
  assert.ok(!initial.some(id => id.endsWith(settings)))
  assert.ok(!initial.some(id => id.includes('/@rc-component/table/')))
  assert.ok(!initial.some(id => id.endsWith('/main/upgrade.jsx')))
  assert.ok(!initial.some(id => id.endsWith('/transfer-client-base.js')))

  for (const key of [
    'src/client/demo/remote-session.jsx',
    'node_modules/@electerm/electerm-locales/dist/esm/zh_cn.mjs',
    'node_modules/@electerm/electerm-themes/dist/index.mjs',
    'src/client/electerm-react/css/mobile.styl',
    'src/client/electerm-react/components/sidebar/sidebar-panel.jsx',
    'src/client/electerm-react/components/sys-menu/sys-menu.jsx',
    'src/client/electerm-react/components/setting-panel/setting-modal.jsx',
    'src/client/electerm-react/components/triggers/trigger-session-modal.jsx',
    'src/client/file-select-dialog/file-select-dialog.jsx',
    'src/client/web-components/sftp-views.js'
  ]) {
    const chunk = manifest[key]
    assert.ok(chunk, 'Missing lazy asset ' + key)
    assert.ok(!startup.has(chunk.file) && !styles.includes(chunk.file), key)
    assert.ok(!chunk.css?.some(file => styles.includes(file)), key)
  }
})

test('the standalone demo keeps its simulated Remote host', async () => {
  const { output } = await build({
    configFile: 'build/vite/conf.js',
    logLevel: 'error',
    build: { write: false }
  })
  const bundled = output.flatMap(file => file.moduleIds || [])
  assert.ok(bundled.some(id => id.endsWith('/demo/remote-host.js')))
  assert.ok(bundled.some(id => id.endsWith('/electerm-remote/remote-settings.jsx')))
})
