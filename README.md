# Neuwo Companion: interactive demo

A self-contained page that shows the Neuwo Companion (the AI assistant card for publishers) on a demo article:
eight display modes, the full-screen ad page, ad sizes and places you can edit, a "Build Your Own" drawer, and
"Get The Settings", which gives the setting values for the build you made.

- No SDK, no ad server, no AI service: the page draws the card and the ads itself (labelled dummy ads).
- Every article, feed and answer is made up (`*.example` domains); the newspaper, The Marlowe Bay Courier, is fictional.
- Photos: Fons Heijnsbroek, CC0, via Wikimedia Commons (sources in `img/CREDITS.md`).
- Static files only: `index.html`, `app.js`, `must.js`, `motion.js` (the moving pictures), `style.css`, `img/`, `og.png` (link preview). Served by GitHub Pages from `main` (root).

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000/.

## Product page

`product/` is the Neuwo Companion product page (served at `/product/`): what the Companion does, the reader's journey, the
widgets, the ad places, contextual bids, how publishers earn, the dashboard, set-up and a FAQ, with a link to this demo. Static files only (photo credits in `product/img/CREDITS.md`).
