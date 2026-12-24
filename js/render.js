// House of Nemak's: shared renderers.
// The same functions build the pages (node build.mjs) and refresh them in the browser from /data/*.json,
// so a change to a data file shows on the live site straight away and in search engines after the next build.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isPh = (s) => /^\s*\[PLACEHOLDER/i.test(String(s || ''));

// photo = { src: "file-name-without-extension", webp: true, alt, focus }
// Photos we optimised have -640.webp and -1200.webp versions; a photo added later only needs file-name.jpg.
export function picture(photo, { root = '', sizes = '(min-width: 900px) 33vw, 50vw', eager = false, cls = '' } = {}) {
  if (!photo || !photo.src) return '';
  const base = `${root}img/p/${photo.src}`;
  const pos = photo.focus ? ` style="object-position:${esc(photo.focus)}"` : '';
  const img = `<img src="${base}.jpg" alt="${esc(photo.alt)}"${pos} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}>`;
  if (!photo.webp) return img;
  return `<picture><source type="image/webp" srcset="${base}-640.webp 640w, ${base}-1200.webp 1200w" sizes="${esc(sizes)}">${img}</picture>`;
}

export const groupName = (groups, id) => (groups.find((g) => g.id === id) || { name: id }).name;

export function waLink(site, text) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const priceNum = (p) => { const m = String(p.price || '').replace(/,/g, '').match(/\d+/); return m ? +m[0] : 0; };

export function pieceCard(p, d, { root = '', rail = false, eager = 0 } = {}) {
  const alt = p.photos[1] ? `<div class="ph-alt" aria-hidden="true">${picture({ ...p.photos[1], alt: '' }, { root })}</div>` : '';
  return `<article class="card${rail ? ' rail-item' : ''}" data-group="${esc(p.group)}" data-price="${priceNum(p)}">
  <a class="card-link" href="${root}pieces/${esc(p.id)}.html" data-piece="${esc(p.id)}">
    <div class="ph">${picture(p.photos[0], { root, eager: eager === 2 }).replace(eager === 1 ? 'loading="lazy"' : '\u0000', 'loading="eager"')}${alt}<span class="qv" aria-hidden="true">Quick view</span></div>
    <div class="meta"><span class="cat">${esc(groupName(d.groups, p.group))}</span><h3>${esc(p.name)}</h3><span class="price">${esc(p.price)}</span></div>
  </a>
</article>`;
}

export function collectionGrid(d, { root = '', group = '', ids = null, season = '' } = {}) {
  let list = d.collection;
  if (season) list = list.filter((p) => p.season === season);
  if (group) list = list.filter((p) => p.group === group);
  if (ids) list = ids.map((id) => d.collection.find((p) => p.id === id)).filter(Boolean);
  return list.map((p, i) => pieceCard(p, d, { root, eager: i < 2 ? 2 : i < 4 ? 1 : 0 })).join('\n');
}

export function rail(d, { root = '' } = {}) {
  const s = currentSeason(d);
  const first = (s.featured || []).map((id) => d.collection.find((p) => p.id === id)).filter(Boolean);
  const rest = d.collection.filter((p) => p.season === s.id && !first.includes(p));
  return [...first, ...rest].slice(0, 10).map((p) => pieceCard(p, d, { root, rail: true })).join('\n');
}

export function featured(d, { root = '' } = {}) {
  const s = currentSeason(d);
  return collectionGrid(d, { root, ids: s.featured || [] });
}

export function currentSeason(d) {
  return d.seasons.seasons.find((s) => s.id === d.seasons.current) || d.seasons.seasons[0];
}

export function filters(d) {
  const used = new Set(d.collection.map((p) => p.group));
  return `<button class="chip" type="button" data-filter="" aria-pressed="true">All</button>` +
    d.groups.filter((g) => used.has(g.id)).map((g) => `<button class="chip" type="button" data-filter="${esc(g.id)}" aria-pressed="false">${esc(g.name)} <small>${esc(g.meaning)}</small></button>`).join('');
}

const careGuide = (d, key) => d.journal.find((j) => j.care === key);

