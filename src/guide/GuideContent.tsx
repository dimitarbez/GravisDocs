import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import cad from "@/images/gravis_chassis_render.jpg"
import schematic from "@/images/Gravis2.0.jpg"
import { WiringDiagram } from "./WiringDiagram"
import { BuildSequence } from "./BuildSequence"
import { DividerExample } from "./DividerExample"
import { assemblySteps, startupSteps } from "./build-steps"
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
          <p>Expand each step for fitting and routing details. Your checklist progress is saved in this browser.</p>
          <BuildSequence id="assembly" steps={assemblySteps} />
        </Section>
      </>
    case "wiring":
      return <>
        <Section id="pin-map" title="Wiring workbench">
          <p>Choose Signals or Power &amp; loads, then select a component and a row in its terminal table. The highlighted trace shows the two ends of that connection.</p>
          <WiringDiagram />
          <References><a href={`${source.mega}#L13-L46`}>Firmware pin declarations</a><a href={`${source.driver}#L4-L20`}>L298N argument order</a><a href={source.megaPinout}>Mega 2560 header diagram</a><a href={source.pixels}>LED strip defaults</a></References>
        </Section>
        <Section id="harness-routing" title="Harness routing">
          <ol>
            <li><strong>Link the controllers.</strong> Run a data USB cable from the Pi’s host port to the Mega. Use the <Link to="/guide/raspberry-pi/#camera-ribbon">Pi’s CSI connector</Link> for the camera ribbon. Keep the two connections accessible with the chassis assembled.</li>
            <li><strong>Wire each L298N separately.</strong> Use the <Link to="/guide/wiring/?device=front-motors#pin-map">front</Link> and <Link to="/guide/wiring/?device=rear-motors#pin-map">rear</Link> tables by terminal label. Mark the enable, direction and motor output pairs at both ends. Remove any enable jumpers that tie the PWM input to a fixed high level. Check the regulator jumper separately.</li>
            <li><strong>Check each motor output pair.</strong> On each driver OUT1/OUT2 form channel A and OUT3/OUT4 form channel B. The firmware’s left command drives A and its right command drives B. Verify which physical tracks respond with the chassis raised before closing the harness.</li>
            <li><strong>Separate signal and load wiring.</strong> Route servo, LED and motor power on their rated branches. Keep the battery tap and DHT22 harness away from motor wiring, and use a shared signal ground.</li>
            <li><strong>Secure moving cables.</strong> Test the camera ribbon and servo lead slack at the mount. Leave clearance around tracks, pinch points and the driver heatsinks. Label the connectors for front and rear so they can be reinstalled correctly.</li>
          </ol>
          <References><a href={source.l298}>L298 bridge and logic supply datasheet</a><a href={`${source.driver}#L37-L51`}>Firmware turn behavior</a><a href={source.dht}>DHT22 wiring and pull-up</a><a href={source.neopixel}>NeoPixel wiring guidance</a></References>
        </Section>
        <Section id="power-checks" title="Power checks">
          <p>The prototype schematic shows a nominal 12 V pack and a 5 V regulator. Use the pack’s measured maximum charged voltage and the ratings on your actual parts when choosing supplies and protection.</p>
          <dl className="guide-facts">
            <div><dt>Pack and protection</dt><dd>Identify the battery chemistry and BMS, fuse and disconnect, connector polarity, and wire sizes. Route the protected supply to the motor branch and regulator inputs according to the hardware you selected.</dd></div>
            <div><dt>Motors and drivers</dt><dd>Check motor voltage and stall current, plus each driver’s motor-terminal voltage range and cooling. Confirm the driver’s logic supply and enable jumpers before applying power.</dd></div>
            <div><dt>Regulated loads</dt><dd>Check the Pi power input and the regulator outputs for the servos, strips and sensor with the loads disconnected first. Recheck under load once each branch is confirmed.</dd></div>
            <div><dt>Ground and backfeed</dt><dd>Check return continuity with power removed. Route load returns directly to their supply and share the signal reference with the Mega. Check power-source isolation before combining USB with an external supply.</dd></div>
          </dl>
          <p>Enable the control branches for the first serial test with the motor supply isolated. The divider must still see a valid pack reading on A15 for the published firmware to stay out of the low-battery loop.</p>
          <References><a href={source.megaPower}>Arduino power input guidance</a><a href={source.piPower}>Raspberry Pi power requirements</a><a href={`${source.mega}#L179-L193`}>Firmware low-battery behavior</a></References>
        </Section>
        <Section id="battery-divider" title="Battery divider">
          <p>In the firmware’s model, pack sense positive goes through the 20 kΩ resistor to the A15 tap. The 10 kΩ resistor connects the tap to the shared ground. That puts one third of the pack voltage at the tap. The code assumes a 5 V ADC reference and reports the tap voltage multiplied by three.</p>
          <DividerExample />
          <p>The published firmware triggers low battery below 3.2 V at A15, equivalent to about 9.6 V with that ratio. Use this example to interpret the serial output. With A15 disconnected, verify the actual ratio and check the tap at the highest charged pack voltage before connecting the Mega.</p>
          <References><a href={`${source.mega}#L50-L73`}>Divider math and firmware threshold</a></References>
        </Section>
        <Section id="prototype-schematic" title="Prototype schematic">
          <figure>
            <a className="schematic-link" href={schematic} target="_blank" rel="noreferrer"><img src={schematic} alt="Original Gravis electrical schematic with a Raspberry Pi, Mega, two motor drivers, sensors and power circuitry" loading="lazy" /></a>
            <figcaption>Original Gravis 2.0 prototype schematic. <a href={schematic} target="_blank" rel="noreferrer">Open full size</a></figcaption>
          </figure>
          <ul>
            <li>The drawing routes battery sense to <strong>A1</strong> through <strong>7.6 kΩ / 5 kΩ</strong> with a 5.1 V Zener. The firmware reads <strong>A15</strong> and uses a <strong>20 kΩ / 10 kΩ</strong> ratio for its voltage calculation.</li>
            <li>The drawing places the driver enables at the ends of the D29–D39 and D28–D38 signal ranges. The firmware uses D9/D10 and D11/D12 for PWM and reverses the order of both rear direction pairs.</li>
            <li>The drawing also shows the OLED, IR, MQ2, IMU, audio and arm. The published baseline covers the drive, camera servos, NeoPixel strips, DHT22 and battery sense.</li>
          </ul>
          <References><a href={`${source.mega}#L13-L76`}>Firmware pin map and voltage calculation</a><a href={source.lights}>NeoPixel implementation</a></References>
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
          <p>Replace <code>&lt;MEGA_PORT&gt;</code> with the device that disappears when you unplug the Mega. Isolate motor power and close the Pi application and any serial monitors before uploading. A successful build and a successful upload are separate checks. Confirm both in PlatformIO’s output.</p>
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
        <Section id="camera-ribbon" title="Camera ribbon">
          <p>With Pi power disconnected, identify the camera connector on your Pi and the cable required for that board and camera. Open both connector latches, seat the ribbon squarely with its contacts oriented as shown in the Raspberry Pi diagrams, and close the latches. Leave a loose bend near the pan and tilt mount so its travel does not pull either connector.</p>
          <References><a href={source.camera}>Camera connectors, cables and software</a></References>
        </Section>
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
          <p>Check the device owner and group with <code>ls -l</code> and your groups with <code>id -nG</code>. If your distribution assigns serial devices to <code>dialout</code>, add your user to that group when needed and start a new login session. Test serial from the monitor first, then close it and run <code>python3 main.py</code>.</p>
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
          <p>Expand each stage for the bench procedure and mark it complete after checking the result on your robot.</p>
          <BuildSequence id="startup" steps={startupSteps} />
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
