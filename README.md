# paradise — website

The one-page site for the **paradise** Discord server: late-night talks, music & friendships.

Invite: https://discord.gg/pBwgvgjKxF

## Structure

```
public/           the site itself (plain HTML/CSS/JS, no build step)
  index.html
  styles.css
  script.js
worker.js         Cloudflare Worker that serves public/ as static assets
deploy.json       deployment manifest for Freebuff Sites
.github/workflows/pages.yml   publishes public/ to GitHub Pages
```

## Run locally

```bash
npx serve public
# or
python3 -m http.server 3000 --directory public
```

## Hosting

- **GitHub Pages** — Settings → Pages → Source: *GitHub Actions*. Every push to `main` republishes.
- **Freebuff Sites** — deploy `deploy.json` with the Sites deployer.
