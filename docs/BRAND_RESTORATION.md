# Plain-language services and original brand restoration

This update extends production `4fa785efefcfde36a53577ee0b6999d939e9f515`. It keeps the pastel blocks, Inter, 12px cards and static build, while following the owner's newer request for simpler language and restored visual evidence. Earlier fixed Figma page-height checks no longer apply to the expanded content.

## Content and identity

- Exact requested homepage headline and description. Web2 services use everyday questions about records, money, customers and routine work. Web3 covers user research, growth planning, campaigns and partnerships.
- The original `assets/identity/olamilekan-portrait.jpeg` is used directly. No replacement photograph was generated. The original avatar, ⭕️La_Crrypt💰₿ identity, @Ola_Crrypt handle, LinkedIn/GitHub/Telegram/Dune icons and destinations are restored. X uses a lightweight inline icon.
- The restored generic CV link points to the original approved `assets/downloads/Olamilekan_Alaga_CV.pdf`. It is not relabelled as a new market-specific CV. The digital card retains its separately approved PDF and all existing functionality.
- `/work` is the new Selected Work route. Services stay ahead of proof on the homepage and market pages. Detailed case studies, campaign metrics and original previews are kept off the homepage.

## Source and evidence boundaries

The archived production homepage, `docs/card-links.json` and `docs/CAMPAIGN_CONTENT_NOTES.md` supply the restored records. The archive and all original asset bytes remain unchanged. `src/portfolio/work.cjs` stores the public case-study content and qualifications.

SEND, Breshna and PRINT3R retain the original figures, with estimated/reported labels and visible reward/budget/spend caveats. My contribution is campaign coordination; overall programme results are not attributed to one person. Expandable evidence notes preserve source discrepancies, unavailable payout records, the qualifying first-game condition, role dates versus programme duration and separate competition boundaries. No combined vanity total is created.

deBridge remains a completed internship with NDA-protected research. Nansen/AlphaTrail remains an offline API research demo, not employment. Superteam images remain supplied snapshots. Aladdin Terminal and Alert Bot remain separate; demo data, unverified trained-model capabilities, observation gaps and no executed-return claims remain explicit. IFAGRITHM remains a prototype with historical records separated from illustrative examples. Original additional creator/community project links remain accessible in a disclosure panel without implying employment or client results.

## External destinations checked

Checked through the connected web service on 20 December 2026:

| Destination | Result | Public treatment |
| --- | --- | --- |
| DJ Civils | HTTP 200, sign-in screen | Link explicitly says sign-in required |
| Superteam UK startup directory | HTTP 200 | Directory link retained |
| Calendly | HTTP 200 | Existing booking link retained |
| Aladdin Terminal deployment | HTTP 404, deployment not found | Labelled live demo unavailable; link opens original screenshot |
| IFAGRITHM demo deployment | HTTP 404, deployment not found | Labelled live demo unavailable; link opens original screenshot |

The two unavailable original deployment addresses remain in source/archive for recovery. No replacement URLs are invented. Nansen's known offline status is retained. Social links reuse the archived destinations; automated platform access does not prove an employment or business relationship.

## Implementation and verification

Seven portfolio pages plus menu, `/business` compatibility alias and unchanged `/connect`. Shared components provide portrait, social links, project previews, metric cards and evidence disclosures. Images have explicit dimensions; below-fold previews load lazily and link to the full original image. No animation, framework, runtime dependency or database migration is added.

Build, link/syntax checks and the existing Node/browser suite are used before release. Browser checks cover 390, 768 and 1440px, image loading, accessibility, no overflow, navigation, booking destination, CV downloads, original evidence and disclosure controls. Reflow checks additionally cover 320 and 1024px. The complete card/API regression suite runs against isolated test storage. No booking, email or production analytics write is performed as a test.

Backup: `backup/pre-brand-restoration-20261220`. Implementation branch: `update/plain-language-and-selected-work`. Release through the existing GitHub-to-Vercel workflow; no domain, database or unrelated repository changes. Physical-device Safari testing is not claimed. Existing hosted card editing/analytics configuration remains outside this content update.
