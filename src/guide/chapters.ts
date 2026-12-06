export const chapters = [
  {
    id: "architecture", title: "Architecture",
    intro: "A Raspberry Pi handles the camera and operator input. An Arduino Mega 2560 drives the chassis and reads the sensors.",
    sections: [["system-overview", "System overview"], ["published-baseline", "Published baseline"]],
  },
  {
    id: "assembly", title: "Parts & assembly",
    intro: "Dry-fit the printed levels, tracked drive and mounts before installing the electronics.",
    sections: [["parts-list", "Parts list"], ["assembly-order", "Assembly order"]],
  },
  {
    id: "wiring", title: "Wiring",
    intro: "Select a connection to see the Mega pins used by the published firmware.",
    sections: [["pin-map", "Pin map"], ["prototype-schematic", "Prototype schematic"], ["power-checks", "Power checks"]],
  },
  {
    id: "firmware", title: "Firmware upload",
    intro: "Build and flash the Arduino Mega 2560 project with PlatformIO.",
    sections: [["build-upload", "Build & upload"], ["serial-check", "Serial check"]],
  },
  {
    id: "raspberry-pi", title: "Raspberry Pi setup",
    intro: "Run the published Python app with a compatible camera, desktop session and USB serial connection.",
    sections: [["python-camera", "Python & camera"], ["serial-device", "Find the serial device"], ["lidar", "Optional LiDAR"]],
  },
  {
    id: "startup", title: "First startup",
    intro: "Check serial replies, then test the camera and drive with the tracks lifted.",
    sections: [["preflight", "Preflight"], ["bring-up", "Bring-up sequence"]],
  },
  {
    id: "controls", title: "Keyboard controls",
    intro: "Select a key or command to trace what the Pi sends and how the firmware replies. The examples run in the browser.",
    sections: [["command-explorer", "Serial command explorer"], ["control-behavior", "Control behavior"]],
  },
  {
    id: "telemetry", title: "Telemetry",
    intro: "The Pi requests battery voltage, humidity and temperature for its live camera overlay.",
    sections: [["serial-replies", "Serial replies"], ["low-battery", "Low-battery behavior"]],
  },
  {
    id: "troubleshooting", title: "Troubleshooting",
    intro: "Isolate the failing link between the Pi, Mega and connected hardware.",
    sections: [["common-issues", "Common issues"]],
  },
] as const

export function chapterUrl(id: string, section?: string) {
  return `/guide/${id}/${section ? `#${section}` : ""}`
}
