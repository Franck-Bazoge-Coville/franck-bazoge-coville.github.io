# franck-bazoge-coville.github.io

My portfolio, as a small world made of blocks on the inside of a ring. Plain HTML, CSS and WebGL2: no framework, no libraries, no build step.

- Try it locally: `python3 -m http.server -d public`, then open http://localhost:8000
- Every push to `main` publishes the `public/` folder to GitHub Pages (`.github/workflows/deploy.yml`).

| File in `public/` | What it holds |
|---|---|
| `index.html` | All the text, and the styles |
| `world.js` | The land and the landmarks, block by block, and how they become triangles |
| `life.js` | Plants, lanterns and clouds: small models, each cloned many times |
| `landmarks.js` | Details smaller than a block, including the real eigenfaces |
| `ring.js` | Light, water, camera, moving things, screenshots |

Computers without a graphics card get a lighter world. With "reduce motion" on, nothing moves by itself.

The numbers are measured: 12 of 3,146 requests lost before the deploy fix, 0 of 3,111 after. The CYedin screenshots show the real app with demo data.
The eigenfaces come from the Java app; no photo of a person is published here.

There is a small CTF. It starts in `robots.txt`.
