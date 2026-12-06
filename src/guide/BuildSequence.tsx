import { ChevronDown } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"

export type BuildStep = {
  id: string
  title: string
  detail: ReactNode
  verify: string
}

export function BuildSequence({ id, steps }: { id: string; steps: readonly BuildStep[] }) {
  const storageKey = `gravis-guide:${id}`
  const [checked, setChecked] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
      if (Array.isArray(saved)) {
        setChecked(steps.filter(step => saved.includes(step.id)).map(step => step.id))
      }
    } catch {
      // Keep the checklist available when browser storage is blocked.
    }
  }, [steps, storageKey])

  function toggle(step: string, done: boolean) {
    const next = done ? [...checked, step] : checked.filter(value => value !== step)
    setChecked(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // The current page still keeps the checklist state.
    }
  }

  return (
    <div className="build-sequence">
      <div className="build-progress">
        <div
          className="build-progress-track"
          role="progressbar"
          aria-label={`${id} checklist progress`}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={checked.length}
        >
          <span style={{ width: `${checked.length / steps.length * 100}%` }} />
        </div>
        <span className="build-progress-status" role="status">{checked.length} of {steps.length} checks complete</span>
      </div>
      {steps.map((step, index) => (
        <details className="build-step" key={step.id} open={index === 0} data-checked={checked.includes(step.id)}>
          <summary>
            <span className="build-step-number">{index + 1}</span>
            <strong>{step.title}</strong>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <div className="build-step-content">
            {step.detail}
            <label className="build-step-check">
              <input type="checkbox" checked={checked.includes(step.id)} onChange={event => toggle(step.id, event.target.checked)} />
              <span>{step.verify}</span>
            </label>
          </div>
        </details>
      ))}
    </div>
  )
}
