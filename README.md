# Cashy site

The website for Cashy, the Base Note. Next.js (static export), deployed to Cloudflare Pages on every push to `main`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

Copy of the inner pages (Arcade, Printer, Roadmap, Whitepaper) lives in `content/*.json`, not in components. Edit those files to change text, links or roadmap statuses. The home page and Based City are standalone files, see below. Look and voice: [docs/DESIGN.md](docs/DESIGN.md).

## Home page

`public/index.html` with its files in `public/home/`. No build step and no CDN: three.js 0.180 and the fonts are in the repo. There is no `app/page.tsx` on purpose, it would overwrite this file. Because it is outside the app, links to `/` are plain links, never `next/link`.

| To change | Edit |
|---|---|
| What Cashy says through the peephole | `public/home/cashy-lines.js` |
| Streets and buildings in "Pick a door" | `public/home/streets.js` (how-to at the top of the file) |
| "Paid to holders", here and in Based City | `public/data/numbers.json` |
| Texts and layout | `public/index.html` |
| 3D: opening, Cashy, flight into the city | `public/home/scene.js` |

- **How it works:** Based City runs live in an iframe behind the 3D window. A click flies in and hands over the screen; the address becomes `/based-city/`, and Exit or the browser's Back button returns home. The two pages talk through `postMessage` (`city:arrive`, `city:window`, `city:go:<building>`, `city:sleep`, `city:wake`, `city:exit`, `city:ready`; city side in `public/based-city/src/window.js`).
- **Holders** come live from base.blockscout.com. If that fails, the number written in the HTML stays, so refresh it there now and then.
- **Fallbacks:** without WebGL a plain first screen is shown; with reduced motion the page skips the opening.
- **Preview:** `npm run build && npx serve out`. `next dev` does not serve `/`; use `http://localhost:3000/index.html` there.
- **Never** put names of partners that are not announced yet in these files. Everything in `public/` can be read by anyone.

## Based City

**The old sync from the Base City repo must stay off** (details and what was checked: [docs/based-city.md](docs/based-city.md)). It used to copy its files into `public/base-city/` on every push (with a `CASHY_SITE_TOKEN` secret kept in that repo). The city now lives in `public/based-city/` and is edited here; turning that sync back on would bring back the old folder and texts.

Based City is a standalone, full-screen 3D page: `public/based-city/index.html` with its code in `public/based-city/src/` (three.js ES modules, no build step). It is served as-is at `/based-city/`, with no site header or footer, and its "← Exit city" link goes back home. Links into it are plain links (the nav item has `"standalone": true`), because it is not part of the app.

- **Building texts:** `public/based-city/data/base-city.json` (the file name stayed). One entry per building: `{ "id", "name", "tag", "text", "withCashy", "link", "linkLabel", "play", "openOnClick" }`. Any field can be left out (no `link` means no "Visit website" button). Only `http(s)` links are shown. `"openOnClick": true` also opens an `https` link in a new tab when the building itself is clicked (the Based Bank does this).
- **three.js** is pinned at `0.160.0` in `public/based-city/vendor/three/` (copied from the npm package, licence included), so the page loads nothing from a CDN except its two Google fonts.
- **Local preview:** `next dev` does not serve folder index pages, so open `http://localhost:3000/based-city/index.html`. The built site (`out/`) serves `/based-city/` normally.
- **Paid to holders:** the counter shows `public/data/numbers.json`, the same figure as the home page. "Run Payday" is only a show and says so.

### Adding a new collaboration

1. Add its entry to `public/based-city/data/base-city.json`.
2. A new building is a new function in the page's script that returns a `THREE.Group`, registered with `place(group, x, z, INFO.<id>, [stages], '<id>')` and `roof(...)` so Cashy can jump on it. Add the id to `INFO_IDS` too. Design it from the partner's own website (shape, colours reduced to Base blue and white, one signature element), as was done for Feel.cash (ticker band, paired towers) and IPOD (giant iPod with a winking face).
3. Put it on an open plot or a reserved building. Keep the city light: no more than about 55 walking characters.

Get the partner's permission before their name, logo or building goes live.

### Old links

`public/_redirects` sends every old `/base-city/...` link to `/based-city/...` (301), and `/based-city/based-bank` (and the old `/base-city/based-bank`) to https://bank.cashy.world (302).
