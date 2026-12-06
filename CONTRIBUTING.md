# Contributing to Gravis Docs

Corrections to the build guide, accessibility improvements, and fixes to the model catalog are welcome. Use [GitHub Issues](https://github.com/dimitarbez/GravisDocs/issues/new/choose) for problems in the site or its documentation. Use the relevant [Pi](https://github.com/dimitarbez/GravisRaspberry) or [Mega](https://github.com/dimitarbez/GravisMicrocontroller) repository for fixes to the robot software itself.

## Submit a change

1. Fork the repository and branch from `main`.
2. Follow the [local setup](README.md#develop-the-site). Run `npm run typecheck` and `npm run build` before opening a pull request.
3. Include the affected page or file, the reason for the change, and how you verified it. For visual changes, include desktop and phone screenshots where relevant.

For wiring or serial corrections, link to the exact source revision and say which behavior you verified on the hardware. For model changes, update the catalog alongside the file, preserve its filename case, and confirm the preview and download. Include the provenance and redistribution terms for any new photo, drawing, or model.

Please follow the [code of conduct](CODE_OF_CONDUCT.md). Use the [security policy](SECURITY.md) for private vulnerability reports.
