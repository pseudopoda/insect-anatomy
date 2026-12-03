// Parts trainer: pick a view, then Learn (tap anything), Find it (tap the named part) or Name it (multiple choice).
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Jump (not glide) to an element: iPhone Safari cancels smooth scrolls when the page changes mid-scroll.
const jumpTo = el => scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 12) });
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

const Parts = (() => {
  let view = 'body', mode = 'learn', target = null, done = false, got = 0, tries = 0, deck = [];
  const stage = $('stage');
  const groups = k => stage.querySelectorAll(`[data-k="${k}"]`);
  function mark(k, cls) { stage.querySelectorAll('.sel,.ok,.bad').forEach(e => e.classList.remove('sel', 'ok', 'bad')); if (k) groups(k).forEach(e => e.classList.add(cls)); }
  function card(k, pre = '') {
    const [n, aka, what, eg] = P[k];
    $('info').innerHTML = pre + `<h2>${esc(n)}</h2><div class="aka">${esc(aka)}</div><p>${esc(what)}</p>${eg ? `<p class="eg">${esc(eg)}</p>` : ''}`;
  }
  function orderCard() {   // what an order is, shown when you open its drawing
    const o = VIEW_INFO[view].order, d = ORDERS[o];
    $('info').innerHTML = `<h2><i>${esc(o)}</i></h2><div class="aka">${esc(d.common)}</div><p>${esc(d.marks)}</p><p class="eg">Tap a part of the ${esc(VIEW_INFO[view].label.toLowerCase())} to learn it.</p>`;
  }
  function score() { const s = $('score'); s.hidden = mode === 'learn' || $('parts').hidden; s.innerHTML = `${got}/${tries}<small>${tries ? Math.round(100 * got / tries) + '% right' : 'this view'}</small>`; }
  function chips() {
    const basics = ['body', 'head', 'leg'], orders = Object.keys(VIEW_INFO).filter(v => !basics.includes(v));
    const b = v => `<button class="chip${v === view ? ' on' : ''}" data-v="${v}">${esc(VIEW_INFO[v].label)}</button>`;
    $('views').innerHTML = basics.map(b).join('') + '<span class="chip sep">Orders</span>' + orders.map(b).join('');
  }
  function list() {
    $('list').hidden = mode !== 'learn';
    $('list').innerHTML = `<h3>Parts in this view</h3>` + VIEW_INFO[view].parts.map(k => `<button data-k="${k}">${esc(P[k][0])} <span>${esc(P[k][1])}</span></button>`).join('');
  }
  function draw(v) {
    view = v; stage.setAttribute('viewBox', VIEWS[v].vb); stage.innerHTML = VIEWS[v].svg;
    chips(); list(); deck = []; got = tries = 0;
    const el = $('views').querySelector('.on'); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function learnStart() {
    $('prompt').textContent = 'Tap any part, or pick from the list.'; mark(null);
    if (VIEW_INFO[view].order) orderCard(); else { card(VIEW_INFO[view].parts[0]); mark(VIEW_INFO[view].parts[0], 'sel'); }
  }
  function ask() {
    if (!deck.length) deck = shuffle(VIEW_INFO[view].parts.slice());
    target = deck.pop(); done = false; mark(null); score();
    if (mode === 'find') { $('prompt').innerHTML = `Tap the <b>${esc(P[target][0].toLowerCase())}</b>`; $('info').innerHTML = `<p class="hint">${esc(P[target][1])}</p>`; }
    else {
      mark(target, 'sel'); $('prompt').textContent = 'What is the highlighted part?';
      const others = shuffle(VIEW_INFO[view].parts.filter(k => k !== target)).slice(0, 3);
      $('info').innerHTML = `<div class="choices">${shuffle([target, ...others]).map(k => `<button class="choice" data-k="${k}">${esc(P[k][0])}</button>`).join('')}</div>`;
    }
  }
  function answer(k, btn) {
    if (done) return; done = true; const ok = k === target; tries++; if (ok) got++; score();
    let keep = '';
    if (mode === 'find') { mark(target, 'ok'); if (!ok) groups(k).forEach(e => e.classList.add('bad')); }
    else {
      $('info').querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.k === target) b.classList.add('right'); });
      if (!ok) btn.classList.add('wrong'); keep = $('info').querySelector('.choices').outerHTML;
    }
    card(target, keep + `<div class="verdict ${ok ? 'y' : 'n'}">${ok ? 'Correct' : mode === 'find' ? `That’s the ${esc(P[k][0].toLowerCase())}` : 'Not quite'}</div>`);
    $('info').insertAdjacentHTML('beforeend', '<button class="next" id="next">Next part</button>');
    $('next').onclick = ask;
  }
  // Is part k under the finger? Checks a fingertip-sized circle (about 14px) around the tap, not just the exact point,
  // because thin, close-together parts like wing veins are narrower than a finger.
  function nearTap(e, k, r = 14) {
    const pts = [[0, 0]];
    for (const d of [r / 2, r]) for (let a = 0; a < 8; a++) pts.push([Math.cos(a * Math.PI / 4) * d, Math.sin(a * Math.PI / 4) * d]);
    return pts.some(([dx, dy]) => { const el = document.elementFromPoint(e.clientX + dx, e.clientY + dy);
      return el && stage.contains(el) && el.closest(`[data-k="${k}"]`); });
  }
  stage.addEventListener('click', e => {
    const el = e.target.closest('[data-k]');
    if (mode === 'find' && !done) { if (nearTap(e, target)) answer(target); else if (el) answer(el.dataset.k); return; }
    if (!el) return; const k = el.dataset.k;
    if (mode === 'learn') { mark(k, 'sel'); card(k); }
  });
  $('info').addEventListener('click', e => { const b = e.target.closest('.choice'); if (b && !b.disabled) answer(b.dataset.k, b); });
  $('list').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; mark(b.dataset.k, 'sel'); card(b.dataset.k); });
  $('views').addEventListener('click', e => { const v = e.target.dataset.v; if (!v || v === view) return; show(v); });
  $('modes').onclick = e => {
    const m = e.target.dataset.m; if (!m) return; mode = m; got = tries = 0; deck = [];
    $('modes').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); list(); score();
    if (m === 'learn') learnStart(); else ask();
  };
  function show(v) { draw(v); if (mode === 'learn') learnStart(); else ask(); score(); history.replaceState(null, '', '#' + v); }
  return { show, score, get view() { return view; }, _test(k) { target = k; done = false; mark(null); } }; // _test: lets automated tests pick the asked part
})();

// ----- tabs and links (#beetle-style names work too, e.g. #wing or #quiz) -----
function tab(t) {
  $('tabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  ['parts', 'quiz', 'bfly'].forEach(id => $(id).hidden = t !== id); $('score').hidden = true; Parts.score();
  if (t === 'quiz') { history.replaceState(null, '', '#quiz'); Quiz.start(); }
  else if (t === 'bfly') { history.replaceState(null, '', '#butterflies'); Bfly.start(); }
  else history.replaceState(null, '', '#' + Parts.view);
}
$('tabs').onclick = e => { const t = e.target.dataset.t; if (t) tab(t); };
const start = location.hash.slice(1);
Parts.show(VIEWS[start] ? start : 'body');
if (start === 'quiz' || start === 'butterflies') addEventListener('DOMContentLoaded', () => tab(start === 'quiz' ? 'quiz' : 'bfly'));
