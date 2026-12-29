// Writes current GitHub numbers into every element with a data-stat attribute.
// Stops without changing anything if GitHub can't be read or a number looks wrong.
import { readFile, writeFile } from "node:fs/promises";

const OWNER = "KeyErrorFinn";
const PAGES = ["index.html", "compact/index.html"];

async function get(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-stats" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/repos/${OWNER}/${path}`, { headers, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${path}: GitHub returned ${response.status}`);
  return response.json();
}

async function repo(name, countsAsDownload) {
  const releases = [];
  for (let page = 1; ; page++) {
    const batch = await get(`${name}/releases?per_page=100&page=${page}`);
    releases.push(...batch.filter((release) => !release.draft));
    if (batch.length < 100) break;
  }
  const { stargazers_count: stars } = await get(name);
  const downloads = releases
    .flatMap((release) => release.assets)
    .filter((asset) => countsAsDownload.test(asset.name))
    .reduce((total, asset) => total + asset.download_count, 0);
  return { stars, downloads, releases: releases.length };
}

// Only installable files count, not checksums or source archives.
const [ocarina, crosswire, magcubic] = await Promise.all([
  repo("ocarina-journal", /\.(exe|deb|rpm|AppImage)$/),
  repo("crosswire", /\.(exe|apk)$/),
  repo("cleanyourtv-magcubic-hy320pro-launcher", /HY320Pro-\w+\.apk$/),
]);

const stats = {
  "ocarina.downloads": ocarina.downloads,
  "ocarina.stars": ocarina.stars,
  "ocarina.releases": ocarina.releases,
  "crosswire.downloads": crosswire.downloads,
  "magcubic.downloads": magcubic.downloads,
  // Shown as "more than N", so round down to the hundred.
  "newest.downloads": Math.floor((ocarina.downloads + crosswire.downloads - 1) / 100) * 100,
};
for (const [key, value] of Object.entries(stats)) {
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${key} looks wrong: ${value}`);
}

const updated = await Promise.all(
  PAGES.map(async (page) => {
    const before = await readFile(page, "utf8");
    const after = before.replace(/(data-stat="([^"]+)"[^>]*>)[^<]*/g, (_, open, key) => {
      if (!(key in stats)) throw new Error(`${page}: unknown stat ${key}`);
      return open + stats[key].toLocaleString("en-GB");
    });
    return [page, before, after];
  }),
);
for (const [page, before, after] of updated) if (after !== before) await writeFile(page, after);
console.log(stats);
