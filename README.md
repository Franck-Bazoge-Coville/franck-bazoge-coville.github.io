# franck-bazoge-coville.github.io

Personal portfolio. Next.js static export, plain CSS, no animation libraries. v4: dark, calm, technical
(Geist + Geist Mono, one accent colour `#4ADE80`).

- `npm run dev`: local development at http://localhost:3000
- `npm run build`: static site in `out/`
- Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Structure: `lib/site.js` holds the name, email, LinkedIn, CV link and other personal values; `components/` holds one
file per section, with `Project.js` providing the shared card pieces (Meta, Role, Did, Tags, Links, Frame, Slot);
`components/Behaviors.js` is the only page script (fade-ins, pipeline animation while visible, current-section nav).
Styles are in `app/globals.css`.

To add the CV: put the PDF in `public/` and set `cv` in `lib/site.js`; every CV button comes back.
Yoddit snippets in `lib/yoddit.js` are real excerpts from the course repo: keep every claim checkable there.
CTF: console / terminal hint → `robots.txt` → `/not-the-admin-panel/` → forge the base64 `role` cookie to `admin`.
