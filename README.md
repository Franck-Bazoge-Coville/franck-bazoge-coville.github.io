# franck-bazoge-coville.github.io

My portfolio, as a small world made of blocks on the inside of a ring. Plain HTML, CSS and WebGL2: no framework, no libraries.

- Try it locally: `python3 -m http.server -d public`, then open http://localhost:8000
- After a change in `world/`, run `node world/bake.mjs` (about 40 seconds, most of it for tracing light). It rebuilds `public/world.bin` and `public/ultra.bin`, so visitors download a finished world instead of building it. Nothing else needs a build.
- Every push to `main` publishes the `public/` folder to GitHub Pages (`.github/workflows/deploy.yml`).

| File | What it holds |
|---|---|
| `public/index.html` | All the text, with the detail panels of each project, and the styles |
| `public/fr.js` | The French of each text. After changing an English text, change its line here too, or it shows in English |
| `public/ring.js` | Light, water, camera, moving things, screenshots |
| `public/ultra.js` | The highest picture level: its own materials, a sun that moves as you scroll, shadows, reflections, bloom |
| `public/ultra.bin` | Light traced beforehand and the pieces on the ring walls (`world/trim.js`), only downloaded for ultra |
| `public/world.bin` | The finished world, made by `world/bake.mjs` |
| `world/world.js` | The land and the landmarks, block by block, and their visible sides |
| `world/life.js` | Plants, lanterns and clouds: small models, each cloned many times |
| `world/landmarks.js` | Details smaller than a block, including the real eigenfaces |

The picture has levels, chosen by itself. While the page arrives, a ring of blocks fills up (`#boot` in `index.html`, `boot` in `ring.js`). Behind it, a few ultra pictures are timed: if they are easy enough, the world opens in ultra, otherwise on the normal level. It takes about two seconds, never more than nine, and any click, key or turn of the wheel skips it. After a skip, ultra fades in later if the computer can carry it. Ultra draws a little smaller while you scroll, and at full size when you stop; if scrolling is slow, it steps down. Phones stay on the normal level. To compare: `?quality=ultra` or `?quality=max` after the address. Computers without a graphics card get a lighter world. While you read, only the parts of the picture that move are drawn again. After 8 seconds without a move, or while a window is open, the world stops and costs nothing. With "reduce motion" on, nothing moves by itself.

The numbers are measured: 12 of 3,146 requests lost before the deploy fix, 0 of 3,111 after. The CYedin screenshots show the real app with demo data, like those of Yoddit and Samedis Neige (every child in them is invented).
The eigenfaces come from the Java app; no photo of a person is published here.

There is a small CTF. It starts in `robots.txt`.