export const FILM_FOR = { harusi: 'harusi', 'siku-yangu': 'siku', mtaani: 'mtaani', koti: 'koti', 'kila-siku': 'kila-siku' };

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
export function film(name, { root = '', cls = '', label = '', only = '' } = {}) {
  // Silent looping film made from real photos. A still (the poster) shows first; the film fades in only when it is
  // on screen, and never with reduced motion, data saver or the pause button.
  const eager = /\beager\b/.test(cls);
  // "phone-only" / "wide-only": the still is skipped (a 1-pixel image) on the other screen size, so phones don't download desktop stills.
  const skip = /\bphone-only\b/.test(cls) ? '(min-width: 641px)' : /\bwide-only\b/.test(cls) ? '(max-width: 640px)' : '';
  const img = `<img class="film-poster" src="${root}video/${esc(name)}.webp" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const poster = skip ? `<picture><source media="${skip}" srcset="${BLANK}">${img}</picture>` : img;
  const c = cls.replace(/\b(eager|phone-only|wide-only)\b/g, '').replace(/\s+/g, ' ').trim();
  return `<div class="film ${esc(c)}"${label ? ` role="img" aria-label="${esc(label)}"` : ''}>${poster}<video muted playsinline loop preload="none" data-src="${root}video/${esc(name)}.mp4" aria-hidden="true"></video></div>`;
}

// Real reels from Instagram/TikTok: a silent preview plays in place; tapping opens the full reel with sound.
export function reelPreview(id, { root = '', label = '' } = {}) {
  return `<div class="film"${label ? ` role="img" aria-label="${esc(label)}"` : ''}><img class="film-poster" src="${root}reels/${esc(id)}.webp" alt="" loading="lazy" decoding="async"><video muted playsinline loop preload="none" data-src="${root}reels/${esc(id)}-preview.mp4" aria-hidden="true"></video></div>`;
}

export function reels(d, { root = '' } = {}) {
  return (d.reels || []).map((r) => `<div class="reel reel-real">
  ${reelPreview(r.id, { root })}
  <span class="reel-top"><img src="${root}img/n-mark.png" alt="" width="26" height="26" loading="lazy">houseofnemaks</span>
  <button type="button" class="reel-play" data-reel-full="${root}reels/${esc(r.id)}.mp4" data-reel-poster="${root}reels/${esc(r.id)}.webp" aria-label="Watch with sound: ${esc(r.caption)}"><span aria-hidden="true">▶</span></button>
  <a class="reel-cap" href="${root}${esc(r.link)}">${esc(r.caption)}<small>${esc(r.sub)}</small></a>
</div>`).join('\n');
}

export function pieceDetail(p, d, { root = '', headingTag = 'h1' } = {}) {
  const site = d.site;
  const g = d.groups.find((x) => x.id === p.group) || { name: p.group, meaning: '' };
  const care = p.care ? careGuide(d, p.care) : null;
  const ok = (v) => v && !isPh(v);
  const sub = headingTag === 'h1' ? 'h2' : 'h3';
  const book = waLink(site, `Hello House of Nemak's, I'd like to book a fitting for "${p.name}" (${p.price}).`);
  const filmName = FILM_FOR[p.group];
  const media = p.photos.map((ph, i) => `<figure class="pd-photo" data-i="${i}">${picture(ph, { root, sizes: '(min-width: 960px) 50vw, 100vw', eager: i === 0 && headingTag === 'h1' })}</figure>`).join('') +
    (p.reel ? `<figure class="pd-photo pd-film" data-i="${p.photos.length}">${reelPreview(p.reel, { root, label: `${p.name}: the reel` })}<button type="button" class="reel-play" data-reel-full="${root}reels/${esc(p.reel)}.mp4" data-reel-poster="${root}reels/${esc(p.reel)}.webp" aria-label="Watch the reel with sound"><span aria-hidden="true">▶</span></button><figcaption>The reel · tap to play with sound</figcaption></figure>`
      : filmName ? `<figure class="pd-photo pd-film" data-i="${p.photos.length}">${film(filmName, { root, label: `${g.name}: a short film of pieces from this group` })}<figcaption>${esc(g.name)} · film</figcaption></figure>` : '');
  const thumbs = p.photos.map((ph, i) => `<button type="button" class="thumb" data-go="${i}" aria-label="Photo ${i + 1}">${picture({ ...ph, alt: '' }, { root, sizes: '80px' }).replace('loading="lazy"', 'loading="eager"')}</button>`).join('') +
    (p.reel ? `<button type="button" class="thumb thumb-film" data-go="${p.photos.length}" aria-label="The reel"><img src="${root}reels/${esc(p.reel)}.webp" alt="" loading="lazy"><span aria-hidden="true">▶</span></button>`
      : filmName ? `<button type="button" class="thumb thumb-film" data-go="${p.photos.length}" aria-label="Film"><img src="${root}video/${esc(filmName)}.webp" alt="" loading="lazy"><span aria-hidden="true">▶</span></button>` : '');
  const acc = (title, body, open = false) => body ? `<details class="acc"${open ? ' open' : ''}><summary><${sub} class="acc-h">${esc(title)}</${sub}></summary><div class="acc-b">${body}</div></details>` : '';
  const story = [['The cut', p.cut], ['Why we chose it', p.why], ['How it feels', p.feel]].filter(([, v]) => ok(v)).map(([k, v]) => `<p><b>${esc(k)}.</b> ${esc(v)}</p>`).join('') + (p.note ? `<p class="pd-note">${esc(p.note)}</p>` : '');
  const fabric = (ok(p.fabric) ? `<p>${esc(p.fabric)}</p>` : '') + (care ? `<ul>${care.body.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '') + (p.fabric || care ? '<p class="pd-small">Prices include the fabric shown. Bring your own fabric and the price comes down.</p>' : '');
  const fit = p.group === 'kila-siku'
    ? '<p>Ready to wear: no fitting needed. Order on WhatsApp with your colour and size.</p>'
    : '<p>Made to your measure. A free first talk, measuring on your own card, then up to three fittings, all included. Tell us your date and we will tell you honestly whether we can make it.</p>';
  const pay = '<p>A written quote comes first, on WhatsApp or by official email. Half when we cut, the rest at the final fitting, by M-Pesa.</p>';
  return `<div class="pd">
  <div class="pd-media">
    <div class="pd-track" tabindex="0" aria-label="Photos of ${esc(p.name)}">${media}</div>
    <div class="pd-thumbs">${thumbs}</div>
  </div>
  <div class="pd-text">
    <p class="eyebrow">${esc(g.name)} · ${esc(g.meaning)}</p>
    <${headingTag} class="pd-title">${esc(p.name)}</${headingTag}>
    <p class="pd-price">${esc(p.price)}</p>
    ${ok(p.for) ? `<p class="pd-lead">${esc(p.for)}</p>` : ''}
    <div class="pd-actions">
      <a class="btn btn-gold btn-wide" href="${book}" target="_blank" rel="noopener">${waIcon()}Book this piece on WhatsApp</a>
      <a class="btn btn-line-dark btn-wide" href="${root}book.html?piece=${encodeURIComponent(p.id)}">Book a fitting</a>
    </div>
    <ul class="trust"><li>Written price before we cut</li><li>Up to three fittings included</li><li>Free repairs for as long as you own it</li>${p.group === 'kila-siku' ? '' : '<li>Made only for you, so not same-day: tell us your date first</li>'}</ul>
    ${acc('The story', story, true)}
    ${acc('Fabric & care', fabric)}
    ${acc(p.group === 'kila-siku' ? 'Ordering' : 'Fittings & timing', fit)}
    ${acc('Payment', pay)}
  </div>
</div>`;
}

