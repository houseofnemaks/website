// House of Nemak's site builder. Run: node build.mjs
// Reads src/pages/*.html + src/partials/*.html + data/*.json and writes the finished pages
// to the site folder (index.html, collection.html, pieces/*.html, journal/*.html ...).
// No packages needed. GitHub runs this automatically on every change (see .github/workflows/pages.yml).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './js/render.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const J = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));
const d = {
  site: J('site.json'), seasons: J('seasons.json'), groups: J('groups.json'), collection: J('collection.json'),
  stories: J('stories.json'), journal: J('journal.json'), prices: J('prices.json'), reels: J('reels.json')
};
const partial = (n) => readFileSync(join(ROOT, 'src/partials', n + '.html'), 'utf8');
const season = R.currentSeason(d);

const NAV = [
  ['collection', 'collection.html', 'Collection'], ['bridal', 'bridal-parties.html', 'Bridal parties'], ['koti', 'koti.html', 'Koti'],
  ['how', 'how-we-work.html', 'How we work'], ['prices', 'prices.html', 'Prices'], ['story', 'our-story.html', 'Our story'], ['journal', 'journal.html', 'Journal']
];

function fill(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

function renderBlocks(html, root) {
  // <!--@film name|extra-class|label--> becomes a silent looping film (see js/render.js film()).
  html = html.replace(/<!--@film ([^|>]+?)(?:\|([^|>]*))?(?:\|([^>]*?))?-->/g, (m, name, cls = '', label = '') => R.film(name.trim(), { root, cls: cls.trim(), label: label.trim() }));
  // <!--@render name {"opt":1}--> becomes a live block the browser can refresh from the data files.
  return html.replace(/<!--@render (\w+)(?: (\{.*?\}))?-->/g, (m, name, args) => {
    const opts = args ? JSON.parse(args) : {};
    if (!R.renderers[name]) throw new Error('Unknown renderer ' + name);
    const out = R.renderers[name](d, { ...opts, root });
    return `<div data-render="${name}"${args ? ` data-args='${args}'` : ''} class="r-${name}">${out}</div>`;
  });
}

function page({ path, title, desc, nav = '', body, light = false, og = 'img/og.jpg', preload = '', jsonld = '' }) {
  const depth = path.split('/').length - 1;
  const root = path === '404.html' ? '/' : '../'.repeat(depth);
  const navHtml = NAV.map(([k, href, label]) => `<a href="${root}${href}"${k === nav ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ');
  const vars = {
    root, title: R.esc(title), desc: R.esc(desc), url: d.site.url + '/' + path.replace(/index\.html$/, ''), og: d.site.url + '/' + og,
    nav: navHtml, preload, jsonld, wa: d.site.whatsapp, phone: d.site.phoneDisplay, phoneIntl: d.site.phoneIntl,
    orders: d.site.emailOrders, info: d.site.emailInfo, hours: d.site.hours, insta: d.site.instagram, tiktok: d.site.tiktok,
    year: String(new Date().getFullYear()), bodyClass: light ? 'page-light' : '', line: R.esc(d.site.brandLine),
    philosophy: R.esc(d.site.philosophy), kipimo: R.esc(d.site.kipimo), waIcon: R.waIcon(), location: R.esc(d.site.location), announce: R.esc(d.site.announcement || ''), handle: R.esc(d.site.handle), announceShort: R.esc(d.site.announcementShort || d.site.announcement || '')
  };
  const html = fill(partial('head'), vars) + fill(partial('header'), vars) + fill(renderBlocks(fill(body, vars), root), vars) + fill(partial('footer'), vars);
  const out = join(ROOT, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  return path;
}

const built = [];
const pagesDir = join(ROOT, 'src/pages');
for (const f of readdirSync(pagesDir).filter((x) => x.endsWith('.html'))) {
  const raw = readFileSync(join(pagesDir, f), 'utf8');
  const m = raw.match(/^<!--@page (\{[\s\S]*?\})-->\n?/);
  if (!m) throw new Error('Missing @page header in ' + f);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m[0].length);
  if (meta.hero) {
    const h = season.hero;
    // Hero: if img/p/hero-phone.webp and img/p/hero-1280.webp exist (made for the current season), use them; otherwise the normal photo sizes.
    const custom = existsSync(join(ROOT, 'img/p/hero-phone.webp')) && existsSync(join(ROOT, 'img/p/hero-1280.webp')) && h.customCrops;
    const heroHtml = custom
      ? `<picture><source media="(max-width: 640px)" type="image/webp" srcset="img/p/hero-phone.webp"><source type="image/webp" srcset="img/p/hero-1280.webp"><img src="img/p/${h.photo}.jpg" alt="${R.esc(h.alt)}" style="object-position:${R.esc(h.focus || 'center')}" fetchpriority="high" decoding="async"></picture>`
      : R.picture({ src: h.photo, webp: h.webp, alt: h.alt, focus: h.focus }, { root: '', sizes: '100vw', eager: true });
    body = body.replace('<!--@hero-->', `<div class="hero-ph">${heroHtml}</div>`);
    meta.preload = custom
      ? `<link rel="preload" as="image" type="image/webp" href="img/p/hero-phone.webp" media="(max-width: 640px)"><link rel="preload" as="image" type="image/webp" href="img/p/hero-1280.webp" media="(min-width: 641px)">`
      : `<link rel="preload" as="image" type="image/webp" imagesrcset="img/p/${h.photo}-640.webp 640w, img/p/${h.photo}-1200.webp 1200w" imagesizes="100vw">`;
  }
  if (meta.heroFilms) {
    // Show the film posters straight away (they are the largest thing on screen), then the films start after the page has loaded.
    meta.preload = `<link rel="preload" as="image" href="video/hero-phone.webp" media="(max-width: 640px)">` +
      ['harusi', 'siku', 'koti'].map((n) => `<link rel="preload" as="image" href="video/${n}.webp" media="(min-width: 641px)">`).join('');
  }
  body = body.replace(/<!--@season-->/g, R.esc(season.name));
  if (meta.jsonld) meta.jsonld = `<script type="application/ld+json">${JSON.stringify(storeLd())}</script>`;
  built.push(page({ ...meta, path: f, body }));
}

// one page per piece
const pieceTpl = readFileSync(join(ROOT, 'src/templates/piece.html'), 'utf8');
if (existsSync(join(ROOT, 'pieces'))) rmSync(join(ROOT, 'pieces'), { recursive: true });
for (const p of d.collection) {
  const g = d.groups.find((x) => x.id === p.group) || { name: p.group };
  const body = pieceTpl.replace('<!--@piece-->', `<div data-piece-page="${R.esc(p.id)}">${R.pieceDetail(p, d, { root: '../' })}</div>`)
    .replace('<!--@more-->', R.collectionGrid(d, { root: '../', group: p.group }).replace(/<article class="card"/g, '<article class="card rail-item"').replace(new RegExp(`<article class="card[^"]*"[^>]*>\\s*<a class="card-link" href="../pieces/${p.id}\\.html"[\\s\\S]*?</article>\\n?`), ''))
    .replace(/\{\{groupName\}\}/g, R.esc(g.name)).replace(/\{\{groupId\}\}/g, R.esc(p.group));
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: [p.for, p.cut].filter(Boolean).join(' '),
    image: p.photos.map((x) => `${d.site.url}/img/p/${x.src}.jpg`), brand: { '@type': 'Brand', name: d.site.name }, category: g.name };
  built.push(page({ path: `pieces/${p.id}.html`, title: `${p.name} | ${g.name} | House of Nemak's, made to measure in Nairobi`,
    desc: `${p.name}. ${p.for} ${p.price}. Made to your measure in Nairobi by House of Nemak's.`.slice(0, 300), nav: 'collection', body, light: true,
    og: `img/p/${p.photos[0].src}.jpg`, jsonld: `<script type="application/ld+json">${JSON.stringify(ld)}</script>` }));
}

