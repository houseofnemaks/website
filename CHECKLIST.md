# Technical checklist

**Tested on 23 December 2026, before going live.**

- The site ran on a local server in headless Chrome.
- Phone tests used a 412 × 823 screen, 4× CPU slowdown, and a 1.6 Mbps, 150 ms connection. These are the same conditions as Lighthouse's mobile test.
- Lighthouse itself couldn't be installed in the build environment. So each number below was measured directly in Chrome under those conditions, not taken from a Lighthouse score.
- **After going live**, run the free official test at pagespeed.web.dev on houseofnemaks.co.ke to confirm the 95+ scores.

| Requirement | Result | Status |
|---|---|---|
| Static site, free hosting, no paid tools | HTML, CSS and vanilla JS. Built with a single Node script that needs no packages. Hosted on GitHub Pages. KSh 0 per month. | ✅ |
| Content in data files | `site`, `seasons`, `groups`, `collection`, `stories`, `journal` and `prices` (all `.json`). A new piece needs one entry and one photo. | ✅ |
| New piece works before the next build | The browser re-reads the data files, so new pieces appear in grids at once. A new piece's own page is drawn by `404.html` until GitHub rebuilds (about 1 minute). Tested. | ✅ |
| LCP under 2.5 s (phone, slow 4G) | Home 1.9 s · collection 2.1 s · piece 1.6 s · Koti 1.3 s · booking 0.9 s · journal post 1.7 s | ✅ |
| First-load weight under 1.5 MB | Home 957 KB including the first film · collection 961 KB · piece 421 KB · booking 225 KB | ✅ |
| Films | 8 silent loops from real photos (3.6 MB in total, 60–670 KB each). Each shows a still first and loads its film only when on screen. Nothing plays with reduced motion or data saver. A **Pause films** button stops them all and the choice is remembered (WCAG 2.2.2). Tested. | ✅ |
| Layout shift (CLS) | 0.003 or less on every page tested | ✅ |
| Responsive images | WebP at 640 and 1200 px with a JPEG fallback, `srcset` and `sizes`, lazy below the fold. The hero has a dedicated phone crop and is preloaded. | ✅ |
| Fonts | Self-hosted and subset to Latin. About 30 KB of Poppins and 45 KB of Lora load on first view. | ✅ |
| WCAG 2.2 AA contrast | All text pairs measured at 4.5:1 or higher (gold text 5.1:1, body text 7.5:1). Input borders 3.6:1. | ✅ (see trade-off 1) |
| Alt text | Every image has alt text describing the garment. The logo uses empty alt next to the visible name. | ✅ |
| Keyboard and focus | Skip link, visible gold focus ring, the menu closes with Escape, and the tape markers are focusable links. | ✅ |
| Lightbox / quick view | Native modal `<dialog>`: keeps focus inside, closes with Escape, returns focus to the card. Tested with the keyboard. | ✅ |
| Forms | Every field has a label, required fields are marked, and errors show in words linked to the field, with a summary announced. | ✅ |
| Headings and links | One H1 per page, no skipped levels, no duplicate IDs, no broken internal links (all 39 pages checked automatically). | ✅ |
| Reduced motion | Reveals and smooth scrolling switch off. The tape just updates its position without animating. | ✅ |
| Works without JavaScript | All content is in the built HTML. Only the quick view, filters and form need JS, and the form explains the alternatives. | ✅ |
| Titles, meta, Open Graph | A unique title and description on every page. Piece pages use their own photo as the share image. | ✅ |
| Structured data | ClothingStore on the home page, with offers from the price table. Product on each piece page. | ✅ |
| sitemap.xml and robots.txt | The sitemap is generated on every build (38 URLs). | ✅ |
| Kenyan search terms | Used in titles and descriptions: "made to measure … Nairobi", "ruracio gowns", "bridesmaid … Nairobi", "tailored suits in Nairobi". | ✅ |
| Privacy | No trackers, no cookies, no Google Fonts requests. The booking form stores nothing; it opens WhatsApp or email. No analytics installed. If you want numbers later, the free, cookie-free option is GoatCounter. | ✅ |
| Client photos only with permission | The "Dressed by Nemak's" wall shows a photo only when its permission is marked "yes". All are currently `[PLACEHOLDER]`, so the wall is hidden. | ⚠️ needs you |
| WhatsApp everywhere | A floating button on every page, "Book this piece" with the piece name filled in, and click-to-call and click-to-email links. | ✅ |
| Lighthouse 95+ in all four categories | Not measured with Lighthouse here; the measured inputs above all point to a pass. Confirm on pagespeed.web.dev after going live. | ⏳ to confirm |

## Trade-offs, stated honestly

1. **Dark gold.** The brief's dark gold, #8F6B1E, measured 4.16:1 on the calico background, which is below AA. Gold text now uses #7E5E18, slightly darker (5.1:1). The main gold, #B8913A, is unchanged.
2. **Serif font.** The serif is **Lora**, not Cormorant Garamond. Cormorant couldn't be downloaded in this environment, and the brief allows "or similar". To switch, add the Cormorant files to `fonts/` and change one line in `css/site.css` (`--serif`).
3. **Pieces added between builds.** Their own page is drawn in the browser by `404.html` until GitHub rebuilds a minute later. Google only indexes them after the rebuild, which happens automatically.
4. **One crop is low-resolution.** The satin column photo is cut from the cape gown group photo, which is only 346 px wide. It looks soft on large screens. Replace it with a proper photo when you can.
5. **Films made from photos.** The films are made from still photographs, using slow camera drift and dissolves, so nobody moves or walks. Real video clips from your Instagram and TikTok originals would be stronger. Swap them in with the same file names (GUIDE.md, section 4).
6. **Photo optimisation.** Photos you upload yourself are served as plain JPEGs, without WebP versions. That's fine if they are about 1200 px wide and under 400 KB.


## Update: new pieces and real reels (24 Dec 2026)

- 47 pages built (8 new piece pages). Accessibility check: 0 problems, 0 broken links.
- Reels: all 6 previews play when on screen; the full reel opens with sound, and Escape closes it, pauses it and returns focus.
- Throttled phone: Home LCP 1.9 s (979 KB), Collection 2.2 s (982 KB), print shirt jacket page 1.5 s (556 KB). CLS ≤ 0.003.
- Full reels with sound load only when tapped (1.6–6.3 MB each).
