import { useEffect, useRef, useState } from "react"
import { Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { chapters, chapterUrl } from "@/guide/chapters"
import { commands } from "@/guide/serial-data"
import { devices } from "@/guide/wiring-data"
import { stlParts } from "@/models/catalog"

const entries = [
  {
    title: "Guide",
    results: chapters.flatMap(chapter => [
      { name: chapter.title, context: "Chapter", url: chapterUrl(chapter.id), keywords: [chapter.intro] },
      ...chapter.sections.map(([id, name]) => ({
        name, context: chapter.title, url: chapterUrl(chapter.id, id), keywords: [chapter.title],
      })),
    ]),
  },
  {
    title: "Wiring & pins",
    results: devices.flatMap(device => [
      { name: device.title, context: device.label, url: `/guide/wiring/?device=${device.id}#pin-map`, keywords: [device.label, device.detail] },
      ...device.pins.map(([terminal, pin, signal]) => ({
        name: `${pin} · ${terminal}`, context: device.title, url: `/guide/wiring/?device=${device.id}#pin-map`, keywords: [device.title, signal],
      })),
    ]),
  },
  {
    title: "Commands",
    results: commands.map(command => ({
      name: command.tx[0], context: command.action, url: `/guide/controls/?command=${command.id}#command-explorer`, keywords: [...command.tx, command.key, command.action],
    })),
  },
  {
    title: "Parts",
    results: stlParts.map(part => ({
      name: part.name, context: part.filename, url: `/models/?part=${part.id}`, keywords: [part.filename, part.id],
    })),
  },
]

export function GuideSearch() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(value => !value)
      }
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [])

  return (
    <>
      <button ref={trigger} className="search-trigger" type="button" aria-label="Search guide" onClick={() => setOpen(true)}>
        <Search size={18} aria-hidden="true" /><span>Search guide</span><kbd>Ctrl K</kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="search-dialog overflow-hidden p-0" onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus({ preventScroll: true })
        }}>
          <DialogTitle className="sr-only">Search Gravis documentation</DialogTitle>
          <DialogDescription className="sr-only">Search headings, parts, pins and serial commands. Use the arrow keys to move and Enter to open a result.</DialogDescription>
          <Command>
            <CommandInput aria-label="Search headings, parts, pins and commands" placeholder="Search headings, parts, pins, commands…" />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              {entries.map(group => <CommandGroup key={group.title} heading={group.title}>
                {group.results.map(result => (
                  <CommandItem key={`${result.url}/${result.name}`} value={`${result.name} ${result.context} ${result.url}`} keywords={result.keywords} onSelect={() => {
                    navigate(result.url)
                    setOpen(false)
                  }}>
                    <span>{result.name}</span><small>{result.context}</small>
                  </CommandItem>
                ))}
              </CommandGroup>)}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
