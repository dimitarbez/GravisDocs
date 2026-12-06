export const devices = [
  {
    id: "usb", title: "Raspberry Pi", label: "USB serial", detail: "Connect the Pi’s USB host port to the Mega’s USB serial interface with a data cable. The Pi opens the resulting device at 115200 baud.",
    pins: [["USB host", "Mega USB", "Serial data, 115200 baud"]],
  },
  {
    id: "front-motors", title: "Front motor driver", label: "D11, D12 · D30–36", detail: "The front L298N uses the constructor order ENA, IN1, IN2, ENB, IN3, IN4.",
    pins: [["ENA", "D11", "Channel A PWM"], ["IN1", "D30", "Channel A direction"], ["IN2", "D32", "Channel A direction"], ["ENB", "D12", "Channel B PWM"], ["IN3", "D34", "Channel B direction"], ["IN4", "D36", "Channel B direction"]],
  },
  {
    id: "rear-motors", title: "Rear motor driver", label: "D9, D10 · D31–37", detail: "The rear constructor swaps the named enable constants and reverses each direction pair. Match these rows to the driver’s terminals and check physical polarity with the tracks lifted.",
    pins: [["ENA", "D10", "Channel A PWM"], ["IN1", "D33", "Channel A direction"], ["IN2", "D31", "Channel A direction"], ["ENB", "D9", "Channel B PWM"], ["IN3", "D37", "Channel B direction"], ["IN4", "D35", "Channel B direction"]],
  },
  {
    id: "servos", title: "Camera servos", label: "D2 · D3", detail: "The Mega sends pan and tilt control signals. Verify the servos’ supply, connector pinout, and safe travel before powering them.",
    pins: [["Yaw signal", "D2", "Camera pan"], ["Pitch signal", "D3", "Camera tilt"]],
  },
  {
    id: "leds", title: "LED strips", label: "D8 · D7", detail: "Connect data to the input end of each strip. The firmware defaults to 20 pixels per strip, GRB order, at 800 kHz. Check the actual strips and supply current.",
    pins: [["Front data", "D8", "Front NeoPixel strip"], ["Rear data", "D7", "Rear NeoPixel strip"]],
  },
  {
    id: "dht22", title: "DHT22", label: "D25", detail: "Confirm the pin order and whether the sensor module already has a data pull-up. The firmware initializes the sensor as DHT22.",
    pins: [["Data", "D25", "Humidity and temperature"]],
  },
  {
    id: "battery", title: "Battery sensing", label: "A15", detail: "A15 reads the divider midpoint. The code assumes a 5 V ADC reference, 20 kΩ above the tap and 10 kΩ below it. Verify the divider and measure the tap before connecting it.",
    pins: [["Divider midpoint", "A15", "Analog voltage sense"]],
  },
] as const
