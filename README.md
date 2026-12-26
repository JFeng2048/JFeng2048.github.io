# OTHERWHERE · Issue Nº 2048

> A periodical from the far side of the afternoon — 来自午后彼岸的期刊

A surrealist 3D digital magazine built with [Three.js](https://threejs.org) and [Vite](https://vitejs.dev).
Scrolling flies the camera through one continuous dream world; each spread of the magazine is a
"station" in that world: a door that opens onto night, a museum of objects that refuse to fall,
melting clocks, a room where it rains indoors (with a painting that recursively contains itself),
a shy pixel-cursor monument haunted by browser ghosts, a floating castle, and a tower of back issues.

Edited by **[JFeng2048](https://github.com/JFeng2048)**.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve the production build
```

## Structure

- `index.html` — the editorial content (all text lives here)
- `src/main.js` — renderer, scroll → camera rail, interaction (raycast hover / click)
- `src/ui.js` — DOM chrome: cursor, label cards, contents, oracle, folio
- `src/world/*.js` — one module per spread; each exports `build(ctx)` → `{ group, update(t, dt) }`
- `src/style.css` — paper, typography and layout

## Deploy

Every push to `main` is built and published to GitHub Pages by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions**.
