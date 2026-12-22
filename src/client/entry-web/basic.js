import 'antd/dist/reset.css'
import '@fontsource/maple-mono/index.css'
import '../electerm-react/css/basic.styl'
import '../web-components/style-overide.styl'
import '../web-components/web-api.js'
import '../web-components/web-pre.js'

const { isDev, workerUrl = '/src/client/entry-web/worker.js' } = window.et

// Include touch laptops and load once if a desktop window becomes narrow.
const mobile = window.matchMedia('(max-width: 600px), (any-pointer: coarse)')
function loadMobileStyles () {
  if (!mobile.matches) return
  mobile.removeEventListener('change', loadMobileStyles)
  import('../electerm-react/css/mobile.styl')
}
mobile.addEventListener('change', loadMobileStyles)
loadMobileStyles()

window.et.buildWsUrl = (
  host,
  port,
  tokenElecterm,
  id,
  type = 'terminals',
  extra = ''
) => {
  const ss = isDev ? window.et.server : window.location.href
  const s = ss
    ? ss.replace(/https?:\/\//, '').replace(/\/$/, '')
    : `${host}:${port}`
  const pre = ss.startsWith('https') ? 'wss' : 'ws'
  return `${pre}://${s}/${type}/${id}?token=${tokenElecterm}${extra}`
}

// Module scripts execute in document order. Create the worker before the
// renderer subscribes to it. The browser queues messages until it starts.
window.worker = new window.Worker(workerUrl, { type: 'module' })

localStorage.setItem('term:sess:electerm-init-term', '')
window.capitalizeFirstLetter = string => string.charAt(0).toUpperCase() + string.slice(1)
window.getLang = (lang = window.store?.config.language || 'en_us') => {
  return window.langMap?.[lang]?.lang || window.langMap?.en_us.lang
}
window.translate = txt => window.capitalizeFirstLetter(window.getLang()?.[txt] || txt)
