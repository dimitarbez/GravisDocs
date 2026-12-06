import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Box, Download, Search } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { catalogGroups, defaultPart, stlParts } from "./catalog"

const ModelViewport = lazy(() => import("./ModelViewport"))

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <div className="model-stage"><div className="preview-message" role="status">
        <p>Couldn’t start the 3D viewer.</p>
        <button className="button button-secondary" onClick={() => window.location.reload()}>Retry preview</button>
      </div></div>
    }
    return this.props.children
  }
}

function PreviewPlaceholder() {
  return <div className="model-stage"><div className="preview-message" role="status">Loading 3D viewer…</div></div>
}

export function ModelsPage() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState("")
  const [interactive, setInteractive] = useState(false)
  useEffect(() => setInteractive(true), [])
  const selected = stlParts.find(part => part.id === params.get("part")) ?? defaultPart
  const format = params.get("format") === "downloads" ? "downloads" : "stl"
  const terms = filter.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const groups = catalogGroups.map(group => ({
    title: group.title,
    parts: group.parts.filter(part => (
      (format === "stl") === (part.format === "STL") &&
      terms.every(term => `${part.name} ${part.filename} ${group.title}`.toLowerCase().includes(term))
    )),
  })).filter(group => group.parts.length)
  const count = groups.reduce((total, group) => total + group.parts.length, 0)

  function selectFormat(value: string) {
    const next = new URLSearchParams(params)
    if (value === "downloads") next.set("format", "downloads")
    else next.delete("format")
    setParams(next)
  }

  return (
    <main id="main" className="site-shell models-page">
      <header className="page-heading">
        <h1>3D models</h1>
        <p>Inspect {stlParts.length} printable parts, or download the original SolidWorks files and prototype G-code.</p>
      </header>
      <Tabs value={format} onValueChange={selectFormat}>
        <TabsList className="reference-tabs" aria-label="Catalog format">
          <TabsTrigger value="stl"><Box size={16} /> STL previews</TabsTrigger>
          <TabsTrigger value="downloads"><Download size={16} /> CAD & G-code</TabsTrigger>
        </TabsList>
        {(format === "stl") && <div className="models-jump"><a href="#catalog" onClick={event => {
          event.preventDefault()
          document.getElementById("catalog")?.focus()
        }}>Browse parts <ArrowDown size={15} /></a></div>}
        <TabsContent value={format} className={format === "stl" ? "model-workspace" : "downloads-workspace"}>
          <section id="catalog" className="model-catalog" aria-label="Part catalog" tabIndex={-1}>
            <label className="catalog-search">
              <Search size={17} aria-hidden="true" />
              <input type="search" placeholder="Filter parts" aria-label="Filter parts" value={filter} onChange={event => setFilter(event.target.value)} />
            </label>
            <div className="catalog-meta">
              <p className="catalog-count" aria-live="polite">{count} {count === 1 ? "file" : "files"}</p>
              {format === "stl" && <button className="catalog-preview-link" type="button" onClick={() => document.getElementById("model-preview")?.focus()}>
                View preview <ArrowUp size={14} />
              </button>}
            </div>
            {format === "downloads" && <p className="archive-note">G-code files use the original printer and material settings. Check them against your setup before use.</p>}
            <div className="catalog-list">
              {groups.map(group => (
                <section key={group.title}>
                  <h2>{group.title}</h2>
                  <ul>
                    {group.parts.map(part => <li key={part.path}>
                      {part.format === "STL" ? (
                        <Link aria-current={part.id === selected.id ? "true" : undefined} to={`/models/?part=${part.id}`}>
                          {part.name}<span>STL</span>
                        </Link>
                      ) : (
                        <a href={part.url} download={part.filename}>
                          {part.name}<span><Download size={14} aria-hidden="true" />{part.format}</span>
                        </a>
                      )}
                    </li>)}
                  </ul>
                </section>
              ))}
              {count === 0 && <p className="catalog-empty">No files match this filter.</p>}
            </div>
          </section>
          {format === "stl" && (
            <section id="model-preview" className="model-inspector" aria-label="Selected model" tabIndex={-1}>
              <div className="inspector-heading">
                <div><h2>{selected.name}</h2><p>{selected.filename}</p></div>
                <a className="button button-secondary" href={selected.url} download={selected.filename}><Download size={16} /> Download STL</a>
              </div>
              <PreviewBoundary>
                <Suspense fallback={<PreviewPlaceholder />}>
                  {interactive ? <ModelViewport name={selected.name} url={selected.url} /> : <PreviewPlaceholder />}
                </Suspense>
              </PreviewBoundary>
            </section>
          )}
        </TabsContent>
      </Tabs>
    </main>
  )
}
