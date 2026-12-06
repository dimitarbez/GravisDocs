import { useEffect, useRef, useState } from "react"
import { Minus, Plus, RotateCcw } from "lucide-react"
import {
  AmbientLight, Box3, Color, DirectionalLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, Sphere, Vector3, WebGLRenderer, type BufferGeometry,
} from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { STLLoader } from "three/addons/loaders/STLLoader.js"

type Viewport = {
  load: (geometry: BufferGeometry) => void
  clear: () => void
  reset: () => void
  zoom: (factor: number) => void
}

type LoadStatus = "loading" | "ready" | "failed" | "unavailable"

function createViewport(container: HTMLDivElement, onContextLost: () => void) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.domElement.setAttribute("aria-hidden", "true")
  container.appendChild(renderer.domElement)
  renderer.domElement.addEventListener("webglcontextlost", onContextLost)

  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 1000)
  const controls = new OrbitControls(camera, renderer.domElement)
  const material = new MeshStandardMaterial({ color: new Color("#72abff"), roughness: 0.48, metalness: 0.14 })

  const keyLight = new DirectionalLight("#d2e7ff", 2.8)
  keyLight.position.set(5, 8, 6)
  const rim = new DirectionalLight("#3d82fa", 2)
  rim.position.set(-4, 2, -6)
  scene.add(new AmbientLight("#a4b8da", 1.65), keyLight, rim)

  let mesh: Mesh<BufferGeometry, MeshStandardMaterial> | undefined
  let radius = 1
  const direction = new Vector3(1.2, 0.85, 1.4).normalize()
  const draw = () => renderer.render(scene, camera)

  function reset() {
    const verticalHalfFov = camera.fov * Math.PI / 360
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect)
    const distance = radius / Math.sin(Math.min(verticalHalfFov, horizontalHalfFov)) * 1.12
    camera.position.copy(direction).multiplyScalar(distance)
    camera.near = radius / 100
    camera.far = distance + radius * 25
    camera.updateProjectionMatrix()
    controls.target.set(0, 0, 0)
    controls.minDistance = radius * 0.65
    controls.maxDistance = distance * 4
    controls.update()
    draw()
  }

  function clear() {
    if (!mesh) return
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh = undefined
    draw()
  }

  const viewport: Viewport = {
    load(geometry) {
      clear()
      mesh = new Mesh(geometry, material)
      const bounds = new Box3().setFromObject(mesh)
      mesh.position.copy(bounds.getCenter(new Vector3()).negate())
      radius = bounds.getBoundingSphere(new Sphere()).radius
      scene.add(mesh)
      reset()
    },
    clear,
    reset,
    zoom(factor) {
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor)))
      camera.position.copy(controls.target).add(offset)
      controls.update()
      draw()
    },
  }

  let width = 0
  let height = 0
  const resize = new ResizeObserver(([entry]) => {
    const nextWidth = Math.floor(entry.contentRect.width)
    const nextHeight = Math.floor(entry.contentRect.height)
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return
    width = nextWidth
    height = nextHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    reset()
  })
  resize.observe(container)
  controls.addEventListener("change", draw)

  return {
    viewport,
    dispose() {
      resize.disconnect()
      controls.removeEventListener("change", draw)
      controls.dispose()
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost)
      clear()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}

export default function ModelViewport({ name, url }: { name: string; url: string }) {
  const container = useRef<HTMLDivElement>(null)
  const viewport = useRef<Viewport | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<{ url: string; value: LoadStatus }>({ url, value: "loading" })
  const currentStatus = status.value === "unavailable" || status.url === url ? status.value : "loading"

  useEffect(() => {
    function unavailable() {
      viewport.current = null
      setStatus(current => ({ ...current, value: "unavailable" }))
    }
    try {
      const renderer = createViewport(container.current!, unavailable)
      viewport.current = renderer.viewport
      return () => {
        viewport.current = null
        renderer.dispose()
      }
    } catch {
      unavailable()
    }
  }, [])

  useEffect(() => {
    const active = viewport.current
    if (!active) return
    const model = active
    const controller = new AbortController()
    setStatus({ url, value: "loading" })

    async function load() {
      let geometry: BufferGeometry | undefined
      try {
        const response = await fetch(url, { signal: controller.signal, cache: attempt ? "reload" : "default" })
        if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
          throw new Error("STL file unavailable")
        }
        const buffer = await response.arrayBuffer()
        if (controller.signal.aborted || viewport.current !== active) return
        geometry = new STLLoader().parse(buffer)
        geometry.computeBoundingSphere()
        const radius = geometry.boundingSphere?.radius ?? 0
        if (!geometry.getAttribute("position")?.count || !Number.isFinite(radius) || radius <= 0) {
          throw new Error("Invalid STL geometry")
        }
        model.load(geometry)
        geometry = undefined
        setStatus({ url, value: "ready" })
      } catch {
        geometry?.dispose()
        if (!controller.signal.aborted && viewport.current === active) setStatus({ url, value: "failed" })
      }
    }
    void load()

    return () => {
      controller.abort()
      if (viewport.current === active) active.clear()
    }
  }, [url, attempt])

  return (
    <div className="model-stage" data-status={currentStatus}>
      <div ref={container} className="model-canvas" role="img" aria-label={`3D preview of ${name}`} />
      {currentStatus === "ready" ? (
        <>
          <div className="preview-tools" role="group" aria-label="View controls">
            <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => viewport.current?.zoom(0.8)}><Plus size={18} /></button>
            <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => viewport.current?.zoom(1.25)}><Minus size={18} /></button>
            <button type="button" title="Reset view" aria-label="Reset view" onClick={() => viewport.current?.reset()}><RotateCcw size={17} /></button>
          </div>
          <p className="preview-hint">Drag to orbit · Scroll or pinch to zoom</p>
        </>
      ) : (
        <div className="preview-message" role="status">
          {currentStatus === "loading" && <p>Loading 3D preview…</p>}
          {currentStatus === "unavailable" && <p>WebGL is unavailable. You can still browse and download the models.</p>}
          {currentStatus === "failed" && <><p>Couldn’t load this STL.</p><button className="button button-secondary" type="button" onClick={() => setAttempt(count => count + 1)}>Retry preview</button></>}
        </div>
      )}
    </div>
  )
}
