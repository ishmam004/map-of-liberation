# MAP OF LIBERATION
### 1971: A Nation's Journey to Freedom
An interactive digital atlas of the Bangladesh Liberation War, by **BUP Media & Communication Club (BUP MCC)**, for Victory Day, 16 December 2026.

Pure static site: HTML, CSS, vanilla JavaScript, SVG and JSON. No build step, no backend, no paid APIs, no external fonts or CDNs.
Every path is **relative**, so it works at `https://USERNAME.github.io/map-of-liberation/` (a repository sub-path) and when opened locally.

---

## 1. Project structure
```
index.html                 single page; five views switched by URL hash (#home #map #timeline #archive)
.nojekyll                  tells GitHub Pages to serve files as they are
src/css/main.css           design system and layout
src/js/*.js                modules (util, data, progress, cards, panel, map, timeline, archive, badge, app)
src/data/*.json            ALL content: locations, timeline, archive, sectors, compare, map outline
src/data/bundle.js         auto-generated copy of the JSON, used only when opened by double-click (file://)
public/images/             logo + photographs (see public/images/README.md)
public/icons/              favicon
tools/build-data.py        regenerates bundle.js
```
Deep links: `#map/loc-05` opens Mujibnagar directly (ids are in `locations.json`).

## 2. Test locally
**Quick look:** double-click `index.html`. It works because the site falls back to `src/data/bundle.js` when the browser blocks `fetch()` on `file://`.

**Recommended (behaves exactly like GitHub Pages):**
```bash
cd map-of-liberation
python3 -m http.server 8000      # then open http://localhost:8000/
```
(or `npx serve .`). To test under a sub-path like production, run the server from the parent folder and open `http://localhost:8000/map-of-liberation/`.

After editing any file in `src/data/`, run `python3 tools/build-data.py` to refresh the offline bundle.

## 3. Publish on GitHub Pages
1. Create a GitHub account if needed, then **New repository**. Name it exactly `map-of-liberation`, set it **Public**, leave "Add a README" unticked.
2. Upload the project so that `index.html` is at the **root** of the repository (not inside an extra folder).
   - *Browser:* on the empty repository page choose **uploading an existing file**, drag in the *contents* of the project folder (including the hidden `.nojekyll` file and the `src` and `public` folders), then **Commit changes**.
   - *Git:*
     ```bash
     cd map-of-liberation
     git init && git add . && git commit -m "Map of Liberation"
     git branch -M main
     git remote add origin https://github.com/USERNAME/map-of-liberation.git
     git push -u origin main
     ```
3. In the repository open **Settings > Pages**. Under **Build and deployment** set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then **Save**.
4. Wait 1 to 3 minutes. The page then shows your live address: `https://USERNAME.github.io/map-of-liberation/`.
5. Open it and run the checklist below.

### Your actual URL (nothing is hardcoded)
`USERNAME` is your GitHub user name, or your organisation's name if the repository belongs to an organisation. The site never contains your user name; every link is relative, so it keeps working if you rename the repository or add a custom domain.
Two optional places where the full address is useful once you know it:
- `index.html`: uncomment/add `<meta property="og:url" content="https://USERNAME.github.io/map-of-liberation/">` and an `og:image` (an absolute URL to a 1200x630 image in `public/images/`), so social links show a preview.
- Your posts and QR codes.

### Short link (tiny.cc)
Create your tiny.cc link pointing to `https://USERNAME.github.io/map-of-liberation/`, then open `src/js/config.js` and set `shareUrl: "https://tiny.cc/yourname"`. The footer "Copy link" button, the share text and the downloadable cards will then show the short link. Note: a normal redirect replaces the address bar with the GitHub address after the visitor lands; this cannot be changed from the site itself.

### Custom domain (optional)
Settings > Pages > Custom domain. No code changes needed.

