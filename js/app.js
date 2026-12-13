'use strict';
/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('tc_' + k); if (v !== null) return JSON.parse(v); } catch (e) {} return k in mem ? mem[k] : d; },
  set(k, v) { mem[k] = v; try { localStorage.setItem('tc_' + k, JSON.stringify(v)); } catch (e) {} }
};
let lang = store.get('lang', 'EN');
const li = () => LANGS.indexOf(lang);
const t = (k, vars) => { const e = STR[k]; let s = e ? (e[li()] || e[0]) : k; if (vars) for (const x in vars) s = s.replace('{' + x + '}', vars[x]); return s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KZ = { wl: ['Жексенбі','Дүйсенбі','Сейсенбі','Сәрсенбі','Бейсенбі','Жұма','Сенбі'], ws: ['Жс','Дс','Сс','Ср','Бс','Жм','Сб'],
  ml: ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'], ms: ['қаң','ақп','нау','сәу','мам','мау','шіл','там','қыр','қаз','қар','жел'] };
/* Kazakh date names are written by hand: some browsers ship without kk locale data */
function fmtKZ(d, o) {
  if (o.dateStyle === 'full') o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const p = [];
  if (o.weekday) p.push((o.weekday === 'long' ? KZ.wl : KZ.ws)[d.getDay()]);
  const dm = []; if (o.day) dm.push(d.getDate()); if (o.month) dm.push((o.month === 'long' ? KZ.ml : KZ.ms)[d.getMonth()]);
  if (o.year) dm.push(d.getFullYear());
  const s = dm.join(' '); return (p.length && s ? p[0] + ', ' + s : p[0] || s);
}
const fmt = (d, o) => (lang === 'KZ' && (o.weekday || o.month || o.dateStyle)) ? fmtKZ(d, o) : new Intl.DateTimeFormat(LOCALE[lang], o).format(d);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const param = k => new URLSearchParams(location.search).get(k);
const getUser = () => store.get('user', null);
const AV = ['#496396', '#3F7A35', '#8A5300', '#8E3F68', '#2F6A78', '#56637C', '#5B74A5'];
const avatar = (name, cls = '') => {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const ini = name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return `<span class="av ${cls}" style="background:${AV[h % AV.length]}" aria-hidden="true">${esc(ini)}</span>`;
};
const catOf = g => t('cat.' + g.cat);
const members = g => g.members + (memState(g.id) === 'joined' ? 1 : 0);
const memState = id => (store.get('mem', {}))[id] || null;
const fileName = () => location.pathname.split('/').pop() || 'index.html';
const scrollKeep = fn => { const y = scrollY; fn(); scrollTo(0, y); };

/* ============ modal / toast ============ */
let lastFocus = null;
function closeModal() { const o = $('#ov'); if (o) { o.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); } }
function openModal(html) {
  closeModal(); lastFocus = document.activeElement;
  const o = document.createElement('div'); o.className = 'overlay'; o.id = 'ov';
  o.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="ibtn x" data-close aria-label="${esc(t('common.close'))}">${icon('x', 18)}</button>${html}</div>`;
  o.addEventListener('click', e => { if (e.target === o) closeModal(); });
  document.body.appendChild(o);
  const f = $('input,textarea,select,.btn-primary,.btn-positive,.btn', o); if (f) f.focus();
  return o;
}
function toast(msg, type = 'success') {
  let c = $('.toasts'); if (!c) { c = document.createElement('div'); c.className = 'toasts'; c.setAttribute('role', 'status'); document.body.appendChild(c); }
  const el = document.createElement('div'); el.className = 'toast ' + type; el.textContent = msg; c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}
function authModal() {
  openModal(`<h2>${t('modal.title')}</h2><p class="muted">${t('modal.text')}</p>
    <div class="acts"><button class="btn btn-secondary" data-close>${t('common.cancel')}</button>
    <a class="btn btn-positive" href="register.html">${t('auth.register')}</a>
    <a class="btn btn-primary" href="login.html?next=${encodeURIComponent(fileName() + location.search)}">${t('auth.login')}</a></div>`);
}
const requireAuth = fn => { if (getUser()) fn(); else authModal(); };

/* ============ shared blocks ============ */
function upcoming(limit) {
  const list = [];
  HOLIDAYS.forEach(h => { const d = new Date(TODAY.getFullYear() + (h[0] < 12 || h[1] < 13 ? 1 : 0), h[0] - 1, h[1]); const dd = new Date(2026, h[0] - 1, h[1]); const use = dd >= TODAY ? dd : d; list.push({ date: use, name: h[2][li()], hol: true }); });
  EVENTS.forEach(e => list.push({ date: new Date(e[0], e[1] - 1, e[2]), name: e[4][li()], place: e[5], time: e[3] }));
  return list.filter(x => x.date >= TODAY).sort((a, b) => a.date - b.date).slice(0, limit);
}
function eventRow(e) {
  return `<div class="erow"><div class="edate ${e.hol ? 'h' : ''}"><span>${fmt(e.date, { month: 'short' }).replace('.', '')}</span><b>${e.date.getDate()}</b></div>
    <div><b>${esc(e.name)}</b><div class="caption">${e.hol ? t('cal.holiday') : esc(e.time + ' · ' + e.place)}</div></div></div>`;
}
function condIcon(c, size = 28) { return `<span class="wicon">${icon(c, size)}</span>`; }
function aside() {
  const w = WEATHER.almaty.now;
  const sugg = GROUPS.filter(g => !memState(g.id)).slice(0, 3);
  return `<aside class="aside" aria-label="Info">
   <section class="card" style="margin:0"><div class="card-h"><h3>${t('widget.weather')} · ${t('city.almaty')}</h3><a class="small" href="weather.html">›</a></div>
     <div class="widget-w">${condIcon(w[4], 40)}<div><div class="big">${w[0] > 0 ? '+' : ''}${w[0]}°C</div><div class="caption">${t('cond.' + w[4])} · ${t('weather.feels')} ${w[1] > 0 ? '+' : ''}${w[1]}°</div></div></div></section>
   <section class="card" style="margin:0"><div class="card-h"><h3>${t('widget.events')}</h3><a class="small" href="calendar.html">›</a></div>${upcoming(3).map(eventRow).join('')}</section>
   <section class="card" style="margin:0"><div class="card-h"><h3>${t('widget.groups')}</h3><a class="small" href="groups.html">›</a></div>
     ${sugg.map(g => `<div class="erow"><span class="av s" style="background:${g.color}" aria-hidden="true">${esc(g.name[0])}</span><div><a href="group.html?id=${g.id}"><b>${esc(g.name)}</b></a><div class="caption">${members(g).toLocaleString(LOCALE[lang])} ${t('group.members')}</div></div></div>`).join('')}</section></aside>`;
}
function header(user) {
  const bell = `<div class="dd" data-dd><button class="ibtn" data-ddbtn aria-label="${t('notif.title')}">${icon('bell', 20)}${user ? '<span class="badge">3</span>' : ''}</button>
    <div class="dd-menu" style="min-width:260px"><div class="nt"><b>${t('notif.title')}</b></div>${user ? [1, 2, 3].map(i => `<div class="nt">${t('notif.' + i)}</div>`).join('') : `<div class="nt muted">${t('modal.title')}</div>`}</div></div>`;
  const lg = `<div class="dd" data-dd><button class="ibtn" data-ddbtn aria-label="${t('settings.language')}">${icon('globe', 20)}<span>${lang}</span></button>
    <div class="dd-menu">${LANGS.map(l => `<button data-lang="${l}" class="${l === lang ? 'sel' : ''}">${l === lang ? icon('check', 16) : '<span style="width:16px"></span>'}${{ EN: 'English', RU: 'Русский', KZ: 'Қазақша' }[l]}</button>`).join('')}</div></div>`;
  const me = user ? `<div class="dd" data-dd><button class="ibtn" data-ddbtn aria-label="${esc(user.name)}">${avatar(user.name, 's')}<span class="hide-s">${esc(user.name.split(' ')[0])}</span></button>
    <div class="dd-menu"><a href="profile.html">${icon('smile', 16)}${t('menu.profile')}</a><a href="settings.html">${icon('gear', 16)}${t('settings.title')}</a><button data-act="logout">${icon('logout', 16)}${t('auth.logout')}</button></div></div>`
    : `<a class="btn btn-secondary sm" href="login.html?next=${encodeURIComponent(fileName() + location.search)}">${t('auth.login')}</a><a class="btn btn-positive sm" href="register.html" style="margin-left:4px">${t('auth.register')}</a>`;
  return `<header class="header"><div class="header-in"><a class="logo" href="${user ? 'feed.html' : 'index.html'}"><span class="mark">${icon('message', 16)}</span><span class="nm">TheyChat</span></a>
    <form class="hsearch" role="search" data-search>${icon('search', 16)}<input type="search" name="q" placeholder="${esc(t('search.placeholder'))}" aria-label="${esc(t('search.placeholder'))}" value="${esc(param('q') || '')}"></form>
    <div class="hright">${bell}${lg}${me}</div></div></header>`;
}
function menu(user, active) {
  const items = [['feed.html', 'feed', 'menu.news', 'feed'], ['groups.html', 'groups', 'menu.groups', 'users'], ['messages.html', 'messages', 'menu.messages', 'mail'], ['weather.html', 'weather', 'menu.weather', 'sun'], ['calendar.html', 'calendar', 'menu.calendar', 'calendar'], ['profile.html', 'profile', 'menu.profile', 'smile']];
  if (user && user.role === 'moderator') items.push(['reports.html', 'reports', 'menu.reports', 'flag']);
  return `<nav class="menu" aria-label="Main">${items.map(i => `<a class="mitem ${i[1] === active ? 'active' : ''} ${i[1] === 'reports' ? '' : ''}" href="${i[0]}" ${i[1] === active ? 'aria-current="page"' : ''} title="${t(i[2])}">${icon(i[3], 20)}<span class="lbl">${t(i[2])}</span></a>`).join('')}</nav>`;
}
function langbar() { return `<div class="langbar">${LANGS.map(l => `<button class="chip ${l === lang ? 'active' : ''}" data-lang="${l}">${l}</button>`).join('')}</div>`; }
const stateBlock = (type, retry) => `<div class="state">${icon(type === 'error' ? 'refresh' : 'feed', 40)}<div>${t(type === 'error' ? 'state.error' : 'state.empty')}</div>${retry ? `<button class="btn btn-primary" data-retry>${icon('refresh', 16)}${t('common.refresh')}</button>` : ''}</div>`;

/* ============ posts ============ */
const openComments = new Set();
const likes = () => store.get('likes', []); const saved = () => store.get('saved', []);
function allPosts() { return [...store.get('myposts', []), ...POSTS]; }
function postComments(p) { return [...(p.comments || []), ...store.get('cm_' + p.id, [])]; }
function agoLabel(a) { return a.u === 'now' ? t('time.now') : t('time.' + a.u, { n: a.n }); }
function postCard(p) {
  const liked = likes().includes(p.id), sv = saved().includes(p.id), cm = postComments(p);
  const g = p.group ? GROUPS.find(x => x.id === p.group) : null;
  return `<article class="card post" data-post="${p.id}">
   ${p.pinned ? `<div class="pin">${icon('pin', 14)} ${t('post.pinned')}</div>` : ''}
   <div class="who">${avatar(p.author)}<div style="flex:1"><b>${esc(p.author)}</b><span class="caption">${agoLabel(p.ago)}${g ? ' · <a href="group.html?id=' + g.id + '">' + esc(g.name) + '</a>' : ''}</span></div>
    <div class="dd" data-dd><button class="linkbtn muted" data-ddbtn aria-label="More">${icon('dots', 20)}</button><div class="dd-menu"><button data-report="${p.id}">${icon('flag', 16)}${t('common.report')}</button></div></div></div>
   <p class="txt">${esc(p.text)}</p>
   <div class="acts"><button class="linkbtn ${liked ? 'on' : ''}" data-like="${p.id}" aria-pressed="${liked}" aria-label="Like">${icon(liked ? 'heartF' : 'heart', 18)}<span>${p.likes + (liked ? 1 : 0)}</span></button>
    <button class="linkbtn" data-cmt="${p.id}" aria-expanded="${openComments.has(p.id)}">${icon('message', 18)}<span>${cm.length}</span></button>
    <button class="linkbtn ${sv ? 'on-star' : ''}" data-save="${p.id}" aria-pressed="${sv}" aria-label="${t('common.saved')}" style="margin-left:auto">${icon(sv ? 'starF' : 'star', 18)}</button></div>
   <div class="comments" id="c-${p.id}" ${openComments.has(p.id) ? '' : 'hidden'}>${cm.map(c => `<div class="comment">${avatar(c[0], 's')}<div class="bub"><b class="small">${esc(c[0])}</b><div>${esc(c[1])}</div></div></div>`).join('')}
    <form class="row" data-cform="${p.id}"><input class="input" placeholder="${esc(t('post.write'))}" aria-label="${esc(t('post.write'))}"><button class="btn btn-primary sm" type="submit">${t('common.send')}</button></form></div></article>`;
}
function bindPosts(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-like],[data-cmt],[data-save],[data-report]'); if (!b) return;
    if (b.dataset.cmt) { const id = b.dataset.cmt; openComments.has(id) ? openComments.delete(id) : openComments.add(id); const c = $('#c-' + id); c.hidden = !openComments.has(id); b.setAttribute('aria-expanded', !c.hidden); if (!c.hidden) $('input', c).focus(); return; }
    requireAuth(() => {
      if (b.dataset.like) { const id = b.dataset.like, a = likes(); store.set('likes', a.includes(id) ? a.filter(x => x !== id) : [...a, id]); scrollKeep(render); }
      else if (b.dataset.save) { const id = b.dataset.save, a = saved(); const on = !a.includes(id); store.set('saved', on ? [...a, id] : a.filter(x => x !== id)); if (on) toast(t('toast.saved'), 'info'); scrollKeep(render); }
      else if (b.dataset.report) reportModal(b.dataset.report);
    });
  });
  root.addEventListener('submit', e => {
    const f = e.target.closest('[data-cform]'); if (!f) return; e.preventDefault();
    requireAuth(() => { const inp = $('input', f), v = inp.value.trim(); if (!v) return; const id = f.dataset.cform; store.set('cm_' + id, [...store.get('cm_' + id, []), [getUser().name, v]]); openComments.add(id); scrollKeep(render); });
  });
}
function reportModal(id) {
  openModal(`<h2>${t('report.title')}</h2><form data-rform>${['spam', 'offensive', 'misleading', 'other'].map((r, i) => `<label class="radio"><input type="radio" name="reason" value="${r}" ${i === 0 ? 'checked' : ''}>${t('report.' + r)}</label>`).join('')}
   <div class="acts"><button type="button" class="btn btn-secondary" data-close>${t('common.cancel')}</button><button class="btn btn-primary" type="submit">${t('common.send')}</button></div></form>`);
  $('[data-rform]').addEventListener('submit', e => {
    e.preventDefault(); const reason = new FormData(e.target).get('reason');
    const p = allPosts().find(x => x.id === id); const rs = store.get('reports', REPORTS_INIT);
    if (reason !== 'other') rs.unshift({ id: 4900 + rs.length, reason, reporter: getUser().name, author: p ? p.author : '—', time: '0 min', status: 'new', excerpt: p ? p.text : '' }); else rs.unshift({ id: 4900 + rs.length, reason: 'spam', reporter: getUser().name, author: p ? p.author : '—', time: '0 min', status: 'new', excerpt: p ? p.text : '' });
    store.set('reports', rs); closeModal(); toast(t('toast.reported'));
  });
}

/* ============ membership ============ */
function toggleMembership(id) {
  requireAuth(() => {
    const m = store.get('mem', {}), g = GROUPS.find(x => x.id === id), st = m[id];
    if (st) { delete m[id]; toast(t('toast.left'), 'info'); } else if (g.type === 'public') { m[id] = 'joined'; toast(t('toast.joined')); } else { m[id] = 'pending'; toast(t('toast.requested'), 'info'); }
    store.set('mem', m); scrollKeep(render);
  });
}
function joinBtn(g, cls = '') {
  const st = memState(g.id);
  if (st === 'joined') return `<button class="btn btn-secondary ${cls}" data-join="${g.id}" aria-label="${t('group.leave')}">${icon('check', 16)}${t('group.joined')}</button>`;
  if (st === 'pending') return `<button class="btn btn-secondary ${cls}" data-join="${g.id}">${t('group.requested')}</button>`;
  return `<button class="btn btn-positive ${cls}" data-join="${g.id}">${icon('plus', 16)}${t('group.join')}</button>`;
}
function groupCard(g) {
  return `<article class="card gcard"><div class="cover" style="background:linear-gradient(${g.color},#fff 220%)"></div><div class="body">
   <h3><a href="group.html?id=${g.id}">${esc(g.name)}</a></h3><div class="row wrap"><span class="tag">${catOf(g)}</span>${g.type === 'private' ? `<span class="tag warn">${icon('lock', 12)} ${t('group.private')}</span>` : ''}</div>
   <p class="small muted">${esc(g.desc[li()])}</p><div class="caption">${members(g).toLocaleString(LOCALE[lang])} ${t('group.members')} · ${t('district.' + g.district)}</div>${joinBtn(g, 'block')}</article>`;
}

/* ============ pages ============ */
const PAGES = {};
PAGES.welcome = { bare: true, title: 'auth.welcome', view: () => `<div class="authwrap"><div class="authbox"><div class="logo"><span class="mark">${icon('message', 24)}</span>TheyChat</div>
  <p class="tagline">${t('brand.tagline')}</p><div class="card stack"><h2 style="text-align:center;margin:0">${t('auth.welcome')}</h2>
  <a class="btn btn-primary block" href="login.html">${t('auth.login')}</a><a class="btn btn-positive block" href="register.html">${t('auth.register')}</a><a class="btn btn-secondary block" href="feed.html">${t('auth.guest')}</a></div>${langbar()}</div></div>` };

function field(id, label, type, err, val = '', extra = '') {
  return `<div class="field ${err ? 'err' : ''}"><label for="${id}">${label}</label><input class="input" id="${id}" name="${id}" type="${type}" value="${esc(val)}" ${err ? 'aria-invalid="true"' : ''} ${extra}>${err ? `<span class="errtxt" role="alert">${err}</span>` : ''}</div>`;
}
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
let formState = {};
PAGES.login = { bare: true, title: 'auth.title.login', view: () => `<div class="authwrap"><div class="authbox"><a class="logo" href="index.html"><span class="mark">${icon('message', 24)}</span>TheyChat</a><p class="tagline">${t('brand.tagline')}</p>
  <form class="card stack" data-form="login" novalidate><h2 style="margin:0">${t('auth.title.login')}</h2>
   ${formState.fail ? `<div class="infobox err" role="alert">${t('auth.err.wrong')}</div>` : ''}
   ${field('email', t('auth.email'), 'email', formState.eEmail, formState.email, 'autocomplete="username"')}
   ${field('password', t('auth.password'), 'password', formState.ePass, '', 'autocomplete="current-password"')}
   <a class="small" href="recover.html">${t('auth.forgot')}</a>
   <button class="btn btn-primary block" type="submit">${t('auth.login')}</button>
   <div class="small muted">${t('auth.noacc')} <a href="register.html">${t('auth.register')}</a> · <a href="feed.html">${t('auth.guest')}</a></div>
   <div class="caption">${t('auth.demo')}</div></form>${langbar()}</div></div>`,
  bind() { $('[data-form=login]').addEventListener('submit', e => { e.preventDefault(); const em = $('#email').value.trim(), pw = $('#password').value;
    formState = { email: em, eEmail: em ? (emailOk(em) ? '' : t('auth.err.email')) : t('auth.err.empty'), ePass: pw ? '' : t('auth.err.empty') };
    if (formState.eEmail || formState.ePass) return render();
    const u = [...USERS, ...store.get('accounts', [])].find(x => x.email === em.toLowerCase() && x.password === pw);
    if (!u) { formState.fail = true; return render(); }
    store.set('user', { name: u.name, email: u.email, role: u.role }); formState = {};
    const next = param('next'); location.href = next && /^[\w.\-]+(\?[\w=&%.\-]*)?$/.test(next) ? next : (u.role === 'moderator' ? 'reports.html' : 'feed.html');
  }); } };
PAGES.register = { bare: true, title: 'auth.title.register', view: () => `<div class="authwrap"><div class="authbox"><a class="logo" href="index.html"><span class="mark">${icon('message', 24)}</span>TheyChat</a><p class="tagline">${t('brand.tagline')}</p>
  <form class="card stack" data-form="reg" novalidate><h2 style="margin:0">${t('auth.title.register')}</h2>
   ${field('name', t('auth.name'), 'text', formState.eName, formState.name)}${field('email', t('auth.email'), 'email', formState.eEmail, formState.email)}${field('password', t('auth.password'), 'password', formState.ePass)}
   <div class="field"><label for="city">${t('auth.city')}</label><select class="select" id="city">${['almaty', 'astana', 'shymkent'].map(c => `<option value="${c}">${t('city.' + c)}</option>`).join('')}</select></div>
   <button class="btn btn-positive block" type="submit">${t('auth.register')}</button><div class="small muted">${t('auth.haveacc')} <a href="login.html">${t('auth.login')}</a></div></form>${langbar()}</div></div>`,
  bind() { $('[data-form=reg]').addEventListener('submit', e => { e.preventDefault(); const nm = $('#name').value.trim(), em = $('#email').value.trim().toLowerCase(), pw = $('#password').value;
    formState = { name: nm, email: em, eName: nm ? '' : t('auth.err.name'), eEmail: emailOk(em) ? '' : t('auth.err.email'), ePass: pw.length >= 8 && /\d/.test(pw) ? '' : t('auth.err.pass') };
    if (formState.eName || formState.eEmail || formState.ePass) return render();
    store.set('accounts', [...store.get('accounts', []), { email: em, password: pw, name: nm, role: 'user' }]); store.set('user', { name: nm, email: em, role: 'user' }); formState = {}; location.href = 'feed.html';
  }); } };
PAGES.recover = { bare: true, title: 'auth.recover.title', view: () => `<div class="authwrap"><div class="authbox"><a class="logo" href="index.html"><span class="mark">${icon('message', 24)}</span>TheyChat</a><p class="tagline">${t('brand.tagline')}</p>
  <form class="card stack" data-form="rec" novalidate><h2 style="margin:0">${t('auth.recover.title')}</h2><p class="muted" style="margin:0">${t('auth.recover.text')}</p>
   ${formState.sent ? `<div class="infobox ok" role="status">${t('auth.linksent')}</div>` : ''}${formState.nf ? `<div class="infobox err" role="alert">${t('auth.err.notfound')}</div>` : ''}
   ${field('email', t('auth.email'), 'email', formState.eEmail, formState.email)}<button class="btn btn-primary block" type="submit">${t('auth.sendlink')}</button>
   <a class="small" href="login.html">‹ ${t('common.back')}</a></form>${langbar()}</div></div>`,
  bind() { $('[data-form=rec]').addEventListener('submit', e => { e.preventDefault(); const em = $('#email').value.trim().toLowerCase();
    formState = { email: em, eEmail: emailOk(em) ? '' : t('auth.err.email') }; if (!formState.eEmail) { const known = [...USERS, ...store.get('accounts', [])].some(u => u.email === em); formState[known ? 'sent' : 'nf'] = true; }
    render(); }); } };

PAGES.feed = { active: 'feed', title: 'menu.news', view() {
  const u = getUser(); const posts = allPosts();
  return { main: `${u ? '' : `<div class="banner"><span>${icon('lock', 16)} ${t('guest.banner')}</span><span class="row"><a class="btn btn-primary sm" href="login.html?next=feed.html">${t('auth.login')}</a><a class="btn btn-positive sm" href="register.html">${t('auth.register')}</a></span></div>`}
   <section class="card composer" aria-label="${t('post.placeholder')}"><div class="row" style="align-items:flex-start">${u ? avatar(u.name) : avatar('?')}<div class="field" style="flex:1;${formState.postErr ? '' : ''}" ${formState.postErr ? 'class="err"' : ''}>
    <textarea class="textarea" id="ptxt" rows="2" placeholder="${esc(t('post.placeholder'))}" aria-label="${esc(t('post.placeholder'))}" ${formState.postErr ? 'aria-invalid="true" style="border-color:var(--error-fg);background:var(--error-bg)"' : ''}>${esc(formState.postText || '')}</textarea>${formState.postErr ? `<span class="errtxt" role="alert">${t('post.err')}</span>` : ''}</div></div>
    <div class="row sp"><span class="linkbtn muted">${icon('image', 18)}</span><button class="btn btn-primary" data-publish>${icon('pencil', 16)}${t('common.publish')}</button></div></section>
   ${posts.map(postCard).join('')}`, aside: true };
}, bind(root) {
  bindPosts(root);
  const ta = $('#ptxt'); if (ta && !getUser()) ta.addEventListener('focus', () => { ta.blur(); authModal(); });
  $('[data-publish]').addEventListener('click', () => requireAuth(() => {
    const v = $('#ptxt').value.trim();
    if (!v || v.length > 280) { formState = { postErr: true, postText: $('#ptxt').value }; return scrollKeep(render); }
    formState = {}; store.set('myposts', [{ id: 'm' + Date.now(), author: getUser().name, ago: { n: 0, u: 'now' }, likes: 0, group: 0, text: v, comments: [] }, ...store.get('myposts', [])]); toast(t('toast.published')); scrollKeep(render);
  }));
} };

let gq = param('q') || '', gcat = 'all', gdist = 'all';
function filteredGroups() { const q = gq.toLowerCase(); return GROUPS.filter(g => (gcat === 'all' || g.cat === gcat) && (gdist === 'all' || g.district === gdist) && (!q || g.name.toLowerCase().includes(q) || g.desc[li()].toLowerCase().includes(q))); }
function drawGroups() { const l = filteredGroups(); $('#gc').innerHTML = l.length ? l.map(groupCard).join('') : stateBlock('empty'); }
PAGES.groups = { active: 'groups', title: 'groups.title', view: () => ({ main: `<h1>${t('groups.title')}</h1><section class="card">
   <div class="hsearch" style="max-width:none;margin-bottom:12px">${icon('search', 16)}<input class="input" id="gsearch" style="padding-left:32px" placeholder="${esc(t('groups.search'))}" aria-label="${esc(t('groups.search'))}" value="${esc(gq)}"></div>
   <div class="row wrap" role="group" aria-label="Categories">${CATS.map(c => `<button class="chip ${c === gcat ? 'active' : ''}" data-cat="${c}">${t('cat.' + c)}</button>`).join('')}</div>
   <div class="field" style="margin-top:12px;max-width:240px"><label for="gd">${t('district.label')}</label><select class="select" id="gd">${DISTRICTS.map(d => `<option value="${d}" ${d === gdist ? 'selected' : ''}>${t('district.' + d)}</option>`).join('')}</select></div></section>
   <div class="gcards" id="gc">${(filteredGroups().length ? filteredGroups().map(groupCard).join('') : stateBlock('empty'))}</div>`, aside: true }),
  bind(root) {
    $('#gsearch').addEventListener('input', e => { gq = e.target.value; drawGroups(); });
    $('#gd').addEventListener('change', e => { gdist = e.target.value; drawGroups(); });
    root.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { gcat = c.dataset.cat; $$('[data-cat]').forEach(x => x.classList.toggle('active', x === c)); drawGroups(); } const j = e.target.closest('[data-join]'); if (j) toggleMembership(+j.dataset.join); });
  } };

let gtab = 'posts';
PAGES.group = { active: 'groups', title: 'groups.title', view() {
  const g = GROUPS.find(x => x.id === +param('id')); if (!g) return { main: `<div class="card">${stateBlock('empty')}<p style="text-align:center">${t('group.notfound')} · <a href="groups.html">${t('menu.groups')}</a></p></div>`, aside: true };
  const st = memState(g.id), u = getUser(); const posts = allPosts().filter(p => p.group === g.id);
  const chat = [...(g.id === 1 ? GROUP_CHAT : [{ who: 'Timur Akhmetov', text: 'Welcome to the group!', time: '10:00' }]), ...store.get('chat_' + g.id, [])];
  const muted = store.get('mute_' + g.id, false);
  const tabBody = gtab === 'posts' ? (posts.length ? posts.map(postCard).join('') : `<div class="card">${stateBlock('empty')}</div>`)
   : gtab === 'chat' ? `<section class="card"><div class="row sp" style="margin-bottom:8px"><h3 style="margin:0">${t('tab.chat')}</h3><label class="check"><input type="checkbox" id="mute" ${muted ? 'checked' : ''}>${t('chat.mute')}</label></div>
      ${muted ? `<div class="caption" style="margin-bottom:8px">${icon('bell', 12)} ${t('chat.muted')}</div>` : ''}<div class="chatbox" id="chatbox" role="log">${chat.map(m => `<div class="msg ${u && m.who === u.name ? 'out' : ''}"><div class="nm">${esc(m.who)}</div>${esc(m.text)}<div class="tm">${esc(m.time)}</div></div>`).join('')}</div>
      ${st === 'joined' ? `<form class="row" data-chat><input class="input" id="cin" placeholder="${esc(t('chat.placeholder'))}" aria-label="${esc(t('chat.placeholder'))}"><button class="btn btn-primary" type="submit">${icon('send', 16)}${t('common.send')}</button></form>` : `<div class="infobox" style="background:var(--info-bg);color:var(--info-fg);border-color:#C5D6EA">${icon('lock', 14)} ${t('chat.locked')}</div>`}</section>`
   : `<section class="card"><p>${esc(g.desc[li()])}</p><div class="row wrap"><span class="tag">${catOf(g)}</span><span class="tag">${t('district.' + g.district)}</span><span class="tag ${g.type === 'private' ? 'warn' : 'ok'}">${t('group.' + g.type)}</span></div></section>`;
  return { main: `<section class="card tight" style="overflow:hidden"><div class="gcover" style="background:linear-gradient(135deg,${g.color},#fff 260%)"></div><div style="padding:16px"><div class="gtitle"><div><h1 style="margin:0">${esc(g.name)}</h1>
    <div class="caption" aria-live="polite">${members(g).toLocaleString(LOCALE[lang])} ${t('group.members')} · ${catOf(g)} · ${t('group.' + g.type)}</div></div><div class="row">${joinBtn(g)}</div></div>
    ${st === 'pending' ? `<div class="infobox" style="margin-top:12px;background:var(--warning-bg);color:var(--warning-fg);border-color:#F0D9A0">${t('group.pending')}</div>` : ''}</div></section>
    <div class="tabs" role="tablist">${['posts', 'chat', 'about'].map(k => `<button class="tab ${gtab === k ? 'active' : ''}" role="tab" aria-selected="${gtab === k}" data-tab="${k}">${t('tab.' + k)}</button>`).join('')}</div>${tabBody}`, aside: true };
}, bind(root) {
  bindPosts(root);
  root.addEventListener('click', e => { const tb = e.target.closest('[data-tab]'); if (tb) { gtab = tb.dataset.tab; render(); } const j = e.target.closest('[data-join]'); if (j) toggleMembership(+j.dataset.join); });
  const mu = $('#mute'); if (mu) mu.addEventListener('change', e => { store.set('mute_' + param('id'), e.target.checked); render(); });
  const cf = $('[data-chat]'); if (cf) cf.addEventListener('submit', e => { e.preventDefault(); const v = $('#cin').value.trim(); if (!v) return; const id = param('id');
    store.set('chat_' + id, [...store.get('chat_' + id, []), { who: getUser().name, text: v, time: fmt(new Date(), { hour: '2-digit', minute: '2-digit' }) }]); render(); const b = $('#chatbox'); if (b) b.scrollTop = b.scrollHeight; $('#cin').focus(); });
  const b = $('#chatbox'); if (b) b.scrollTop = b.scrollHeight;
} };

let wcity = store.get('city', 'almaty'), wLoading = true, wErr = param('error') === '1';
PAGES.weather = { active: 'weather', title: 'weather.title', view() {
  const w = WEATHER[wcity];
  const body = wLoading ? `<section class="card"><div class="sk" style="height:64px;width:60%;margin-bottom:12px"></div><div class="sk" style="height:20px;width:80%"></div></section><section class="card"><div class="fcast">${'<div class="sk" style="height:110px"></div>'.repeat(7)}</div></section>`
   : wErr ? `<section class="card">${stateBlock('error', true)}</section>`
   : `<section class="card"><div class="wnow">${condIcon(w.now[4], 72)}<div><div class="big">${w.now[0] > 0 ? '+' : ''}${w.now[0]}°C</div><div>${t('cond.' + w.now[4])}</div></div></div>
      <div class="wmeta"><div>${icon('sun', 16)} ${t('weather.feels')} ${w.now[1] > 0 ? '+' : ''}${w.now[1]}°</div><div>${icon('wind', 16)} ${t('weather.wind')} ${w.now[2]} ${t('weather.ms')}</div><div>${icon('drop', 16)} ${t('weather.humidity')} ${w.now[3]}%</div></div></section>
     <section class="card"><h2>${t('weather.forecast')}</h2><div class="fcast">${w.days.map((d, i) => { const dt = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 1 + i);
      return `<div class="fday"><div class="small"><b>${cap(fmt(dt, { weekday: 'short' }))}</b></div><div class="caption">${dt.getDate()}</div>${condIcon(d[2], 28)}<div><b>${d[0] > 0 ? '+' : ''}${d[0]}°</b></div><div class="caption">${d[1] > 0 ? '+' : ''}${d[1]}°</div></div>`; }).join('')}</div></section>`;
  return { main: `<div class="row sp wrap" style="margin-bottom:12px"><h1 style="margin:0">${t('weather.title')}</h1><div class="row"><label class="sr-only" for="wc">${t('weather.city')}</label><select class="select" id="wc" style="width:160px">${Object.keys(WEATHER).map(c => `<option value="${c}" ${c === wcity ? 'selected' : ''}>${t('city.' + c)}</option>`).join('')}</select>
    <button class="btn btn-secondary" data-retry aria-label="${t('common.refresh')}">${icon('refresh', 16)}</button></div></div>${body}`, aside: true };
}, bind() {
  const load = () => { wLoading = true; wErr = false; render(); setTimeout(() => { wLoading = false; render(); }, 600); };
  $('#wc').addEventListener('change', e => { wcity = e.target.value; store.set('city', wcity); load(); });
  $$('[data-retry]').forEach(b => b.addEventListener('click', load));
  if (wLoading && !PAGES.weather.started) { PAGES.weather.started = true; setTimeout(() => { wLoading = false; render(); }, 500); }
} };

let cy = 2026, cm = 11, csel = new Date(2026, 11, 13), ctab = 'holidays';
const holOn = d => HOLIDAYS.filter(h => h[0] === d.getMonth() + 1 && h[1] === d.getDate());
const evOn = d => EVENTS.filter(e => e[0] === d.getFullYear() && e[1] === d.getMonth() + 1 && e[2] === d.getDate());
const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
PAGES.calendar = { active: 'calendar', title: 'cal.title', view() {
  const first = new Date(cy, cm, 1), off = (first.getDay() + 6) % 7, cells = [];
  for (let i = 0; i < 42; i++) cells.push(new Date(cy, cm, 1 - off + i));
  const sel = csel; const hs = holOn(sel), es = evOn(sel);
  const list = ctab === 'holidays' ? upcoming(60).filter(x => x.hol).slice(0, 6) : upcoming(60).filter(x => !x.hol);
  return { main: `<div class="row sp" style="margin-bottom:12px"><h1 style="margin:0">${t('cal.title')}</h1><button class="btn btn-secondary sm" data-today>${t('cal.today')}</button></div>
   <section class="card"><div class="row sp" style="margin-bottom:8px"><button class="btn btn-secondary sm" data-m="-1" aria-label="Previous month">${icon('chevL', 16)}</button><h2 style="margin:0" aria-live="polite">${cap(fmt(first, { month: 'long', year: 'numeric' }))}</h2><button class="btn btn-secondary sm" data-m="1" aria-label="Next month">${icon('chevR', 16)}</button></div>
   <div class="cal" role="grid">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="dow" role="columnheader">${cap(fmt(new Date(2026, 0, 5 + i), { weekday: 'short' }))}</div>`).join('')}
   ${cells.map(d => { const h = holOn(d).length, e = evOn(d).length; return `<button class="cell ${d.getMonth() !== cm ? 'other' : ''} ${same(d, TODAY) ? 'today' : ''} ${same(d, sel) ? 'sel' : ''} ${h ? 'hol' : ''}" data-d="${d.getTime()}" aria-label="${fmt(d, { dateStyle: 'full' })}">${d.getDate()}<span class="dots">${h ? '<i class="dot h"></i>' : ''}${e ? '<i class="dot"></i>' : ''}</span></button>`; }).join('')}</div>
   <div class="row" style="margin-top:8px"><span class="caption"><i class="dot h" style="display:inline-block"></i> ${t('cal.holiday')}</span><span class="caption"><i class="dot" style="display:inline-block"></i> ${t('cal.event')}</span></div></section>
   <section class="card"><h3>${cap(fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>${hs.length || es.length ? [...hs.map(h => eventRow({ date: sel, name: h[2][li()], hol: true })), ...es.map(e => eventRow({ date: sel, name: e[4][li()], place: e[5], time: e[3] }))].join('') : `<p class="muted">${t('cal.nothing')}</p>`}</section>
   <div class="tabs" role="tablist"><button class="tab ${ctab === 'holidays' ? 'active' : ''}" role="tab" data-ctab="holidays">${t('cal.holidays')}</button><button class="tab ${ctab === 'events' ? 'active' : ''}" role="tab" data-ctab="events">${t('cal.events')}</button></div>
   <section class="card">${list.length ? list.map(eventRow).join('') : stateBlock('empty')}</section>`, aside: true };
}, bind(root) {
  root.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]'), tb = e.target.closest('[data-ctab]');
    if (m) { const n = new Date(cy, cm + +m.dataset.m, 1); cy = n.getFullYear(); cm = n.getMonth(); render(); }
    else if (d) { csel = new Date(+d.dataset.d); cy = csel.getFullYear(); cm = csel.getMonth(); render(); }
    else if (tb) { ctab = tb.dataset.ctab; render(); }
    else if (e.target.closest('[data-today]')) { csel = new Date(TODAY); cy = 2026; cm = 11; render(); }
  });
} };

