# Photographs

No photograph is bundled. Every slot shows a clearly labelled placeholder until a real file is added,
so nothing generated or unverified is ever presented as an authentic photograph.

## How to add a photograph
1. Obtain the image from a source that permits its use (e.g. Wikimedia Commons with a suitable licence,
   the Liberation War Museum, or the club's own photographs for present-day shots). Get permission where required.
2. Resize to about 1600 px wide and save as JPEG (quality 75-80) so each file is under ~300 KB.
3. Save it in this folder using the file name below (or change `image.src` in the JSON).
4. Edit the `credit` field in `src/data/locations.json` / `timeline.json` / `compare.json` with the real
   photographer, archive, licence and link. Never leave an archival photo uncredited.
5. Run `python3 tools/build-data.py` so the offline bundle stays in sync.

## Expected file names
| Location / use | File |
|---|---|
| 01 Suhrawardy Udyan, 7 March | loc-01-7-march.jpg |
| 02 Rajarbagh | loc-02-rajarbagh.jpg |
| 03 Kalurghat | loc-03-kalurghat.jpg |
| 04 Teliapara | loc-04-teliapara.jpg |
| 05 Mujibnagar | loc-05-mujibnagar.jpg |
| 06 Chuknagar | loc-06-chuknagar.jpg |
| 07 Jalladkhana | loc-07-jalladkhana.jpg |
| 08 Rayerbazar | loc-08-rayerbazar.jpg |
| 09 National Martyrs' Memorial | loc-09-national-martyrs-memorial.jpg |
| 10 Surrender, 16 December | loc-10-surrender.jpg |
| Then & Now (archival) | then-suhrawardy.jpg, then-mujibnagar.jpg, then-savar.jpg, then-rayerbazar.jpg, then-kalurghat.jpg |
| Then & Now (present day) | now-suhrawardy.jpg, now-mujibnagar.jpg, now-savar.jpg, now-rayerbazar.jpg, now-kalurghat.jpg |

Do not recolour archival photographs. The official club logo goes in `bup-mcc-logo.png`.
