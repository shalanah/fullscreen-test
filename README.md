# Fullscreen test

Static pages for testing "fill the screen, never scroll" layouts on iOS and Android.
Each page under `tests/` sizes a box a different way (`100%`, `100vh`, `svh`, `lvh`, `dvh`,
`position: fixed`, `-webkit-fill-available`, JS `innerHeight`). A debug panel shows live
viewport numbers, safe-area insets, what each CSS unit resolves to, and whether the page scrolled.

- `debug` button toggles the panel (remembered across pages)
- `Copy` copies a JSON snapshot to the clipboard
- `?scroll` on a test URL unlocks scrolling so you can see what overflows
- Add to Home Screen to test standalone / fullscreen display mode (`manifest.webmanifest`)

## Run locally

```sh
python3 -m http.server 8000
```

Open `http://<your-mac-ip>:8000` on a phone on the same network. For DOM inspection on iOS, turn on
Settings → Safari → Advanced → Web Inspector and use Safari → Develop on the Mac.

## Deploy

No build step. Serve the repo root.

- **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / `/ (root)`
- **Cloudflare Pages:** no build command, output directory `/`
