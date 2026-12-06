import { useState } from "react"

function Resistor({ value }: { value: string }) {
  return (
    <span className="divider-resistor">
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 10H20L25 3 35 17 45 3 55 17 65 3 75 17 80 10H100" />
      </svg>
      {value}
    </span>
  )
}

export function DividerExample() {
  const [tap, setTap] = useState(4)

  return (
    <div className="divider-example">
      <div className="divider-circuit" role="img" aria-label="Pack sense positive through 20 kilo-ohms to the A15 tap, then through 10 kilo-ohms to common ground">
        <span>Pack sense +</span>
        <Resistor value="20 kΩ" />
        <strong>A15 tap</strong>
        <Resistor value="10 kΩ" />
        <span>GND</span>
      </div>
      <label htmlFor="divider-tap">Example A15 reading</label>
      <input
        id="divider-tap"
        type="range"
        min={0}
        max={5}
        step={0.01}
        value={tap}
        aria-valuetext={`${tap.toFixed(2)} volts at A15`}
        onChange={event => setTap(Number(event.target.value))}
      />
      <output htmlFor="divider-tap" className="divider-readings">
        <span>A15 tap <strong>{tap.toFixed(2)} V</strong></span>
        <span>Firmware estimate <strong>{(tap * 3).toFixed(2)} V</strong></span>
        <span>Firmware status <strong>{tap < 3.2 ? "Below threshold" : "At or above threshold"}</strong></span>
      </output>
    </div>
  )
}
