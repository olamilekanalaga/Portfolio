# Digital business card — implementation and setup

Released separately on `release/connect-only`, based on production commit `13b4b14529b8fdb9f46fc26a86891dcf4e618443`. The owner approved publishing the card while explicitly excluding the earlier portfolio redesign. All 47 pre-existing public files are preserved byte-for-byte; the redesign remains on `redesign/service-driven-brand` and is not part of this release.

## Card addresses

| Purpose | Address |
| --- | --- |
| Public card | https://olamilekanalaga.co.uk/connect |
| Write to the NFC chip | https://olamilekanalaga.co.uk/connect?source=nfc |
| Encoded in the printable QR | https://olamilekanalaga.co.uk/connect?source=qr |
| Owner dashboard | https://olamilekanalaga.co.uk/connect/admin |

Use a standard NFC website / URL record. No NFC subscription or vendor redirect is involved. Keep the domain registered and the route available. The QR and NFC destinations use the production domain, so **do not distribute printed cards until the approved production release is verified**.

Download the 2,600 × 2,600 PNG from “Share this card” or the owner dashboard. Preserve its white quiet zone, use black on white, and test the printed proof at the actual card size before ordering a batch. Source tags distinguish links, not physical devices: a shared NFC URL will still be counted as NFC.

## Audit and reused assets

The live portfolio is a static single-page HTML/CSS/JavaScript site. It had no database, authentication, analytics or upload service. Vercel serves `dist`; the connected project is `portfolio`, with `main` as production. The existing portrait and social destinations were reused from `dist/assets/identity` and `docs/card-links.json`. An optimised WebP copy of the existing portrait supports the new card. No redesigned page or global styling was copied into this release.

The owner supplied `Olamilekan_Alaga_CV.pdf` and `https://calendly.com/ola_crrypt` on 14 December 2026 and explicitly asked to use them. The public card uses that exact PDF at its own `/assets/connect/` location. Its email and phone number populate Save Contact. The original live portfolio and its existing CV link remain untouched. The two audience-specific CV positions in the separate, unpublished redesign are not part of this release.

## Implemented

- A standalone dark, mobile-first `/connect` page with the existing portrait, requested identity and bio, seven icon buttons, visible keyboard focus and large touch targets.
- Portfolio, LinkedIn, X, Telegram and Calendly destinations; the supplied downloadable PDF; UTF-8 vCard 3.0 with name, title, qualification, email, phone, portfolio and social links.
- An actual generated, independently decoded QR PNG. No QR service or tracking redirect.
- A private owner page for analytics and profile updates. Photograph and PDF uploads are stored in the database, not Vercel's temporary filesystem. Uploaded files remain private until published by saving the profile. Conflicting edits return a reload message rather than overwriting newer changes.
- Public content is statically rendered for immediate loading. A small same-origin API refreshes published details. If JavaScript or the API is unavailable, the approved build-time card and downloads remain usable. That fallback reflects the last built defaults, not subsequent database edits.
- Analytics store only `day, source, event, count`. No visitor identifiers, IP addresses, user-agent histories or public tracking cookies. Do Not Track and Global Privacy Control opt out. Admin sign-in uses an HttpOnly, SameSite cookie.
- Total, today, calendar-week (Monday–Sunday) and calendar-month visit counts in UTC; latest 90 recorded daily totals; all-time clicks and source counts. All aggregate days are retained in storage. Counts are visits, not unique people. CV and contact counts record initiation, not successful device saves. Book-a-Meeting counts are clicks, not confirmed Calendly bookings. Automated requests can affect counts; blocked requests, navigation before the profile loads, and privacy controls can undercount.

## Architecture

| Location | Purpose |
| --- | --- |
| `src/connect.html`, `src/connect-admin.html` | Standalone page templates |
| `dist/connect/card.css`, `card.js`, `admin.js` | Scoped card styling and browser behaviour |
| `data/connect-defaults.json` | Initial, approved public profile; never overwrites an existing database profile |
| `scripts/build-connect.cjs` | Builds only card pages, vCard and QR; leaves existing portfolio files alone |
| `api/connect.js` | Vercel Node API; public card/events/downloads and authenticated owner actions |
| `server/connect-model.cjs` | Validation, contact format, password/session checks and analytics periods |
| `server/connect-store.cjs`, `db/001-connect.sql` | Postgres in hosting; SQLite for local development; additive schema |
| `scripts/connect-dev.cjs` | Local HTTP adapter using the same API handler |

The database schema is versioned in `connect_schema`. First connection applies migration 001 using additive `CREATE TABLE IF NOT EXISTS` statements; it never resets profile data or counters. A provider database role needs permission to create these tables on first setup. Future migrations should get a new numbered SQL file and explicit upgrade logic. Take provider backups before future schema changes. Static portfolio pages do not depend on this database.

## Run locally

Use Node 24 and npm:

```sh
npm ci
npm run build
cp .env.example .env.local
npm run connect:password
# Add the two generated values to .env.local; keep the selected password private.
npm run preview
```

