export type WiringLayer = "signals" | "power"

export type Wire = readonly [
  id: string,
  terminal: string,
  connection: string,
  purpose: string,
  detail: string,
]

type DeviceLayer = { label: string; detail: string; wires: readonly Wire[] }

type WiringDevice = {
  id: string
  title: string
  flow: "from-mega" | "to-mega" | "both"
  layers: Record<WiringLayer, DeviceLayer>
}

const driverTerminals = [
  ["ENA", "Channel A PWM", "If the module has an enable jumper tying ENA high, remove it before connecting the Mega’s PWM output."],
  ["IN1", "Channel A direction", "This input and IN2 set the polarity across OUT1 and OUT2."],
  ["IN2", "Channel A direction", "Route this to IN2 on the same driver. Test motor polarity with the tracks lifted."],
  ["ENB", "Channel B PWM", "If the module has an enable jumper tying ENB high, remove it before connecting the Mega’s PWM output."],
  ["IN3", "Channel B direction", "This input and IN4 set the polarity across OUT3 and OUT4."],
  ["IN4", "Channel B direction", "Route this to IN4 on the same driver. Test motor polarity with the tracks lifted."],
]

function driverLayer(pins: readonly [string, string, string, string, string, string], detail: string): DeviceLayer {
  return {
    label: `${pins[0]} / ${pins[3]} PWM`,
    detail,
    wires: driverTerminals.map(([terminal, purpose, note], index) => [terminal.toLowerCase(), terminal, pins[index], purpose, note]),
  }
}

const driverPower: DeviceLayer = {
  label: "Motor supply, return, outputs",
  detail: "A dual-channel L298N module drives two motors. Check the exact board’s power terminal labels, regulator jumper, current limits and cooling against the measured motor load.",
  wires: [
    ["motor-supply", "VS / motor supply", "Protected motor supply +", "Motor rail", "Use the voltage range marked for the module and motors. Check the maximum charged pack voltage and the driver’s voltage drop under load."],
    ["ground", "GND", "Power return + Mega GND", "Common reference", "Return motor current to the supply. Give the control signals a shared ground reference without routing motor current through the Mega."],
    ["logic", "Logic supply / 5V", "Module-specific", "Logic rail", "The 5V terminal may be an input or an output depending on the regulator jumper and module. Identify its mode before wiring, and keep independent regulated outputs isolated from one another."],
    ["out-a", "OUT1 / OUT2", "Channel A motor leads", "H-bridge output", "Connect both leads of the channel A motor to this pair. Confirm its physical side and polarity with the tracks raised."],
    ["out-b", "OUT3 / OUT4", "Channel B motor leads", "H-bridge output", "Connect both leads of the channel B motor to this pair. Confirm its physical side and polarity with the tracks raised."],
  ],
}

