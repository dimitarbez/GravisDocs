import { ArrowLeft, ArrowRight, List } from "lucide-react"
import { Link, NavLink, Navigate, useLocation, useParams } from "react-router-dom"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { chapters, chapterUrl } from "./chapters"
import { GuideContent } from "./GuideContent"

function ChapterLinks({ inSheet = false }: { inSheet?: boolean }) {
  return (
    <nav className="chapter-links" aria-label="Build guide chapters">
      {chapters.map(chapter => {
        const link = <NavLink to={chapterUrl(chapter.id)}>{chapter.title}</NavLink>
        return inSheet
          ? <SheetClose asChild key={chapter.id}>{link}</SheetClose>
          : <div key={chapter.id}>{link}</div>
      })}
    </nav>
  )
}

function ChapterIndex({ chapter }: { chapter: (typeof chapters)[number] }) {
  const { search } = useLocation()
  return (
    <nav className="chapter-index" aria-label="On this page">
      <strong>On this page</strong>
      {chapter.sections.map(([id, title]) => <Link to={{ pathname: chapterUrl(chapter.id), search, hash: `#${id}` }} key={id}>{title}</Link>)}
    </nav>
  )
}

export function GuidePage() {
  const { chapter: id } = useParams()
  const index = chapters.findIndex(chapter => chapter.id === id)
  const chapter = chapters[index]
  if (!chapter) return <Navigate to="/guide/architecture/" replace />
  const previous = chapters[index - 1]
  const next = chapters[index + 1]

  return (
    <main id="main" className="site-shell guide-layout">
      <aside className="guide-sidebar">
        <p className="sidebar-label">Build guide</p>
        <ChapterLinks />
      </aside>
      <article className="guide-article" key={chapter.id}>
        <div className="guide-mobile">
          <Sheet>
            <SheetTrigger className="button button-secondary"><List size={17} /> Chapters</SheetTrigger>
            <SheetContent side="left" className="mobile-drawer">
              <SheetTitle>Build guide</SheetTitle>
              <SheetDescription>Jump to another chapter.</SheetDescription>
              <ChapterLinks inSheet />
            </SheetContent>
          </Sheet>
        </div>
        <header className="page-heading">
          <h1>{chapter.title}</h1>
          <p>{chapter.intro}</p>
        </header>
        <div className="mobile-chapter-index"><ChapterIndex chapter={chapter} /></div>
        <GuideContent chapter={chapter.id} />
        <nav className="chapter-pagination" aria-label="Adjacent chapters">
          {previous && <Link to={chapterUrl(previous.id)}><ArrowLeft size={17} />{previous.title}</Link>}
          {next && <Link className="next-chapter" to={chapterUrl(next.id)}>{next.title}<ArrowRight size={17} /></Link>}
        </nav>
      </article>
      <aside className="guide-toc"><ChapterIndex chapter={chapter} /></aside>
    </main>
  )
}
