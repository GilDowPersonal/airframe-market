# Airframe

[Open the GitHub Pages demo](https://gildowpersonal.github.io/airframe-market/)

Static private-aircraft showroom. The examples are not offers, the price references are historical, and the inquiry preview does not submit data. Favorites are local to the browser. All core catalog content is in `index.html`; there is no build step.

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory, then open http://127.0.0.1:8000/. The main branch root is served by GitHub Pages.

## Assets

The footer links each Wikimedia Commons source, photographer and license. All image versions retain their source license. The previews are resized, compressed, and in some cases cropped or color adjusted, with sky and pavement extended for the opening layouts. Each 8K link opens a full-frame JPEG at or above 7680 by 4320. Model names and prices do not describe the pictured aircraft's availability, value or ownership. Historical price sources are linked in the model profiles. The bundled Epilogue font is licensed under the SIL Open Font License (see `assets/epilogue-LICENSE.txt`).

## Tests

Use Node 24+ with `npm install --no-save jsdom@31` and a Python virtual environment with `pip install Pillow beautifulsoup4`. Run `node verify/catalog.mjs`, `node verify/reveal.mjs` and `python verify/photos.py`. The interaction tests simulate intersection and dialog APIs in jsdom. After publication, `node verify/live.mjs` requires authenticated GitHub CLI access and compares the live assets with the checked-out release.
