import { chapters } from "@/guide/chapters"

export const siteUrl = "https://dimitarbez.github.io/GravisDocs/"
export const projectSource = "https://github.com/dimitarbez/GravisDocs"
export const socialImage = new URL("brand/gravis-social.jpg", siteUrl).href
export const socialImageAlt = "Gravis tracked robot prototype on a workbench"
export const brandMark = import.meta.env.BASE_URL + "brand/gravis-mark.svg"

export function canonicalPath(path: string) {
  return path.replace(/\/+$/, "") + "/"
}

export function canonicalUrl(path: string) {
  return new URL(canonicalPath(path).slice(1), siteUrl).href
}

export function sitePath(path: string) {
  return import.meta.env.BASE_URL + canonicalPath(path).slice(1)
}

export function legacyHashPath(hash: string) {
  if (!/^#\/(?![\/\\])/.test(hash)) return
  const oldRoute = new URL(hash.slice(1), siteUrl)
  if (oldRoute.origin !== new URL(siteUrl).origin) return
  return canonicalPath(oldRoute.pathname) + oldRoute.search + oldRoute.hash
}

export const publicPages = [
  {
    path: "/",
    title: "Gravis — Modular tracked robot",
    description: "Explore the Gravis tracked robot prototype. Follow the step-by-step build guide, check the Raspberry Pi and Arduino Mega wiring, and download 3D-printable parts.",
  },
  ...chapters.map(chapter => ({
    path: `/guide/${chapter.id}/`,
    title: `${chapter.title} | Gravis Build Guide`,
    description: chapter.id === "wiring"
      ? "Arduino Mega 2560 pin assignments for Gravis, including L298N motor drivers, camera servos, NeoPixel strips, DHT22, and battery sensing."
      : chapter.intro,
  })),
  {
    path: "/models/",
    title: "3D models and STL downloads | Gravis",
    description: "Preview 56 printable Gravis robot parts in 3D and download the STL, SolidWorks CAD models, and archived G-code.",
  },
]

export const missingPage = {
  path: "/404.html",
  title: "Page not found | Gravis",
  description: "Find the Gravis robot showcase, build guide, or 3D model catalog.",
}

export type SitePage = (typeof publicPages)[number]

export function pageMetadata(path: string) {
  return publicPages.find(page => page.path === canonicalPath(path))
}

export function structuredData(page: SitePage) {
  const data = {
    "@context": "https://schema.org",
    "@type": page.path === "/" ? "WebSite" : page.path === "/models/" ? "CollectionPage" : "TechArticle",
    url: canonicalUrl(page.path),
    name: page.path === "/" ? "Gravis" : page.title,
    description: page.description,
    inLanguage: "en",
    image: socialImage,
    author: { "@type": "Person", name: "Dimitar Bezhanovski", url: "https://github.com/dimitarbez" },
  }

  return page.path.startsWith("/guide/") ? { ...data, headline: page.title } : data
}
