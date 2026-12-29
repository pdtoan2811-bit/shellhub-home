# ShellHub homepage

Plain HTML, CSS and JavaScript. No framework, nothing to install.

## Deploy on Vercel
Import the repo and press Deploy. `vercel.json` already sets the build (`node build.mjs`) and the output folder (`dist`).

## Sign-ups: read before launch
The waitlist form is a **Shopify customer form** (`/contact`). It saves emails only when the page is served by the Shopify store at shellhub.ai.
On Vercel it shows "Preview only: nothing was saved". Connect it to a real endpoint before sending visitors to a Vercel address (`app.js`, "sign up").

## Files
- `index.html`, `styles.css`, `app.js`: the page
- `data.js`: blueprints and APIs, one entry each
- `glass.js`: the glass pictures and small example screens
- `assets/stage.js`: the hero hologram, built from `_src/stage.js` with `_src/build.sh` (needs three and esbuild)
- `_render/`: Blender scripts for the glass pictures
- `assets/film/credits.txt`: footage credits (Pexels)

## Run it locally
`node build.mjs && npx serve dist`
