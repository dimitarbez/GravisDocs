import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import cad from "@/images/gravis_chassis_render.jpg"
import schematic from "@/images/Gravis2.0.jpg"
import { WiringDiagram } from "./WiringDiagram"
import { CommandExplorer } from "./CommandExplorer"
import { source, raspberryRepo, firmwareRepo, raspberryRevision, firmwareRevision } from "./sources"

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id}><h2>{title}</h2>{children}</section>
}

function References({ children }: { children: ReactNode }) {
  return <p className="references">{children}</p>
}

const issues = [
  {
    id: "no-usb", title: "No serial device or permission denied",
    text: "Use a data-capable USB cable and check pio device list or ls /dev/ttyUSB* /dev/ttyACM*. Confirm which device belongs to the Mega by reconnecting it. Check its group and log in again after a group change. Close any serial monitor before opening the Pi app.",
  },
  {
    id: "no-motion", title: "The motor echoes the command but the tracks stay still",
    text: "Check for ACK after a supported motor command and send a speed command first. Verify each driver’s enable jumpers, motor supply, signal ground and the actual rear terminal mapping. Keep the tracks off the ground during this check.",
  },
  {
    id: "camera-import", title: "PiCamera fails to import or open the camera",
    text: "The published app imports legacy picamera and PiRGBArray. Check the Python environment, camera model and OS camera stack. Picamera2 requires a code port. Launch from an active desktop so OpenCV and pynput can access the display and keyboard. If package installation fails, check Python 3.7–3.10 and available wheels for your architecture.",
  },
  {
    id: "no-telemetry", title: "The video freezes while reading telemetry",
    text: "The camera loop waits for matching serial replies without an overall timeout. Close the Pi app and test read:battery and read:dht separately. If the DHT returns a failure line, check D25, the sensor pinout and its pull-up. Check for BATTERY_LOW if the board stops replying to everything.",
  },
  {
    id: "low-battery-loop", title: "The strips blink red and the board stops responding",
    text: "The firmware stops the motors and remains in its low-battery animation until reset. Check the pack and measure the A15 divider tap with a meter. Verify the resistor values and ADC reference before resetting.",
  },
  {
    id: "unsupported-keys", title: "Z, C, P, O or K produces no action",
    text: "These keys send commands that the published firmware echoes without a matching action. Use W, A, S and D for supported driving and check the command explorer for supported lighting patterns.",
  },
]

