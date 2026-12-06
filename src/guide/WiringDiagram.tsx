import { BatteryMedium, Cable, Cpu, Fan, Lightbulb, Thermometer, Video } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { devices } from "./wiring-data"

const icons = [Cable, Fan, Fan, Video, Lightbulb, Thermometer, BatteryMedium]

export function WiringDiagram() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const selected = devices.find(device => device.id === params.get("device")) ?? devices[0]

  return (
    <div className="wiring-reference">
      <div className="wiring-diagram" role="group" aria-label="Wiring diagram">
        <div className="wiring-board">
          <Cpu size={26} aria-hidden="true" />
          <strong>Arduino Mega</strong>
          <span>2560</span>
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
              onClick={() => navigate({
                pathname: location.pathname,
                search: device.id === "usb" ? "" : `?device=${device.id}`,
                hash: location.hash,
              }, { preventScrollReset: true })}
            >
              <Icon size={18} aria-hidden="true" />
              <span><strong>{device.title}</strong><small>{device.label}</small></span>
            </button>
          )
        })}
      </div>
      <div id="wiring-pin-table">
        <h3 aria-live="polite">{selected.title}</h3>
        <p>{selected.detail}</p>
        <table className="pin-table">
          <caption className="sr-only">{selected.title} pin assignments</caption>
          <thead><tr><th scope="col">Terminal</th><th scope="col">Mega pin / port</th><th scope="col">Signal</th></tr></thead>
          <tbody>
            {selected.pins.map(([terminal, pin, signal]) => <tr key={terminal}><th scope="row">{terminal}</th><td><code>{pin}</code></td><td>{signal}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  )
}
