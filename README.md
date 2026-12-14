# Olamilekan Alaga — Personal Portfolio

A static personal portfolio presenting two distinct areas of Web3 experience:

- Campaign execution, KOL engagements and creator networks
- Data research, on-chain analysis and analytical product development

The campaign overview uses compact, factual reports. Programme-level figures are qualified close to the relevant metrics and remain separate from personal attribution.

## Structure

1. Introduction and portrait
2. Campaign Execution
3. Other KOL Engagements
4. Data, Research & Products
5. About Me and Contact

IFAGRITHM appears as a supporting current-build prototype inside Data, Research & Products. It is not presented as the owner of the historical Breshna, SEND or PRINT3R work.

## Local preview

Run:

```powershell
python -m http.server 4177 --directory dist
```

Then open [http://localhost:4177](http://localhost:4177).

## Verification

The existing portfolio remains static. The added digital business card has Node build, lint and automated test scripts. Verification uses:

- Browser checks at 1440px, 768px, 390px and 320px
- Campaign metric-grid checks at desktop and mobile widths
- Local asset, route, download and link validation
- Console-error and horizontal-overflow checks
- Desktop and mobile screenshot inspection

## Vercel

Framework: Other. Output directory: `dist`. Vercel installs with `npm ci --include=dev` and runs `npm run build` for the new contact card. The build does not regenerate or change the existing homepage or its assets. A Node API supports optional card editing and analytics; persistent hosted storage requires separate configuration.

The linked local project metadata identifies the existing Vercel project as `portfolio`. The custom production domain is `olamilekanalaga.co.uk`; domain and deployment status must be verified after a production push.

## Content boundaries

Campaign figures are programme-level records unless explicitly described otherwise. They are not combined into a total spend, payout, participant or audience claim. Historical campaign records are not IFAGRITHM client engagements.

The Aladdin terminal and alert bot remain separate. Bot milestones are observed export outcomes, not realised returns. Superteam and Aladdin screenshots remain supplied snapshots rather than live metrics.

The current owner-supplied CV is served as a PDF at `dist/assets/downloads/Olamilekan_Alaga_CV.pdf`.

See `docs/CAMPAIGN_CONTENT_NOTES.md` for campaign sources, qualifications and known discrepancies. `docs/card-links.json` records the approved public destinations.

## Digital business card

The independently styled `/connect` page uses the portrait and social links already present in this portfolio, plus the CV and Calendly link supplied on 14 December 2026. The card-only release excludes the separate portfolio redesign.

Use Node 24: `npm ci`, `npm run build`, `npm run lint`, `npm test`, then `npm run preview`. See [Connect setup and handoff](docs/CONNECT_HANDOFF.md) for NFC/QR addresses, owner login, hosting configuration and verification limits. The public card works without a database; hosted editing and analytics require the documented database and authentication settings.
