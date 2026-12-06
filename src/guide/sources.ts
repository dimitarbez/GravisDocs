export const raspberryRepo = "https://github.com/dimitarbez/GravisRaspberry"
export const firmwareRepo = "https://github.com/dimitarbez/GravisMicrocontroller"
export const raspberryRevision = "5bb92c5bd1cd16d4dee05b645d991e311c429a09"
export const firmwareRevision = "cc475d8a548b538505a3534c8f260950063db27f"

export const source = {
  pi: `${raspberryRepo}/blob/${raspberryRevision}/main.py`,
  requirements: `${raspberryRepo}/blob/${raspberryRevision}/requirements.txt`,
  mega: `${firmwareRepo}/blob/${firmwareRevision}/src/main.cpp`,
  board: `${firmwareRepo}/blob/${firmwareRevision}/platformio.ini`,
  driver: `${firmwareRepo}/blob/${firmwareRevision}/lib/L298N_ArduinoMega/L298N_ArduinoMega.cpp`,
  lights: `${firmwareRepo}/blob/${firmwareRevision}/lib/Lighting/src/Lighting.cpp`,
  pixels: `${firmwareRepo}/blob/${firmwareRevision}/lib/Lighting/src/Lighting.h`,
  servo: `${firmwareRepo}/blob/${firmwareRevision}/lib/CustomServo/src/CustomServo.cpp`,
  camera: "https://www.raspberrypi.com/documentation/accessories/camera-software.html",
  platformio: "https://docs.platformio.org/en/stable/quickstart.html",
}
