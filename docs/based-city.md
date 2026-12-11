# Based City: URLs, redirects and the old sync

## Live URLs
- **City:** https://cashy.world/based-city/ (files in `public/based-city/`, building texts in `public/based-city/data/base-city.json`)
- **Based Bank:** https://bank.cashy.world (separate repo: Cashy-site/cashy-bank)
- **Short link to the bank:** https://cashy.world/based-city/based-bank (302 → bank.cashy.world)

## Redirects (`public/_redirects`, Cloudflare Pages)
| From | To | Code |
|---|---|---|
| `/based-city/based-bank`, `/based-city/based-bank/` | `https://bank.cashy.world` | 302 |
| `/base-city/based-bank`, `/base-city/based-bank/` | `https://bank.cashy.world` | 302 |
| `/base-city` | `/based-city/` | 301 |
| `/base-city/*` | `/based-city/:splat` | 301 |

The first matching rule wins, so the specific bank rules come first. Keep the 301s so links shared before the rename keep working. Checked live after #18: every rule returned the code above.

## How the city links to the bank
- `data/base-city.json`, entry `bank`: tag "Now open · Preview", a `link` to https://bank.cashy.world with `linkLabel` "Open Based Bank", and `"openOnClick": true`. Clicking the building or its label in the 3D view opens the bank in a new tab. The guide list only opens the card.
- `src/buildings/bank.js`: the NOW OPEN · PREVIEW board.
- `src/ui.js`, `GUIDE_ITEMS`: `['bank', 'Now open · Preview', 'Turn forgotten dust on Base into $CASHY.']`.
- If the bank closes or leaves preview, update all three, plus the bank's own `BASED_BANK_LIVE` / `QUOTE_ONLY` in cashy-bank.

## ⚠️ The old Base City sync must stay off
The city used to be built in a separate repo and copied in here. **Edit it here now.** If that sync runs again, it recreates `public/base-city/` with the old texts.

What exists (checked 11 Dec 2026):
- **`nikitaskalinin-maker/cashy-base-city`** (private) has an **active** workflow, `.github/workflows/sync-to-site.yml` ("Sync Base City to the site"). It runs on every push to its `main`, and by hand. It targets `ivantornado/cashy-site`, which now **redirects to `Cashy-site/cashy-site`**. It replaces `public/base-city/` and pushes as `cashy-bot`.
- It needs a `CASHY_SITE_TOKEN` secret. **That secret is not set**, so every run since 11 Nov has failed at its first step without changing anything. It can't push today. It would start pushing again if anyone adds that secret.
- **`nikitaskalinin-maker/cashybasecity`** (private): no workflows, no secrets, no deploy keys.
- **This repo:** the only workflow is `deploy.yml` (deploy on push to `main`). It has no sync job.

To make it impossible for the sync to run (owner's call):
- disable the workflow in cashy-base-city (Actions → "Sync Base City to the site" → Disable workflow), or
- archive that repo, and
- never add a `CASHY_SITE_TOKEN` secret there again.

Anyone with write access here (and any token they create) can still push to `main`. There is no branch protection to stop it.
