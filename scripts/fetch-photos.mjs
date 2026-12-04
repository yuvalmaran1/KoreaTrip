// Reads the public Google Photos shared album and writes photos.json for the site.
// Unofficial: parses the album's public page. If it fails, the old photos.json is kept.
import { fetchImageUrls } from 'google-photos-album-image-url-fetch';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const ALBUM = 'https://photos.app.goo.gl/adk2NWpbeigkTnsV7';
const OUT = 'photos.json';

let items;
try {
  items = await fetchImageUrls(ALBUM);
} catch (e) {
  console.error('Fetch failed, keeping previous photos.json:', e.message);
  process.exit(0);
}
if (!Array.isArray(items)) {
  console.error('Album page could not be parsed (null). Keeping previous photos.json.');
  process.exit(0);
}
const photos = items
  .map(p => ({ id: p.uid, u: p.url, w: p.width, h: p.height, t: p.imageUpdateDate, a: p.albumAddDate }))
  .sort((x, y) => x.t - y.t || x.id.localeCompare(y.id));
const json = JSON.stringify({ album: ALBUM, count: photos.length, photos }, null, 1) + '\n';
const old = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
if (old === json) console.log(`No change (${photos.length} photos).`);
else { writeFileSync(OUT, json); console.log(`Wrote ${photos.length} photos.`); }
