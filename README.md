# House of Nemak's website · Kipimo

## The concept

Kipimo means "the measure". *Kipimo ni heshima: to measure someone properly is to respect them.* The site reads in the same order as a fitting: the welcome, the belief, the room, the hands, the clothes, the proof, the promises and the invitation.

A gold tape measure runs down the left edge of every page. It fills as you scroll, and a diamond marks each chapter. Tap a diamond to jump to that chapter. The tape is the site's one interactive moment and its only graphic device.

The photographs do the selling, so the interface stays quiet around them. Every piece has a short story: what it is for, the cut, the fabric and why we chose it, how it feels, and its price. The site is warm, honest and Kenyan, and every page leads to a WhatsApp booking.

## Site map

| Page | File |
|---|---|
| Home | `index.html` |
| Collection, with filters, a quick view and an archive by season | `collection.html` |
| One page per piece | `pieces/<id>.html` (built from `data/collection.json`) |
| Bridal parties and ushers | `bridal-parties.html` |
| Koti (menswear) | `koti.html` |
| How we work: 7 steps, measurement cards, your time and care | `how-we-work.html` |
| Prices | `prices.html` |
| The six promises (a page to screenshot) | `promises.html` |
| Our story: Nelly's letter, the room, the timeline and client stories | `our-story.html` |
| Journal: behind the scenes and care guides | `journal.html`, `journal/<id>.html` |
| Book a fitting: sends the request by WhatsApp or email | `book.html` |
| Not found (also shows new pieces that haven't been built yet) | `404.html` |

## Folders

```
data/          ← the only files you normally edit (see GUIDE.md)
img/p/         ← photos (name.jpg, plus name-640.webp and name-1200.webp where optimised)
src/pages/     ← page templates
src/partials/  ← header, footer, head
src/templates/ ← templates for piece pages and journal posts
js/render.js   ← builds the blocks that come from data (used by both the build and the browser)
js/site.js     ← tape measure, menu, filters, quick view, booking form
css/site.css   ← all styles
video/         ← silent website films (MP4) and their stills (WebP)
reels/         ← your real Instagram/TikTok reels: full reel, silent preview, still
fonts/         ← Poppins and Lora, served from this site (no Google requests)
build.mjs      ← node build.mjs rebuilds every page from the data (no packages needed)
.github/workflows/pages.yml ← GitHub rebuilds and publishes after every change
```

See **GUIDE.md** for day-to-day updates and **CHECKLIST.md** for the technical checks.
