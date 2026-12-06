import { mkdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

const redirects = JSON.parse(await readFile("src/lib/legacy-routes.json", "utf8"))
const base = "/GravisDocs/"

for (const [path, destination] of Object.entries(redirects)) {
  const directory = join("dist", path)
  const target = `${base}#${destination}`
  const redirect = path === "/make"
    ? `const section = location.hash.slice(1).toLowerCase();
       const target = /^(models|3d-models)$/.test(section) ? "${base}#/models" :
         /^(code|code-documentation)$/.test(section) ? "${base}#/guide/firmware" : ${JSON.stringify(target)};
       location.replace(target);`
    : `location.replace(${JSON.stringify(target)});`
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, "index.html"), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gravis documentation moved</title>
<script>${redirect}</script>
<p><a href="${target}">Continue to the Gravis documentation</a></p>
</html>
`)
}
