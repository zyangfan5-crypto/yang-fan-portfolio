# YANG FAN — portable About website

This package was made from your uploaded replacement ZIP. It contains your original HTML, CSS, JavaScript, and media assets. No external build tooling is needed.

## Pages
- `/` — About page (copied from original `about.html`)
- `/about/` — same About page for hosts supporting directory indexes
- `/about.html` — original About page unchanged
- `/preview.html` — original layout/test preview (previously `index.html`)

## Deploy
Upload this ZIP to Netlify Drop or Cloudflare Pages Direct Upload (or publish the folder via GitHub Pages). Keep the files at the site root, not inside an extra wrapper folder.

## Editing with any AI model
Download or clone this entire source folder and ask any AI to edit `about.html`, `styles.css`, `outside-of-work.css`, `script.js`, or `outside-of-work.js`. Keep the entrypoints `index.html` and `about/index.html` in sync with `about.html` after changes. You can automate the sync using `python sync_about.py`.

## Known limitations
This ZIP only included the About page. The navigation's Work and Playground destinations refer to pages that were not supplied. They are not created or reconstructed here. To restore the full portfolio, bring in those pages from your original project. Test links, audio/video playback, animation, and mobile layout after publishing.
