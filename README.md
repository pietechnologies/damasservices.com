# Dama's Services — Lead Landing Page

A fast, single-page lead-capture landing page for **Dama's Services**, a commercial cleaning and janitorial company serving Chicago and 44 suburbs.

## Files

```
index.html                       → the landing page (all sections, copy, SEO/schema)
404.html                         → custom not-found page (GitHub Pages serves it automatically)
.nojekyll                        → skips Jekyll processing on GitHub Pages
.github/workflows/pages.yml      → auto-deploy to GitHub Pages on push to main
assets/css/styles.css            → design system + responsive layout
assets/js/main.js                → 2-step form, modal, nav, scroll reveal, area search
images/                          → 9 photos + brand logos (logo-mark.svg, logo-lockup.svg)
```

No build step, no framework, no dependencies. Open `index.html` or deploy the folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel, S3).

## Page sections

1. **Hero** — headline, trust badges, dual CTA, hero image with overlay card
2. **Credentials strip** — bonded & insured, vetted teams, guarantee, local
3. **Services** — 6 cards: office, janitorial, floor stripping & waxing, school/daycare, medical/dental, residential & Airbnb
4. **Why us** — three differentiators + team/van image
5. **How it works** — 3-step process
6. **Mid-page CTA band** — Chicago skyline background
7. **Reviews** — 4 client testimonials from the live site
8. **Service areas** — all 44 communities, grouped, with live search
9. **FAQ** — 6 common questions (accordion)
10. **Final CTA** + footer

## The 2-step lead form

Triggered by **15 different buttons** across the page (hero, service cards, CTA bands, footer, sticky mobile bar).

- **Step 1** — what type of space (6 options) + how often (5 options). Validates before advancing.
- **Step 2** — name, phone (auto-formats to `(312) 555-0123`), email, ZIP, optional notes. Field-level validation.
- **Success** — personalized confirmation + click-to-call fallback.

Extras: progress bar and step dots, back button preserves answers, Escape/backdrop close, focus trap and focus restore, reopen resets cleanly.

Clicking a service card's *Get a quote* pre-selects that service in step 1.

### When the form opens

The quote popup appears from 15 buttons across the page, **and automatically 5–7 seconds after the
page loads**. It does not depend on scrolling, so every visitor sees it regardless of how far they
read.

The delay is randomised inside the 5–7 second window so visitors don't all get the popup on the
same beat. It is deliberately restrained:

- fires **once** per page view — never again after being dismissed
- never fires if the visitor already opened the form (clicked any CTA), so it can't double-open
- never fires while the tab is in the background — the countdown restarts when they return
- every CTA still works, so nothing depends on the popup

Tune it in `assets/js/main.js`:

```js
var AUTO_OPEN_MIN = 5000;   // 5 seconds, in milliseconds
var AUTO_OPEN_MAX = 7000;   // 7 seconds
```

Set both to the same value for a fixed delay (e.g. `7000` / `7000`). To disable the auto-open
entirely and rely on the buttons only, comment out the `schedule();` call in that block.

### Where do leads go?  (GitHub Pages = static hosting)

GitHub Pages serves files only — it cannot run PHP, Node, or email code. So the form has two ways to get a
lead to you, both configured in one block near the bottom of `index.html`:

```html
<script>
  window.DAMA_QUOTE_ENDPOINT = "";   // Option A — form service URL
  window.DAMA_QUOTE_EMAIL    = "";   // Option B — your inbox
</script>
<script src="assets/js/main.js"></script>
```

**Option A — form endpoint (recommended).** Free tiers on Formspree, Basin, or Web3Forms accept a plain
`POST` of JSON and email you the lead instantly, with no mail app involved:

```html
<script>window.DAMA_QUOTE_ENDPOINT = "https://formspree.io/f/YOUR_ID";</script>
```

Also works with a Zapier "Catch Hook", Make webhook, Google Apps Script Web App, or HubSpot forms API.

**Option B — email fallback.** Set your inbox and submitting opens the visitor's mail app with every
answer pre-filled, addressed to you:

