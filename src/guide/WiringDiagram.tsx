import { BatteryMedium, Cable, Cpu, Fan, Lightbulb, Thermometer, Video, Zap } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { devices, type Wire, type WiringLayer } from "./wiring-data"

const icons = [Cable, Fan, Fan, Video, Lightbulb, Thermometer, BatteryMedium]

function ConnectionTrace({ wire, layer, flow }: { wire: Wire; layer: WiringLayer; flow: string }) {
  const [, terminal, connection, purpose, detail] = wire
  const fromTerminal = layer === "signals" && flow === "to-mega"

  return (
    <div className="wire-detail">
      <div className="wire-detail-inner">
        <div className="wire-end">
          <span>{fromTerminal ? "Component terminal" : layer === "power" ? "Connection / reference" : "Mega pin / port"}</span>
          <strong>{fromTerminal ? terminal : connection}</strong>
        </div>
        <div className="wire-link">
          <svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">
            <path className="wire-link-base" d="M0 8H100" />
            <path className="wire-link-pulse" data-flow={layer === "power" ? "both" : flow} d="M0 8H100" pathLength="100" />
          </svg>
          <span>{purpose}</span>
        </div>
        <div className="wire-end">
          <span>{fromTerminal ? "Mega pin / port" : "Component terminal"}</span>
          <strong>{fromTerminal ? connection : terminal}</strong>
        </div>
        <p>{detail}</p>
      </div>
    </div>
  )
}

export function WiringDiagram() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const layer: WiringLayer = params.get("view") === "power" ? "power" : "signals"
  const selected = devices.find(device => device.id === params.get("device")) ?? devices[0]
  const { detail, wires } = selected.layers[layer]
  const wire = wires.find(candidate => candidate[0] === params.get("wire")) ?? wires[0]

  function select(view: WiringLayer, device: string, wireId?: string) {
    const next = new URLSearchParams(location.search)
    if (view === "power") next.set("view", view)
    else next.delete("view")
    if (device !== "usb") next.set("device", device)
    else next.delete("device")
    if (wireId) next.set("wire", wireId)
    else next.delete("wire")
    navigate({ pathname: location.pathname, search: next.toString(), hash: location.hash }, { preventScrollReset: true })
  }

  return (
    <Tabs value={layer} onValueChange={value => select(value === "power" ? "power" : "signals", selected.id)} className="wiring-reference">
      <TabsList aria-label="Wiring view" className="reference-tabs">
        <TabsTrigger value="signals"><Cable size={16} /> Signals</TabsTrigger>
        <TabsTrigger value="power"><Zap size={16} /> Power &amp; loads</TabsTrigger>
      </TabsList>
      <TabsContent value={layer} className="wiring-content" data-layer={layer}>
        <div className="wiring-diagram" role="group" aria-label="Wiring diagram">
          <div className="wiring-board">
            {layer === "signals" ? <Cpu size={27} aria-hidden="true" /> : <Zap size={27} aria-hidden="true" />}
            <strong>{layer === "signals" ? "Arduino Mega" : "Power distribution"}</strong>
            <span>{layer === "signals" ? "2560" : "Supply & return"}</span>
          </div>
          {devices.map((device, index) => {
            const Icon = icons[index]
            return (
              <button
                className={`wiring-node wiring-${device.id}`}
                key={device.id}
                type="button"
                aria-pressed={device.id === selected.id}
                aria-controls="wiring-pin-table"
                onClick={() => select(layer, device.id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span><strong>{device.title}</strong><small>{device.layers[layer].label}</small></span>
              </button>
            )
          })}
        </div>
        <div id="wiring-pin-table">
          <h3>{selected.title}</h3>
          <p>{detail}</p>
          <div id="selected-wire" aria-live="polite">
            <ConnectionTrace key={`${layer}-${selected.id}-${wire[0]}`} wire={wire} layer={layer} flow={selected.flow} />
          </div>
          <table className="pin-table">
            <caption className="sr-only">{selected.title} {layer === "signals" ? "pin assignments" : "power and load connections"}</caption>
            <thead><tr><th scope="col">Terminal</th><th scope="col">{layer === "signals" ? "Mega pin / port" : "Connection / reference"}</th><th scope="col">Purpose</th></tr></thead>
            <tbody>
              {wires.map(([id, terminal, connection, purpose]) => (
                <tr key={id} data-selected={id === wire[0]}>
                  <th scope="row">
                    <button type="button" aria-pressed={id === wire[0]} aria-controls="selected-wire" onClick={() => select(layer, selected.id, id)}>
                      {terminal}
                    </button>
                  </th>
                  <td><code>{connection}</code></td>
                  <td>{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TabsContent>
    </Tabs>
  )
}
