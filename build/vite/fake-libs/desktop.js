// No installed applications, widget processes or system fonts to scan in
// the browser. The demo loads its theme catalog when a picker opens.
export function scheduleStartupTasks () {}

// The demo cannot install desktop upgrades.
export default function Upgrade () {
  return null
}
