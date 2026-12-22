# Founder testimonials

This focused update adds EdenFi and Breshna recordings inside the existing
creator/community work section. The homepage, other services, original evidence,
brand assets, contact details, booking integration and `/connect` are preserved.

## Public links

- Community section: https://olamilekanalaga.co.uk/work#founder-testimonials
- EdenFi: https://olamilekanalaga.co.uk/testimonials/edenfi
- Breshna: https://olamilekanalaga.co.uk/testimonials/breshna

Each direct page is public and immediately displays the project, contribution and
audio player. Unique canonical, Open Graph and Twitter metadata use a 1200 × 630
PNG made with the existing project logo and portfolio colours. Share buttons use
the device share sheet when supported, then clipboard or a visible copyable URL.
Social platforms decide how and when their cached preview is displayed.

## Source and evidence

Olamilekan supplied both recordings in this conversation and explicitly requested
publication. No third-party download or paid service is used. The uploaded MP4s
are preserved byte-for-byte as the captioned originals:

| Upload | Public copy | SHA-256 |
| --- | --- | --- |
| EdenFi-Proof-of-Work.mp4 | `dist/assets/testimonials/edenfi-original.mp4` | `cef54b5650b74a3fdabbaec264d0010b9c9ccdfbe62a361772e07675afa6a841` |
| Breshna-10000-Post-51s.mp4 | `dist/assets/testimonials/breshna-original.mp4` | `259dd25e86d871468fc6cd0f0b76b45dcaf6aff760f0764dca2c456f1d9274e8` |

MP3s contain the complete audio tracks, encoded at 128 kbps without trimming,
voice generation, speed changes or audio overlays. Measured encoded durations
are approximately 51.17 seconds (EdenFi) and 51.33 seconds (Breshna), displayed as
51 seconds. Each MP3 is about 0.8 MB and loads only after interaction.

The EdenFi headline quote and both role descriptions came from the user's brief.
Breshna's quote is taken from the supplied recording's captions at approximately
26–32 seconds. Expandable text reproduces the on-screen captions; it is not an
independent verification of the founder's account. Breshna's historical 10,000-user
statement remains in that attributed account, not a new personal performance
metric. Existing campaign budget/reward/contribution qualifications are retained.
Neither role is described as Discord management.

## Implementation and maintenance

- `src/portfolio/testimonials.cjs`: records, quotes, supplied captions, shared
  cards, community section and direct pages. Keep future recordings absent until
  an authorised file is available; a missing source does not create an audio player.
- `src/portfolio/testimonials.js`: progressive audio controls, seek/progress,
  single-recording playback, error/retry handling and sharing. No autoplay,
  third-party player, cookies or added analytics.
- `src/portfolio/pages.cjs`: community insertion and a Web3 evidence link.
- `src/portfolio/styles.css`: scoped styles using the existing tokens.
- `scripts/build-portfolio.cjs`: static routes, scripts, sharing metadata/sitemap.
- `scripts/connect-dev.cjs`: audio/video MIME types and byte-range responses for
  accurate local playback/seek testing; the deployed contact API is unchanged.
- `vercel.json`: explicit routes through the existing production deployment.
- `scripts/generate-testimonial-shares.cjs`: regenerate the social PNGs offline
  using the installed Chromium after changing logos or titles.

Rebuild with `npm run build`. Native audio controls and direct audio/video links
remain available when JavaScript is disabled. Enhanced controls and the
single-recording rule require JavaScript. Only the small player script is loaded
on `/work` and the two testimonial pages.

## Verification

Commands: `npm run build`, `npm run lint`, `npm test`, `git diff --check`.

`tests/testimonials.spec.cjs` checks real MP3 decoding/playback and duration,
pause, seeking with pointer/keyboard, completion/replay, one recording at a time,
byte-range responses, load-error recovery, no autoplay, public routes, sharing,
native no-JavaScript fallback, metadata, accessible controls and captions.
Screenshots are generated at 390, 768 and 1440 px under
`artifacts/founder-testimonials/`. Existing portfolio, card, preservation and
API tests run as well. Browser tests use Chromium, including mobile-sized
viewports; they do not represent tests on physical iPhones or Android phones.

Deployment uses the existing GitHub main → Vercel workflow. The pre-change
production revision is preserved on `backup/pre-founder-testimonials`.
