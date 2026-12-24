// House of Nemak's · browser script (no libraries, no trackers)
import * as R from './render.js';

const root = document.body.dataset.root || '';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- header + menu ---------- */
const header = $('.site-header');
const menu = $('#menu');
const burger = $('.burger');
const solid = () => header.classList.toggle('solid', scrollY > 40 || menu.classList.contains('open'));
addEventListener('scroll', solid, { passive: true }); solid();
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  solid();
  if (open) menu.querySelector('a').focus();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { burger.click(); burger.focus(); } });

/* ---------- Kipimo: the tape measure ---------- */
const tape = $('.tape');
const fill = $('.tape-fill');
const marks = $('.tape-marks');
const nowLabel = $('.tape-now');
let sections = [];
function buildMarks() {
  sections = $$('[data-kipimo]');
  const H = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
  marks.innerHTML = sections.map((s, i) => {
    if (!s.id) s.id = 'k-' + i;
    const top = Math.min(Math.max(s.offsetTop / (H + innerHeight) * 100, 1.5), 98);
    return `<li style="top:${top}%"><a href="#${s.id}" aria-label="${R.esc(s.dataset.kipimo)}"><span class="tip">${R.esc(s.dataset.kipimo)}</span></a></li>`;
  }).join('');
}
let ticking = false, current = -1;
function onTape() {
  ticking = false;
  const H = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
  fill.style.transform = `scaleY(${Math.min(scrollY / H, 1)})`;
  let idx = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) idx = i; });
  if (idx !== current) {
    current = idx;
    $$('a', marks).forEach((a, i) => { a.classList.toggle('on', i === idx); if (i === idx) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    if (sections[idx]) nowLabel.textContent = sections[idx].dataset.kipimo;
  }
}
const requestTape = () => { if (!ticking) { ticking = true; requestAnimationFrame(onTape); } };
addEventListener('scroll', requestTape, { passive: true });
addEventListener('resize', () => { buildMarks(); requestTape(); });
addEventListener('load', () => { buildMarks(); requestTape(); });
buildMarks(); onTape();

/* ---------- reveal on scroll ---------- */
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.1 });
  $$('.reveal').forEach((el) => io.observe(el));
} else $$('.reveal').forEach((el) => el.classList.add('in'));

/* ---------- data: refresh live blocks from /data/*.json ---------- */
let dataPromise = null;
function loadData() {
  if (!dataPromise) {
    const files = ['site', 'seasons', 'groups', 'collection', 'stories', 'journal', 'prices', 'reels'];
    dataPromise = Promise.all(files.map((f) => fetch(`${root}data/${f}.json`, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f); return r.json(); })))
      .then((arr) => Object.fromEntries(files.map((f, i) => [f, arr[i]])))
      .then((d) => ({ ...d, site: d.site }));
  }
  return dataPromise;
}

async function refreshBlocks() {
  const blocks = $$('[data-render]');
  if (!blocks.length) return;
  try {
    const d = await loadData();
    for (const b of blocks) {
      const fn = R.renderers[b.dataset.render];
      if (!fn) continue;
      const html = fn(d, { ...(b.dataset.args ? JSON.parse(b.dataset.args) : {}), root });
      if (html.trim() !== b.innerHTML.trim()) b.innerHTML = html;
    }
    setupFilters();
    buildMarks(); requestTape();
  } catch (e) { /* the pre-built content stays */ }
}

/* ---------- collection filters ---------- */
let groupsCache = null;
function setupFilters() {
  const chips = $$('.chip');
  const grid = $('#grid');
  if (!chips.length || !grid) return;
  const intro = $('#groupIntro');
  const apply = async (g) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === g)));
    $$('.card', grid).forEach((c) => { c.hidden = !!g && c.dataset.group !== g; });
    try {
      groupsCache = groupsCache || (await loadData()).groups;
      const gr = groupsCache.find((x) => x.id === g);
      intro.textContent = gr ? `${gr.name}, “${gr.meaning}”: ${gr.intro}` : 'All pieces in the collection.';
    } catch (e) { /* keep */ }
    const url = new URL(location); if (g) url.searchParams.set('g', g); else url.searchParams.delete('g'); history.replaceState(null, '', url);
    requestTape();
  };
  chips.forEach((c) => { c.onclick = () => apply(c.dataset.filter); });
  const start = new URLSearchParams(location.search).get('g') || '';
  if (start) apply(start);
}

