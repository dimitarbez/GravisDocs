# Gravis Docs

The [Gravis showcase and build guide](https://dimitarbez.github.io/GravisDocs/) covers the tracked robot, its published Pi and Mega software, and the downloadable CAD assets.

## Local development

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the Vite URL under `/GravisDocs/`. The app uses hash routes, including `#/guide/wiring` and `#/models?part=level-0-front`.

## Build and publish

```sh
npm run typecheck
npm run build
npm run preview
```

The build verifies every file in the model catalog against the public and built asset directories. It also writes redirects for the previous documentation paths. After testing the production preview, push the source to `main` and run `npm run deploy` to publish the tested `dist` directory to `gh-pages`. GitHub Pages serves the root of that branch.
