# franck-bazoge-coville.github.io

Personal portfolio. Next.js static export, plain CSS, no animation libraries. Playful "marker" style: Bagel Fat One + DM Sans, hand-drawn SVG doodles (`components/Doodles.js`, `components/Rocket.js`).

- `npm run dev`: local development at http://localhost:3000
- `npm run build`: static site in `out/`
- Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Structure: `lib/projects.js` lists the projects (index table + section title bars); `components/` holds one
file per section, with `Project.js` as the shared sheet layout; `components/Behaviors.js` is the only page
script (fade-ins, diagram line drawing, current-sheet indicator). Styles are in `app/globals.css`.
