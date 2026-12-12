---
name: cambridge-site
description: Maintain, update, and enhance the cambridgemort.com website for Cambridge Mortgage, Inc. Use this skill when working on this site — editing pages, styles, forms, the mortgage calculator, SEO/AI files, or deploying changes. It documents the project structure, design system, Web3Forms configuration, structured data, and the deployment workflow via GitHub Pages.
---

# Cambridge Mortgage, Inc. — Site Maintenance Skill

A complete reference for maintaining and enhancing **cambridgemort.com**, a commercial mortgage brokerage website. Read this before making any change to this repository.

## Overview

- **Business:** Cambridge Mortgage, Inc. — a family-owned, licensed commercial mortgage brokerage in Boca Raton, Florida (founded 1991).
- **Principal broker:** Anthony J. Petruzzi, Jr. (in finance since 1973).
- **Services:** Commercial loans ($1M–$500M), Hard Equity / Private Investor loans (~65% LTV), SBA loans, and securities-backed lending. Nationwide + overseas.
- **Contact:** Phone (561) 756-5428 · Fax (561) 241-1116 · Email tony@cambridgemort.com.

## Tech stack & hosting

- **Pure static site:** hand-written HTML/CSS/JS. No build step, no backend, no framework.
- **Hosting:** GitHub Pages, custom domain `www.cambridgemort.com` (see `CNAME`).
- **`.nojekyll`** file is present and **required** — it stops Jekyll from converting the `.md` files. Do not delete it.
- **Fonts:** Sora (headings) + Inter (body), loaded from Google Fonts in each page `<head>`.

## Repository structure

```
.nojekyll            # keeps .md files served raw (required)
CNAME                # www.cambridgemort.com
favicon.svg          # "CM" monogram logo
llms.txt             # AI index (site-wide)
agents.md            # website-level AI index (lowercase — same content as llms.txt)
robots.txt           # allows AI crawlers, points to sitemap
sitemap.xml          # 6 pages
index.html / index.md
bio.html   / bio.md          # Anthony Petruzzi bio
closed.html / closed.md      # track record / recent loans
calculator.html / calculator.md
apply.html  / apply.md       # loan application form
contact.html / contact.md    # contact form
thanks.html          # post-submit page (noindex; no-JS form fallback)
css/style.css        # full design system
js/main.js           # nav toggle, year, reveal, form AJAX
js/calculator.js     # mortgage calculator logic
images/tony.jpg      # enhanced broker headshot (735×732)
images/og-image.png  # 1200×630 social preview image
skills/cambridge-site/SKILL.md   # this file
```

Every HTML page has a `.md` companion (clean Markdown for AI agents) linked via `<link rel="alternate" type="text/markdown">`.

## Branches & deployment

- **`main`** is the deploy branch (GitHub Pages builds from it).
- **`update`** is kept in sync with `main` (fast-forward merges).
- **To deploy:** commit, then `git push origin main`. Optionally fast-forward `update` to match.
- After pushing, GitHub Pages rebuilds and deploys in ~1–2 minutes. The site is live at `https://www.cambridgemort.com`.

## Design system (css/style.css)

All colors/fonts are defined as CSS custom properties in `:root`:

- **Palette:** slate scale (`--slate-50` … `--slate-950`) + teal accent (`--teal-*`).
  - Primary accent: teal-600 `#0d9488`, teal-500 `#14b8a6`.
  - Dark backgrounds: slate-900 `#0f172a`, slate-800 `#1e293b`.
- **Fonts:** `--font-head` (Sora), `--font-body` (Inter).
- **Layout:** `--container: 1160px`, section padding via `.section` (`.section--alt`, `.section--dark`).

Key reusable components/classes:
- `.site-header`, `.brand`, `.nav-links`, `.nav-toggle` (mobile menu), `.nav-cta-desktop`
- `.btn` with `.btn--primary`, `.btn--ghost`, `.btn--outline`, `.btn--light`, `.btn--block`, `.btn--sm`
- `.hero`, `.eyebrow`, `.lead`, `.stats-band`, `.stat`
- `.grid` + `.grid--2/--3/--4`, `.card`, `.feature-list`
- `.portrait`, `.deal` (track-record cards), `.bio-meta` + `.tag`
- `.form-card`, `.form-section`, `.field`, `.form-status`, `.form-grid`
- `.calc-*` (calculator), `.cta-band`, `.site-footer`, `.footer-grid`
- `.reveal` (scroll animation, driven by `js/main.js` IntersectionObserver)

## Pages

| Page | Purpose | Notable markup |
|------|---------|----------------|
| `index.html` | Home — hero, stats, services, "Why Cambridge," track-record teaser, CTA | JSON-LD `FinancialService` |
| `bio.html` | Anthony Petruzzi bio | JSON-LD `Person`; `.portrait--hero` layout |
| `closed.html` | Track record of closed loans | `.deal` cards in 3 groups |
| `calculator.html` | Commercial mortgage calculator | `js/calculator.js` |
| `apply.html` | Loan application form | Web3Forms + `data-ajax` |
| `contact.html` | Contact info + form | Web3Forms + `data-ajax` |
| `thanks.html` | Post-submit confirmation | `noindex`, not in sitemap |

## Forms (Web3Forms)

