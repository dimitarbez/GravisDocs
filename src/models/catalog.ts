import paths from "./catalog.json"

function partTitle(filename: string) {
  return filename
    .replace(/\.(gcode|stl|sldprt)$/i, "")
    .replace(/\.stp$/i, "")
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/\blevel(\d)/i, "Level $1")
    .replace(/\bpantilt/i, "Pan/tilt")
    .replace(/\bRPi4/i, "Raspberry Pi 4")
    .replace(/\bOled/i, "OLED")
    .replace(/\bRPLidar/i, "RPLiDAR")
    .replace(/(^| )([a-z])/g, (_, space: string, char: string) => space + char.toUpperCase())
}

export function assetUrl(path: string) {
  return import.meta.env.BASE_URL + path.split("/").map(encodeURIComponent).join("/")
}

export const catalogGroups = Object.entries(paths).map(([title, files]) => ({
  title,
  parts: files.map(path => {
    const filename = path.split("/").at(-1)!
    const name = partTitle(filename)
    const format = filename.split(".").at(-1)!.toUpperCase()
    return {
      id: name.toLowerCase().replace(/[^a-z\d]+/g, "-").replace(/^-|-$/g, ""),
      name,
      path,
      filename,
      format,
      url: assetUrl(path),
    }
  }),
}))

export const parts = catalogGroups.flatMap(group => group.parts)
export const stlParts = parts.filter(part => part.format === "STL")
export const defaultPart = stlParts.find(part => part.id === "level-0-front")!
