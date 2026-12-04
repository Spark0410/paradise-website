# paradise — website

The one-page site for the **paradise** Discord server: late-night talks, music & friendships.

Invite: https://discord.gg/pBwgvgjKxF

## Structure

```
public/                the site itself (plain HTML/CSS/JS, no build step)
  index.html
  styles.css
  script.js
vercel.json            deploy config for Vercel (serves public/, no build)
worker.js              optional Cloudflare Worker that serves public/ as static assets
deploy.json            optional deployment manifest for Freebuff Sites
.github/workflows/pages.yml   optionally publishes public/ to GitHub Pages
```

## Run locally

```bash
npx serve public
# or
python3 -m http.server 3000 --directory public
```

Open http://localhost:3000

## Deploy on Vercel

1. Push this repo to GitHub (already done: `Spark0410/paradise-website`).
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Leave everything at the defaults — no build step, no install step. `vercel.json`
   already tells Vercel to serve `public/` and to skip a build:
   - **Framework Preset:** Other
   - **Root Directory:** `./`
   - **Build Command:** empty / override off
   - **Output Directory:** `public` (from `vercel.json`)
4. **Deploy**. Every push to `main` redeploys automatically.

The site is 100% static, so it also works on any other static host (GitHub Pages,
Cloudflare Pages, Netlify). No environment variables or secrets are needed.

## Notes

- The member and online numbers are live. `script.js` fetches
  `https://discord.com/api/v10/invites/pBwgvgjKxF?with_counts=true` on load and
  every 60 seconds, then updates every spot on the page that shows them. The
  numbers written in `index.html` are only a fallback for when the request fails
  (offline, rate limit, invite revoked). No code edits are needed as the server
  grows — just keep the invite link valid.

- The opening animation plays on every page load. It can be skipped with a tap,
  click, scroll or key press. If the visitor's system asks for reduced motion, a
  short motion-free version is shown instead of nothing.
- Clicking any empty area fires the particle burst.