## 4. GitHub Pages deployment checklist
- [ ] Repository is public and named `map-of-liberation`
- [ ] `index.html` and `.nojekyll` are at the repository root
- [ ] Settings > Pages: branch `main`, folder `/ (root)`; green "Your site is live" banner
- [ ] Live page loads with no "could not load its data" message (confirms JSON fetch works)
- [ ] Browser console (F12) shows no red errors other than 404s for photographs not yet added
- [ ] Nav links Home / Map / Timeline / Archive all work; refreshing on `#map` stays on the map
- [ ] All 10 markers open the right panel; Dhaka button separates markers 01/10, 02, 07, 08
- [ ] Marker 01/10 offers both events; Previous/Next cycle 01 to 10
- [ ] Progress reaches `EXPLORED: 10 / 10 LOCATIONS`, completion message and badge appear, badge PNG downloads
- [ ] Timeline: each event highlights its location and "View on map" opens it
- [ ] Then & Now slider drags with mouse, touch and keyboard arrows
- [ ] Tested on a real phone (map pinch-zoom, bottom sheet, menu)
- [ ] Logo displays correctly in header, footer and downloaded cards
- [ ] Photographs added with correct credits (or placeholders accepted knowingly)
- [ ] Every item in section 6 (editorial review) signed off
- [ ] `og:url` / `og:image` added; link preview checked
- [ ] After any later change: hard-refresh (Ctrl+Shift+R); Pages updates in about a minute

## 5. Troubleshooting
| Problem | Fix |
|---|---|
| 404 on the site | Wrong source folder, or `index.html` is inside a sub-folder. Move it to the root. |
| Unstyled page / missing JS | Paths are case-sensitive on GitHub. Keep file names exactly as shipped. |
| "The atlas could not load its data" | A JSON file has a syntax error. Run `python3 tools/build-data.py` to find it. |
| Old content after an update | Hard-refresh; GitHub caches pages for a few minutes. |
| Photos show a placeholder | File name or path does not match the JSON `image.src`, or the file is missing. |

## 6. Historical accuracy: editorial review required before launch
The brief requires unverifiable facts to be flagged, not guessed. Every location in `locations.json` has a `review` list; also check:
1. **Coordinates** of Kalurghat, Teliapara, Chuknagar, Jalladkhana and the Savar memorial are approximate (marked `APPROXIMATE` in `coordNote`). Verify on a trusted map. Markers are placed from these coordinates; the outline is Natural Earth public-domain data.
2. **Savar memorial:** the 16 December 1982 inauguration comes from your brief; the Banglapedia page consulted did not state it. The architect and design-competition details came from public sources and should be confirmed.
3. **Chuknagar** casualties are shown as a contested estimate. Jalladkhana, Rayerbazar and the war as a whole carry no death toll on purpose.
4. **Surrender witnesses** (Air Commodore Khandker) and the 16:31 IST time: confirm against the Ministry of Liberation War Affairs record.
5. **The 11 sectors** (areas and commanders) were compiled from Banglapedia and published lists and are flagged on screen. Verify against the official 1973 gazette. No sector map is included, because verified boundary data was not available.
6. **Kalurghat broadcast** dates differ between accounts; the text stays general.
7. Source links come from pages that were found in search or supplied in your brief. Click every link once before launch.
8. The Muktijuddho e-Archive and UNESCO links are to their home pages; add specific record pages when you have them.
9. **Photographs:** none are bundled. Do not add AI-generated images as evidence.

## 7. Editing content
Everything visible lives in `src/data/*.json`. Change text there, run `python3 tools/build-data.py`, commit. To add a location, copy a record in `locations.json` (unique `id`, `order`, real `lat`/`lng`) and add its related timeline/quiz entries.

## 8. Features and accessibility
Zoom/pan (mouse, wheel, pinch, buttons, arrow keys, `+`/`-`/`0`), automatic marker clustering, hover/tap labels, side panel on desktop and bottom sheet on phones, keyboard-operable markers, skip link, visible focus, reduced-motion support, progress saved in browser local storage (key `mol.explored.v1`; "Reset my progress" button on the map page).
Result card, badge and certificate are generated in the browser as PNG images; nothing is uploaded.

## 9. Credits
Concept and content: BUP Media & Communication Club. Boundary data: Natural Earth (public domain). Sources are listed on each location and in the archive.


## Sectors layer (added)

The map has a **Sectors** button. It swaps the ten place markers for the 11 military sectors of 1971. Each sector opens a panel with its headquarters, commanders, reported strength, areas included, sub-sectors and significant events, plus sources. Deep link: `#map/sector-3`. Data lives in `src/data/sectors.json` (run `python3 tools/build-data.py` after editing).

Editorial review before launch:
- Sector markers are approximate anchor points for the general area, not boundaries. No boundary map is drawn. Sector 10 (naval) has no marker.
- Headquarters differ by source for Sectors 3, 8 and 9 (Banglapedia vs Wikipedia). Both are shown.
- Strength figures come from Banglapedia and are labelled as reported. Casualty figures are deliberately left out.
- Battle-to-sector placement for Dhaka Tribune entries is inferred where that article does not name the sector.
- Check commanders' dates against the Ministry of Defence gazette and the Liberation War Museum.
