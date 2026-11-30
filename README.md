<p align="center">
  <img src="public/logo/folio-logo.svg" alt="The Antiquarian Folio" width="420" />
</p>

A private digital library with a realistic 3D page-turning reader. Read the curated illustrated editions, your own PDFs, or comics.

## Features

- 3D page-turn reader with single-page and spread layouts
- Full screen mode, a reading progress bar, and pages that fit your screen
- Upload PDFs and comic book archives (`.cbz`) with a custom cover
- Bookmarks, favourites and reading history
- Light and dark themes, five reader backgrounds and selectable paper textures
- Firebase sign-in, or a guest mode that saves to your browser

## Getting started

```bash
bun install        # or: npm install --legacy-peer-deps
bun dev            # http://localhost:3000
```

Other scripts: `bun run build`, `bun run preview`, `bun run lint`.

## Reader shortcuts

| Key | Action |
| --- | --- |
| ← / → | Previous / next page |
| F | Toggle full screen |
| Esc | Close panels / exit full screen |

## Uploads

- **PDF** – up to 50 MB
- **CBZ** – up to 300 MB; pages are read in file-name order

Files are stored on your device, and also in Firebase Storage when you're signed in. If you use Firebase, deploy the updated `firestore.rules` so CBZ books can be saved.

## Tech

React 19 · Vite · Tailwind CSS v4 · Firebase · StPageFlip · PDF.js · fflate
