import { Link } from "react-router-dom"
import type { BuildStep } from "./BuildSequence"

export const assemblySteps: readonly BuildStep[] = [
  {
    id: "print-fit", title: "Print and dry-fit the chassis",
    detail: <>
      <p>Start with <Link to="/models/?part=level-0-front">Level 0 front</Link> and <Link to="/models/?part=level-0-back">Level 0 rear</Link>. Preview the matching mounts and spacers in the model catalog. Slice the STLs for your printer and material, then test-fit a mount against its real part before printing the whole set.</p>
      <p>Lay out the front and rear on the bench and mark their orientation. Check fastener length, mating holes, access to the battery cradle, and clearance for the track frames.</p>
    </>,
    verify: "The base halves, battery holder and track mounts fit.",
  },
  {
    id: "drive", title: "Mount and label the four track modules",
    detail: <>
      <p>With power disconnected, fit the drive modules to the base and label each motor lead pair by corner. Check that the motor leads exit towards the chassis and clear the tracks throughout their travel.</p>
      <p>Turn each track by hand. Check for binding and interference with the fastener heads or frame. Leave enough slack for removal of each module.</p>
    </>,
    verify: "All four tracks move freely and the motor pairs are labeled.",
  },
  {
    id: "layers", title: "Fit the upper levels and electronics",
    detail: <>
      <p>Trial-fit <Link to="/models/?part=level-1">Level 1</Link> and <Link to="/models/?part=level-2">Level 2</Link> with the spacers and board mounts. Position the Mega where the USB port and digital and analog headers remain reachable. Leave room around the L298N heatsinks and terminal screws.</p>
      <p>Mount the Pi and check access to its power input, SD card, USB ports and camera ribbon latch before fixing the upper plate. Confirm that a board or connector can be removed without cutting its harness.</p>
    </>,
    verify: "The boards are secure and the terminals and cooling paths are accessible.",
  },
  {
    id: "camera", title: "Prepare the camera and sensor mounts",
    detail: <>
      <p>Fit the yaw and pitch servos with their horns loose. Center them during the bench test, then attach each horn near the midpoint of its physical travel. Check the bracket and ribbon clearance before a wider sweep.</p>
      <p>Install the LED strips with their DIN ends facing the harness. Place the DHT22 where air can reach it, away from the motor drivers and regulators.</p>
    </>,
    verify: "The camera can move without pinching the ribbon and the LED inputs are marked.",
  },
  {
    id: "harness", title: "Route the harness and check before closing",
    detail: <>
      <p>Separate motor and load wiring from the analog sense lead and other low-current signals. Label each branch at both ends. Add strain relief where wires pass a frame edge and leave enough slack to lift an upper level.</p>
      <p>Follow the <Link to="/guide/wiring/">wiring workbench</Link> terminal by terminal. Leave the battery disconnected until the <Link to="/guide/wiring/#power-checks">power checks</Link> are complete.</p>
    </>,
    verify: "The harness is labeled, secured and clear of moving parts.",
  },
]

export const startupSteps: readonly BuildStep[] = [
  {
    id: "meter", title: "Check polarity, rails and the divider",
    detail: <>
      <p>Put the chassis on a stable stand with the tracks clear. With everything unpowered, inspect exposed terminals, confirm supply and return labels, and check continuity where expected. Isolate the motor and peripheral loads while measuring their regulated supply voltages.</p>
      <p>Measure the divider tap with the A15 lead disconnected. Connect A15 only once the reading is in range and agrees with your resistor ratio. Keep motor power isolated during the serial and camera checks.</p>
    </>,
    verify: "I verified regulator outputs, connector polarity and the A15 tap with a meter.",
  },
  {
    id: "serial", title: "Confirm Mega serial and sensors",
    detail: <>
      <p>With the Mega, battery sensing and DHT22 powered from their verified rails, open a USB device monitor at 115200 baud with LF line endings. Let the startup sequence finish, then send <code>motor:stop</code>. Look for <code>stop</code> and <code>ACK</code> on separate lines. Check <code>read:battery</code> against a meter and confirm <code>read:dht</code> returns humidity and temperature.</p>
      <p>If you see <code>BATTERY_LOW</code> while testing on USB alone, check whether the divider feed was left unpowered. Restore a verified sense feed with the motor supply isolated, then reset and retry.</p>
    </>,
    verify: "Stop, battery and DHT commands returned the expected replies.",
  },
  {
    id: "camera-lights", title: "Check the camera mount and LED strips",
    detail: <>
      <p>For this stage, keep the motor supply isolated. Bring up the verified servo and LED rails in the order required by the parts. If the strips have their own supply, power them before the Mega drives their data lines. Send <code>servo:cam_yaw:90</code> and <code>servo:cam_pitch:90</code>. Fit the centered horns with power removed, then test small movements to either side of center.</p>
      <p>Use a low RGB value to check each strip independently, such as <code>lights:front:20:0:0</code> and <code>lights:back:20:0:0</code>. Confirm that each command lights the intended end and that both rails remain stable.</p>
    </>,
    verify: "Both camera axes and each LED strip respond independently.",
  },
  {
    id: "pi", title: "Verify video and telemetry on the Pi",
    detail: <>
      <p>Close the serial monitor so the Pi app has exclusive access to the Mega. Confirm the serial device path and run <code>python3 main.py</code> in a graphical session. Check the live image and allow the app to complete its first battery and DHT poll.</p>
      <p>If video stops after a few seconds, recheck the exact battery and DHT replies in the monitor. The published app waits for both formatted replies in its camera loop.</p>
    </>,
    verify: "The camera window stays live and displays battery, temperature and humidity.",
  },
  {
    id: "tracks", title: "Test the tracks and stopping",
    detail: <>
      <p>With all tracks raised and the physical power disconnect within reach, enable the verified motor supply. Select the lowest speed preset (<kbd>1</kbd>), briefly press <kbd>W</kbd>, then release it. Check direction and stopping on each track before trying reverse and turns.</p>
      <p>If one track runs backwards, switch off power and trace its labeled lead pair and driver terminal assignments before correcting its polarity. The published firmware has no command-loss watchdog. Check stopping on release and use the physical disconnect for a stop independent of the Pi.</p>
    </>,
    verify: "The tracks move as expected and stop on release in the raised test.",
  },
]
