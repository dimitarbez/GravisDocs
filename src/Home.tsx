import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowDown, ArrowRight, Box } from "lucide-react"
import { Link } from "react-router-dom"
import prototype from "@/images/IMG_20221216_152744_1.jpg"
import showcase from "@/images/20230520_091150.jpg"
import chassis from "@/images/gravis_chassis_render.jpg"

function Story({ image, alt, children }: { image: string; alt: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current!
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="story" ref={ref} data-visible={visible}>
      <img className="story-image" src={image} alt={alt} loading="lazy" />
      <div className="story-copy">{children}</div>
    </section>
  )
}

export function Home() {
  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-photo" src={prototype} alt="Gravis prototype on a workbench, showing its tracks, pan and tilt assembly and articulated arm" {...{ fetchpriority: "high" }} />
        <div className="site-shell hero-inner">
          <div className="hero-copy">
            <h1 id="hero-title">Gravis</h1>
            <p className="hero-subtitle">A modular tracked robot.</p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/guide/architecture/">Start the build <ArrowRight size={18} /></Link>
              <Link className="button button-hero-outline" to="/models/"><Box size={17} /> Explore 3D models</Link>
            </div>
          </div>
          <a className="hero-scroll" href="#walkthrough" onClick={event => {
            event.preventDefault()
            document.getElementById("walkthrough")?.focus()
          }}><ArrowDown size={16} /> Explore the prototype</a>
        </div>
      </section>
      <div className="site-shell walkthrough" id="walkthrough" tabIndex={-1}>
        <Story image={chassis} alt="CAD render of the layered chassis and tracked drive modules">
          <h2>A chassis built in layers.</h2>
          <p>The printed chassis stacks the drive, battery and electronics. Individual mounts keep the controllers and camera accessible as the build comes together.</p>
          <Link to="/guide/assembly/">Parts & assembly <ArrowRight size={17} /></Link>
        </Story>
        <Story image={showcase} alt="The Gravis prototype on display with its blue front LED strip illuminated">
          <h2>From the workbench to the controls.</h2>
          <p>A Raspberry Pi captures video and reads the keyboard. The Mega drives the tracks and lighting, moves the camera and reports sensor readings over USB serial.</p>
          <Link to="/guide/wiring/">Explore the wiring <ArrowRight size={17} /></Link>
        </Story>
      </div>
      <section className="site-shell home-next">
        <h2>Build your Gravis.</h2>
        <Link className="button button-primary" to="/guide/architecture/">Open the build guide <ArrowRight size={18} /></Link>
      </section>
    </main>
  )
}
