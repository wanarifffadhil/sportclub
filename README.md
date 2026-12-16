# Pickleball Night 2026 – RSVP

Single-page RSVP for the MSC & CTSB Sports Club Pickleball Night (Fri 18 Dec 2026, TMIYC Pasir Gudang).

- `index.html` – the whole page (images embedded). Responses POST to the Google Apps Script URL in `ENDPOINT` and wait for the sheet to confirm.
- `apps-script/Code.gs` – paste into the Sheet's Apps Script. Guarantees unique lucky numbers. Update via Deploy > Manage deployments > New version (keeps the URL).
- RSVP closes automatically at `DEADLINE` (16 Dec 2026, 11:59 PM MYT).

## Hosting (GitHub Pages)
Settings → Pages → Build and deployment → Source: **Deploy from a branch** → pick the branch with `index.html`, folder `/ (root)` → Save.
Live URL: https://wanarifffadhil.github.io/sportclub/