- Both forms POST to `https://api.web3forms.com/submit` via **AJAX** (`js/main.js`).
- Each form has `data-ajax`, a `data-success` message, a `.form-status` div, and a `botcheck` honeypot.
- **Access keys** live in hidden inputs named `access_key`:
  - `apply.html` → its own key
  - `contact.html` → its own key
  - (Keys are client-side by design; that's how Web3Forms works.)
- Behavior: on submit the button disables to "Submitting…", `fetch` sends `FormData`, then shows inline `.form-status--success` or `.form-status--error` (no page reload). A `redirect` hidden field → `thanks.html` handles the no-JS fallback.
- **Important:** Web3Forms only accepts *client-side (browser)* requests — you cannot test it with `curl` (it returns "Use our API in client side").

## Calculator (js/calculator.js)

- Element IDs (do not rename): `calc-loan-amount`, `calc-rate`, `calc-term`, `calc-noi`, `calc-payment`, `calc-interest`, `calc-total`, `arc-principal`, `arc-interest`, `calc-principal-pct`, `calc-interest-pct`, `dscr-value`, `dscr-badge`, `schedule-body`, `schedule-empty`, `schedule-wrap`, `schedule-note`.
- Computes monthly P&I, total interest, total payments, a principal/interest donut (SVG), DSCR (from optional NOI), and a month-by-month amortization schedule.

## SEO & AI-readiness (keep all in sync)

- **JSON-LD:** `FinancialService` (on `index.html`), `Person` (on `bio.html`), linked via `@id`.
- **Canonical:** every page has `<link rel="canonical">`. Home canonical is `https://www.cambridgemort.com/` (not `index.html`).
- **Social:** every page has Open Graph + Twitter Card tags, using `images/og-image.png`.
- **AI files:** `llms.txt` and `agents.md` (same curated content), plus per-page `.md` files linked via `rel="alternate" type="text/markdown"` and `rel="llms-txt"` / `rel="describedby"`.
- **`robots.txt`** explicitly allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc., and points to `sitemap.xml`.
- **`sitemap.xml`** lists the 6 main pages (excludes `thanks.html`).

## How to make common changes

- **Add a new page:** copy an existing page's full header/footer + nav; add it to the nav on **every** page; add canonical/OG/Twitter tags; add an entry to `sitemap.xml`; optionally add a `.md` companion and link it in `llms.txt`.
- **Change colors/branding:** edit the `:root` tokens in `css/style.css`. Regenerate `images/og-image.png` to match.
- **Change contact info:** update the footer on every page, the JSON-LD, the `.md` files, `llms.txt`, and `agents.md` (they all carry phone/fax/email).
- **Add/remove a loan or deal:** edit `closed.html` and `closed.md`.
- **Swap a form key or email:** edit the `access_key` / hidden fields in `apply.html` and `contact.html`.
- **Regenerate the OG image** (1200×630, Liberation fonts):
  ```bash
  magick -size 1200x630 gradient:"#0f172a"-"#1e293b" \
    -fill "#14b8a6" -draw "roundrectangle 80,96 200,106 5,5" \
    -font Liberation-Sans-Bold -pointsize 58 -fill "#ffffff" -annotate +80+210 "Cambridge Mortgage, Inc." \
    -font Liberation-Sans -pointsize 32 -fill "#5eead4" -annotate +80+280 "Commercial Mortgage Brokerage" \
    -font Liberation-Sans -pointsize 25 -fill "#94a3b8" -annotate +80+345 "Boca Raton, Florida  ·  Since 1991" \
    images/og-image.png
  ```

## Gotchas

- **Never delete `.nojekyll`** — the `.md` files would then be Jekyll-converted to HTML.
- **Lowercase `agents.md`** is the *website-level* AI index (public, describes the business). Do not confuse it with a repo-level `AGENTS.md`. There is intentionally no uppercase `AGENTS.md`.
- **Keep `main` and `update` in sync** with a fast-forward merge after pushing.
- **Web3Forms keys** are embedded in HTML (client-side by design); there is no server secret. Treat them as public.
- **Home page canonical** is the root URL, but internal links use `index.html` (canonical tag resolves the duplicate).
- **`thanks.html`** is `noindex` and excluded from `sitemap.xml`.

## Change log (this engagement)

1. **Redesign** — replaced Simple CSS with a custom slate/teal design system (Sora/Inter, sticky nav, hero, cards, footer, mobile menu, scroll reveal).
2. **New pages** — added calculator, apply, and contact pages; reorganized bio and track-record pages.
3. **Calculator** — client-side commercial mortgage calculator (payment, DSCR, amortization).
4. **Forms** — mortgage application + contact forms. Originally FormSubmit.co, **migrated to Web3Forms** (AJAX, no reload) for reliability; double-submit protection added.
5. **Photo** — enhanced `images/tony.jpg` (wavelet denoise + 3× upscale + sharpen; original preserved in git history).
6. **SEO/AI** — added `sitemap.xml`, `robots.txt` (AI crawlers allowed), JSON-LD, canonical tags, Open Graph/Twitter cards, `llms.txt`, `agents.md`, per-page `.md` files, and `og-image.png`.
7. **Submission** — site submitted to Google Search Console and Bing Webmaster Tools.
