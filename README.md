# Olamilekan Alaga — Services Portfolio

[olamilekanalaga.co.uk](https://olamilekanalaga.co.uk) presents one research-led professional identity, serving Web2 businesses and Web3 teams. DBB—Desire, Behaviour, Business—is the philosophy behind the work.

The existing static HTML/CSS architecture and Vercel deployment are retained. A small Node build generates reusable, accessible pages from the owner's latest Figma design. No client-side framework or application JavaScript is needed to navigate the portfolio.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Identity and two service markets |
| `/web2` | Systems, ERP, analytics, automation and operational research |
| `/web3` | Research, growth, campaigns and ecosystem partnerships |
| `/about` | DBB, professional background and supporting capabilities |
| `/insights` | Existing research report and research approach |
| `/contact` | Web2/Web3 enquiries, booking, social links and business card |
| `/menu` | Accessible mobile navigation; ordinary links work without JavaScript |
| `/business` | Compatibility alias, canonical to `/web2` |
| `/connect` | Existing independently styled NFC/QR business card |

## Development

Use Node 24:

```sh
npm ci
npm run build
npm run lint
npm test
npm run preview
```

Preview locally at `http://localhost:4177`. Playwright uses `/usr/bin/chromium`; install Chromium or adjust its executable path for your machine. The test server uses an isolated temporary SQLite database, never production data.

## Editing

- `src/portfolio/content.cjs`: services, professional background, metadata and existing profile links.
- `src/portfolio/pages.cjs`, `components.cjs`: semantic page layouts and shared components.
- `src/portfolio/tokens.css`, `styles.css`: central design tokens and responsive styles.
- `scripts/build-portfolio.cjs`: generates portfolio HTML, CSS, self-hosted Inter fonts, robots and sitemap.
- `scripts/build-connect.cjs`: builds the existing card, vCard and printable QR.
- `dist`: Vercel output. Edit source files, then build; do not edit generated page HTML directly.

## Evidence and preservation

The original production homepage is preserved verbatim in `archive/production-432660a/index.html`, outside the public output. All pre-existing reports, photographs, campaign images, styles, downloads and card files remain available. Hash checks protect the archived homepage and the original public assets. Campaign figures retain their original attribution and limitations in [Campaign content notes](docs/CAMPAIGN_CONTENT_NOTES.md).

The new service pages use concise supporting evidence. The construction delivery-recording application is distinguished from ERP workflows still in design. The Aladdin report is explicitly a supplied historical export, not live performance or realised returns. No prices, testimonials or new results are invented.

## Verification and deployment

`npm run lint` validates generated routes, metadata, links, fonts and syntax. `npm test` runs 14 Node test results and 11 browser tests, including responsive screenshots and accessibility checks at 390, 768 and 1440px, navigation and enquiry actions, and the existing card/API regression suite. Portfolio screenshots and layout reports are written to `artifacts/figma-services/` (ignored by Git).

The existing Vercel project is `portfolio`: framework Other, output `dist`, install `npm ci --include=dev`, build `npm run build`. Its Git integration deploys `main` to the existing domain. See [Figma implementation handoff](docs/FIGMA_IMPLEMENTATION.md) for source frames, visual decisions and verification limits.

## Digital business card

The dark `/connect` page, CV, vCard, QR, Calendly link, API and owner dashboard are preserved. Static card access does not require a database. Hosted editing and analytics require the existing Postgres and authentication configuration described in [Connect setup](docs/CONNECT_HANDOFF.md); this redesign does not configure or replace those services.
