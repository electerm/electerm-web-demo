/**
 * build common files with react module in it
 */
import fs from 'fs'
import pug from 'pug'
import { startupAssets } from '../vite/startup-assets.js'
import { resolve } from 'path'
import {
  cwd,
  base,
  viewData,
  isProd
} from '../vite/common.js'

const dt = {
  ...base(),
  server: '',
  cdn: '',
  // Production build: only *.electerm.org (and its subdomains) may drive the
  // store via postMessage. Exposed to the client as window.et.safeOrigin.
  safeOrigin: isProd ? '*.electerm.org' : '*'
}

export const buildPug = (from, to) => {
  const pugContent = fs.readFileSync(from, 'utf8')
  const manifest = fs.readFileSync(resolve(cwd, 'public/.vite/manifest.json'), 'utf8')
  const assets = startupAssets(JSON.parse(manifest))
  const htmlContent = pug.render(pugContent, {
    filename: from,
    assets,
    ...viewData({ ...dt, workerUrl: '/' + assets.worker })
  })
  fs.writeFileSync(to, htmlContent, 'utf8')
}

buildPug(
  resolve(cwd, 'src/client/views/index.pug'),
  resolve(cwd, 'public/index.html')
)
