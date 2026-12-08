import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, 'dist/library')
const names = ['core', 'bootstrap', 'basecoat', 'terminal', 'konsta', 'slate', 'webtui', 'layouts']
for (const name of names) {
  const destination = join(output, name)
  mkdirSync(destination, { recursive: true })
  cpSync(join(root, 'packages', name, 'src'), join(destination, 'src'), { recursive: true })
  try { cpSync(join(root, 'packages', name, 'index.d.ts'), join(destination, 'index.d.ts')) }
  catch (error) { if (error.code !== 'ENOENT') throw error }
}
function relativeImport(file, target) {
  const path = relative(dirname(file), target).replaceAll('\\', '/')
  return path.startsWith('.') ? path : './' + path
}

function rewrite(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) { rewrite(file); continue }
    if (!/\.(js|vue|ts)$/.test(file)) continue
    const source = readFileSync(file, 'utf8')
      .replace(/(['"])@vue-skin\/(core|layouts|bootstrap|basecoat|terminal|konsta|slate|webtui)\1/g, (_, quote, name) => {
        const target = join(output, name, file.endsWith('.d.ts') ? 'index.d.ts' : 'src/index.js')
        return quote + relativeImport(file, target) + quote
      })
      .replace(/(['"])@vue-skin\/core\/menu\1/g, (_, quote) =>
        quote + relativeImport(file, join(output, 'core/src/primitives/createMenu.js')) + quote)
      .replace(/(['"])@vue-skin\/core\/input-lookup\1/g, (_, quote) =>
        quote + relativeImport(file, join(output, 'core/src/primitives/createInputLookup.js')) + quote)
      .replace(/(['"])@vue-skin\/core\/input-group\.css\1/g, (_, quote) =>
        quote + relativeImport(file, join(output, 'core/src/primitives/input-group.css')) + quote)
      .replace(/(['"])@vue-skin\/core\/input-group\1/g, (_, quote) =>
        quote + relativeImport(file, join(output, 'core/src/primitives/inputGroup.js')) + quote)
    writeFileSync(file, source, 'utf8')
  }
}
rewrite(output)
