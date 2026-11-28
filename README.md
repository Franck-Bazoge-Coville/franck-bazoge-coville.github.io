# franck-bazoge-coville.github.io

Personal portfolio. Next.js (static export), React Three Fiber, GSAP ScrollTrigger, Lenis.

- `npm run dev`: local development at http://localhost:3000
- `npm run build`: static site in `out/`
- Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Structure: `components/` holds one file per section; `lib/shapes.js` defines the particle shapes the
background morphs between; `components/ParticleScene.js` is the WebGL scene and its shaders.
