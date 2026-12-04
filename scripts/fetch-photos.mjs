// Reads the public Google Photos shared album and writes photos.json for the site.
// Unofficial: parses the album's public page. If it fails, the old photos.json is kept.
import { fetchImageUrls } from 'google-photos-album-image-url-fetch';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const ALBUM = 'https://photos.app.goo.gl/adk2NWpbeigkTnsV7';
const OUT = 'photos.json';
const STATUS = 'photos-status.json';
// Status is only rewritten when the message changes, so it does not create hourly commits.
function status(ok, msg) {
  const j = JSON.stringify({ ok, msg }) + '\n';
  const old = existsSync(STATUS) ? readFileSync(STATUS, 'utf8') : '';
  if (old !== j) writeFileSync(STATUS, j);
  console.log(msg);
}

let items;
try {
  items = await fetchImageUrls(ALBUM);
} catch (e) {
  status(false, 'Fetch failed: ' + e.message);
  process.exit(0);
}
if (!Array.isArray(items)) {
  status(false, 'Album page could not be parsed (album empty, private, or page format changed).');
  process.exit(0);
}
const photos = items
  .map(p => ({ id: p.uid, u: p.url, w: p.width, h: p.height, t: p.imageUpdateDate, a: p.albumAddDate }))
  .sort((x, y) => x.t - y.t || x.id.localeCompare(y.id));
const json = JSON.stringify({ album: ALBUM, count: photos.length, photos }, null, 1) + '\n';
const old = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
if (old !== json) writeFileSync(OUT, json);
status(true, `OK: ${photos.length} photos in album.`);