Open `http://localhost:4177/connect` on that computer. Owner page: `/connect/admin`. SQLite lives in `.local/connect.sqlite` and survives restarts. It and `.env.local` are ignored by Git. This local database is for development; it is not shared with a hosted deployment.

## Enable online edits and analytics

The public preview can work without configuration, but **hosted owner edits and analytics remain unavailable until these steps are completed**. The Vercel connector cannot currently access the portfolio project (project lookup returned 404 and the scoped project list was empty), so no production/preview secrets or hosted database were configured in this session.

1. Give the Vercel connection access to the existing **portfolio** project. Do not create a second website or change its production branch.
2. Connect a persistent Postgres database to this project. A provider's free tier, such as Neon, can be sufficient; review its current allowance. Use a dedicated database/branch for Preview and a separate one for Production so tests never alter live card data. No paid NFC platform is needed.
3. In Vercel → portfolio → Settings → Environment Variables, set these for **Preview** first:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Provider-issued pooled Postgres connection string with TLS enabled |
| `CONNECT_ADMIN_PASSWORD_HASH` | Value generated by `npm run connect:password` |
| `CONNECT_SESSION_SECRET` | Separate random value generated by the same helper |
| `CONNECT_ORIGIN` | Exact preview origin (`https://…vercel.app`), without a trailing slash |

Keep all secrets server-side. Never paste credentials into chat or commit `.env` files. Vercel's exact deployment and branch URLs are also accepted as same-origin write origins. Do not set `CONNECT_SQLITE_PATH` in Vercel: serverless disk is not persistent. TLS certificate checks are not disabled by the application.

4. Redeploy the isolated card branch, sign in at `/connect/admin`, edit a detail, reload the public card, and verify new counts. Verify database data survives a deployment. There is no default production password. Password changes invalidate existing sessions; sessions expire after eight hours. Sign-in is limited to ten attempts per 15-minute account bucket. If locked out, wait for the next bucket. Rotate the password hash and session secret to revoke access.
5. Configure separate Production values, with `CONNECT_ORIGIN=https://olamilekanalaga.co.uk`, and redeploy through the existing Git/Vercel process. The owner has approved the card-only production release; publishing the public card does not itself configure hosted analytics. Confirm the stable NFC and QR URLs on the actual domain before printing.

Only the setup requires hosting settings. Afterwards, update the photograph, text, social/meeting links and CV through the owner page without a code change. Photos support JPG/PNG/WebP; CVs support PDF; maximum 2 MB each. Media storage is capped at 50 files. An administrator can back up and remove unreferenced media through the database when needed; there is no destructive delete button in this first version. Replacing a CV does not remove the initial approved PDF from Git history or its static URL.

## Verification and remaining checks

The isolated release passed `npm run build`, `npm run lint`, 14 Node test results and 8 browser tests on 14 December 2026, including production-file preservation and the actual existing homepage. The published CV's SHA-256 matches the supplied attachment: `dec3f5b3bd550f1157b9a04e91f39aaab714f59d75abb4eb7d5aca6902d95dd2`.

- Build and static link validation cover both new card pages; a SHA-256 manifest verifies that all 47 existing public files retain their original production bytes. Tests also verify that the unapproved redesigned routes are absent.
- API checks exercise authentication, same-origin enforcement, invalid events, DNT/GPC, concurrent counter increments, persisted edits read by a fresh process, edit conflicts, upload publication, binary download integrity and sign-in throttling.
- QR is decoded from the generated PNG and checked against the exact QR URL. vCard checks cover CRLF, escaping, UTF-8 folding and expected contact fields.
- Browser checks cover the original homepage, card and owner pages, accessibility on the new pages, 320/390/412/1440-pixel layouts, all seven event types, actual CV/vCard/QR downloads, owner edits, and JavaScript-disabled fallback. Additional iPhone 13 and Pixel 7 touch-device profiles run in Chromium.
- Screenshots are generated in `artifacts/screenshots/` (ignored by Git).
- **No physical iPhone/Android/NFC testing was possible.** WebKit download was blocked by environment network policy; Chromium emulation does not establish Safari compatibility. Test Safari contact import, Android Contacts import, camera QR scan and an actual NFC tap before printing.
- External link destinations match the repository and the owner's supplied Calendly link. This environment blocks direct requests to those domains; their live destination pages remain unverified. See `docs/connect-link-audit.json`. This is not evidence the links are broken.
- Hosted Postgres and Vercel function persistence still require the connection/environment setup above. No analytics history is invented or seeded for a production dashboard.

## Decisions made

Single-owner password authentication was added because there was no existing login to reuse. Daily aggregate counters avoid a third-party tracking service. Postgres is the hosted persistence option because the existing site uses Vercel; SQLite remains local only. The card gets its own dark style without changing the approved portfolio design. Calendly is a plain external link, not an embedded scheduler or a new subscription. QR and NFC query parameters provide source attribution while preserving one stable page.
