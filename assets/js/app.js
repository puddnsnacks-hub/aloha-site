/* app.js (aloha) — loads data/*.json, renders every card, feeds the map. Same helpers as wsp: tiles, sheets, tabs, drawer.
   Each widget renders independently: a missing or broken file leaves a quiet
   "coming soon" note and never blocks the rest of the page. */
window.WSP = window.WSP || {};
/* Michael, 2026-10-25: every link that leaves the site opens in a new tab (decided at click time, so links built later and the map's links follow too) */
document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
  if ((u.protocol === 'http:' || u.protocol === 'https:') && u.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; } }, true);
  /* The hero: each city is done, now or ahead, in Hawaii time. */
  WSP.heroType = function () {
    const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Honolulu', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const cities = [...document.querySelectorAll('.h2-day[data-from]')];
    cities.forEach((d, i) => { const from = d.dataset.from, next = cities[i + 1] ? cities[i + 1].dataset.from : null, to = d.dataset.to;
      const st = ymd < from ? 'ahead' : (next ? ymd < next : ymd <= to) ? 'today' : 'past';
      d.dataset.state = st; const t = d.querySelector('.h2-state'); if (t) t.textContent = st === 'past' ? ', done' : st === 'today' ? ', now' : ''; });
  };
  const heroGo = () => { WSP.heroType();
    document.addEventListener('click', (e) => { const a = e.target.closest('[data-hero-go]'); if (!a) return; const ch = a.dataset.heroGo;
      if (WSP.shell && WSP.shell.go) { e.preventDefault(); history.replaceState(null, '', '#' + (a.dataset.heroCard || 'scene-' + ch));
        const first = (a.dataset.heroCard && document.getElementById(a.dataset.heroCard)) || document.querySelector(`#scene-${ch} > section.w:not([hidden]):not([data-nocollapse])`); if (first && WSP.shell.setOpen) WSP.shell.setOpen(first, true);
        setTimeout(() => {
          if (a.dataset.heroCard && first) {   /* a named card: land on the card itself */
            WSP.shell.go(ch, { scroll: false }); const nav = document.querySelector('.site-nav'); const top = first.getBoundingClientRect().top + scrollY - (nav ? nav.offsetHeight : 0) - 12;
            scrollTo({ top: Math.max(0, top), behavior: WSP.motion() }); const t = first.querySelector('.w-toggle'); if (t) t.focus({ preventScroll: true });
          } else { WSP.shell.go(ch); const t = document.querySelector(`#scene-${ch} [data-chapter-toggle]`); if (t) t.focus({ preventScroll: true }); }
        }, 50); } }); };  /* review 5: focus follows */   /* review 2: open the first card, then land on the category head */  /* review 2: land on the first card, open */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', heroGo); else heroGo();
  setInterval(() => WSP.heroType && WSP.heroType(), 5 * 60 * 1000);
  /* review 3: arrow keys move along a tab row, as tabs should */
  document.addEventListener('keydown', (e) => { const t = e.target.closest && e.target.closest('[role=tab]'); if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const all = [...t.parentNode.querySelectorAll('[role=tab]')]; let i = all.indexOf(t);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
    e.preventDefault(); all[i].focus(); all[i].click(); });
  WSP.motion = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
