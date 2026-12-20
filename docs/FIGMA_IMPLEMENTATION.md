# Latest Figma portfolio implementation

Source of truth: [owner's Figma file](https://www.figma.com/design/PNqTKyttlsZqrQuRRIo1Oh?node-id=3-1305). All fourteen supplied frames and their prototype interactions were inspected before implementation. This implementation starts from live production commit `432660a4dfcd7c6623beee9a22e19de994170ede`, not the earlier unmerged redesign.

## Frame map

| Page | 1440px frame | 390px frame | Desktop / mobile page height |
| --- | --- | --- | --- |
| Home | 3:1305 | 3:1841 | 1159 / 1412 |
| Web2 | 3:1508 | 3:2025 | 1539 / 1952 |
| Web3 | 3:1383 | 3:1910 | 1416 / 1892 |
| About | 3:1606 | 3:2117 | 2529 / 3019 |
| Insights | 3:1699 | 3:2203 | 1348 / 1499 |
| Contact | 3:1763 | 3:2261 | 1332 / 1430 |
| Menu | 3:1833 | 3:2323 | panel 403 / 300 |

Page heights and section geometry match the supplied frames at their target widths. Font antialiasing can differ between Figma's renderer and browsers. Tablet layouts use fluid grids and typography because no tablet frames were supplied. All text is real selectable HTML; no reference screenshots are used as interface assets.

## Visual system

Self-hosted Inter 400/500/600; background `#F5F6FC`, primary `#20243A`, secondary `#59647C`, border `#E4E5F0`, sage `#E4F1E7`, peach `#FBEBD9`, lavender `#EEE8FF`, blue `#E9EDFF`, white `#FFFFFF`. Cards use 12px radii and 1px borders. Buttons and menu use Figma's 8px radii. No gradients, animation or third-party embeds were added.

Desktop gutters are 80px in a maximum 1440px layout, tablet gutters 32px, mobile gutters 24px. Desktop page spacing is 30px; mobile is 22px. Service cards preserve row-major ordering when stacked on mobile. Text-width allowances account for Figma's inset strokes without fixed container widths.

Fonts come from `@fontsource/inter@5.2.8` under the SIL Open Font License. Its Latin subset omits the right arrow used in the design, so `src/portfolio/fonts/inter-arrow-600.woff2` contains only U+2192, subset from `inter-ui@4.1.1`'s `web/Inter-SemiBold.woff2`. Both font licenses accompany the distribution. Fonts are served locally; no Google Fonts or analytics request is introduced.

## Content and functional decisions

- Latest Figma copy and service hierarchy take precedence over earlier portfolio drafts. The homepage is concise; detailed DBB content is on About. The About identity panel is text, as shown in the latest frames. Existing photography remains in the digital card, metadata and assets.
- Navigation uses real routes and an independent `/menu` page. It works without JavaScript, preserves normal scrolling and supports browser Back. Existing `/business` links resolve to Web2 with the correct canonical URL.
- Web2 and Web3 enquiry links open the existing email address with distinct subject lines. Calendly and social links reuse existing verified destinations. No enquiry or booking is submitted during tests.
- The Insights DBB link goes directly to `/about#dbb`. The report and digital card use same-site links; visitors retain browser Back. External sites open a new tab with `noopener noreferrer`.
- Portfolio content is statically generated from source; the existing card's database-backed owner editing remains independent. No database migration or environment-secret changes are part of this release.
- Existing project evidence is preserved outside the new service-led presentation, not deleted. The archived homepage and original public assets are covered by preservation tests. FoundersLab and unrelated repositories are untouched.

## Validation

- Production build and lint pass.
- 14 Node test results and 11 Playwright tests pass, including the pre-existing card/API/download/QR/authentication tests.
- All six pages plus menu captured at 390, 768 and 1440px. Side-by-side Figma comparisons reviewed at desktop and mobile; tablet reviewed for reflow. No horizontal overflow, clipping or browser errors in the tested layouts.
- Axe WCAG 2 A/AA and 2.1 A/AA checks pass across all 21 portfolio layouts. This automated result is not a complete accessibility certification.
- Navigation, service CTAs, market links, mailto subjects, report download, DBB anchor, Calendly destination, `/business`, and digital card tested. Booking popup checked with interception; no booking created.
- Existing Calendly, Telegram and GitHub destinations responded successfully through the web connector. LinkedIn and X were resolved by the connector's provider; direct unauthenticated browser access was not established.
- Local browser captures are Chromium. Physical iPhone/Android testing and Safari rendering are not claimed. Existing card limitations and hosted persistence setup remain in `CONNECT_HANDOFF.md`.

## Release and rollback

Implementation branch: `redesign/figma-services`. Backup: `backup/pre-figma-services-20261217`. Production uses the existing GitHub → Vercel integration on `main`, without domain changes. Review the release PR and its Vercel status for the exact deployed commit.

To roll back, use the previous Vercel deployment or revert the release merge commit on `main`; do not reset the database or force-push history. The backup branch provides the complete prior source. Production verification results and screenshot delivery are recorded separately in the final implementation report.