/* ---------- quick view overlay ---------- */
const dlg = $('#quick');
let opener = null;
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[data-piece]');
  if (!a || !dlg || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  opener = a;
  try {
    const d = await loadData();
    const p = d.collection.find((x) => x.id === a.dataset.piece);
    if (!p) { location.href = a.href; return; }
    $('#quickBody').innerHTML = R.pieceDetail(p, d, { root, headingTag: 'h2' }).replace('class="pd-title"', 'class="pd-title" id="quickTitle"');
    $('#quickFull').href = a.href;
    dlg.showModal();
    setupGallery(dlg);
    $('.quick-close', dlg).focus();
  } catch (err) { location.href = a.href; }
});
if (dlg) {
  $('.quick-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (opener) opener.focus(); });
}

/* ---------- pages added after the last build: render from the data (404 fallback + refresh) ---------- */
async function fallbackPage() {
  const nf = $('#notFound');
  if (!nf) return;
  const m = location.pathname.match(/\/(pieces|journal)\/([a-z0-9-]+)\.html$/);
  if (!m) return;
  try {
    const d = await loadData();
    if (m[1] === 'pieces') {
      const p = d.collection.find((x) => x.id === m[2]);
      if (!p) return;
      document.title = `${p.name} | House of Nemak's`;
      $('#fallback').innerHTML = `<section class="piece-page" data-kipimo="The piece"><div class="wrap">${R.pieceDetail(p, d, { root: '/' })}</div></section>`;
    } else {
      const j = d.journal.find((x) => x.id === m[2]);
      if (!j) return;
      document.title = `${j.title} | House of Nemak's`;
      $('#fallback').innerHTML = R.journalPost(j, d, { root: '/' });
    }
    nf.remove(); setupGallery(); buildMarks(); requestTape();
  } catch (e) { /* keep the not-found message */ }
}

/* ---------- booking form ---------- */
function setupBooking() {
  const form = $('#bookForm');
  if (!form) return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('what')) { const o = form.what.querySelector(`option[value="${CSS.escape(qs.get('what'))}"]`); if (o) form.what.value = qs.get('what'); }
  if (qs.get('piece')) {
    loadData().then((d) => {
      const p = d.collection.find((x) => x.id === qs.get('piece'));
      if (!p) return;
      $('#pieceField').hidden = false; form.piece.value = `${p.name} (${p.price})`;
      const map = { harusi: 'harusi', 'siku-yangu': 'siku', mtaani: 'mtaani', koti: 'koti', 'kila-siku': 'kila' };
      if (map[p.group]) form.what.value = map[p.group];
    }).catch(() => {});
  }
  let via = 'wa';
  $$('button[type=submit]', form).forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
  const fmt = (v) => { if (!v) return ''; const [y, m, dd] = v.split('-'); return `${dd}/${m}/${y}`; };
  const bad = (input, errId, isBad) => { input.setAttribute('aria-invalid', String(isBad)); $('#' + errId).hidden = !isBad; return isBad; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.name.value.trim(), phone = form.phone.value.trim();
    const e1 = bad(form.name, 'eName', !name);
    const e2 = bad(form.phone, 'ePhone', phone.replace(/\D/g, '').length < 9);
    if (e1 || e2) { $('#formErr').textContent = 'Please fix the highlighted fields.'; (e1 ? form.name : form.phone).focus(); return; }
    $('#formErr').textContent = '';
    const lines = ["Hello House of Nemak's, I'd like to book a fitting.", '', `Name: ${name}`, `Phone: ${phone}`, `For: ${form.what.options[form.what.selectedIndex].text}`, `People: ${form.people.value || 1}`];
    if (form.piece.value) lines.push(`Piece: ${form.piece.value}`);
    if (form.date.value) lines.push(`Occasion date: ${fmt(form.date.value)}`);
    if (form.fit.value) lines.push(`Best day for a first chat: ${fmt(form.fit.value)}`);
    if (form.notes.value.trim()) lines.push('', `Notes: ${form.notes.value.trim()}`);
    const text = lines.join('\n');
    let site = { whatsapp: '254184060499', emailOrders: 'orders@houseofnemaks.co.ke' };
    try { site = (await loadData()).site; } catch (err) { /* defaults */ }
    if (via === 'mail') location.href = `mailto:${site.emailOrders}?subject=${encodeURIComponent('Fitting request: ' + name)}&body=${encodeURIComponent(text)}`;
    else window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

/* ---------- films: load and play only when on screen; never with reduced motion or data saver ---------- */
const saveData = !!(navigator.connection && navigator.connection.saveData);
let motionOff = reduce || saveData;
try { if (localStorage.getItem('hn-motion') === 'off') motionOff = true; if (localStorage.getItem('hn-motion') === 'on' && !saveData) motionOff = false; } catch (e) { /* private mode */ }
document.documentElement.classList.toggle('motion-off', motionOff);
const vids = new Set();
const vio = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((x) => {
  const v = x.target;
  if (x.isIntersecting && x.intersectionRatio > 0.25) {
    if (motionOff) return;
    if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  } else if (!v.paused) v.pause();
}), { threshold: [0, 0.25, 0.6] }) : null;
function setupFilms(scope = document) {
  $$('video[data-src]', scope).forEach((v) => { if (vids.has(v)) return; vids.add(v); v.muted = true; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); if (vio) vio.observe(v); });
}
function setMotion(off) {
  motionOff = off;
  document.documentElement.classList.toggle('motion-off', off);
  try { localStorage.setItem('hn-motion', off ? 'off' : 'on'); } catch (e) { /* ignore */ }
  vids.forEach((v) => { if (off) v.pause(); else if (vio) { vio.unobserve(v); vio.observe(v); } });
  $$('[data-motion-toggle]').forEach((b) => { b.setAttribute('aria-pressed', String(off)); b.querySelector('.mt-label').textContent = off ? 'Play films' : 'Pause films'; b.firstElementChild.textContent = off ? '▶' : '❚❚'; });
}
$$('[data-motion-toggle]').forEach((b) => b.addEventListener('click', () => setMotion(!motionOff)));
const startFilms = () => { setupFilms(); setMotion(motionOff); };
const later = () => setTimeout(startFilms, 600);
if (document.readyState === 'complete') later(); else addEventListener('load', later);

