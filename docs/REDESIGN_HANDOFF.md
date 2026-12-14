# Personal brand redesign — review handoff

## Scope and publication boundary

Implemented on `redesign/service-driven-brand`. Do not merge into `main`, promote a Vercel preview, or change production aliases until Olamilekan approves the preview. The existing production site remains unchanged by this work.

One personal brand, six standalone routes: `/`, `/web3`, `/business`, `/about`, `/insights`, `/contact`. DBB (Desire → Behaviour → Business) is the intellectual foundation, before the market choices on Home and explained in depth on About. The exact professional positioning remains Data Scientist | Business & Economic Intelligence.

## Content and evidence

- Original project images, logos, reports and identity assets are retained. WebP derivatives reduce page weight without replacing source images.
- The original home HTML is retained in `docs/archive/previous-homepage.html`; its content has been reorganised by audience.
- The existing CV is retained at `/workspace/portfolio-private-archive/Olamilekan_Alaga_CV-unapproved.pdf`, outside the repository and `dist`. It is not served by this preview. The production copy remains on the unchanged production deployment until a release is approved.
- `/contact#business-cv` and `/contact#web3-cv` reserve dedicated locations. No substitute CV, disabled download pretending to work, or generic file assigned to both categories.
- Aladdin Alert Bot report is directly accessible from Web3 and Insights; bot and behavioural terminal remain distinct.
- Existing NDA-safe deBridge text is retained. No confidential findings or extra details from the CV have been expanded into public claims.
- Campaign counts are reported programme figures, not individual achievements. Known Breshna/PRINT3R discrepancies and SEND valuation limits remain visible.
- Existing CV coverage of 70+ Superteam startups is labelled recorded research coverage, not live adoption. Aladdin's 11,142 tokens is a dated report/export count, not predictive accuracy or trading performance.
- Business questions are proposed analytical applications unless implementation is verified. Hospital and PumpNG status descriptions come from the owner's brief; no production data, dispenser integration, clinical validation or forecast accuracy is claimed.
- FoundersLab appears in both markets, with audience-specific explanation; 100 founders is explicitly a research scenario.
- Insights contains the existing report, philosophy links and proposed research directions. No fabricated published articles, dates, testimonials or clients.

## Needed from the owner

1. Approved Business & Operational Intelligence CV PDF.
2. Approved Web3 Research & Growth CV PDF.
3. Construction repository access, current implemented-feature list and a publishable screenshot. Confirm which delivery/commercial records are live; cost forecasting is not claimed.
4. Frontline Hospital repository access, a synthetic-data screenshot, current feature scope and any public demo URL. No patient information is needed.
5. PumpNG repository access, a simulated-data screenshot, current feature scope and any public demo URL. Physical dispenser integration remains incomplete.
6. FoundersLab repository access and a screenshot approved for publication; verify current research/matching capabilities and public access. Existing similarly named folders were not assumed to be the authoritative project.
7. Optional: independently supporting campaign records that resolve the documented participant-count discrepancies; approved future articles for Insights.

The BSc Chemistry Education / University of Ilorin and Web3-since-2022 background come from the user's brief. MSc appears as requested without disputed dates or altered qualifications. The archived CV remains unchanged.

## Routine implementation decisions made without additional approval

- Retained static HTML/CSS/JS instead of migrating frameworks. Added a Python standard-library generator for shared navigation, footer and per-page metadata; generated pages remain committed for buildless Vercel hosting.
- Used system Georgia/Arial typography, avoiding third-party font requests. Added a text-only `oa.` navigation mark; kept the supplied portrait and identity artwork intact.
- Used ivory/charcoal with lavender, sage, pale blue and peach as a single visual system. Removed heavy reveal/parallax/tilt behaviour from active pages; retained the old `motion.js` file as an unused historical asset.
- Contact helper prepares a mailto draft on explicit click; there is no inbox backend, automatic email send or visitor-data storage. Direct email and social links remain available.
- Used expandable question lists for detailed case-study questions and an expandable historical community section to keep pages navigable.
- Added six title-card social sharing images containing only text and colour. These are branding assets, not invented project screenshots.
- Added compatibility handling for previous homepage hash links. Existing report asset URLs remain intact; the unapproved CV is intentionally not available in the new public output.

## Validation

`npm run build`, `npm run lint`, `npm test`. Playwright uses Chromium and axe WCAG A/AA checks at desktop 1440px and mobile 390px, with additional 320px overflow and image checks. Tests cover all six routes, metadata, DBB order, mobile navigation, questions, CV boundaries and email draft composition. No actual email is sent.

12 full-page screenshots are in `artifacts/screenshots`; these are review artifacts, not part of the deployed site. External URL results are in `docs/link-audit.json`. Access-policy blocks are unverified results, not evidence that a site is down. Email delivery and external account identity cannot be established by HTTP link checks.

The Vercel connector could not locate the documented portfolio project in its accessible scope. Any preview from Git integration must be verified separately; do not claim a production deployment.
