# chen-yanjun.com

Personal academic site, built with [Astro](https://astro.build/) and deployed on Cloudflare Pages.

## Quick start

```bash
# Install dependencies (one-time)
npm install

# Run dev server at http://localhost:4321
npm run dev

# Build static site to ./dist
npm run build

# Preview the built site locally
npm run preview
```

Requires Node.js 18.17+ or 20.3+ (recommended: 20 LTS).

---

## How content is organized

Everything you might want to edit lives in plain files. **You should never need to touch component code to update content.**

| What you want to change | File to edit |
|--|--|
| Bio, photo, name, CV link, signature, footer | `src/config.ts` |
| Add / edit a publication | `src/content/publications/*.md` (one file per paper) |
| Add / edit a fun project | `src/content/projects/*.md` |
| Site colors, fonts, spacing | `src/styles/global.css` (CSS variables at the top) |
| News items (newest first, plain text) | `src/data/news.ts` |
| Chinese biography and interface labels | `src/i18n.ts` |

### English and Chinese versions

- `chen-yanjun.com` remains the English homepage.
- `chen-yanjun.cn` and `www.chen-yanjun.cn` serve the pre-rendered Chinese homepage
  at the root URL. No client-side translation or language flash is needed.
- Both versions share the original Yanjun Chen signature logo and publication
  titles, English / romanized author names, venues, awards, assets, and resource
  links. Author ordering, bold names, and contribution stars are preserved.
  Chinese biography and News use 陈彦君 and 韩腾. Both introductions show the
  institute name as plain text and retain the link to Prof. Teng Han.
  The CV remains the existing English PDF; its Chinese tooltip
  says so. Chinese resource buttons read pdf / doi / 视频.
- The language switch uses flat EN / 中 text with the current language bold,
  without an underline, rounded pill, colored background, or shadow. Switching always opens
  the other domain's homepage at the top; section anchors are never copied.
  The header contains only the signature (which links home) and language switch.
  On wide desktops the switch aligns with the right edge of News; on smaller
  screens it sits beside the signature. Existing `#home` and `#publication`
  links still work. The switch supports keyboard navigation, native links without
  JavaScript, and reduced-motion preferences.
- Edit both `text` and `textZh` for each News item. Dates can be `M/D/YYYY`
  or `M/YYYY` for month-only milestones. Project awards can use
  `awardZh`; preview captions can use `previewNoteZh`.
- Preview Chinese locally at `/zh/`. `worker/localized.js` handles domain routing,
  then delegates to the existing media worker; `wrangler.jsonc` selects this entry.
- `npm test` builds both languages and checks routing, metadata, links, and 404s.

The English-only baseline is recorded in
[`archives/2026-10-25-before-chinese-version/`](archives/2026-10-25-before-chinese-version/).
Its manifest identifies the complete previous Git revision for recovery.

Domain routing uses the existing Cloudflare Static Assets binding; see the
[Cloudflare binding documentation](https://developers.cloudflare.com/workers/static-assets/binding/).

At 1380px and wider, News has its own 280–350px sidebar with an 18px heading.
A light divider separates the heading from the list. Muted blue-gray, semibold
dates sit above left-aligned text, both matching the 16px biography.
The panel fits the latest three items. Scroll inside it to read older news;
two seconds after the pointer leaves, it smoothly returns to the top. Returning the
pointer cancels the pending reset, and keyboard focus pauses it. Reduced-motion
preferences disable the return animation. The blue marker appears only on hover.

Publication buttons use lighter tints of Email (PDF), CV (DOI), and Google
Scholar (Video). All three keep dark, regular-weight labels at 80 × 38 px.

### Biography archive

The English and Chinese introductions before the December 14, 2026 refresh
are saved in [the bilingual snapshot](archives/2026-12-14-before-bio-update/biography.txt).
It includes the Git revision for restoring the original links and descriptions.
Edit the three current paragraphs in `src/config.ts` (English) and `src/i18n.ts`
(Chinese): `hero.bio` (current position), `hero.interests` (research), and
`hero.background` (research experience and degrees).
`hero.collaboration` is the short invitation above the contact buttons,
separated from the biography by a thin light-gray rule.

Before the October 25, 2026 refresh, the original biography, Hero component, and
NailBender preview date were saved in
[`archives/2026-10-25-before-bio-update/`](archives/2026-10-25-before-bio-update/).
These source snapshots are also tracked in Git and are not served by the website.
`biography.txt` is a readable plain-text copy of the previous introduction.
`manifest.json` records the original commit, source-file mapping, and recovery notes.

To restore only the pre-October biography, copy `hero.bio` and `hero.interests` from the
archived `config.ts.txt` and set `hero.background` to an empty string. Preserve any
unrelated changes made since the archive. The archived `Hero.astro.txt` also retains
the original two-paragraph layout if it is needed later.

### Adding a new publication

Create a new file in `src/content/publications/`, e.g. `00-new-paper.md`:

```markdown
---
title: "Paper Title Here"
authors: "Author One, **Yanjun Chen**, Author Three"
venue: "CHI 2026: ACM Conference on Human Factors in Computing Systems"
year: 2026
order: 0          # lower number = appears higher on the page
paperUrl: "/uploads/your-paper.pdf"
doiUrl: "https://doi.org/..."
videoUrl: "https://www.youtube.com/watch?v=..."
previewVideo: "/uploads/your-preview.mp4"
---
```

- Wrap your own name in `**double asterisks**` to bold it in the author list.
- `order: 0` puts it at the top. Existing papers go from `order: 1` (newest) downward.
- Drop the PDF and preview video into `public/uploads/`.
- Any of the URL fields can be omitted — buttons only show if a URL is set.

### Adding a fun project

Same idea, in `src/content/projects/`:

```markdown
---
title: "Project Name"
venue: "Some Conference 2025"
year: 2025
order: 0
image: "/uploads/your-image.jpg"
award: "🏆 Best Demo"   # optional
---
```

---

## Migrating content from the old WordPress site

Your existing PDFs, videos, and images currently live at
`https://chen-yanjun.com/wp-content/uploads/...` and `https://chen-yanjun.com/uploads/...`.

1. Download everything from the old site's `/uploads/` and `/wp-content/uploads/` folders.
2. Drop the files into this repo's `public/uploads/` folder.
3. The Markdown files already reference them at `/uploads/<filename>` — no path changes needed.

Both homepages use `public/uploads/yanjun-portrait.webp`, exported from `Myphoto.png`.
Both sites use [Twemoji Waving Hand: Light Skin Tone](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f44b-1f3fb.svg)
by Twitter and contributors ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), mirrored to face right.
Astro renders the local `src/assets/favicon.svg` as a 64px PNG for browser tabs.
The square framing and 18px corner radius are set by `.hero-photo` in CSS.
The previous portrait remains available at `public/uploads/cropped-me.png`.

### Tip: shrink those preview videos

The original site serves preview clips as full-size `.mp4`. Re-encode to ~720p and a few seconds long to keep page loads snappy:

```bash
# Example using ffmpeg
ffmpeg -i original.mp4 -t 6 -vf scale=-2:720 -c:v libx264 -crf 28 -an preview.mp4
```

A 1–2 MB preview file is plenty.

### October 31, 2026 — CV and NailBender release

- Both domains use the updated `public/uploads/Yanjun_Chen.pdf`. The shared CV
  link includes `?v=20261031` so returning visitors request the new version.
- NailBender now links to `https://dl.acm.org/doi/10.1145/3830398.3830525`.
  Its existing YouTube button is unchanged. The PDF button was pending at this
  release and was enabled in the November 4 update below.
- The old SOON image and date overlay are replaced by `nailbender.mp4`, with
  a matching first-frame poster at `public/uploads/posters/nailbender.jpg`.
  The `.com` autoplay and `.cn` poster / click-to-play behavior is unchanged.
- The entire 26.6-second clip is retained. The web version is 960 × 540, 24 fps,
  H.264 / yuv420p, without audio, and has fast-start metadata. It is 1,407,515
  bytes rather than 38,200,001 bytes (96.3% smaller). The poster is 20,520 bytes.
- The untouched original video is backed up locally outside the deployed site
  at `../Backup/2026-10-31-nailbender/nailbender-original.mp4` (SHA-256
  `38f57d47d5ce293901432531ee59f17dbb85026b458fab49a8d0dbe4663952ce`).
  The earlier CV and NailBender metadata remain recoverable from Git revision
  `0cd65a8`; the old preview image is also retained.

Reproduce the web encoding from the original backup (use a new output filename):

```bash
ffmpeg -i nailbender-original.mp4 -map 0:v:0 -vf "scale=960:540:flags=lanczos,fps=24,setsar=1" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -an -sn -dn -map_metadata -1 -movflags +faststart nailbender-preview.mp4
```

### November 4, 2026 — NailBender presentation and PDF

- News now leads with “Presented NailBender at UIST 2026.” dated November 4,
  with the corresponding Chinese copy on `.cn`.
- The NailBender pdf button now opens the same-origin file
  `public/uploads/NailBender-Exploring-Nail-Flexion-for-Haptic-Input-and-Output.pdf`,
  matching the other papers. Neither language version depends on Google Drive.
  The DOI, YouTube link, and compressed preview remain unchanged.
- The supplied PDF was 28,129,305 bytes, above the hosting limit of 25 MiB.
  Lossless PNG-predictor image compression reduced it to 23,082,927 bytes,
  retaining all image samples, full resolution, text, annotations, tags, and
  fast web view. All 14 pages have identical text, links, and rendered pixels
  at 96 dpi before and after optimization.
- The untouched original and verification records are saved locally outside
  the website in `../Backup/2026-11-04-nailbender-pdf/`. The original SHA-256 is
  `9b76cce041f090d9e619dd447e0f8b64094954230b58b3501a21b5c4639b0dbf`;
  the hosted PDF SHA-256 is
  `152d8fce1da9404eb0b61155f88495b2d6a3f77263e581860f8e773feea3e99a`.

---

## Deploying to Cloudflare Pages

1. Push this repo to GitHub (or GitLab).
2. Go to [Cloudflare Pages dashboard](https://dash.cloudflare.com/) → **Create a project** → connect to your repo.
3. Use these build settings:
   - **Framework preset**: Astro
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `20` (set under environment variables: `NODE_VERSION=20`)
4. Click **Save and Deploy**. First build takes ~1 minute.
5. In **Custom domains**, add `chen-yanjun.com` and `www.chen-yanjun.com`.
   - Cloudflare will guide you through DNS setup. If your domain is already on Cloudflare, this is one click.

After this, every `git push` to your main branch automatically rebuilds and deploys the site.

---

## Stack

- **Astro 6** — static site generator. Outputs zero JS by default.
- **No CSS framework** — plain CSS with custom properties. ~5 KB gzipped.
- **Small client-side scripts** — for interactions such as News sizing and delayed scroll reset.
- **Total build output** for a site this size: well under 100 KB of HTML/CSS (videos and PDFs excluded).

## Why this is easier to maintain than WordPress

- No database, no PHP, no plugin updates, no security patches.
- Adding a paper = creating one Markdown file and `git push`.
- Versioned in git — full history of every edit.
- Free hosting on Cloudflare Pages with global CDN.
