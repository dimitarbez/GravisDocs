import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { renderToStaticMarkup, renderToString } from "react-dom/server"
import { StaticRouter } from "react-router-dom"
import App from "./App"
import legacyRoutes from "@/lib/legacy-routes.json"
import { canonicalPath, canonicalUrl, missingPage, publicPages, sitePath, socialImage, socialImageAlt, structuredData, type SitePage } from "@/lib/site"

function Metadata({ page, indexable }: { page: SitePage; indexable: boolean }) {
  return (
    <>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="robots" content={indexable ? "index,follow" : "noindex"} />
      {indexable && <link rel="canonical" href={canonicalUrl(page.path)} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Gravis" />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={indexable ? canonicalUrl(page.path) : ""} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={socialImageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      <script id="structured-data" type="application/ld+json" dangerouslySetInnerHTML={{
        __html: indexable ? JSON.stringify(structuredData(page)).replaceAll("<", "\\u003c") : "",
      }} />
    </>
  )
}

const template = await readFile("dist/index.html", "utf8")
if (!template.includes("<title>Gravis</title>") || !template.includes('<div id="root"></div>')) {
  throw new Error("The Vite HTML template is missing its page render targets")
}

for (const page of [...publicPages, missingPage]) {
  const indexable = page !== missingPage
  const route = indexable ? sitePath(page.path) : import.meta.env.BASE_URL + "404.html"
  const app = renderToString(
    <StaticRouter basename={import.meta.env.BASE_URL} location={route}>
      <App />
    </StaticRouter>,
  )
  const html = template
    .replace("<title>Gravis</title>", () => renderToStaticMarkup(<Metadata page={page} indexable={indexable} />))
    .replace('<div id="root"></div>', () => `<div id="root" data-page="${route}">${app}</div>`)
  const file = indexable ? join("dist", page.path, "index.html") : "dist/404.html"
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

for (const [path, destination] of Object.entries({ ...legacyRoutes, "/guide": "/guide/architecture" })) {
  const target = sitePath(destination)
  const redirect = path === "/make"
    ? `const section = location.hash.slice(1).toLowerCase();
       const target = /^(models|3d-models)$/.test(section) ? ${JSON.stringify(sitePath("/models"))} :
         /^(code|code-documentation)$/.test(section) ? ${JSON.stringify(sitePath("/guide/firmware"))} : ${JSON.stringify(target)};
       location.replace(target);`
    : `location.replace(${JSON.stringify(target)});`
  const file = join("dist", canonicalPath(path), "index.html")
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="${canonicalUrl(destination)}">
<title>Gravis documentation moved</title>
<script>${redirect}</script>
</head>
<body><p><a href="${target}">Continue to the Gravis documentation</a></p></body>
</html>
`)
}

const urls = publicPages.map(page => `  <url><loc>${canonicalUrl(page.path)}</loc></url>`).join("\n")
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`)
await copyFile("LICENSE", "dist/LICENSE")
console.log(`Prerendered ${publicPages.length} crawlable pages and generated the sitemap`)
