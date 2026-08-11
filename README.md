# Maximum The Ultimate Booth

SolidJS + TailwindCSS photobooth flow: Home → Countdown → Review.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (defaults to http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Structure

```
index.html              entry HTML, loads Google Fonts + Material Symbols
src/index.jsx            mounts <Photobooth /> into #root
src/Photobooth.jsx        the whole app: state machine + Home/Capture/Review views
src/index.css             Tailwind directives + Material Symbols base styles
tailwind.config.js
postcss.config.js
vite.config.js
```

## Wiring up a real camera

`CaptureView` in `src/Photobooth.jsx` has a placeholder where the live feed
would go. Replace it with a `<video>` element driven by `getUserMedia` when
you're ready to connect an actual webcam:

```js
const [stream, setStream] = createSignal(null);
onMount(async () => {
  const s = await navigator.mediaDevices.getUserMedia({ video: true });
  setStream(s);
});
```
