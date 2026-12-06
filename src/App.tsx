import { useEffect, useRef } from "react"
import { Github, Menu } from "lucide-react"
import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { GuideSearch } from "@/components/GuideSearch"
import { GuidePage } from "@/guide/GuidePage"
import { ModelsPage } from "@/models/ModelsPage"
import { Home } from "./Home"
import legacyRoutes from "@/lib/legacy-routes.json"

import { brandMark, canonicalPath, canonicalUrl, legacyHashPath, missingPage, pageMetadata, projectSource as repository, structuredData } from "@/lib/site"
const navLinks = [["/", "Showcase"], ["/guide/architecture/", "Build guide"], ["/models/", "3D models"]] as const

function Navigation({ inSheet = false }: { inSheet?: boolean }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Main navigation">
      {navLinks.map(([to, name]) => {
        const active = to.startsWith("/guide") ? pathname.startsWith("/guide") : canonicalPath(pathname) === to
        const link = <Link to={to} aria-current={active ? "page" : undefined}>{name}</Link>
        return inSheet ? <SheetClose asChild key={to}>{link}</SheetClose> : <span key={to}>{link}</span>
      })}
    </nav>
  )
}

function Header() {
  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <a href="#main" className="skip-link" onClick={event => {
          event.preventDefault()
          const main = document.getElementById("main")
          main?.setAttribute("tabindex", "-1")
          main?.focus()
        }}>Skip to content</a>
        <Link to="/" className="wordmark"><img src={brandMark} width={28} height={28} alt="" />Gravis</Link>
        <div className="desktop-nav"><Navigation /></div>
        <div className="header-actions">
          <GuideSearch />
          <a className="header-icon github-link" href={repository} aria-label="GravisDocs on GitHub"><Github size={20} /></a>
          <div className="mobile-nav">
            <Sheet>
              <SheetTrigger className="header-icon" aria-label="Open navigation"><Menu size={23} /></SheetTrigger>
              <SheetContent side="right" className="mobile-drawer">
                <SheetTitle>Gravis</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                <Navigation inSheet />
                <a href={repository} className="drawer-github"><Github size={18} /> GitHub</a>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}

function LegacyRedirect({ to }: { to: string }) {
  const { pathname, hash } = useLocation()
  if (canonicalPath(pathname) === "/make/" && /^#(models|3d-models)$/i.test(hash)) to = "/models"
  if (canonicalPath(pathname) === "/make/" && /^#(code|code-documentation)$/i.test(hash)) to = "/guide/firmware"
  return <Navigate to={canonicalPath(to)} replace />
}

function RouteEffects() {
  const { pathname, hash } = useLocation()
  const previousPath = useRef(pathname)
  useEffect(() => {
    const page = pageMetadata(pathname)
    const metadata = page ?? missingPage
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    document.title = metadata.title

    if (page) {
      if (!canonical) {
        canonical = document.createElement("link")
        canonical.rel = "canonical"
        document.head.append(canonical)
      }
      canonical.href = canonicalUrl(page.path)
    } else canonical?.remove()
    robots?.setAttribute("content", page ? "index,follow" : "noindex")
    const data = document.getElementById("structured-data")
    if (data) data.textContent = page ? JSON.stringify(structuredData(page)) : ""

    const textFields = {
      'meta[name="description"]': metadata.description,
      'meta[property="og:title"]': metadata.title,
      'meta[property="og:description"]': metadata.description,
      'meta[property="og:url"]': page ? canonicalUrl(page.path) : "",
    }
    for (const [selector, content] of Object.entries(textFields)) {
      document.querySelector(selector)?.setAttribute("content", content)
    }
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else if (previousPath.current !== pathname) window.scrollTo(0, 0)
    previousPath.current = pathname
  }, [hash, pathname])
  return null
}

export default function App() {
  const { pathname, hash } = useLocation()
  const legacy = pathname === "/" ? legacyHashPath(hash) : undefined
  if (legacy) return <Navigate to={legacy} replace />

  return (
    <>
      <Header />
      <RouteEffects />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/guide" element={<Navigate to="/guide/architecture/" replace />} />
        <Route path="/guide/:chapter" element={<GuidePage />} />
        <Route path="/models" element={<ModelsPage />} />
        {Object.entries(legacyRoutes).map(([path, to]) => <Route key={path} path={path} element={<LegacyRedirect to={to} />} />)}
        <Route path="*" element={<main id="main" className="site-shell missing-page"><h1>Page not found</h1><Link to="/">Back to Gravis</Link></main>} />
      </Routes>
      <footer className="site-footer">
        <div className="site-shell footer-inner">
          <Link to="/" className="wordmark"><img src={brandMark} width={24} height={24} alt="" />Gravis</Link>
          <span>Designed by Dimitar Bezhanovski</span>
          <NavLink to="/guide/architecture/">Build guide</NavLink>
          <a href={repository}>GitHub <Github size={16} /></a>
        </div>
      </footer>
    </>
  )
}
