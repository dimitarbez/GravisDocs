import assert from "node:assert/strict"
import { readdir, readFile, stat } from "node:fs/promises"
import { join } from "node:path"

const catalog = JSON.parse(await readFile("src/models/catalog.json", "utf8"))
const entries = Object.values(catalog).flat()
const expectedCounts = { stl: 56, sldprt: 3, gcode: 16 }

async function listModels(root) {
  const files = await readdir(join(root, "models"), { recursive: true, withFileTypes: true })
  return files
    .filter(file => file.isFile())
    .map(file => join(file.parentPath, file.name).slice(root.length + 1))
    .filter(path => root !== "dist" || path !== "models/index.html")
    .sort()
}

assert.equal(new Set(entries).size, entries.length, "Catalog paths must be unique")
for (const [extension, count] of Object.entries(expectedCounts)) {
  assert.equal(entries.filter(path => path.toLowerCase().endsWith(`.${extension}`)).length, count, extension)
}
for (const root of ["public", "dist"]) {
  assert.deepEqual(await listModels(root), entries.toSorted(), `Catalog must match files under ${root}`)
}
for (const path of entries) {
  const [original, shipped] = await Promise.all([stat(join("public", path)), stat(join("dist", path))])
  assert(original.size > 0 && original.size === shipped.size, `Invalid shipped asset: ${path}`)
}
console.log(`Verified ${entries.length} case-sensitive model paths in public and dist`)
