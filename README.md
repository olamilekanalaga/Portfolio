# Olamilekan Alaga — personal brand

**Understanding business through data.** Data Scientist | Business & Economic Intelligence.

DBB — Desire → Behaviour → Business — is the philosophy behind two service markets: Web3 & Ecosystem Intelligence, and Business & Operational Intelligence.

## Structure

- `src/`: editable page content for the six routes.
- `scripts/build.py`: standard-library static page generator; shared header/footer and SEO.
- `dist/`: committed, deployable static HTML, CSS, JavaScript and preserved assets.
- `docs/`: evidence notes, original-content archive, link audit and review handoff.
- `tests/`: responsive, accessibility and interaction tests.

## Develop and validate

Requires Python 3, Node.js 24 and npm. The portfolio pages stay static; the new contact-card API uses a Node function and persistent Postgres when hosted.

```sh
npm ci
npm run build
npm run lint
npm test
npm run preview
```

Preview runs on port 4177. Playwright expects Chromium at `/usr/bin/chromium` (adjust the config for another installation). Original image assets are preserved; optimised WebP derivatives are committed.

## Deployment

Vercel Framework: Other; output: `dist`; install: `npm ci --include=dev` (the QR builder is a development dependency); build: `node scripts/build-connect.cjs`. Edit portfolio `src` and run `npm run build` before committing. The six portfolio pages remain unchanged by the card addition; `/connect` and `/connect/admin` are independent routes. `vercel.json` enables clean URLs and deploys `api/connect.js`.

The NFC card, printable QR, owner controls and privacy-friendly analytics are documented in [Connect setup and handoff](docs/CONNECT_HANDOFF.md). The card uses the CV and Calendly link supplied by the owner on 14 December 2026. Hosted editing and analytics need database and owner-auth environment variables; the public card works with its approved defaults before that setup.

**Review branch only. Do not merge to main or deploy to production until preview approval.**

See [redesign handoff](docs/REDESIGN_HANDOFF.md) for evidence boundaries, missing project information, implementation decisions and CV approval requirements. The unapproved CV is retained locally outside this repository and the public `dist` directory.
