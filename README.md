# Gravis Docs

Gravis is a modular tracked robot designed by Dimitar Bezhanovski. This repository contains the project showcase, build guide, and downloadable part catalog.

[Live showcase](https://dimitarbez.github.io/GravisDocs/) · [Build guide](https://dimitarbez.github.io/GravisDocs/guide/architecture/) · [3D model catalog](https://dimitarbez.github.io/GravisDocs/models/)

![Gravis prototype with four track modules, a stacked chassis, and an articulated arm](src/images/IMG_20221216_152744_1.jpg)

## Build the robot

The guide covers parts and assembly, Arduino Mega 2560 wiring and firmware, Raspberry Pi setup, first startup, controls, and telemetry. It includes a selectable pin map and example serial replies. The model catalog has 56 STL previews and includes SolidWorks files and archived G-code.

| Repository | Role |
| --- | --- |
| [GravisRaspberry](https://github.com/dimitarbez/GravisRaspberry/tree/5bb92c5bd1cd16d4dee05b645d991e311c429a09) | Raspberry Pi keyboard, camera, serial, and telemetry application |
| [GravisMicrocontroller](https://github.com/dimitarbez/GravisMicrocontroller/tree/cc475d8a548b538505a3534c8f260950063db27f) | Arduino Mega firmware for the motors, servos, lights, and sensors |

Check the [wiring guide](https://dimitarbez.github.io/GravisDocs/guide/wiring/) for differences between the original schematic and the published firmware, and for power and component ratings to verify on the physical build.

## Develop the site

Use Node.js 22.13 or newer in the 22.x line and npm. The site uses React, TypeScript, Vite, Tailwind CSS, and Three.js.

```sh
git clone https://github.com/dimitarbez/GravisDocs.git
cd GravisDocs
npm ci
npm run dev
```

Open the Vite URL under `/GravisDocs/`. Guide chapters live in `src/guide/`. The model catalog is in `src/models/catalog.json`, with downloads in `public/models/`.

```sh
npm run typecheck
npm run build
npm run preview
```

The production build renders the showcase, each guide chapter, and the catalog to HTML, generates the sitemap and legacy redirects, and verifies the shipped model assets. Existing hash links such as `#/guide/wiring` and `#/models?part=level-0-front` still resolve.

## Contribute

Report broken links, incorrect pin assignments, or missing model files through [GitHub Issues](https://github.com/dimitarbez/GravisDocs/issues/new/choose). See the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md), and [private security reporting instructions](SECURITY.md).

## Publish

After review and a successful build of `main`, test the production preview. Run `npm run deploy` to publish that `dist` directory to `gh-pages`. GitHub Pages serves the root of that branch. Check the deployment status and open the live guide and model links before closing a release.

## License and credits

The [MIT license](LICENSE) covers the GravisDocs website code only. Build guide text, branding, photography, schematic, CAD and STL models, and G-code retain their existing rights. Contact the [maintainer](https://github.com/dimitarbez) about reusing those materials.

Third-party notices are included for [shadcn/ui](public/licenses/shadcn-ui.txt) and the [Space Grotesk typeface](public/licenses/space-grotesk.txt). The Pi application and Mega firmware are maintained in their own repositories, which carry their own licensing information.