export function GuideContent({ chapter }: { chapter: string }) {
  switch (chapter) {
    case "architecture":
      return <>
        <Section id="system-overview" title="System overview">
          <figure><img src={cad} alt="Gravis CAD render showing the stacked chassis, arm and four track modules" /><figcaption>Gravis chassis with the electronics and mechanical modules in place.</figcaption></figure>
          <dl className="guide-facts">
            <div><dt>Raspberry Pi</dt><dd>Captures 640 × 480 video at 24 fps, reads the keyboard and draws the camera and telemetry overlay with OpenCV.</dd></div>
            <div><dt>USB serial</dt><dd>Newline-terminated commands and replies over the Pi-to-Mega USB link at 115200 baud.</dd></div>
            <div><dt>Arduino Mega 2560</dt><dd>Runs the motor, camera servo, lighting and sensor handlers.</dd></div>
          </dl>
          <References><a href={source.pi}>Pi application</a><a href={source.mega}>Mega firmware</a></References>
        </Section>
        <Section id="published-baseline" title="Published baseline">
          <p>The guide follows the Pi’s <code>main.py</code> and the Mega’s PlatformIO project. The arm and additional sensors pictured on the prototype are outside the command set of this firmware revision.</p>
          <References><a href={`${raspberryRepo}/tree/${raspberryRevision}`}>GravisRaspberry · {raspberryRevision.slice(0, 7)}</a><a href={`${firmwareRepo}/tree/${firmwareRevision}`}>GravisMicrocontroller · {firmwareRevision.slice(0, 7)}</a></References>
        </Section>
      </>
    case "assembly":
      return <>
        <Section id="parts-list" title="Parts list">
          <dl className="guide-facts">
            <div><dt>Printed chassis</dt><dd><Link to="/models/?part=level-0-front">Level 0 front</Link> and <Link to="/models/?part=level-0-back">rear</Link>, levels 1 and 2, spacers, battery cradle and electronics mounts.</dd></div>
            <div><dt>Drive</dt><dd>Four tracked drive modules and two dual-channel L298N drivers. Verify motor voltage, stall current, polarity and mounting hardware.</dd></div>
            <div><dt>Control</dt><dd>Raspberry Pi, compatible CSI camera, data USB cable, and Arduino Mega 2560. A Raspberry Pi 4 holder is available in the model catalog.</dd></div>
            <div><dt>Peripherals</dt><dd>Two camera servos and pan/tilt prints, front and rear NeoPixel-compatible strips, DHT22, and the battery sensing divider.</dd></div>
            <div><dt>Power and fasteners</dt><dd>Battery, regulators, protection, switches, wire and fasteners sized for the actual build. Verify dimensions and ratings against the hardware in hand.</dd></div>
          </dl>
          <p><Link to="/models/">Browse the 3D part catalog</Link> for the printable parts, SolidWorks files and prototype slices.</p>
        </Section>
        <Section id="assembly-order" title="Assembly order">
          <ol>
            <li>Dry-fit the front and rear Level 0 pieces, track mounts and battery cradle. Check access to cable paths and moving parts.</li>
            <li>Fit the drive modules and spacers. Add the next levels and trial-fit the Pi, Mega and driver mounts before tightening fasteners.</li>
            <li>Center the camera servos before fixing the horns. Check yaw and pitch clearance across the intended travel and leave slack in the camera cable.</li>
            <li>Mount the strips and DHT22. Route signal wires clear of tracks and pinch points. Use the <Link to="/guide/wiring/">pin map</Link> before making power connections.</li>
          </ol>
          <p>Check dimensions, clearances and slicer settings against a test print. The archived G-code targets the original slicing setup, so slice the STL for your own machine and material.</p>
        </Section>
      </>
    case "wiring":
      return <>
        <Section id="pin-map" title="Pin map">
          <WiringDiagram />
          <References><a href={`${source.mega}#L13-L46`}>Pin declarations and constructor calls</a><a href={`${source.driver}#L4-L20`}>L298N argument order</a><a href={source.pixels}>LED strip defaults</a></References>
        </Section>
        <Section id="prototype-schematic" title="Prototype schematic">
          <figure>
            <a className="schematic-link" href={schematic} target="_blank" rel="noreferrer"><img src={schematic} alt="Original Gravis electrical schematic with a Raspberry Pi, Mega, two motor drivers, sensors and power circuitry" loading="lazy" /></a>
            <figcaption>Original Gravis 2.0 prototype schematic. <a href={schematic} target="_blank" rel="noreferrer">Open full size</a></figcaption>
          </figure>
          <ul>
            <li>The drawing routes battery sense to <strong>A1</strong> through <strong>7.6 kΩ / 5 kΩ</strong> with a 5.1 V Zener. The firmware reads <strong>A15</strong> and calculates voltage with a <strong>20 kΩ / 10 kΩ</strong> divider and assumed 5 V reference.</li>
            <li>The drawing places the driver enables at the ends of the D29–D39 and D28–D38 signal ranges. The firmware uses D9/D10 and D11/D12 for PWM, with the rear direction pairs reversed by the constructor.</li>
            <li>The drawing depicts LEDs and several prototype peripherals. The firmware drives addressable NeoPixel strips and implements handlers for the camera servos, DHT22 and battery sense. The OLED, IR, MQ2, IMU, audio and arm shown in the prototype lack handlers in this revision.</li>
          </ul>
          <References><a href={`${source.mega}#L13-L76`}>Firmware pin map and voltage calculation</a><a href={source.lights}>NeoPixel implementation</a></References>
        </Section>
        <Section id="power-checks" title="Power checks">
          <p>The schematic shows a nominal 12 V pack and 5 V regulator. Verify the actual pack chemistry and maximum charged voltage, BMS and fusing, regulator output and load capacity, wire gauge, and motor stall current. Check the L298N modules’ regulator and enable jumpers, servo and LED supply current, and the shared signal ground.</p>
          <p>With the Mega disconnected from the divider, measure the tap at the highest expected pack voltage and keep it within the Mega’s analog input range. Confirm which supplies can be connected while USB is plugged in, including any backfeed path.</p>
        </Section>
      </>
    case "firmware":
      return <>
        <Section id="build-upload" title="Build & upload">
          <p>Install PlatformIO Core or the PlatformIO IDE extension. Open the firmware repository at the pinned revision. The environment is spelled <code>ardino-mega</code> in the project and targets <code>megaatmega2560</code>.</p>
          <pre><code>{`git clone ${firmwareRepo}.git
cd GravisMicrocontroller
git checkout ${firmwareRevision}
pio run -e ardino-mega
pio device list
pio run -e ardino-mega -t upload --upload-port <MEGA_PORT>`}</code></pre>
          <p>Replace <code>&lt;MEGA_PORT&gt;</code> with the discovered device. Close the Pi application and other serial sessions before uploading.</p>
          <References><a href={source.board}>PlatformIO project configuration</a><a href={source.platformio}>PlatformIO quick start</a></References>
        </Section>
        <Section id="serial-check" title="Serial check">
          <pre><code>{"pio device monitor --port <MEGA_PORT> --baud 115200 --eol LF"}</code></pre>
          <p>Allow the startup delay and LED animation to finish. Send <code>motor:stop</code> followed by a newline. The expected reply is <code>stop</code> and <code>ACK</code> on separate lines. Close the monitor before starting the Pi application.</p>
          <References><a href={`${source.mega}#L109-L207`}>Motor handler, startup and serial loop</a></References>
        </Section>
      </>
    case "raspberry-pi":
      return <>
        <Section id="python-camera" title="Python & camera">
          <p>The app imports <code>PiCamera</code> and <code>PiRGBArray</code> from the legacy <code>picamera</code> stack. Use camera hardware and an OS image that support that stack, which Raspberry Pi documents as deprecated and available in Bullseye and earlier. Current camera stacks use different APIs and require a port.</p>
          <p>Use a Python 3.7–3.10 environment compatible with the pinned NumPy 1.21.6, and make legacy <code>picamera</code> available to that interpreter. The requirements file supplies NumPy, OpenCV, pynput, pyrplidar and pyserial. Confirm wheels or build dependencies for the Pi’s OS and architecture.</p>
          <pre><code>{`git clone ${raspberryRepo}.git
cd GravisRaspberry
git checkout ${raspberryRevision}
python3 -m pip install -r requirements.txt
python3 -c "import cv2, numpy, serial, pynput, pyrplidar, picamera"`}</code></pre>
          <p>Run from a local graphical session so OpenCV can show the camera window and pynput can read keyboard events.</p>
          <References><a href={source.requirements}>Pinned Python dependencies</a><a href={source.pi}>Pi application imports</a><a href={source.camera}>Raspberry Pi camera documentation</a></References>
        </Section>
        <Section id="serial-device" title="Find the serial device">
          <pre><code>{"ls /dev/ttyUSB* /dev/ttyACM* /dev/serial/by-id/ 2>/dev/null\npython3 -m serial.tools.list_ports -v"}</code></pre>
          <p>Compare the list with the Mega unplugged and reconnected. The app hard-codes <code>/dev/ttyUSB0</code> at <code>115200</code>. If the Mega enumerates at <code>/dev/ttyACM0</code> or another path, edit the serial initializer in <code>main.py</code> to match, or use a stable by-id path if available.</p>
          <p>Check the device permissions with <code>ls -l</code>. On a system using <code>dialout</code>, add your user to that group if needed and start a new login session. Then run <code>python3 main.py</code>.</p>
          <References><a href={`${source.pi}#L1-L20`}>Pi serial initialization</a></References>
        </Section>
        <Section id="lidar" title="Optional LiDAR">
          <p>The LiDAR thread is disabled at startup. The experimental routine targets <code>/dev/ttyUSB1</code> at 115200 baud and <code>pyrplidar</code> is still imported at launch.</p>
          <References><a href={`${source.pi}#L145-L182`}>LiDAR routine and startup threads</a></References>
        </Section>
      </>
    case "startup":
      return <>
        <Section id="preflight" title="Preflight">
          <p>Complete the <Link to="/guide/wiring/#power-checks">power checks</Link> and set the chassis on a stand with all tracks clear. Leave motor power disconnected while checking the USB connection and serial replies.</p>
        </Section>
        <Section id="bring-up" title="Bring-up sequence">
          <ol>
            <li>Power the verified control rails and let the Mega finish its startup animation. Check <code>motor:stop</code>, <code>read:battery</code> and <code>read:dht</code> in the serial monitor.</li>
            <li>Compare the reported voltage with a meter. Confirm that both camera servo horns are centered and move freely.</li>
            <li>Close the monitor and launch <code>python3 main.py</code> on the Pi. Confirm camera video and the telemetry overlay.</li>
            <li>With the tracks lifted, enable the verified motor supply. Press <kbd>1</kbd> for the lowest preset, briefly press <kbd>W</kbd>, then release it. Confirm track direction and stopping before testing other controls.</li>
          </ol>
          <References><a href={source.pi}>Pi startup and keys</a><a href={source.mega}>Mega initialization and handlers</a></References>
        </Section>
      </>
    case "controls":
      return <>
        <Section id="command-explorer" title="Serial command explorer">
          <CommandExplorer />
          <References><a href={`${source.pi}#L22-L80`}>Pi keyboard bindings</a><a href={source.mega}>Mega command handlers</a><a href={source.lights}>Lighting commands and replies</a></References>
        </Section>
        <Section id="control-behavior" title="Control behavior">
          <p>Press a speed preset (<kbd>1</kbd> to <kbd>5</kbd>) before driving. The Pi sends <code>motor:stop</code> on every key release, including camera or lighting keys. The <kbd>Esc</kbd> handler ends the initial keyboard listener; the published code starts a new listener afterward. <kbd>Q</kbd> in the OpenCV window ends the camera loop.</p>
          <p>Use the verified power disconnect when stopping the hardware. The published serial loop has no command-loss watchdog.</p>
          <References><a href={`${source.pi}#L67-L147`}>Release and listener behavior</a><a href={`${source.mega}#L149-L207`}>Main firmware loop</a></References>
        </Section>
      </>
    case "telemetry":
      return <>
        <Section id="serial-replies" title="Serial replies">
          <p>The camera loop polls after 101 frames. It sends <code>read:battery</code>, then <code>read:dht</code> after finding the labeled battery reply.</p>
          <pre><code>{"TX  read:battery\nRX  4.00\nRX  Battery Voltage: 12.00\n\nTX  read:dht\nRX  humidity:45.20%|temperature:22.30c"}</code></pre>
          <p>The battery reply includes the raw ADC pin voltage and the calculated pack voltage. The Pi displays the labeled pack voltage. Humidity is a percentage and temperature is Celsius. A failed DHT read returns <code>Failed to read from DHT sensor!</code>.</p>
          <p><Link to="/guide/controls/?command=battery#command-explorer">Open the telemetry examples in the explorer</Link>.</p>
          <References><a href={`${source.pi}#L92-L138`}>Pi telemetry parsing and overlay</a><a href={`${source.mega}#L50-L88`}>Firmware reply formats</a></References>
        </Section>
        <Section id="low-battery" title="Low-battery behavior">
          <p>The firmware compares the ADC pin voltage with 3.2 V. Under its 3:1 conversion this corresponds to about 9.6 V at the pack. Once triggered, it emits <code>BATTERY_LOW</code>, prints the voltage, stops the motors and enters a blocking red blink until reset.</p>
          <References><a href={`${source.mega}#L65-L73`}>ADC threshold</a><a href={`${source.mega}#L169-L181`}>Low-battery handling</a><a href={source.lights}>Blocking light animation</a></References>
        </Section>
      </>
    case "troubleshooting":
      return <Section id="common-issues" title="Common issues">
        <Accordion type="multiple">
          {issues.map(issue => <AccordionItem key={issue.id} value={issue.id}><AccordionTrigger>{issue.title}</AccordionTrigger><AccordionContent>{issue.text}</AccordionContent></AccordionItem>)}
        </Accordion>
        <References><a href={source.pi}>Pi application</a><a href={source.mega}>Mega firmware</a><a href={source.camera}>Camera compatibility</a></References>
      </Section>
  }
}
