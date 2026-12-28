# THE LAST BELL

A lightweight first-person psychological horror vertical slice built with Three.js and Vite.

## Features
- First-person movement and mouse look
- Mobile virtual joystick and touch look controls
- Flashlight with battery drain
- Interactable key and warning note
- Locked principal's office door and a short ending
- Timed bell and ghost appearance events
- Indonesian / English UI toggle
- Lightweight procedural 3D school corridor (no large model downloads required)

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- A modern browser with WebGL support

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages
1. Create a GitHub repository named `the-last-bell`.
2. Push this project to the repository.
3. In `vite.config.js`, set `base` to `'/the-last-bell/'` (the included config already does this).
4. Go to **Settings → Pages** and select **GitHub Actions** as the build source.
5. Add the workflow below at `.github/workflows/deploy.yml`.
6. Push to `main`; GitHub Actions will build and publish the game.

If the repository name differs, update `base` in `vite.config.js` to match the repository path.

## Controls
### PC
- WASD / Arrow keys: move
- Mouse: look around
- E: interact
- F: toggle flashlight
- Shift: run
- Esc: pause

### Mobile
- Left virtual stick: move
- Drag the right side of the screen: look
- ☼: flashlight
- E: interact
- RUN: sprint

## Notes
This is a playable prototype / vertical slice, not a finished commercial game. The school is built from procedural primitives so the repository works immediately without downloading copyrighted assets. Replace or extend the placeholder geometry, sounds, and ghost model with original licensed assets as the project grows.


## Cinematic title menu (v0.2.0)
- In-engine real-time 3D school corridor background with subtle camera drift
- Right-aligned vertical title menu and deep-red selected state
- Bilingual menu labels and descriptions (Indonesian / English)
- Options modal with music volume and look sensitivity
- Credits, load-game placeholder, and quit information panels
- Procedurally synthesized dark orchestral-style ambient pad (original audio)
