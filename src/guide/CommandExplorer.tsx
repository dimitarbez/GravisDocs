import { useLocation, useNavigate } from "react-router-dom"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { commands, commandGroups } from "./serial-data"

export function CommandExplorer() {
  const location = useLocation()
  const navigate = useNavigate()
  const requested = new URLSearchParams(location.search).get("command")
  const selected = commands.find(command => command.id === requested) ?? commands[0]

  function select(id: string) {
    navigate({
      pathname: location.pathname,
      search: id === commands[0].id ? "" : `?command=${id}`,
      hash: location.hash,
    }, { preventScrollReset: true })
  }

  return (
    <Tabs value={selected.group} onValueChange={group => select(commands.find(command => command.group === group)!.id)}>
      <TabsList aria-label="Command groups" className="reference-tabs">
        {commandGroups.map(group => <TabsTrigger key={group} value={group}>{group}</TabsTrigger>)}
      </TabsList>
      {commandGroups.map(group => (
        <TabsContent key={group} value={group} className="command-workspace">
          <div className="command-list" role="group" aria-label={`${group} commands`}>
            {commands.filter(command => command.group === group).map(command => (
              <button key={command.id} type="button" aria-pressed={selected.id === command.id} onClick={() => select(command.id)}>
                <kbd>{command.key}</kbd><span>{command.action}</span>
              </button>
            ))}
          </div>
          <div className="command-transcript" aria-live="polite">
            <h3>{selected.action}</h3>
            <div><span>Pi → Mega · LF after each line</span><pre><code>{selected.tx.join("\n")}</code></pre></div>
            <div><span>Mega → Pi · Example reply</span><pre><code>{selected.rx.join("\n")}</code></pre></div>
            {selected.note && <p>{selected.note}</p>}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}