PAGES.settings = { active: 'profile', title: 'settings.title', need: 'user', view() {
  const n = store.get('notif', { messages: true, events: true, groups: false }), pv = store.get('privacy', 'all');
  return { main: `<h1>${t('settings.title')}</h1><section class="card"><h2>${t('settings.language')}</h2>${LANGS.map(l => `<label class="radio"><input type="radio" name="lang" value="${l}" ${l === lang ? 'checked' : ''}>${{ EN: 'English', RU: 'Русский', KZ: 'Қазақша' }[l]}</label>`).join('')}</section>
   <section class="card"><h2>${t('settings.notifications')}</h2>${['messages', 'events', 'groups'].map(k => `<label class="switch"><span>${t('notif.' + k)}</span><input type="checkbox" data-n="${k}" ${n[k] ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary-600)"></label>`).join('')}</section>
   <section class="card"><h2>${t('settings.privacy')}</h2><div class="field" style="max-width:300px"><label for="pv">${t('privacy.who')}</label><select class="select" id="pv">${['all', 'members', 'me'].map(k => `<option value="${k}" ${k === pv ? 'selected' : ''}>${t('privacy.' + k)}</option>`).join('')}</select></div></section>
   <div class="row"><button class="btn btn-primary" data-saveset>${t('common.save')}</button><button class="btn btn-secondary" data-act="logout">${icon('logout', 16)}${t('auth.logout')}</button></div>`, aside: false };
}, bind(root) {
  $$('[name=lang]', root).forEach(r => r.addEventListener('change', e => setLang(e.target.value)));
  $('[data-saveset]').addEventListener('click', () => { const n = {}; $$('[data-n]').forEach(c => n[c.dataset.n] = c.checked); store.set('notif', n); store.set('privacy', $('#pv').value); toast(t('toast.settings')); });
} };

let ptab = 'posts';
PAGES.profile = { active: 'profile', title: 'menu.profile', need: 'user', view() {
  const u = getUser(), mine = store.get('myposts', []), mg = Object.keys(store.get('mem', {})).map(id => GROUPS.find(g => g.id === +id)).filter(Boolean), sv = allPosts().filter(p => saved().includes(p.id));
  const body = ptab === 'posts' ? (mine.length ? mine.map(postCard).join('') : `<div class="card">${stateBlock('empty')}</div>`) : ptab === 'groups' ? (mg.length ? `<div class="gcards">${mg.map(groupCard).join('')}</div>` : `<div class="card">${stateBlock('empty')}</div>`) : (sv.length ? sv.map(postCard).join('') : `<div class="card">${stateBlock('empty')}</div>`);
  return { main: `<section class="card"><div class="row" style="gap:16px">${avatar(u.name, 'l')}<div style="flex:1"><h1 style="margin:0">${esc(u.name)}</h1><div class="caption">${esc(u.email)} · ${t('city.almaty')}</div><span class="tag" style="margin-top:6px">${u.role === 'moderator' ? t('menu.reports') + ' ' + icon('shield', 12) : 'TheyChat'}</span></div><a class="btn btn-secondary" href="settings.html">${icon('gear', 16)}${t('settings.title')}</a></div></section>
   <div class="tabs" role="tablist">${['posts', 'groups', 'saved'].map(k => `<button class="tab ${ptab === k ? 'active' : ''}" role="tab" data-ptab="${k}">${t('profile.' + k)}</button>`).join('')}</div>${body}`, aside: true };
}, bind(root) { bindPosts(root); root.addEventListener('click', e => { const p = e.target.closest('[data-ptab]'); if (p) { ptab = p.dataset.ptab; render(); } const j = e.target.closest('[data-join]'); if (j) toggleMembership(+j.dataset.join); }); } };

let mdlg = 0;
PAGES.messages = { active: 'messages', title: 'messages.title', need: 'user', view() {
  const d = DIALOGS.find(x => x.id === mdlg), msgs = d ? [...d.msgs, ...store.get('dlg_' + d.id, [])] : [];
  return { main: `<h1>${t('messages.title')}</h1><div class="msgs"><section class="card tight">${DIALOGS.map(x => `<button class="rrow" style="border:0;border-bottom:1px solid var(--line);border-radius:0;margin:0;align-items:center;${x.id === mdlg ? 'background:var(--info-bg)' : ''}" data-dlg="${x.id}">${avatar(x.who, 's')}<b class="small">${esc(x.who)}</b></button>`).join('')}</section>
   <section class="card">${d ? `<h3>${esc(d.who)}</h3><div class="chatbox" id="chatbox">${msgs.map(m => `<div class="msg ${m[0] === getUser().name ? 'out' : ''}"><div class="nm">${esc(m[0])}</div>${esc(m[1])}<div class="tm">${esc(m[2])}</div></div>`).join('')}</div>
    <form class="row" data-dform><input class="input" id="din" placeholder="${esc(t('chat.placeholder'))}" aria-label="${esc(t('chat.placeholder'))}"><button class="btn btn-primary" type="submit">${icon('send', 16)}${t('common.send')}</button></form>` : `<div class="state">${icon('mail', 40)}<div>${t('messages.pick')}</div></div>`}</section></div>`, aside: false };
}, bind(root) {
  root.addEventListener('click', e => { const b = e.target.closest('[data-dlg]'); if (b) { mdlg = +b.dataset.dlg; render(); } });
  const f = $('[data-dform]'); if (f) f.addEventListener('submit', e => { e.preventDefault(); const v = $('#din').value.trim(); if (!v) return; store.set('dlg_' + mdlg, [...store.get('dlg_' + mdlg, []), [getUser().name, v, fmt(new Date(), { hour: '2-digit', minute: '2-digit' })]]); render(); $('#din').focus(); });
  const b = $('#chatbox'); if (b) b.scrollTop = b.scrollHeight;
} };

let rtab = 'new', rsel = null;
const ACT = { dismiss: 'rep.dismiss', delete: 'rep.delete', block: 'rep.block', both: 'rep.both' };
PAGES.reports = { active: 'reports', title: 'reports.title', need: 'mod', view() {
  const rs = store.get('reports', REPORTS_INIT), log = store.get('log', []);
  const list = rs.filter(r => rtab === 'new' ? r.status === 'new' : r.status !== 'new'), cur = rs.find(r => r.id === rsel);
  return { main: `<h1>${t('reports.title')}</h1><div class="tabs" role="tablist"><button class="tab ${rtab === 'new' ? 'active' : ''}" role="tab" data-rtab="new">${t('reports.new')} <span class="badge" style="display:inline-block">${rs.filter(r => r.status === 'new').length}</span></button><button class="tab ${rtab === 'resolved' ? 'active' : ''}" role="tab" data-rtab="resolved">${t('reports.resolved')}</button></div>
   <div class="msgs" style="grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)"><div>${list.length ? list.map(r => `<button class="rrow ${r.id === rsel ? 'active' : ''}" data-r="${r.id}"><div style="flex:1;min-width:0"><div class="row sp"><b>#${r.id}</b><span class="tag ${r.status === 'new' ? 'warn' : r.status === 'resolved' ? 'ok' : ''}">${t('status.' + r.status)}</span></div><span class="tag bad">${t('reason.' + r.reason)}</span><div class="small muted" style="margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.excerpt)}</div></div></button>`).join('') : `<div class="card">${stateBlock('empty')}</div>`}</div>
   <section class="card">${cur ? `<h2>#${cur.id} · ${t('reason.' + cur.reason)}</h2><p class="small muted">${t('rep.author')}: <b>${esc(cur.author)}</b> · ${t('rep.reporter')}: <b>${esc(cur.reporter)}</b></p><div class="infobox" style="background:var(--bg-hover);color:var(--ink);border-color:var(--line);margin-bottom:12px">${esc(cur.excerpt)}</div>
    ${cur.status === 'new' ? `<div class="row wrap"><button class="btn btn-secondary" data-act2="dismiss">${t('rep.dismiss')}</button><button class="btn btn-danger" data-act2="delete">${icon('trash', 16)}${t('rep.delete')}</button><button class="btn btn-danger" data-act2="block">${t('rep.block')}</button><button class="btn btn-danger" data-act2="both">${t('rep.both')}</button></div>` : `<span class="tag ok">${t('status.' + cur.status)}</span>`}` : `<div class="state">${icon('flag', 40)}<div>${t('reports.select')}</div></div>`}</section></div>
   <section class="card"><h2>${t('rep.log')}</h2>${log.length ? `<table class="t"><thead><tr><th>${t('log.time')}</th><th>${t('log.mod')}</th><th>${t('log.action')}</th><th>${t('log.target')}</th></tr></thead><tbody>${log.map(l => `<tr><td>${esc(l.time)}</td><td>${esc(l.mod)}</td><td>${t(l.act)}</td><td>#${l.id}</td></tr>`).join('')}</tbody></table>` : stateBlock('empty')}</section>`, aside: false };
}, bind(root) {
  const run = act => { const rs = store.get('reports', REPORTS_INIT), r = rs.find(x => x.id === rsel); r.status = act === 'dismiss' ? 'dismissed' : 'resolved'; store.set('reports', rs);
    store.set('log', [{ time: fmt(new Date(), { hour: '2-digit', minute: '2-digit' }), mod: getUser().name, act: ACT[act], id: r.id }, ...store.get('log', [])]);
    closeModal(); toast(act === 'dismiss' ? t('rep.dismissedmsg') : t('rep.done')); rtab = 'resolved'; render(); };
  const confirm = act => { openModal(`<h2>${t('rep.confirm.title')}</h2><p class="muted">${t(ACT[act])} — #${rsel}. ${t('rep.confirm.text')}</p><div class="acts"><button class="btn btn-secondary" data-close>${t('common.cancel')}</button><button class="btn btn-primary" id="okb">${t('common.confirm')}</button></div>`);
    $('#okb').addEventListener('click', function attempt() { if (!store.get('failedOnce', false)) { store.set('failedOnce', true);
      openModal(`<h2>${t('common.error')}</h2><div class="infobox err" role="alert">${t('rep.failed')}</div><div class="acts"><button class="btn btn-secondary" data-close>${t('common.cancel')}</button><button class="btn btn-primary" id="rt">${icon('refresh', 16)}${t('common.retry')}</button></div>`);
      $('#rt').addEventListener('click', () => run(act)); } else run(act); }); };
  root.addEventListener('click', e => { const a = e.target.closest('[data-rtab]'), r = e.target.closest('[data-r]'), b = e.target.closest('[data-act2]');
    if (a) { rtab = a.dataset.rtab; rsel = null; render(); } else if (r) { rsel = +r.dataset.r; render(); } else if (b) confirm(b.dataset.act2); });
} };

/* ============ render / global events ============ */
function setLang(l) { lang = l; store.set('lang', l); render(); }
function render() {
  const page = PAGES[document.body.dataset.page], user = getUser(), app = $('#app');
  document.documentElement.lang = { EN: 'en', RU: 'ru', KZ: 'kk' }[lang];
  document.title = t(page.title) + ' — TheyChat';
  if (page.need && !user) { location.replace('login.html?next=' + encodeURIComponent(fileName())); return; }
  if (page.bare) { app.innerHTML = page.view(); }
  else {
    if (page.need === 'mod' && user.role !== 'moderator') { app.innerHTML = header(user) + `<div class="container wide">${menu(user, '')}<main class="col"><div class="card">${stateBlock('empty')}<p style="text-align:center">${t('forbidden')}</p></div></main></div>`; }
    else {
      const v = page.view(); const wide = !v.aside;
      app.innerHTML = `${header(user)}<div class="container ${wide ? 'wide' : ''}">${menu(user, page.active)}<main class="col" id="page">${v.main}</main>${v.aside ? aside() : ''}</div>`;
    }
  }
  if (page.bind) page.bind($('#page') || app);
}
document.addEventListener('click', e => {
  const dd = e.target.closest('[data-ddbtn]');
  $$('[data-dd].open').forEach(d => { if (!dd || d !== dd.closest('[data-dd]')) d.classList.remove('open'); });
  if (dd) { dd.closest('[data-dd]').classList.toggle('open'); return; }
  if (e.target.closest('[data-close]')) return closeModal();
  const l = e.target.closest('[data-lang]'); if (l) return setLang(l.dataset.lang);
  if (e.target.closest('[data-act=logout]')) { store.set('user', null); location.href = 'index.html'; }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-search]'); if (f) { e.preventDefault(); const q = $('input', f).value.trim(); location.href = 'groups.html' + (q ? '?q=' + encodeURIComponent(q) : ''); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $$('[data-dd].open').forEach(d => d.classList.remove('open')); } });
document.addEventListener('DOMContentLoaded', render);