// one page per journal post
const postTpl = readFileSync(join(ROOT, 'src/templates/post.html'), 'utf8');
if (existsSync(join(ROOT, 'journal'))) rmSync(join(ROOT, 'journal'), { recursive: true });
for (const j of d.journal) {
  built.push(page({ path: `journal/${j.id}.html`, title: `${j.title} | Journal | House of Nemak's`, desc: j.summary, nav: 'journal', light: true,
    og: `img/p/${j.photo.src}.jpg`, body: postTpl.replace('<!--@post-->', `<div data-post-page="${R.esc(j.id)}">${R.journalPost(j, d, { root: '../' })}</div>`) }));
}

function storeLd() {
  return { '@context': 'https://schema.org', '@type': 'ClothingStore', name: d.site.name, slogan: d.site.brandLine, url: d.site.url + '/',
    image: d.site.url + '/img/og.jpg', logo: d.site.url + '/icon-512.png', telephone: d.site.phoneIntl, email: d.site.emailOrders,
    foundingDate: '2025-11', founder: { '@type': 'Person', name: 'Nelly Makori' },
    address: { '@type': 'PostalAddress', streetAddress: 'Imenti House, 1st floor, Moi Avenue', addressLocality: 'Nairobi', addressRegion: 'Nairobi County', addressCountry: 'KE' }, areaServed: ['Nairobi', 'Kenya'], description: 'Made-to-measure clothing in Nairobi: ruracio and wedding gowns, bridesmaid and usher dresses, graduation outfits, kitenge and African print designs, and tailored suits.', knowsAbout: ['Tailoring', 'Made-to-measure clothing', 'Ruracio outfits', 'Bridesmaid dresses', 'Kitenge designs', 'Suits', 'Alterations'], hasMap: undefined,
    priceRange: 'KSh 450 – KSh 38,000', openingHours: ['Su 08:00-18:00', 'Mo-Fr 08:00-18:00'], sameAs: [d.site.instagram, d.site.tiktok],
    makesOffer: d.prices.rows.map((r) => ({ '@type': 'Offer', name: r.piece, priceCurrency: 'KES', description: r.price })) };
}

// sitemap
const today = new Date().toISOString().slice(0, 10);
const urls = built.filter((p) => p !== '404.html').map((p) => `<url><loc>${d.site.url}/${p.replace(/index\.html$/, '')}</loc><lastmod>${today}</lastmod></url>`);
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`Built ${built.length} pages.`);