(function () {
  const I = WSP.icons.ui, TZ = 'Pacific/Honolulu';
  /* ---------- starred rows (Snacks, Dec 16: "make it so sub items can be added to the starred list") ----------
     p: a place, e: a list entry, k: a Christmas-week row. Kept per browser, next to the card stars. */
  const SUB = { get() { try { return JSON.parse(localStorage.getItem('aloha-sub-stars')) || []; } catch (e) { return []; } },
    set(v) { try { localStorage.setItem('aloha-sub-stars', JSON.stringify(v)); } catch (e) {} } };
  const subOn = (key) => SUB.get().includes(key);
  const starBtn = (key, name) => `<button class="sub-star" type="button" data-star="${esc(key)}" aria-pressed="${subOn(key)}" aria-label="${subOn(key) ? 'Unstar' : 'Star'} ${esc(name)}" title="${subOn(key) ? 'Remove from starred' : 'Add to starred'}">${STAR5}</button>`;
  const starPill = (key) => `<button class="link-pill sub-star-pill" type="button" data-star="${esc(key)}" aria-pressed="${subOn(key)}">${STAR5}<span>${subOn(key) ? 'Starred' : 'Star this'}</span></button>`;
  const SUBNAME = {}, KWROW = {};
  const STAR5 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fav-box" d="M12 2.6l2.85 5.95 6.55.85-4.8 4.55 1.25 6.5L12 17.3l-5.85 3.15 1.25-6.5L2.6 9.4l6.55-.85z"/></svg>';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const body = (name) => $(`[data-widget="${name}"] .body`);
  const gmaps = (loc) => loc.gmaps_url || WSP.map.gmapsFallback(loc);
  const imgSrc = (img) => img && (img.local || img.src) || '';
  const pick = (o, k) => o && (o[k + '_local'] || o[k]) || '';
  const todayISO = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
  const nowHour = () => Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: TZ }));
  const dayKey = (iso) => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date(iso + 'T12:00:00').getDay()];
  const longDay = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  async function load(name) {
    try { const r = await fetch(`data/${name}.json`, { cache: 'no-cache' }); if (!r.ok) throw 0; return await r.json(); }
    catch (e) { return null; }
  }
  function pending(name, msg) { const b = body(name); if (b) b.innerHTML = `<div class="pending-note">${esc(msg || 'Research still coming in — check back in a bit')}</div>`; }
  /* a source can be one URL, a list, or several URLs in one string: each becomes its own small link */
  function src(url, label) { const u = [].concat(url || []).join(' ').split(/[\s;,]+/).filter(x => /^https?:\/\//.test(x)); return u.map((x, i) => ` <a class="src" href="${esc(x)}" target="_blank" rel="noopener" title="Source">${label || 'source'}${u.length > 1 ? ' ' + (i + 1) : ''}</a>`).join(''); }
  function media(img, cls = '') {
    if (!imgSrc(img)) return '';
    return `<figure class="media ${cls}"><img src="${esc(imgSrc(img))}" alt="" loading="lazy" onerror="this.closest('figure').remove()">${img.credit ? `<figcaption class="credit">${img.credit_url ? `<a href="${esc(img.credit_url)}" target="_blank" rel="noopener">${esc(img.credit)}</a>` : esc(img.credit)}</figcaption>` : ''}</figure>`;
  }
  function hoursToday(h) {
    if (!h) return ''; if (typeof h === 'string') return h;
    const k = dayKey(todayISO()); return h[k] ? `Today ${h[k]}` : '';
  }
  function links(loc, extra = '') {
    const out = [`<a class="link-pill maps" href="${esc(gmaps(loc))}" target="_blank" rel="noopener">${I.pin}Maps</a>`];
    if (loc.yelp_photos_url) out.push(`<a class="link-pill" href="${esc(loc.yelp_photos_url)}" target="_blank" rel="noopener">${I.camera}${/restaurant|street-food/.test(loc.category || '') ? 'Food photos' : 'Photos'}</a>`);
    if (loc.spotify_url) out.push(`<a class="link-pill" href="${esc(loc.spotify_url)}" target="_blank" rel="noopener">${I.spotify}Spotify</a>`);
    if (loc.reservation && loc.reservation.url) out.push(`<a class="link-pill" href="${esc(loc.reservation.url)}" target="_blank" rel="noopener">${I.ticket}Reserve</a>`);
    if (loc.website) out.push(`<a class="link-pill" href="${esc(loc.website)}" target="_blank" rel="noopener">${I.link}Site</a>`);
    if (loc.lat && loc.lng) out.push(`<button class="link-pill" data-focus="${esc(loc.id)}">${I.pin}On map</button>`);
    return `<div class="links">${out.join('')}${extra}</div>`;
  }
  function metaBits(loc) {
    const m = [];
    if (loc.price) m.push(esc(loc.price));
    if (loc.walk_from_venue_minutes != null) m.push(`${loc.walk_from_venue_minutes} min walk`);
    else if (loc.walk_from_riverside_miles != null) m.push(`${loc.walk_from_riverside_miles} mi from the Riverside`);
    else if (loc.travel_from_downtown) m.push(esc(loc.travel_from_downtown));
    if (loc.best_time) m.push(esc(loc.best_time));
    if (loc.best_window) m.push(esc(loc.best_window));
    const h = hoursToday(loc.hours_this_weekend); if (h) m.push(esc(h));
    return m.length ? `<div class="meta">${m.map(x => `<span>${x}</span>`).join('<span aria-hidden="true">·</span>')}</div>` : '';
  }
  /* A tile: the picture, the name, one line, and Read more. The rest lives in the sheet. */
  function tile(o) {
    const img = o.art ? `<span class="tile-img tile-garn" style="--c:var(--wsp-cat-${esc(o.cat || 'landmark')})">${o.art}</span>` : o.img ? `<img class="tile-img" src="${esc(o.img)}" alt="" loading="lazy" onerror="this.classList.add('is-gone')">` : `<span class="tile-img tile-cat" style="--c:var(--wsp-cat-${esc(o.cat || 'landmark')})"></span>`;
    const bare = o.bare || (!o.art && !o.img);   /* no picture: no placeholder block */
    return `<li class="tile${bare ? ' tile--bare' : ''}" ${o.attrs || ''}>${bare ? '' : img}<div class="tile-t"><h3>${esc(o.name)}</h3>${o.line ? `<p class="tile-line">${o.line}</p>` : ''}${o.away ? `<p class="tile-away">${o.away}</p>` : ''}</div>${o.star || ''}<button class="btn btn--sm tile-more" type="button" aria-label="Read more: ${esc(o.name)}" ${o.open}>Read more</button></li>`;
  }
  function placeRow(loc, opts = {}) {
    const cat = loc.category || 'landmark';
    const bits = []; if (loc.walk_from_venue_minutes != null) bits.push(`${loc.walk_from_venue_minutes} min walk`); else if (loc.walk_from_riverside_miles != null) bits.push(`${loc.walk_from_riverside_miles} mi`); if (loc.price) bits.push(esc(loc.price));
    const line = opts.line ? opts.line(loc) : bits.join(' · ');
    return tile({ img: imgSrc(loc.image), cat, name: loc.name, line, open: `data-sheet="${esc(loc.id)}"`, attrs: `data-id="${esc(loc.id)}"` });
  }
  /* Blocks of info that are not places (cast, mascots, bands): the same tile, the content in the sheet. */
  const modals = {}; let modalN = 0;
  function modal(html) { const id = 'm' + (++modalN); modals[id] = html; return `data-modal="${id}"`; }
  const FOLD = 6;
  function factsList(arr, limit = 6, cls = '') {
    arr = arr || []; const rows = arr.map((f, i) => `<li ${i >= limit ? 'data-folded ' : ''}><span class="n num">${i + 1}</span><span>${esc(typeof f === 'string' ? f : f.fact || f.text)}${src(typeof f === 'string' ? '' : f.source)}</span></li>`);
    const more = arr.length > limit ? `<button class="btn btn--sm fold-btn" type="button" data-fold-n="${arr.length - limit}">Show ${arr.length - limit} more</button>` : '';
    return `<ul class="facts-list places${arr.length > limit ? ' folded' : ''} ${cls}">${rows.join('')}</ul>${more}`;
  }
  function placeList(arr, opts = {}) {
    arr = arr || []; const limit = opts.limit || FOLD;
    const rows = arr.map((l, i) => placeRow(l, opts).replace('<li class="tile"', `<li ${i >= limit ? 'data-folded ' : ''}class="tile"`));
    const more = arr.length > limit ? `<button class="btn btn--sm fold-btn" type="button" data-fold-n="${arr.length - limit}">Show ${arr.length - limit} more</button>` : '';
    return `<ul class="tiles${arr.length > limit ? ' folded' : ''}">${rows.join('')}</ul>${more}`;
  }
  document.addEventListener('click', (e) => {
    const f = e.target.closest('.fold-btn'); if (!f) return;
    const ul = f.previousElementSibling; const open = ul.classList.toggle('folded');
    f.textContent = open ? `Show ${f.dataset.foldN} more` : 'Show fewer';
    if (open) ul.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- Detail sheet ---------- */
  const byId = {};
  WSP.sheet = {
    openLocation(loc) {
      const sb = $('#sheet-body'); if (!sb) return;
      const rows = [];
      if (loc.address) rows.push(['Address', esc(loc.address)]);
      if (loc.hours_this_weekend) rows.push(['Hours', typeof loc.hours_this_weekend === 'string' ? esc(loc.hours_this_weekend) : ['fri', 'sat', 'sun', 'mon'].filter(k => loc.hours_this_weekend[k]).map(k => `<b>${k[0].toUpperCase() + k.slice(1)}</b> ${esc(loc.hours_this_weekend[k])}`).join('<br>')]);
      if (loc.must_order) rows.push(['Order', esc([].concat(loc.must_order).join(', '))]);
      if (loc.signature_drink) rows.push(['Drink', esc(loc.signature_drink)]);
      if (loc.vibe) rows.push(['Vibe', esc(loc.vibe)]);
      if (loc.why_special) rows.push(['Why', esc(loc.why_special)]);
      if (loc.tv_setup) rows.push(['Screens', esc(loc.tv_setup)]);
      if (loc.cost) rows.push(['Cost', esc(loc.cost)]);
      if (loc.reservation && loc.reservation.needed != null) rows.push(['Reservation', loc.reservation.needed ? 'Recommended' : 'Walk in']);
      if (loc.wsp_fan_note) rows.push(['Panic fans', esc(loc.wsp_fan_note)]);
      if (loc.why) rows.push(['Why go', esc(loc.why)]);
      if (loc.phone) rows.push(['Phone', `<a href="tel:${esc(loc.phone.replace(/[^\d+]/g, ''))}">${esc(loc.phone)}</a>`]);
      sb.innerHTML = `${media(loc.image)}<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">
        <span class="eyebrow"><span class="dot" style="display:inline-block;width:9px;height:9px;background:var(--wsp-cat-${esc(loc.category || 'landmark')});margin-right:8px;vertical-align:middle"></span>${esc((WSP.map.CATS[loc.category] || {}).label || loc.category || '')}</span>
        <h3 id="sheet-title" class="heading-sm">${esc(loc.name)}</h3>
        <p class="prose">${esc(loc.blurb || '')}</p>
        ${rows.length ? `<dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:var(--pds-text-caption);margin:0">${rows.map(([k, v]) => `<dt class="label" style="padding-top:2px">${k}</dt><dd style="margin:0">${v}</dd>`).join('')}</dl>` : ''}
        ${links(loc)}${loc.source ? `<p class="caption">Source: <a href="${esc(loc.source)}" target="_blank" rel="noopener">${esc(new URL(loc.source, location.href).hostname)}</a></p>` : ''}</div>`;
      WSP.sheet._show();
    },
    _show() { const sh = $('#sheet'); WSP.sheet._from = document.activeElement; sh.setAttribute('aria-modal', 'true'); sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('open'); sh.scrollTop = 0; const m = $('main'); if (m && !sh.closest('main')) m.inert = true; ['.site-header', '.site-nav', 'footer'].forEach(q => { const x = $(q); if (x) x.inert = true; });  /* review 4: focus stays in the sheet */ const c = $('#sheet-close'); if (c) setTimeout(() => c.focus(), 30); },
    openHTML(html) {
      const sb = $('#sheet-body'); if (!sb) return; sb.innerHTML = html;
      WSP.sheet._show();
    },
    close() { const sh = $('#sheet'); if (!sh.classList.contains('open')) return; sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); $('#scrim').classList.remove('open'); const m = $('main'); if (m) m.inert = false; ['.site-header', '.site-nav', 'footer'].forEach(q => { const x = $(q); if (x) x.inert = false; }); if (WSP.sheet._from && WSP.sheet._from.focus) WSP.sheet._from.focus(); WSP.sheet._from = null; }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-sheet]'); if (a) { e.preventDefault(); const l = byId[a.dataset.sheet]; if (l) WSP.sheet.openLocation(l); return; }
    const m = e.target.closest('[data-modal]'); if (m) { e.preventDefault(); if (modals[m.dataset.modal]) WSP.sheet.openHTML(modals[m.dataset.modal]); return; }
    const f = e.target.closest('[data-focus]'); if (f) { e.preventDefault(); WSP.sheet.close(); WSP.map.focus(f.dataset.focus); return; }
    if (e.target.closest('#sheet-close') || e.target.id === 'scrim') WSP.sheet.close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') WSP.sheet.close(); });

  /* ---------- Theme toggle ---------- */
  if ($('#theme-toggle')) $('#theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); try { localStorage.setItem('aloha-theme', next); } catch (e) {}
  });

  /* ---------- Menu: a drawer from the left over a light scrim (Michael 2026-10-24 00:46) ---------- */
  const mega = $('#mega'), menuBtn = $('#menu-btn'), scrim = $('#mega-scrim');
  const sectionTitle = (id) => { const h = $(`#${id} > header h2`) || $(`#${id} h2`); return h ? h.textContent.trim() : id; };
  const isOpen = () => mega.classList.contains('is-open');
  function setMenu(open, focusBack) {
    mega.classList.toggle('is-open', open); if (scrim) scrim.classList.toggle('is-on', open);
    mega.inert = !open; mega.setAttribute('aria-hidden', String(!open));
    document.documentElement.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      const cur = document.body.dataset.chapter || '';
      $$('.mega-cat', mega).forEach(a => { if (a.dataset.chapterLink === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      setTimeout(() => { const f = $('.mega-cat[aria-current]', mega) || $('.mega-cat', mega); if (f) f.focus({ preventScroll: true }); }, 60);
    } else if (focusBack) menuBtn.focus({ preventScroll: true });
  }
  // the drawer and its scrim live at the top of the page's stacking order, not inside the sticky bar
  if (scrim) document.body.append(scrim); document.body.append(mega);
  mega.hidden = false; setMenu(false);
  menuBtn.addEventListener('click', () => setMenu(!isOpen(), true));
  if (scrim) scrim.addEventListener('click', () => setMenu(false, true));
  const closeBtn = $('.mega-close', mega); if (closeBtn) closeBtn.addEventListener('click', () => setMenu(false, true));
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key === 'Tab') { const f = $$('button, a', mega); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  // a swipe toward the left closes it
  let sx = null; mega.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  mega.addEventListener('touchend', (e) => { if (sx !== null && sx - e.changedTouches[0].clientX > 60) setMenu(false, true); sx = null; }, { passive: true });
  mega.addEventListener('click', (e) => {
    const x = e.target.closest('a.mega-xl');
    if (x) { setMenu(false); if (x.dataset.x === 'top') { e.preventDefault(); scrollTo({ top: 0, behavior: WSP.motion() }); history.replaceState(null, '', location.pathname); const h = document.querySelector('.h2-btn'); if (h) setTimeout(() => h.focus({ preventScroll: true }), 60); } return; }
    const a = e.target.closest('a.mega-cat'); if (!a) return;
    e.preventDefault(); setMenu(false);
    const ch = a.dataset.chapterLink;
    if (WSP.shell && WSP.shell.go) WSP.shell.go(ch);
    history.replaceState(null, '', '#scene-' + ch);
    setTimeout(() => { const t = document.querySelector(`#scene-${ch} [data-chapter-toggle]`) || document.querySelector(`#scene-${ch} h2`); if (t) { if (!t.matches('button, a')) t.tabIndex = -1; t.focus({ preventScroll: true }); } }, 80);  /* review 4: focus follows her to the category */
  });

  /* ---------- Shared pieces for the trip ---------- */
  const arr = (x) => Array.isArray(x) ? x : (x == null || x === '' ? [] : [x]);
  const known = (v) => v != null && v !== '' && !/^\s*(not found|unknown|n\/a|tbd)\b/i.test(String(v));
  const txt = (v) => known(v) ? esc(String(v)) : '';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const isoDates = (v) => [...String(Array.isArray(v) ? v.join(' ') : (v || '')).matchAll(/(\d{4})-(\d{2})-(\d{2})/g)].map(m => m[0]);
  const dLabel = (iso, wd) => { const d = new Date(iso + 'T12:00:00'); return `${wd ? WD[d.getDay()] + ' ' : ''}${MON[d.getMonth()]} ${d.getDate()}`; };
  /* "2026-10-28/2026-11-01" reads as a run, a list reads as days, one date reads with its weekday */
  function when(v) {
    const ds = isoDates(v); if (!ds.length) return txt(Array.isArray(v) ? v.join(', ') : v);
    const ranged = !Array.isArray(v) && ds.length === 2 && /\d\s*(\/|to|–|—|-\s|through|until)\s*\d|\d\/\d/.test(String(v));
    if (ds.length === 1) return dLabel(ds[0], true);
    if (ranged || (Array.isArray(v) && v.length === 2 && /\//.test(v.join('')))) return `${dLabel(ds[0])} – ${dLabel(ds[1])}`;
    return ds.map((x, i) => i && x.slice(5, 7) === ds[i - 1].slice(5, 7) ? String(Number(x.slice(8))) : dLabel(x)).join(', ');
  }
  /* is it on today, and has it all gone by? (Hawaii time) */
  function span(v) { const ds = isoDates(v).sort(); if (!ds.length) return null; const ranged = !Array.isArray(v) && ds.length === 2; return { first: ds[0], last: ds[ds.length - 1], all: ranged ? null : ds }; }
  const onToday = (v) => { const s = span(v), t = todayISO(); if (!s) return false; return s.all ? s.all.includes(t) : s.first <= t && t <= s.last; };
  const gone = (v) => { const s = span(v); return !!s && s.last < todayISO(); };
  const srcList = (urls) => { const u = [...new Set(arr(urls).join(' ').split(/[\s;,]+/).filter(x => /^https?:\/\//.test(x)))]; return u.length ? `<p class="caption src-list">Sources: ${u.map((x, i) => `<a href="${esc(x)}" target="_blank" rel="noopener">${esc(host(x))}</a>`).join(', ')}</p>` : ''; };
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const row = (k, v) => v ? `<p class="bm-garn"><b>${k}:</b> ${v}</p>` : '';
  const pill = (href, label, icon, cls = '') => href && /^(https?:|tel:)/.test(href) ? `<a class="link-pill ${cls}" href="${esc(href)}" target="_blank" rel="noopener">${icon}${label}</a>` : '';
  const mapsFor = (p) => p.gmaps_url || WSP.map.gmapsFallback(p);
  const onMap = (p) => typeof p.lat === 'number' && typeof p.lng === 'number' && p.id ? `<button class="link-pill" data-focus="${esc(p.id)}">${I.pin}On map</button>` : '';
  function tabs(bd, key, groups) {
    groups = groups.filter(g => g && g[2]);
    if (!groups.length) return;
    bd.innerHTML = `<div class="tabs" role="tablist">${groups.map(([id, l], i) => `<button class="tab" role="tab" id="${key}-${id}" aria-selected="${i === 0}" aria-controls="${key}p-${id}" tabindex="${i ? -1 : 0}">${esc(l)}</button>`).join('')}</div>${groups.map(([id, , html], i) => `<div role="tabpanel" id="${key}p-${id}" aria-labelledby="${key}-${id}" ${i ? 'hidden' : ''}>${html}</div>`).join('')}`;
    bd.querySelector('.tabs').addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (!t) return; bd.querySelectorAll('.tab').forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; }); bd.querySelectorAll('[role=tabpanel]').forEach(x => x.hidden = x.id !== t.getAttribute('aria-controls')); });
  }
  /* a tile line: no asides, no year, en dashes, nothing "not found" */
  const tidy = (t) => String(t || '').replace(/\s*\([^)]*\)/g, '').replace(/,?\s*2026\b/g, '').replace(/\s+-\s+/g, ' – ').replace(/(\d)-(\d)/g, '$1–$2').split(/[.;]\s/).filter(x => !/not found/i.test(x))[0] || '';
  const roastLine = (sig) => { if (!known(sig)) return ''; const parts = String(sig).split(/[,;.(]\s*/).map(x => x.trim()).filter(Boolean); return parts.find(x => /cochinillo|suckling|lech[oó]n|cordero|lamb|roast|asado/i.test(x)) || parts[0]; };
  const tiles = (list) => list.length ? `<ul class="tiles">${list.join('')}</ul>` : '';
  const ruleList = (list, k = 'note') => { list = arr(list).filter(x => x && (typeof x === 'string' || x[k])); return list.length ? `<ul class="rules">${list.map(t => `<li class="rule"><span class="ic">${I.info}</span><span>${esc(typeof t === 'string' ? t : t[k])}${typeof t === 'string' ? '' : src(t.source)}</span></li>`).join('')}</ul>` : ''; };
  /* a dated list: the year in the margin, the fact beside it, its source after it */
  const yearList = (list, k = 'fact') => { list = arr(list).filter(x => x && x[k]); return list.length ? `<ol class="yr-list">${list.map(f => `<li><span class="yr num">${esc(f.year || '')}</span><span>${esc(f[k])}${src(f.source)}</span></li>`).join('')}</ol>` : ''; };

  /* ================= Aloha ================= */
  const ISL = { 'Oahu': 'Oʻahu', 'Maui': 'Maui', 'Big Island': 'Big Island', 'Kauai': 'Kauaʻi', 'Lanai': 'Lānaʻi' };
  const ISL_ORDER = ['Oahu', 'Maui', 'Big Island', 'Kauai'];
  const slug = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const usd2 = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const longDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const P = {};   /* every place by id */

  /* ================= Dec 19 to 29: one trip, Honolulu then Kauaʻi ================= */
  const ST = { confirmed: 'Confirmed', likely: 'Likely', unconfirmed: 'Not confirmed', closed: 'Closed' };
  const badge = (st) => st ? `<span class="badge badge--kw-${esc(st)}">${esc(ST[st] || st)}</span>` : '';
  const PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
  const telHref = (ph) => { const m = String(ph || '').match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/); return m ? 'tel:+1' + m[0].replace(/\D/g, '') : ''; };
  const notes = (list) => { list = arr(list).filter(Boolean); return list.length ? `<ul class="rules">${list.map(x => `<li class="rule"><span class="ic">${I.info}</span><span>${typeof x === 'string' ? esc(x) : `${x.label ? `<b>${esc(x.label)}.</b> ` : ''}${esc(x.text)}${src(x.sources || x.source)}`}</span></li>`).join('')}</ul>` : ''; };
  const pillFor = (id) => P[id] ? `<button class="link-pill stop" type="button" data-place="${esc(id)}">${esc(P[id].short || P[id].name)}</button>` : '';

  /* ---------- a place's sheet: status, what it is, check first, the rows, your dates, then the links ---------- */
  function placeHTML(p, back) {
    const rows = [];
    const add = (k, v) => { if (v) rows.push([k, v]); };
    const days = Object.keys(p.days || {}).sort();
    if (days.length) add('Your dates', days.map(d => `<b>${esc(longDate(d))}</b> ${esc(p.days[d])}`).join('<br>'));
    (p.from_home || []).forEach(h => add(esc(h.label), esc(h.text)));   /* Snacks, Dec 12: how far from where we sleep */
    add('Hours', esc(p.hours)); add('Closed', esc(p.closed_days)); add('Price', esc(p.price)); add('Booking', esc(p.reservation));
    arr(p.rows).forEach(([k, v]) => add(esc(k), esc(v)));
    add('Address', esc(p.address));
    if (p.phone) add('Phone', telHref(p.phone) ? `<a href="${telHref(p.phone)}">${esc(p.phone)}</a>` : esc(p.phone));
    const cat = (WSP.map.CATS[p.category] || {}).label || '';
    const book = p.book && p.book !== p.website ? p.book : '';
    return `${back ? `<button class="btn btn--sm sheet-back" type="button" data-back>${esc('Back to ' + back)}</button>` : ''}
      <span class="eyebrow"><span class="dot" style="display:inline-block;width:9px;height:9px;background:var(--wsp-cat-${esc(p.category)});margin-right:8px;vertical-align:middle"></span>${esc([cat, ISL[p.island] || p.island, p.area].filter(Boolean).join(' · '))}</span>
      <h3 id="sheet-title" class="heading-sm">${esc(p.name)}</h3>
      <p class="sheet-status">${badge(p.status)}</p>
      <p class="prose"><b class="strong">${esc(p.blurb)}</b></p>
      ${p.check ? `<p class="check-first"><b>Check first</b> ${esc(p.check)}</p>` : ''}
      ${rows.length ? `<dl class="hrs--wide place-dl">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
      <div class="links">${pill(book, 'Book', I.ticket)}${pill(p.website, 'Site', I.link)}${p.phone && telHref(p.phone) ? pill(telHref(p.phone), 'Call', PHONE) : ''}${p.address || (p.lat && p.lng) ? pill(mapsFor(Object.assign({}, p, { city: ISL[p.island] || p.island })), 'Maps', I.pin, 'maps') : ''}${onMap(p)}</div>
      ${srcList(p.sources)}`;
  }
  let backStack = null; let lastEntry = null;
  WSP.sheet.openLocation = (loc) => openPlace(loc.id);   /* the map's Details link opens the same sheet */
  function openPlace(id, back) { const p = P[id]; if (!p) return; WSP.sheet.openHTML(placeHTML(p, back && back.title)); sheetStar('p:' + id); backStack = back || null; lastEntry = null; }
  document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-place]'); if (s) { e.preventDefault(); const t = s.closest('#sheet') && backStack ? backStack : null; openPlace(s.dataset.place, t); return; }
    if (e.target.closest('[data-back]') && backStack) { e.preventDefault(); const b = backStack; backStack = null; WSP.sheet.openHTML(b.html); lastEntry = b; return; }
  });

  /* a tile: name, area, the status when it isn't plain sailing */
  function placeTile(p, showIsland) {
    const line = [showIsland ? ISL[p.island] : '', p.area && p.area !== (ISL[p.island] || p.island) ? p.area : ''].filter(Boolean).join(' · ');
    const st = p.status === 'closed' ? ' · Closed' : '';
    return tile({ bare: true, cat: p.category, name: p.name, line: esc(line + st), away: (p.from_home || []).map(h => esc(h.tile)).join('<br>'), star: (SUBNAME['p:' + p.id] = p.name, starBtn('p:' + p.id, p.name)), open: `data-place="${esc(p.id)}"`, attrs: `data-id="${esc(p.id)}"${p.check && p.status !== 'closed' ? ' data-check' : ''}${p.status === 'closed' ? ' data-closed' : ''}` });
  }
  /* a card of places, grouped: one tab per group, or one list when there is a single group */
  function renderGroups(cardId, groups, lead) {
    const bd = body(cardId); if (!bd) return;
    groups = arr(groups).map(([label, ids]) => [label, arr(ids).filter(id => P[id])]).filter(g => g[1].length);
    if (!groups.length) return pending(cardId, 'Nothing here for these dates');
    const list = (ids) => tiles(ids.map(id => placeTile(P[id], false)));
    if (groups.length === 1) { bd.innerHTML = (lead || '') + list(groups[0][1]); return; }
    bd.innerHTML = (lead || '') + '<div class="grp"></div>';
    tabs(bd.querySelector('.grp'), cardId, groups.map(([label, ids], i) => [slug(label) || 'g' + i, label, list(ids)]));
  }

  /* ---------- The trip: one tab per day ---------- */
  function renderDays(t) {
    const bd = body('trip-days'); if (!bd) return;
    const panel = (d) => `<p class="day-where"><span class="day-isle">${esc(d.where)}</span> ${esc(d.title)}</p>
      <ol class="day-list">${arr(d.lines).map(l => `<li${l.key ? ' class="key"' : ''}>${l.time ? `<span class="day-t num">${esc(l.time)}</span>` : ''}<span class="day-x"><button class="day-open" type="button" ${l.note ? `data-ent="${esc(l.note)}"` : `data-place="${esc(arr(l.places)[0] || '')}"`}>${esc(l.t)}<span class="ent-go" aria-hidden="true">›</span></button>${arr(l.places).slice(l.note ? 0 : 1).map(pillFor).join('')}</span></li>`).join('')}</ol>
      ${arr(d.closed).length ? `<p class="day-closed"><b>Closed today</b> ${esc(d.closed.join(', '))}</p>` : ''}`;
    bd.innerHTML = `<p class="prose day-intro">${esc(t.days_intro)}</p><div class="days"></div>`;
    tabs(bd.querySelector('.days'), 'day', arr(t.days).map(d => [d.date.slice(8), d.label, panel(d)]));
    /* open on today's tab while the trip is on */
    const today = todayISO(); const tb = bd.querySelector(`#day-${today.slice(8)}`);
    if (today >= '2026-12-19' && today <= '2026-12-29' && tb) tb.click();
  }
  function sheetStar(key) { const t = document.querySelector('#sheet #sheet-title'); if (!t || document.querySelector('#sheet .sub-star-pill')) return;
    const after = t.nextElementSibling && t.nextElementSibling.classList.contains('sheet-status') ? t.nextElementSibling : t; after.insertAdjacentHTML('afterend', `<p class="sheet-star">${starPill(key)}</p>`); }
  function subRow(key) { const [kind, ...r] = key.split(':'); const id = r.join(':');
    if (kind === 'p' && P[id]) return placeTile(P[id], true);
    if (kind === 'e' && ENT[id]) return `<ol class="ents">${entRow(id)}</ol>`;
    if (kind === 'k' && KWROW[id] && KWROW.build) return `<ol class="ents">${KWROW.build(...KWROW[id])}</ol>`;
    return ''; }
  /* the Starred page: the starred rows on top, in the order they were starred, then the starred cards */
  WSP.subStarsHTML = () => { const keys = SUB.get(); const rows = keys.map(k => [k, subRow(k)]).filter(x => x[1]);
    if (!rows.length) return '';
    const places = rows.filter(x => x[0].startsWith('p:')).map(x => x[1]), lists = rows.filter(x => !x[0].startsWith('p:')).map(x => x[1]);
    return `<header><div class="t"><span class="eyebrow">Starred</span><h2 id="starred-items-h">Picked out</h2></div></header><div class="body">${places.length ? `<ul class="tiles">${places.join('')}</ul>` : ''}${lists.join('')}</div>`; };
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-star]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const key = b.dataset.star; let s = SUB.get(); const on = !s.includes(key); s = on ? [...s, key] : s.filter(x => x !== key); SUB.set(s);
    document.querySelectorAll(`[data-star="${CSS.escape(key)}"]`).forEach(x => { x.setAttribute('aria-pressed', String(on));
      if (x.classList.contains('sub-star')) { x.title = on ? 'Remove from starred' : 'Add to starred'; x.setAttribute('aria-label', (on ? 'Unstar ' : 'Star ') + (SUBNAME[key] || '')); }
      const t = x.querySelector('span'); if (t && x.classList.contains('sub-star-pill')) t.textContent = on ? 'Starred' : 'Star this'; });
    if (WSP.shell.refreshStars) WSP.shell.refreshStars(); }, true);
  /* ---------- entries: every row in every list opens its own details page ---------- */
  let ENT = {};
  const entRow = (id) => { const e = ENT[id]; if (!e) return '';
    const lead = e.time || e.by || '';
    return `<li class="${e.key ? 'key' : ''}${e.date && gone(e.date) ? ' is-gone' : ''}"><button class="ent" type="button" data-ent="${esc(id)}">${lead ? `<span class="ent-t num">${esc(lead)}</span>` : ''}<span class="ent-x"><b>${esc(e.label)}</b>${e.text ? ` <span>${esc(e.text)}</span>` : ''}</span><span class="ent-go" aria-hidden="true">›</span></button>${(SUBNAME['e:' + id] = e.label, starBtn('e:' + id, e.label))}</li>`; };
  const entList = (ids, cls) => `<ol class="ents${cls ? ' ' + cls : ''}">${arr(ids).map(entRow).join('')}</ol>`;
  function entryHTML(e, back) {
    const rows = arr(e.rows).filter(r => r && r[1]);
    const tel = e.phone && telHref(e.phone);
    const links = arr(e.links).map(([l, u], i) => pill(u, l, i === 0 && /book|reserve|recreation|table/i.test(l) ? I.ticket : I.link)).join('');
    return `${back ? `<button class="btn btn--sm sheet-back" type="button" data-back>${esc('Back to ' + back)}</button>` : ''}
      <span class="eyebrow">${esc(e.eyebrow || '')}</span>
      <h3 id="sheet-title" class="heading-sm">${esc(e.label)}</h3>
      ${e.status ? `<p class="sheet-status">${badge(e.status)}</p>` : ''}
      ${e.text ? `<p class="prose"><b class="strong">${esc(e.text)}</b></p>` : ''}
      ${arr(e.more).filter(Boolean).map(m => `<p class="prose">${esc(m)}</p>`).join('')}
      ${rows.length || e.phone || e.email ? `<dl class="hrs--wide place-dl">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}${e.phone ? `<dt>Phone</dt><dd>${tel ? `<a href="${tel}">${esc(e.phone)}</a>` : esc(e.phone)}</dd>` : ''}${e.email ? `<dt>Email</dt><dd><a href="mailto:${esc(e.email)}">${esc(e.email)}</a></dd>` : ''}</dl>` : ''}
      ${links || tel ? `<div class="links">${links}${tel ? pill(tel, 'Call', PHONE) : ''}</div>` : ''}
      ${arr(e.places).length ? `<h4 class="isle-h">${arr(e.places).length > 1 ? 'The places' : 'The place'}</h4><div class="links">${arr(e.places).map(pillFor).join('')}</div>` : ''}
      ${srcList(e.sources)}`;
  }
  function openEntry(id, back) { const e = ENT[id]; if (!e) return; const html = entryHTML(e, back && back.title); WSP.sheet.openHTML(html); sheetStar('e:' + id); backStack = back || null; lastEntry = { title: e.label, html: entryHTML(e) }; }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ent]'); if (!b) return;
    ev.preventDefault(); openEntry(b.dataset.ent, b.closest('#sheet') && lastEntry ? lastEntry : null);
  }, true);
  /* a place pill inside an entry's sheet comes back to the entry */
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('#sheet [data-place]'); if (b && lastEntry && !backStack) backStack = lastEntry;
  }, true);
  const tabbed = (cardId, groups, lead) => { const bd = body(cardId); if (!bd) return; groups = arr(groups).filter(g => arr(g[1]).length);
    bd.innerHTML = (lead || '') + '<div class="grp"></div>' ;
    if (groups.length === 1) { bd.querySelector('.grp').innerHTML = entList(groups[0][1]); return; }
    tabs(bd.querySelector('.grp'), cardId, groups.map(([label, ids], i) => [slug(label) || 'g' + i, label, entList(ids)])); };
  const byPrefix = (ids) => { const g = {}; arr(ids).forEach(id => { const k = String((ENT[id] || {}).eyebrow || '').split(' · ')[0] || 'More'; (g[k] = g[k] || []).push(id); }); return Object.entries(g); };

  function renderFirst(t) {
    const L = t.lists || {};
    tabbed('trip-first', [['Book now', L.first]].concat(byPrefix(L.deadlines).map(([k, v]) => ['Every date: ' + k, v])), '');
    tabbed('trip-calls', [['Start here', L.calls]].concat(arr(L.calls_all)));
    tabbed('trip-heads', [['The big ones', L.heads]].concat(arr(L.heads_all)));
  }
  /* ---------- Hāʻena: the day as a timetable ---------- */
  function renderHaena(h, L) {
    const bd = body('haena-plan');
    if (bd) bd.innerHTML = `<p class="prose">${esc(h.intro)}</p>${entList(L.haena_plan, 'ents--tt')}${srcList(h.sources)}`;
    tabbed('haena-rules', [['Bring', L.bring], ['The rules', L.rules]]);
  }
  /* ---------- Nā Pali by boat ---------- */
  function renderNapali(n, L) {
    const bd = body('napali-plan');
    if (bd) bd.innerHTML = `<p class="prose">${esc(n.intro)}</p>${entList(L.napali_plan, 'ents--tt')}<h3 class="isle-h">Catamaran or raft</h3>${entList(L.napali_choose)}${srcList(window.__napSrc)}`;
    tabbed('napali-sea', [['Surf and weather', L.napali_cond], ['Drive to the harbor', L.napali_drive], ['If every boat day cancels', L.napali_backups]]);
  }
  function renderGetting(g, L) {
    [['getting-flights', L.getting_flights], ['getting-cars', L.getting_cars], ['getting-roads', L.getting_roads]].forEach(([k, ids]) => { const b = body(k); if (b) b.innerHTML = entList(ids); });
  }
  /* ---------- Tiki: Donn Beach's story stays as it was ---------- */
  function renderTiki(t) {
    const bd = body('tiki-history'); if (bd && t) bd.innerHTML = `${yearList(t.history)}
      <p class="prose">${esc(t.mai_tai)}</p>
      ${srcList(t.history_sources)}`;
  }

  /* ---------- Christmas week from the November check: one tab per day, a status badge per place per day ---------- */
  const KW = {};
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-kw]'); if (!b || !KW[b.dataset.kw]) return; ev.preventDefault(); WSP.sheet.openHTML(KW[b.dataset.kw]); sheetStar('k:' + b.dataset.kw); backStack = null; lastEntry = null; }, true);
  function renderKauaiWeek(k) {
    const bd = body('xmas-week'); if (!bd) return;
    if (!k || !arr(k.items).length) return pending('xmas-week');
    const ST = k.status || {}, ORDER = ['confirmed', 'likely', 'unconfirmed', 'closed'];
    const badge = (st) => `<span class="badge badge--kw-${esc(st)}">${esc(ST[st] || st)}</span>`;
    const shortUrl = (u) => { try { const x = new URL(u); const t = x.hostname.replace(/^www\./, '') + decodeURIComponent(x.pathname).replace(/\/$/, ''); return t.length > 96 ? t.slice(0, 94) + '…' : t; } catch (e) { return u; } };
    const kwSrc = (urls) => { const seen = {}; const u = [...new Set(arr(urls).filter(x => /^https?:\/\//.test(x)))]; return u.length ? `<p class="caption src-list">Sources: ${u.map(x => { const h = host(x); seen[h] = (seen[h] || 0) + 1; return `<a href="${esc(x)}" target="_blank" rel="noopener">${esc(h)}${seen[h] > 1 ? ' ' + seen[h] : ''}</a>`; }).join(', ')}</p>` : ''; };
    const links = (it) => `<div class="links">${pill(it.book, 'Book', I.ticket)}${it.site && it.site !== it.book ? pill(it.site, 'Site', I.link) : ''}${pill(it.tel, 'Call ' + it.phone, PHONE)}${it.address && !/not listed/i.test(it.address) ? pill(mapsFor({ name: it.name.replace(/^(Christmas (Eve|Day|brunch[^,]*) at |Festive week at |Santa (by canoe )?at )/, ''), address: it.address, city: 'Kauaʻi' }), 'Maps', I.pin, 'maps') : ''}${it.place && P[it.place] ? onMap(P[it.place]) : ''}</div>`;
    const full = (it, on) => `<div class="kw kw--sheet" data-kind="${esc(it.kind)}" data-status="${esc(on.status)}">
      <span class="eyebrow">${esc(longDate(on.date))} · ${esc(it.area)}</span><h3 id="sheet-title" class="heading-sm">${esc(it.name)}</h3><p class="sheet-status">${badge(on.status)}</p>
      ${on.note ? `<p class="kw-on">${esc(on.note)}</p>` : ''}
      <p class="kw-blurb">${esc(it.blurb)}</p>
      <dl class="kw-dl">${it.time ? `<dt>Time</dt><dd>${esc(it.time)}</dd>` : ''}${it.price ? `<dt>Price</dt><dd>${esc(it.price)}</dd>` : ''}${it.menu ? `<dt>Menu</dt><dd>${esc(it.menu)}</dd>` : ''}${it.dietary ? `<dt>Diet</dt><dd>${esc(it.dietary)}</dd>` : ''}${it.address && !/not listed/i.test(it.address) ? `<dt>Where</dt><dd>${esc(it.address)}</dd>` : ''}</dl>
      ${it.check ? `<p class="check-first"><b>Check first</b> ${esc(it.check)}</p>` : ''}
      ${links(it)}
      ${kwSrc(it.sources)}</div>`;
    /* the row: badge, name, area and the day's note; the whole entry opens as its own page */
    const entry = (it, on) => { const key = (it.id || it.name) + '|' + on.date; KW[key] = full(it, on); KWROW[key] = [it, on];
      return `<li class="kw kw--row" data-kind="${esc(it.kind)}" data-status="${esc(on.status)}"><button class="ent" type="button" data-kw="${esc(key)}"><span class="ent-x">${badge(on.status)} <b>${esc(it.name)}</b> <span class="kw-area">${esc(it.area)}</span>${on.note ? `<br><span>${esc(on.note)}</span>` : ''}</span><span class="ent-go" aria-hidden="true">›</span></button>${(SUBNAME['k:' + key] = it.name, starBtn('k:' + key, it.name))}</li>`; };
    KWROW.build = entry;
    const kinds = arr(k.kinds);
    const dayPanel = (d) => {
      const rows = arr(k.items).map(it => ({ it, on: arr(it.on).find(o => o.date === d.date) })).filter(r => r.on);
      rows.sort((a, b) => ORDER.indexOf(a.on.status) - ORDER.indexOf(b.on.status) || kinds.findIndex(x => x.id === a.it.kind) - kinds.findIndex(x => x.id === b.it.kind) || a.it.name.localeCompare(b.it.name));
      const counts = ORDER.map(st => [st, rows.filter(r => r.on.status === st).length]).filter(x => x[1]).map(([st, n]) => `${n} ${(ST[st] || st).toLowerCase()}`).join(', ');
      return `<p class="kw-count">${esc(longDate(d.date))}: ${esc(counts)}.</p>${kinds.map(g => { const rs = rows.filter(r => r.it.kind === g.id); return rs.length ? `<h3 class="isle-h">${esc(g.label)}</h3><ul class="kw-list">${rs.map(r => entry(r.it, r.on)).join('')}</ul>` : ''; }).join('')}`;
    };
    const allSources = arr(k.sources);
    bd.innerHTML = `<p class="prose kw-intro">${esc(k.intro)}</p>
      <p class="kw-legend">${ORDER.map(st => `${badge(st)}`).join(' ')}</p>
      <div class="kw-days"></div>
      ${arr(k.closed).length ? `<h3 class="isle-h">Closed, so don't plan on it</h3><ol class="ents">${arr(k.closed).map((c, i) => { const key = 'closed|' + i; KW[key] = `<span class="eyebrow">Closed</span><h3 id="sheet-title" class="heading-sm">${esc(c.name)}</h3><p class="sheet-status">${badge('closed')}</p><p class="prose">${esc(c.note)}</p>${srcList(c.sources)}`; return `<li><button class="ent" type="button" data-kw="${esc(key)}"><span class="ent-x"><b>${esc(c.name)}</b> <span>${esc(c.note)}</span></span><span class="ent-go" aria-hidden="true">›</span></button></li>`; }).join('')}</ol>` : ''}
      <details class="kw-sources"><summary>Every source (${allSources.length}), checked ${esc(longDate(k.checked_on))}</summary><ul>${allSources.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(shortUrl(u))}</a></li>`).join('')}</ul></details>`;
    tabs(bd.querySelector('.kw-days'), 'kw', arr(k.days).map(d => [d.date.slice(8), d.label, dayPanel(d)]));
  }
  /* ---------- the look: Aloha or Quiet, chosen in the menu and remembered ---------- */
  const themeMeta = document.querySelector('meta[name="theme-color"]'); const alohaTheme = themeMeta && themeMeta.content;
  function setLook(look, save) {
    const q = look === 'quiet';
    if (q) document.documentElement.dataset.look = 'quiet'; else delete document.documentElement.dataset.look;
    document.querySelectorAll('[data-set-look]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLook === (q ? 'quiet' : 'aloha'))));
    if (themeMeta) themeMeta.content = q ? '#12120c' : alohaTheme;
    if (save) { try { localStorage.setItem('aloha-look', q ? 'quiet' : 'aloha'); } catch (e) {} }
  }
  setLook(document.documentElement.dataset.look === 'quiet' ? 'quiet' : 'aloha', false);
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-set-look]'); if (b) { ev.preventDefault(); setLook(b.dataset.setLook, true); } });

  /* ---------- Boot ---------- */
  async function boot() {
    const wxP = WSP.weather.init();
    const [trip, places, tiki] = await Promise.all(['trip', 'places', 'tiki'].map(load));
    arr(places && places.places).forEach(p => { P[p.id] = p; byId[p.id] = p; });
    const locs = arr(places && places.pins).map(p => Object.assign({}, P[p.id] || {}, p));
    WSP.locations = locs;
    const G = (trip && trip.groups) || {};
    [() => renderDays(trip), () => { ENT = trip.entries || {}; renderFirst(trip); }, () => renderHaena(trip.haena, trip.lists), () => { window.__napSrc = trip.napali_sources; renderNapali(trip.napali, trip.lists); }, () => renderGetting(trip.getting, trip.lists), () => renderKauaiWeek(trip.week), () => renderTiki(tiki),
     () => Object.keys(G).forEach(k => renderGroups(k, G[k], trip.leads && trip.leads[k] ? `<p class="prose card-lead">${esc(trip.leads[k])}</p>` : ''))]
      .forEach(f => { try { f(); } catch (e) { console.warn('render', e); } });
    WSP.map.init(locs, 'all');
    WSP.shell.init({ trip, places });
    if (!(trip && trip.note)) { const b = body('updates'); if (b) b.innerHTML = `<p class="needs-info"><b>Needs info.</b> Snacks' note to Crystal goes here, in his words.</p>`; }
    await wxP;
  }
  boot();
})();
