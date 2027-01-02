import 'antd/dist/reset.css'
import '@fontsource/maple-mono/index.css'
import '../../src/client/electerm-react/css/basic.styl'
import '../../src/client/web-components/style-overide.styl'
import './web-api.ts'
import './web-pre.ts'

const { workerUrl = '/src/client/entry-web/worker.js' } = window.et

// Include touch laptops and load once if a desktop window becomes narrow.
const mobile = window.matchMedia('(max-width: 600px), (any-pointer: coarse)')
function loadMobileStyles () {
  if (!mobile.matches) return
  mobile.removeEventListener('change', loadMobileStyles)
  import('../../src/client/electerm-react/css/mobile.styl')
}
mobile.addEventListener('change', loadMobileStyles)
loadMobileStyles()

// Only simulated sessions use FakeWs. The viewer opens its own signaling socket.
window.et.buildWsUrl = (_host, _port, _token, id, type = 'terminals', extra = '') =>
  `ws://localhost:8080/${type}/${id}?demo=1${extra}`

// Module scripts execute in document order. Create the worker before the
// renderer subscribes to it. The browser queues messages until it starts.
window.worker = new window.Worker(workerUrl, { type: 'module' })

localStorage.setItem('term:sess:electerm-init-term', '')
window.capitalizeFirstLetter = string => string.charAt(0).toUpperCase() + string.slice(1)
window.getLang = (lang = window.store?.config.language || 'en_us') => {
  return window.langMap?.[lang]?.lang || window.langMap?.en_us.lang
}
window.translate = txt => window.capitalizeFirstLetter(window.getLang()?.[txt] || txt)
