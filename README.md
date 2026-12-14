# Dama's Services — Lead Landing Page

A fast, single-page lead-capture landing page for **Dama's Services**, a commercial cleaning and janitorial company serving Chicago and 44 suburbs.

## Brand

Colours and logo come from the artwork supplied by the business.

### Palette

| Token | Hex | Use |
|---|---|---|
| `--navy-900` | **#0F2953** | the brand colour: header, hero, footer, headings |
| `--navy-950` | #071730 | deepest surface, scrims |
| `--navy-800` / `-700` / `-600` | #153565 / #1D4278 / #2A5188 | elevated navy surfaces |
| `--gold-400` | **#D3A636** | primary gold, sampled from the seal |
| `--gold-300` | #DBB148 | gold highlight (ring, pillars) |
| `--gold-600` | #B8902C | gold shadow / ring edge |
| `--gold-200` | #E5C465 | light gold accent |

The navy is the single brand colour the business specified. The golds are sampled pixel-for-pixel
from the supplied PNG so the CSS and the logo never drift apart.

### Logo files

| File | Size | Use |
|---|---|---|
| `images/logo-emblem.png` | 512×512 | the gold seal alone — header mark, footer mark, favicon source |
| `images/logo-lockup.png` | 680×580 | seal + "DAMA'S SERVICES" + "Operational solutions" |
| `images/favicon-64.png` | 64×64 | favicon / apple-touch icon |

All three are cut from the supplied artwork and keep its transparent background.

> **Important:** the wordmark in the lockup is **white**. It only reads on navy, so the lockup must
> never be placed on white. The header uses the emblem plus live HTML text for the wordmark — that
> keeps it crisp at every size and lets the tagline scale with the viewport.

### Typography

- Display: Cormorant Garamond — echoes the engraved serif of the wordmark
- UI, forms, buttons, nav, labels: Inter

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
10. **Final CTA** + footer (5 columns: brand, services, company, **contact** — email, phone, website, Instagram — and quote CTA)

## The 2-step lead form

Triggered by **15 different buttons** across the page (hero, service cards, CTA bands, footer, sticky mobile bar).

- **Step 1** — what type of space (6 options) + how often (6 options: one-time, weekly, 2–3×/week, daily, monthly, not sure). Validates before advancing.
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

### Where do leads go?

Leads are delivered by **[FormSubmit](https://formsubmit.co)** — free, no account required. Configured
at the bottom of `index.html`:

```js
window.DAMA_QUOTE_ENDPOINT = "https://formsubmit.co/ajax/mominaligmb@gmail.com";
window.DAMA_QUOTE_EMAIL    = "";   // mailto fallback, unused while the endpoint works
```

The visitor completes both steps and presses *Request My Quote*. **The thank-you screen appears
immediately** (~10ms) — the network POST runs in the background with two retries, so nobody sits
waiting on FormSubmit's response. A copy is written to `localStorage` first, so a failed request
can't lose the lead.

A `preconnect`/`dns-prefetch` hint for `formsubmit.co` in `<head>` shaves the TLS handshake off the
first submission.

#### One-time activation (do this once)

The very first submission sends an **activation email** from FormSubmit to `mominaligmb@gmail.com`.
Click the link inside it. Until you do, FormSubmit refuses messages — the page shows the phone
number as a fallback rather than pretending success.

Check the spam folder if it doesn't arrive within a few minutes.

#### What the email looks like

A table with every field, plus extras that make follow-up easier:

| Field | Purpose |
|---|---|
| `name`, `email`, `phone`, `zip`, `service`, `frequency`, `notes` | the lead itself |
| `_subject` | "New quote request — Jane Smith (60601)" |
| `_replyto` | the customer's email — hit Reply and you're talking to them |
| `_template: table` | readable layout instead of a raw dump |
| `_captcha: false` | no captcha step for AJAX submissions |
| `_honey` | spam honeypot, must stay empty |

#### Known limits on the free tier

- **~50 submissions/month**, then that day's mail is blocked until the quota resets.
- A lead that arrives while unactivated (or over quota) is gone — FormSubmit queues nothing.

For higher volume, swap in Formspree, Netlify Forms, or a Google Apps Script endpoint: the code
handles any JSON endpoint, and only FormSubmit-specific meta fields are added conditionally
(`IS_FORMSUBMIT` in `main.js`).

> **Note on the address:** configured as `mominaligmb@gmail.com` — `gmail.com`, not `gamil.com`. The
> latter is a real but unrelated domain that collects typo'd mail.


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
