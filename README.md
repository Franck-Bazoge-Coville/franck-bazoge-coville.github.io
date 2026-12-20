# franck-bazoge-coville.github.io

Personal portfolio. Next.js static export, plain CSS, no animation libraries. Pine-black, ivory
and gold; Newsreader for headings, Inter for text, IBM Plex Mono for code. Terracotta means a lost request and is used for nothing else.

- `npm run dev`: local development at http://localhost:3000
- `npm run build`: static site in `out/`
- Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Structure: `lib/site.js` holds the name, email, LinkedIn, CV link and other personal values; `components/` holds one
file per section. `components/Requests.js` draws one dot per request of the deploy test, with the counts in
`lib/requests.js` (the counts are measured, the positions are not). Styles are in `app/globals.css`.

To add the CV: put the PDF in `public/` and set `cv` in `lib/site.js`; every CV button comes back.
Yoddit snippets in `lib/yoddit.js` are real excerpts from the course repo: keep every claim checkable there.
CTF (not linked from the homepage): `robots.txt` → `/not-the-admin-panel/` → forge the base64 `role` cookie to `admin`.
Hero photo: `public/assets/forest-*.webp`, by Laurens R. Krol, CC BY 4.0. The licence requires the credit in the footer.
