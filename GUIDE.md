# How to update the website (no coding needed)

Every change is made on GitHub in your web browser:

1. Go to github.com and open the **houseofnemaks/website** repository.
2. Open the file you want to change.
3. Click the ✏️ pencil to edit it.
4. Click **Commit changes**.

About a minute later, GitHub rebuilds the site and it goes live on **houseofnemaks.co.ke**. You can watch the progress in the **Actions** tab, where a green tick means it's done.

**The one rule for data files:** keep the quotes `"` and commas `,` exactly as they are. If GitHub shows a red ✗ in Actions, a comma or quote is usually missing. Open the file again and compare the line you changed with the one above it.

---

## 1. Add a new piece

**Step 1: upload the photo.**
- Open the folder `img/p`, then choose **Add file → Upload files**.
- Upload one JPEG, about 1200 pixels wide and under 400 KB.
- Name it in lowercase with dashes only, for example `koti-burgundy-suit.jpg`.
- Use only real photographs of our clothes and clients, and only with the client's permission. No stock or AI images.

**Step 2: add the piece.**
- Open `data/collection.json` and click the pencil.
- Copy an existing piece: everything from its `{` to its `},`.
- Paste it straight after that one and change the values:

```json
{
  "id": "burgundy-suit",                       ← short name, lowercase and dashes, never reused
  "name": "The burgundy double-breasted",
  "group": "koti",                             ← harusi, siku-yangu, mtaani, koti or kila-siku
  "season": "season-one-2026",
  "photos": [
    {"src": "koti-burgundy-suit", "alt": "Burgundy double-breasted suit with peak lapels and a red bow tie"}
  ],
  "for": "What it is for.",
  "cut": "The cut.",
  "fabric": "The fabric.",
  "why": "Why we chose it.",
  "feel": "How it moves or feels.",
  "care": "suits",                             ← kitenge, chiffon-lace, satin, suits, or "" for none
  "price": "From KSh 15,000"
},
```

**A few things to check:**
- For `src`, write the photo name **without** `.jpg`.
- Don't add `"webp": true` to a photo you uploaded yourself. Only the pre-optimised photos have that.
- The `alt` text should describe the **garment**, not just the person. It is read aloud to blind visitors and helps Google.
- To feature the piece on the home page, add its `id` to the `featured` list in `data/seasons.json`.

## 2. Change the season

Open `data/seasons.json`.

1. Copy the whole season block and change its `id` (for example `season-two-2027`), `name`, `intro`, hero photo, `featured` pieces and `drop`.
2. Set `"current"` at the top to the new id.
3. Set `"customCrops": false` on the new hero (or delete that line), unless you have made new hero crops.
4. Give new pieces the new season id.

Old pieces keep their old season, so they stay in the archive on the collection page.

To turn the "New" drop box off, set `"show": false` inside `drop`.

## 3. Update prices

**The price table:** open `data/prices.json` and change the `price` text, for example `"from 10,000"` to `"from 11,000"`. The table on the Prices page updates by itself.

**Individual pieces:** each piece's price is in `data/collection.json`, in its `"price"` line.

**Fixed text on pages:** a few prices also appear in page text. Search these files for "KSh" and update them too:
- `src/pages/koti.html`
- `src/pages/bridal-parties.html`
- `src/pages/book.html`

## 4. Change or add a film

The films live in the `video` folder. Each one is a short **MP4** (the film) plus a **WebP** still with the same name (shown before the film starts). For example: `harusi.mp4` + `harusi.webp`.

| File | Where it plays |
|---|---|
| `harusi`, `siku`, `koti` | The three home-page hero panels, the "Shop by occasion" tiles and the reels row |
| `mtaani` | Shop by occasion tile and reels row |
| `hero-phone` | Home-page hero on phones |
| `house` | "Inside the house" section and the reels row |
| `bridal-wide` | Bridal party banner (home and collection) |
| `kila-siku` | Reels row; also the film on the pullover page |

**To swap a film:** upload a new file with **exactly the same name**. It must be:
- MP4 (H.264), silent, 6–10 seconds
- 540×960 (portrait) or 960×540 for `bridal-wide`
- under about 700 KB

Upload a matching `.webp` still too (a frame from the film, under about 100 KB).

**Real clips from Instagram or TikTok** make the site even better. Use the **original** files from your phone, not downloads with the TikTok watermark. Send them to Claude to trim, grade lightly and compress, or use CapCut: export 720p, then compress.

**Visitors stay in control.** Films only play while on screen. They never play for visitors who have "reduce motion" or data saver switched on. Anyone can stop them with the **Pause films** button.

## 5. Add a reel from Instagram or TikTok

Real reels play on the home page ("Seen on Instagram & TikTok") and on the piece they show.

1. In the `reels` folder, upload three files with the same name, for example `reel-ruracio-dec.mp4`, `reel-ruracio-dec-preview.mp4` and `reel-ruracio-dec.webp`:
   - **The full reel** (`.mp4`): plays with sound when tapped. Keep it under about 6 MB.
   - **A silent preview** (`-preview.mp4`): the first 8–10 seconds, no sound, under about 800 KB.
   - **A still** (`.webp`): one frame from the reel.
2. Add the reel to `data/reels.json`:
   `{"id": "reel-ruracio-dec", "caption": "The line from the reel", "sub": "The piece's name", "link": "pieces/the-piece-id.html"}`
3. To show it on a piece's own page, add `"reel": "reel-ruracio-dec"` to that piece in `data/collection.json`.

Use the original files from your phone, not downloads with the TikTok watermark. Claude can make the preview and still for you.

## Also useful

- **The gold announcement bar:** `announcement` (computers) and `announcementShort` (phones) in `data/site.json`. Change it when December is over.
- **Contacts, hours, location:** `data/site.json`. When the studio address is confirmed, replace `[PLACEHOLDER: ...]` and the `Nairobi CBD` wording.
- **Client photo wall:** in `data/stories.json`, a photo appears on the "Dressed by Nemak's" wall only when its `permission` starts with `yes`, for example `"yes, 12 Jan 2027"`. Ask the client first.
- **Journal posts and care guides:** `data/journal.json` works the same way as pieces.
- **Something looks wrong?** Every change is saved in history, so nothing is lost. Open the file, click **History**, and you can see or restore any earlier version.
