# Neuwo Companion: interactive demo

A self-contained page that shows the Neuwo Companion (the AI assistant card for publishers) on a demo article:
eight display modes, the full-screen ad page, ad sizes and places you can edit, a "Build Your Own" drawer, and
"Get The Settings", which gives the setting values for the build you made.

- No SDK, no ad server, no AI service: the page draws the card and the ads itself (labelled dummy ads).
- Every article, feed and answer is made up (`*.example` domains).
- Static files only: `index.html`, `app.js`, `must.js`, `style.css`. Served by GitHub Pages from `main` (root).

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000/.
