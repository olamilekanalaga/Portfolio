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

Requires Python 3, Node.js and npm. Production requires no runtime or dependency installation.

```sh
npm ci
npm run build
npm run lint
npm test
npm run preview
```

Preview runs on port 4177. Playwright expects Chromium at `/usr/bin/chromium` (adjust the config for another installation). Original image assets are preserved; optimised WebP derivatives are committed.

## Deployment

Vercel Framework: Other; output: `dist`; no install/build commands. Edit `src` and run `npm run build` before committing. Six directory index pages support direct visits and refreshes. `vercel.json` enables clean URLs.

**Review branch only. Do not merge to main or deploy to production until preview approval.**

See [redesign handoff](docs/REDESIGN_HANDOFF.md) for evidence boundaries, missing project information, implementation decisions and CV approval requirements. The unapproved CV is retained locally outside this repository and the public `dist` directory.
