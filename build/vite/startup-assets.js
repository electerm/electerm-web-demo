// Pug renders the HTML outside Vite. Follow static edges in dependency order
// so CSS for lazy views stays with their imports, including shared styles.
export function startupAssets (manifest) {
  const modules = new Set()
  const styles = new Set()
  const fonts = new Set()

  function visit (chunk) {
    if (modules.has(chunk.file)) return
    modules.add(chunk.file)
    for (const key of chunk.imports || []) visit(manifest[key])
    for (const file of chunk.css || []) styles.add(file)
    for (const file of chunk.assets || []) {
      if (file.endsWith('.woff2')) fonts.add(file)
    }
  }

  const basic = manifest['src/client/entry-web/basic.js']
  const electerm = manifest['src/client/entry-web/electerm.jsx']
  visit(basic)
  visit(electerm)
  // The first screen is a simulated SSH session with the monitor bar.
  for (const chunk of Object.values(manifest)) {
    if (chunk.name === 'xterm' || chunk.name === 'monitor') visit(chunk)
  }
  return {
    modules: [...modules],
    styles: [...styles],
    fonts: [...fonts],
    scripts: [basic.file, electerm.file],
    worker: manifest['src/client/entry-web/worker.js'].file
  }
}
