# Fullscreen test

Vite + React pages for testing "fill the screen, never scroll" layouts on iOS and Android.
Each test route sizes a box a different way (`100%`, `100vh`, `svh`, `lvh`, `dvh`,
`position: fixed`, `-webkit-fill-available`, JS `innerHeight`). A debug panel shows live
viewport numbers, safe-area insets, what each CSS unit resolves to, and whether the page scrolled.

- `debug` button toggles the panel (remembered across pages)
- `Copy` copies a JSON snapshot to the clipboard
- `?scroll` on a test route (e.g. `#/vh?scroll`) unlocks scrolling so you can see what overflows
- Add to Home Screen to test standalone / fullscreen display mode (`public/manifest.webmanifest`)

Routes are hash-based (`#/dvh`) so static hosting needs no rewrite rules. Per-test sizing lives in
`src/styles.css` under `html[data-test='…']`; add a test there and in `src/tests.ts`.

## Develop

```sh
npm install
npm run dev        # serves on your LAN too; open the Network URL on your phone
npm run typecheck
npm run build      # outputs dist/
```

For DOM inspection on iOS, turn on Settings → Safari → Advanced → Web Inspector and use
Safari → Develop on the Mac.

## Deploy

- **GitHub Pages:** `.github/workflows/deploy.yml` builds and deploys on every push to `main`
  (repo Settings → Pages → Source: GitHub Actions)
- **Cloudflare Pages:** build command `npm run build`, output directory `dist`
