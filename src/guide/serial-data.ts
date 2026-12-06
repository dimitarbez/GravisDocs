export type CommandGroup = "Drive" | "Camera" | "Lighting" | "Telemetry" | "Unsupported"

export type CommandExample = {
  id: string
  group: CommandGroup
  key: string
  action: string
  tx: string[]
  rx: string[]
  note?: string
}

const drive = [
  ["forward", "W", "Forward"],
  ["backward", "S", "Reverse"],
  ["left", "A", "Turn left"],
  ["right", "D", "Turn right"],
  ["stop", "Any key release", "Stop the tracks"],
].map<CommandExample>(([id, key, action]) => ({
  id, group: "Drive", key, action, tx: [`motor:${id}`], rx: [id, "ACK"],
}))

const speeds = [50, 100, 150, 200, 255].map<CommandExample>((speed, index) => ({
  id: `speed-${speed}`,
  group: "Drive",
  key: String(index + 1),
  action: `Set PWM to ${speed}`,
  tx: [`motor:speed:${speed}`],
  rx: [`speed:${speed}`, "ACK"],
  note: "Sets both channels on both drivers. Drive direction is a separate command.",
}))

const camera = [
  ["arrow-left", "←", "Pan left", 100, 90],
  ["arrow-right", "→", "Pan right", 80, 90],
  ["arrow-up", "↑", "Tilt up", 90, 80],
  ["arrow-down", "↓", "Tilt down", 90, 100],
].map<CommandExample>(([id, key, action, yaw, pitch]) => ({
  id: String(id),
  group: "Camera",
  key: String(key),
  action: String(action),
  tx: [`servo:cam_yaw:${yaw}`, `servo:cam_pitch:${pitch}`],
  rx: ["cam_yaw", Number(yaw).toFixed(2), "ACK", "cam_pitch", Number(pitch).toFixed(2), "ACK"],
  note: "Example from 90° yaw and pitch. The Pi sends both axes and clamps each angle to 0–180°.",
}))

const animations = [
  ["blink_left", "B", "Left indicator"],
  ["blink_right", "N", "Right indicator"],
  ["police", "M", "Red and blue animation"],
  ["blink_all", "V", "Hazard lights"],
  ["off", "X", "Turn animation off"],
].map<CommandExample>(([id, key, action]) => ({
  id, group: "Lighting", key, action,
  tx: [`lights:animation:${id}`],
  rx: [`lights:animation:${id}`],
  note: "The lighting handler echoes the full command.",
}))

const unsupported = [
  ["hard-left", "Z", "Hard left", "motor:hard_left", "hard_left"],
  ["hard-right", "C", "Hard right", "motor:hard_right", "hard_right"],
  ["arm-up", "P", "Raise arm", "servo:armheight:150", "armheight", "150.00"],
  ["arm-down", "O", "Lower arm", "servo:armheight:90", "armheight", "90.00"],
  ["wave", "K", "Wave animation", "lights:animation:wave", "lights:animation:wave"],
].map<CommandExample>(([id, key, action, tx, ...rx]) => ({
  id, group: "Unsupported", key, action, tx: [tx], rx,
  note: "The published firmware echoes this input and has no matching action.",
}))

export const commands: CommandExample[] = [
  ...drive,
  ...speeds,
  ...camera,
  ...animations,
  {
    id: "lights-on", group: "Lighting", key: "L", action: "Turn lights on",
    tx: ["lights:front:255:255:255", "lights:back:255:0:0"],
    rx: ["lights:front:255:255:255", "lights:back:255:0:0"],
  },
  {
    id: "lights-off", group: "Lighting", key: "L again", action: "Turn lights off",
    tx: ["lights:front:0:0:0", "lights:back:0:0:0"],
    rx: ["lights:front:0:0:0", "lights:back:0:0:0"],
  },
  {
    id: "solid-lights", group: "Lighting", key: "Serial monitor", action: "Set both strips",
    tx: ["lights:all:32:64:128"], rx: ["lights:all:32:64:128"],
    note: "Firmware accepts the all-strip command through a serial monitor.",
  },
  {
    id: "battery", group: "Telemetry", key: "Pi polling", action: "Read battery voltage",
    tx: ["read:battery"], rx: ["4.00", "Battery Voltage: 12.00"],
    note: "The first line is ADC pin voltage. The Pi uses the labeled pack estimate.",
  },
  {
    id: "dht", group: "Telemetry", key: "Pi polling", action: "Read humidity and temperature",
    tx: ["read:dht"], rx: ["humidity:45.20%|temperature:22.30c"],
    note: "Humidity is a percentage and temperature is Celsius. A failed read returns: Failed to read from DHT sensor!",
  },
  ...unsupported,
]

export const commandGroups: CommandGroup[] = ["Drive", "Camera", "Lighting", "Telemetry", "Unsupported"]