/* ---------- rails ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rail]');
  if (!b) return;
  const r = document.getElementById(b.dataset.rail);
  if (r) r.scrollBy({ left: (+b.dataset.dir) * r.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
});

/* ---------- product gallery ---------- */
function setupGallery(scope = document) {
  $$('.pd', scope).forEach((pd) => {
    const track = $('.pd-track', pd); const thumbs = $$('.thumb', pd);
    if (!track || !thumbs.length) return;
    const mark = (i) => thumbs.forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    thumbs.forEach((t) => t.addEventListener('click', () => { const i = +t.dataset.go; track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); mark(i); }));
    track.addEventListener('scroll', () => mark(Math.round(track.scrollLeft / track.clientWidth)), { passive: true });
    mark(0);
    setupFilms(pd);
  });
}
setupGallery();

/* ---------- sort + count on the collection ---------- */
function setupSort() {
  const sel = $('#sort'); const grid = $('#grid'); const count = $('#count');
  if (!grid) return;
  const cards = () => $$('.card', grid);
  const order = new Map(cards().map((c, i) => [c, i]));
  const upd = () => { if (count) { const n = cards().filter((c) => !c.hidden).length; count.textContent = `${n} piece${n === 1 ? '' : 's'}`; } };
  if (sel) sel.onchange = () => {
    const v = sel.value;
    const list = cards().sort((a, b) => v === 'low' ? a.dataset.price - b.dataset.price : v === 'high' ? b.dataset.price - a.dataset.price : (order.get(a) ?? 0) - (order.get(b) ?? 0));
    list.forEach((c) => grid.appendChild(c));
  };
  upd();
  new MutationObserver(upd).observe(grid, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });
}
setupSort();

/* ---------- full reel player (with sound, user-started) ---------- */
const player = $('#player');
if (player) {
  const pv = $('video', player);
  let from = null;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-reel-full]');
    if (!b) return;
    e.preventDefault(); from = b;
    vids.forEach((v) => v.pause());
    pv.poster = b.dataset.reelPoster || ''; pv.src = b.dataset.reelFull; pv.muted = false;
    if (dlg && dlg.open) dlg.close();
    player.showModal(); $('.player-close', player).focus();
    const pr = pv.play(); if (pr && pr.catch) pr.catch(() => {});
  });
  $('.player-close', player).addEventListener('click', () => player.close());
  player.addEventListener('click', (e) => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); if (from && document.contains(from)) from.focus(); if (!motionOff) setMotion(false); });
}

refreshBlocks().then(() => { setupFilters(); setupSort(); setupFilms(); });
setupFilters();
fallbackPage();
setupBooking();
