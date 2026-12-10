# Dama's Services — Lead Landing Page

A fast, single-page lead-capture landing page for **Dama's Services**, a commercial cleaning and janitorial company serving Chicago and 44 suburbs.

## Files

```
index.html            → the landing page (all sections, copy, SEO/schema)
assets/css/styles.css → design system + responsive layout
assets/js/main.js     → 2-step form, modal, nav, scroll reveal, area search
images/               → 9 photos used across the page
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

### Where do leads go?

Out of the box the form **validates, formats, and confirms** — and stores each submission in `localStorage` under `damaQuotes` (last 50, so nothing is lost during testing). **It does not email you yet.**

To connect a real inbox/CRM, set the endpoint **before** `main.js` loads:

```html
<script>window.DAMA_QUOTE_ENDPOINT = 'https://your-form-endpoint.example.com/leads';</script>
<script src="assets/js/main.js"></script>
```

The payload is JSON:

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
  "page": "https://www.damasservices.com/",
  "submittedAt": "2026-12-10T18:22:04.000Z"
}
```

Works with Formspree, Basin, Zapier catches, Make, a Google Apps Script Web App, HubSpot forms API, or your own server. On network failure the form shows a call-us message and keeps the lead locally.

## Before going live — quick checklist

- [ ] Set `window.DAMA_QUOTE_ENDPOINT` to a real form endpoint
- [ ] Confirm the phone number `(774) 301-6916` is the one you want on the page
- [ ] Swap the generated photos in `images/` for real job photos when available (keep the same filenames)
- [ ] Update `og:image` / `canonical` if the page lives on a path instead of the domain root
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
- JS syntax clean; 15/15 behavior tests passing (modal flow, validation, phone/ZIP formatting, lead payload, area search)
- All 44 service areas present and searchable