export const devices: readonly WiringDevice[] = [
  {
    id: "usb", title: "Raspberry Pi", flow: "both",
    layers: {
      signals: {
        label: "USB serial · 115200 baud",
        detail: "Run a data-capable USB cable from a Pi host port to the Mega’s USB serial interface. The Pi sends newline-terminated commands and reads replies on the same connection.",
        wires: [
          ["usb-data", "Pi USB host", "Mega USB", "Bidirectional serial", "The published Pi app opens /dev/ttyUSB0 at 115200 baud. Use the device reported on your Pi, which may instead be /dev/ttyACM0 or a stable /dev/serial/by-id/ path."],
        ],
      },
      power: {
        label: "Pi supply and USB VBUS",
        detail: "Power the Pi through the input specified for its board. The Pi 4 uses USB-C. Check the Mega’s USB and external power arrangement before combining supplies.",
        wires: [
          ["pi-supply", "Pi power input", "Pi-rated supply", "Pi power", "Match the supply to your Pi model. The official Pi 4 USB-C supply delivers 5.1 V at 3 A. Check the power connector and voltage at the board with attached USB devices under load."],
          ["usb-vbus", "Mega USB VBUS", "Pi USB port", "USB supply", "USB can power the Mega during the bench test. Keep motor and peripheral loads on their own verified supply branches and check for backfeed before adding another Mega power source."],
        ],
      },
    },
  },
  {
    id: "front-motors", title: "Front motor driver", flow: "from-mega",
    layers: {
      signals: driverLayer(
        ["D11", "D30", "D32", "D12", "D34", "D36"],
        "Use the front L298N terminal labels in the constructor order ENA, IN1, IN2, ENB, IN3, IN4.",
      ),
      power: driverPower,
    },
  },
  {
    id: "rear-motors", title: "Rear motor driver", flow: "from-mega",
    layers: {
      signals: driverLayer(
        ["D10", "D33", "D31", "D9", "D37", "D35"],
        "The rear L298N constructor swaps the named enable constants and reverses the order of both direction pairs. Match this table to the module terminals.",
      ),
      power: driverPower,
    },
  },
  {
    id: "servos", title: "Camera servos", flow: "from-mega",
    layers: {
      signals: {
        label: "D2 yaw · D3 pitch",
        detail: "Yaw pans the camera and pitch tilts it. Keep the camera ribbon clear of the joints and fit the horns after centering both servos.",
        wires: [
          ["yaw", "Yaw signal", "D2", "Camera pan", "Start near the firmware’s 90° center and check the physical travel in small increments with the bracket unloaded."],
          ["pitch", "Pitch signal", "D3", "Camera tilt", "Start near 90°. Stop before the bracket binds or pulls on the camera ribbon. Determine the usable range on your assembled mount."],
        ],
      },
      power: {
        label: "Servo rail and return",
        detail: "The signal pins carry control pulses. Use a regulated servo supply matched to the actual servos, with enough current for both to move together.",
        wires: [
          ["servo-rail", "Both servos V+", "Servo-rated regulator +", "Servo supply", "Match the connector by pinout, even if its wire colors look familiar. Check the voltage at the servos under load."],
          ["ground", "Both servos GND", "Servo return + Mega GND", "Common reference", "Keep the return with each servo’s supply. Share the ground reference with the Mega so the control pulses have a defined level."],
        ],
      },
    },
  },
  {
    id: "leds", title: "LED strips", flow: "from-mega",
    layers: {
      signals: {
        label: "D8 front · D7 rear",
        detail: "The published lighting library defaults to 20 NeoPixels per strip in GRB order at 800 kHz. Use each strip’s data-input end.",
        wires: [
          ["front-data", "Front strip DIN", "D8", "Front pixels", "Follow the arrows from DIN towards the remaining pixels. Confirm the input level. Adafruit recommends a 300–500 Ω series resistor near the first pixel for typical NeoPixel wiring."],
          ["rear-data", "Rear strip DIN", "D7", "Rear pixels", "Run a separate data lead for the rear strip. Verify its markings and data direction before powering it."],
        ],
      },
      power: {
        label: "Strip rail and return",
        detail: "Size the LED branch for the actual strip voltage and pixel count, including both strips at their brightest intended setting.",
        wires: [
          ["led-rail", "Both strips V+", "Strip-rated regulator +", "LED supply", "Check the strip voltage. With a separate supply, bring up the strip rail before sending data so the data line does not feed an unpowered strip. Check for dim pixels or unstable color under load."],
          ["ground", "Both strips GND", "LED return + Mega GND", "Common reference", "Share a ground reference with the Mega. The strip supply carries the pixel current."],
        ],
      },
    },
  },
  {
    id: "dht22", title: "DHT22", flow: "both",
    layers: {
      signals: {
        label: "D25 data",
        detail: "The Mega and DHT22 share one bidirectional data line. Inspect the actual sensor or breakout for its pin labels and pull-up.",
        wires: [
          ["data", "DATA / SIG", "D25", "Humidity and temperature", "For a bare sensor, use the datasheet’s pin order and the specified pull-up to VCC. A 10 kΩ pull-up is typical for the bare DHT22. Many three-pin breakouts include one."],
        ],
      },
      power: {
        label: "VCC, GND and pull-up",
        detail: "Verify the module’s VCC rating and pin order. A bare four-pin DHT22 also has an unused pin.",
        wires: [
          ["vcc", "VCC", "Verified sensor supply", "Sensor power", "Use a rail within the marked sensor rating. Match the data pull-up voltage to that rail."],
          ["ground", "GND", "Mega GND", "Common reference", "Keep the sensor ground with its signal. Route the small-signal harness away from the motor leads."],
          ["pull-up", "DATA pull-up", "Sensor VCC", "Data idle level", "Fit the specified resistor between DATA and VCC where the module does not already provide it."],
        ],
      },
    },
  },
  {
    id: "battery", title: "Battery sensing", flow: "to-mega",
    layers: {
      signals: {
        label: "A15 analog sense",
        detail: "The Mega reads the divider midpoint on A15. The firmware assumes a 5 V ADC reference and a 3:1 conversion from pack voltage to ADC voltage.",
        wires: [
          ["adc", "Divider midpoint", "A15", "Analog voltage", "Measure the midpoint relative to Mega GND before fitting the A15 lead. Verify the voltage stays inside the input range at maximum charge and consider what happens when the Mega is unpowered."],
        ],
      },
      power: {
        label: "Divider feed and return",
        detail: "These resistor positions describe the published conversion assumptions. Verify resistor values, input protection and the actual pack voltage independently.",
        wires: [
          ["high-side", "Top resistor · 20 kΩ", "Pack sense + to midpoint", "High side of divider", "The code assumes 20 kΩ between the sensed pack positive and the midpoint. Pack positive belongs upstream of the resistor, never on A15."],
          ["low-side", "Bottom resistor · 10 kΩ", "Midpoint to common GND", "Low side of divider", "The code assumes 10 kΩ between the midpoint and the shared ground. Measure from the same ground point the Mega uses."],
          ["tap", "Divider midpoint", "A15", "Sense lead", "With the A15 lead disconnected, compare the measured midpoint with one third of the measured pack voltage before connecting the input."],
        ],
      },
    },
  },
]
