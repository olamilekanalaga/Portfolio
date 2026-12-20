# Olamilekan Alaga — Services Portfolio

[olamilekanalaga.co.uk](https://olamilekanalaga.co.uk) presents one research-led professional identity, serving Web2 businesses and Web3 teams. DBB—Desire, Behaviour, Business—is the philosophy behind the work.

The existing static HTML/CSS architecture and Vercel deployment are retained. A small Node build generates reusable, accessible pages using the approved pastel design, plain-language services and original personal brand. No client-side framework or application JavaScript is needed to navigate the portfolio.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Identity and two service markets |
| `/web2` | Systems, ERP, analytics, automation and operational research |
| `/web3` | Research, growth, campaigns and ecosystem partnerships |
| `/work` | Detailed campaign cards, research, dashboards, prototypes and original evidence |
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
- `src/portfolio/work.cjs`: original campaign figures, contribution boundaries, case studies and project destinations.
- `src/portfolio/pages.cjs`, `components.cjs`: semantic page layouts and shared components.
- `src/portfolio/tokens.css`, `styles.css`: central design tokens and responsive styles.
- `scripts/build-portfolio.cjs`: generates portfolio HTML, CSS, self-hosted Inter fonts, robots and sitemap.
- `scripts/build-connect.cjs`: builds the existing card, vCard and printable QR.
- `dist`: Vercel output. Edit source files, then build; do not edit generated page HTML directly.

## Evidence and preservation

The original production homepage is preserved verbatim in `archive/production-432660a/index.html`, outside the public output. All pre-existing reports, photographs, campaign images, styles, downloads and card files remain available. Hash checks protect the archived homepage and the original public assets. Campaign figures retain their original attribution and limitations in [Campaign content notes](docs/CAMPAIGN_CONTENT_NOTES.md).

The service pages use concise supporting evidence; `/work` restores the detailed visual records. The construction delivery-recording application is distinguished from wider workflows still in design. Campaign totals are separate from individual contributions. The Aladdin report is a supplied historical export, not live performance or realised returns. Unavailable prototype deployments are labelled and link to original saved screenshots. No prices, testimonials or new results are invented.

## Verification and deployment

`npm run lint` validates generated routes, metadata, links, fonts and syntax. `npm test` runs 14 Node test results and 12 browser tests, including responsive screenshots and accessibility checks at 390, 768 and 1440px, restored image loading, evidence notes, navigation and enquiry actions, and the existing card/API regression suite. Additional checks cover 320/1024px reflow. Current screenshots and layout reports are written to `artifacts/brand-restoration/` (ignored by Git).

The existing Vercel project is `portfolio`: framework Other, output `dist`, install `npm ci --include=dev`, build `npm run build`. Its Git integration deploys `main` to the existing domain. See [Brand restoration handoff](docs/BRAND_RESTORATION.md) for current decisions and [Figma implementation handoff](docs/FIGMA_IMPLEMENTATION.md) for the preceding design release.

## Digital business card

The dark `/connect` page, CV, vCard, QR, Calendly link, API and owner dashboard are preserved. Static card access does not require a database. Hosted editing and analytics require the existing Postgres and authentication configuration described in [Connect setup](docs/CONNECT_HANDOFF.md); this redesign does not configure or replace those services.