```html
<script>window.DAMA_QUOTE_EMAIL = "quotes@damasservices.com";</script>
```

No backend, no signup, works today. Trade-off: it relies on the visitor having a mail app configured.

**If an endpoint is set and fails** (offline, service down), the form automatically falls back to the
mailto draft so the lead is never lost. With **neither** set, the form still validates and shows the
success screen, and stores submissions in `localStorage` under `damaQuotes` — fine for demoing the
flow, **not** a way to receive real leads.

The JSON payload:

```json
{
  "service": "Office Cleaning",
  "frequency": "Weekly",
  "name": "Jane Smith",
  "phone": "(312) 555-0123",
  "email": "jane@company.com",
  "zip": "60521",
  "notes": "12,000 sq ft, after 6pm",
  "source": "Landing page — 2-step quote",
  "page": "https://pietechnologies.github.io/damasservices.com/",
  "submittedAt": "2026-12-10T18:22:04.000Z"
}
```

## Deploying to GitHub Pages

This repo is a **project page**, so the live URL is:

```
https://pietechnologies.github.io/damasservices.com/
```

The site is plain static files at the repo root — no build step. Everything is wired for that subpath:
all asset links are relative (`assets/…`, `images/…`), and `.nojekyll` stops GitHub's Jekyll processor from
touching the files.

### One-time setup

1. Merge this branch into `main` (Pages publishes from `main`).
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` — `.github/workflows/pages.yml` publishes the site automatically.
4. First deploy takes ~1 minute; the URL appears in the Actions run and under Settings → Pages.

If you'd rather not use Actions: choose **Source: Deploy from a branch → `main` / `root`** instead.
Both work; the workflow just makes deploys explicit.

### Custom domain later

When you point `damasservices.com` at GitHub Pages:

1. **Settings → Pages → Custom domain** → `www.damasservices.com` and let it add the `CNAME` file.
2. At your DNS provider, add `www CNAME pietechnologies.github.io` and four `A` records on the apex
   pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Tick **Enforce HTTPS** once the certificate is issued.
4. Then update `<link rel="canonical">`, `og:url`, and the schema `url`/`image` in `index.html` from the
   `github.io` address to `https://www.damasservices.com/`.

### Pages-specific notes

- `404.html` is served automatically for any unknown path.
- Assets are case-sensitive on Pages (`Images/Hero.jpg` ≠ `images/hero.jpg`) — keep filenames lowercase.
- Pages has a soft 1 GB site limit and 100 GB/month bandwidth; this site is ~1.8 MB.
- Pages is public on a free plan; the repo can stay private only on paid plans.

## Before going live — quick checklist

- [ ] Set `window.DAMA_QUOTE_ENDPOINT` (or `window.DAMA_QUOTE_EMAIL`) so leads reach you
- [ ] Confirm the phone number `(774) 301-6916` is the one you want on the page
- [ ] Swap the generated photos in `images/` for real job photos when available (keep the same filenames)
- [ ] Move `canonical` / `og:url` off the github.io URL once the custom domain is live
- [ ] Add a privacy policy link if you collect leads (legally expected in IL)

## Editing notes

- **Colors** — all tokens are at the top of `styles.css` under `:root` (`--navy-900`, `--teal-500`, etc.)
- **Fonts** — Plus Jakarta Sans (headings) + Inter (body) via Google Fonts
- **Service areas** — edit the `<ul class="area-tags">` lists in the Service Areas section; the search filter works automatically
- **Reviews** — plain HTML `<figure class="review-card">` blocks
- **Breakpoints** — 1080px, 860px, 720px, 420px
- Accessibility: skip link, visible focus rings, ARIA labels on the dialog, `prefers-reduced-motion` support

## Verified

- HTML structure balanced, no duplicate IDs
- JS syntax clean; behavior tests passing for modal flow, validation, phone/ZIP formatting, lead payload, area search
- All three lead-delivery paths tested: endpoint POST, email fallback, unconfigured
- Renders and submits correctly from the `/damasservices.com/` subpath GitHub Pages uses
