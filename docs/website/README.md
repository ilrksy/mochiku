# Mochiku website

This optional static landing page runs independently of the Android build.
Open `docs/website/index.html` directly or run the following from the repository root.

```sh
python3 -m http.server 8080 --directory docs/website --bind 127.0.0.1
```

Visit http://127.0.0.1:8080. No package installation or deployment is required.
When served over HTTP, the page checks the latest public GitHub release for APK names.
Local previews use the latest release links without an API request.

## Interaction checks

- Pause and resume the petals and the canvas hair layer with the control on the illustration.
- Scroll through the six features, use the arrow controls or swipe horizontally. Check the skip link.
- Enable reduced motion to turn off animation and use manual slide controls.
- Verify the Android build selector updates the filename and download link.

## Assets

The AI-generated reader illustration has a separate, procedurally drawn hair layer in
`hair.js`. The app icon and demo screenshots come from the existing
[Mochiku website](https://mochiku.fif4302.workers.dev/). DM Sans and Bodoni Moda
are distributed with their respective OFL licenses.