export function pricesTable(d) {
  return `<table class="prices-table"><caption class="sr-only">Prices in Kenya shillings</caption><thead><tr><th scope="col">Piece</th><th scope="col">KSh</th></tr></thead><tbody>${
    d.prices.rows.map((r) => `<tr><td>${esc(r.piece)}${r.group ? `<small>${esc(r.group)}</small>` : ''}</td><td>${esc(r.price)}</td></tr>`).join('')
  }</tbody></table>`;
}

export function priceTerms(d) {
  return `<ul class="diamonds">${d.prices.terms.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

export function storyCards(d, { root = '', limit = 0 } = {}) {
  const list = limit ? d.stories.stories.slice(0, limit) : d.stories.stories;
  return list.map((s) => `<article class="story">
  <div class="story-ph">${picture(s.photo, { root, sizes: '(min-width: 900px) 40vw, 100vw' })}</div>
  <div class="story-text">
    <h3>${esc(s.title)}</h3>
    <dl>
      <div><dt>The problem</dt><dd>${esc(s.problem)}</dd></div>
      <div><dt>What we did</dt><dd>${esc(s.did)}</dd></div>
      <div><dt>What changed</dt><dd>${esc(s.changed)}</dd></div>
    </dl>
    ${s.piece ? `<a class="text-link" href="${root}pieces/${esc(s.piece)}.html">See the piece</a>` : ''}
  </div>
</article>`).join('\n');
}

export function wall(d, { root = '' } = {}) {
  // A photo shows only when its permission starts with "yes" (e.g. "yes, 12 Jan 2027"), so nobody appears without agreeing.
  return d.stories.wall.filter((w) => /^\s*yes/i.test(String(w.permission || '')))
    .map((w) => `<figure class="wall-item">${picture(w, { root, sizes: '(min-width: 900px) 16vw, 33vw' })}<figcaption>${esc(w.caption)}</figcaption></figure>`).join('');
}

export function journalList(d, { root = '', kind = '' } = {}) {
  const list = kind ? d.journal.filter((j) => j.kind === kind) : d.journal;
  return list.map((j) => `<article class="jcard">
  <a href="${root}journal/${esc(j.id)}.html">
    <div class="ph">${picture(j.photo, { root, sizes: '(min-width: 900px) 33vw, 100vw' })}</div>
    <div class="meta"><span class="cat">${esc(j.kind)}</span><h3>${esc(j.title)}</h3><p>${esc(j.summary)}</p></div>
  </a>
</article>`).join('\n');
}

export function journalPost(j, d, { root = '' } = {}) {
  return `<article class="post">
  <p class="eyebrow">${esc(j.kind)}</p>
  <h1>${esc(j.title)}</h1>
  <figure class="post-photo">${picture(j.photo, { root, sizes: '(min-width: 900px) 760px, 100vw', eager: true })}</figure>
  ${j.body.map((b) => `<p>${esc(b)}</p>`).join('')}
  <p class="post-back"><a class="text-link" href="${root}journal.html">All journal posts</a></p>
</article>`;
}

export function seasonDrop(d, { root = '' } = {}) {
  const s = currentSeason(d);
  if (!s.drop || !s.drop.show) return '';
  const p = d.collection.find((x) => x.id === s.drop.piece);
  return `<div class="drop">
  ${p ? `<div class="drop-ph">${picture(p.photos[0], { root, sizes: '(min-width: 900px) 30vw, 100vw' })}</div>` : ''}
  <div class="drop-text"><p class="eyebrow">New · ${esc(s.name)}</p><h3>${esc(s.drop.title)}</h3><p>${esc(s.drop.text)}</p><p class="drop-price">${esc(s.drop.price)}</p>
  <a class="btn btn-gold" href="${waLink(d.site, `Hello House of Nemak's, I'd like to order ${s.drop.title.replace(/^The /, 'the ')} (${s.drop.price}). Colour: ____ Size: ____`)}" target="_blank" rel="noopener">${waIcon()}Order on WhatsApp</a></div>
</div>`;
}

export function archive(d, { root = '' } = {}) {
  return d.seasons.seasons.map((s) => {
    const n = d.collection.filter((p) => p.season === s.id).length;
    return `<section class="season" aria-labelledby="s-${esc(s.id)}"><h2 id="s-${esc(s.id)}" class="season-title">${esc(s.name)} <small>${n} pieces</small></h2><p class="lead">${esc(s.intro)}</p></section>`;
  }).join('');
}

export function waIcon() {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12.04 20Zm4.4-6c-.24-.12-1.43-.7-1.65-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-3.27-2.86c-.25-.42.25-.39.7-1.3.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46a.88.88 0 0 0-.64.3 2.7 2.7 0 0 0-.84 2c0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64 1.53.66 2.13.72 2.9.6.47-.07 1.43-.58 1.63-1.15.2-.56.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z"/></svg>';
}

export const renderers = { reels, rail, featured, collectionGrid, filters, pricesTable, priceTerms, storyCards, wall, journalList, seasonDrop, archive };
