import { en_us as english } from '@electerm/electerm-locales/esm/en_us'

// Vite generates a separate dynamic import for each shipped dictionary.
// Only the names are needed to render the language selector.
const dictionaries = import.meta.glob([
  '/node_modules/@electerm/electerm-locales/dist/esm/??_??.mjs',
  '!**/en_us.mjs'
])
export const langMap = { en_us: english }

export async function loadLanguage (id) {
  const load = dictionaries[`/node_modules/@electerm/electerm-locales/dist/esm/${id}.mjs`]
  if (load && !langMap[id]) {
    const locale = await load()
    langMap[id] = locale[id]
  }
}
