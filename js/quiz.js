// Order quiz: a real insect photo from iNaturalist; guess its order.
const Quiz = (() => {
  const API = 'https://api.inaturalist.org/v1/';
  const SF = 'lat=37.77&lng=-122.42&radius=120';   // Bay Area first, then anywhere if too few photos
  const S = Object.assign({ level: 'easy', names: 'both' }, store.get('insectQuizSettings', {}));
  const stats = Object.assign({ n: 0, right: 0, streak: 0, best: 0, ord: {}, mix: {} }, store.get('insectQuizStats', {}));
  const ids = store.get('insectOrderIds', {});    // order name -> iNaturalist taxon id
  const pools = {};                                 // order name -> observations with photos (this visit only)
  let q = null, nextQ = null, started = false, recent = [];
  const names = Object.keys(ORDERS);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const save = () => store.set('insectQuizStats', stats);

  async function orderId(name) {
    if (ids[name]) return ids[name];
    const r = await fetch(`${API}taxa?q=${encodeURIComponent(name)}&rank=order&per_page=5`).then(r => r.json());
    const t = (r.results || []).find(t => t.name === name && t.rank === 'order');
    if (!t) throw new Error('no taxon ' + name);
    ids[name] = t.id; store.set('insectOrderIds', ids); return t.id;
  }
  async function observations(name) {
    if (pools[name] && pools[name].length) return pools[name];
    const id = await orderId(name), page = 1 + Math.floor(Math.random() * 4);
    const get = where => fetch(`${API}observations?taxon_id=${id}&quality_grade=research&photos=true&per_page=40&page=${page}&${where}`)
      .then(r => r.json()).then(r => (r.results || []).filter(o => o.photos && o.photos.length && o.taxon));
    let obs = await get(SF + '&order_by=votes');
    if (obs.length < 8) obs = obs.concat(await get('order_by=votes'));
    return pools[name] = shuffle(obs);
  }
  // Which order next: ones you get wrong come back more often; never the same twice in a row.
  function chooseOrder() {
    const w = n => (recent.includes(n) ? 0 : 1) * (1 + 2 * ((stats.ord[n]?.n || 0) - (stats.ord[n]?.right || 0)) / Math.max(1, stats.ord[n]?.n || 1));
    const total = names.reduce((t, n) => t + w(n), 0); let r = Math.random() * total;
    for (const n of names) if ((r -= w(n)) <= 0) return n;
    return pick(names);
  }
  function distractors(ans) {
    const looks = shuffle(ORDER_TIPS.filter(t => t.includes(ans)).map(t => t[0] === ans ? t[1] : t[0]));
    const rest = shuffle(names.filter(n => n !== ans && !looks.includes(n)));
    return (S.level === 'hard' ? looks.concat(rest) : shuffle(looks.slice(0, 1).concat(rest))).slice(0, 3);
  }
  const label = n => S.names === 'sci' ? { t: n } : S.names === 'common' ? { t: ORDERS[n].common } : { t: ORDERS[n].common, s: n };

  async function build() {
    const ans = chooseOrder();
    const obs = await observations(ans);
    if (!obs.length) return null;
    const o = obs.pop(), ph = o.photos[0];
    recent = [...recent, ans].slice(-3);
    return { ans, obs: o, url: ph.url.replace('/square.', '/medium.'), credit: ph.attribution || 'iNaturalist observer',
             opts: shuffle([ans, ...distractors(ans)]) };
  }
  async function show(scroll = false) {
    $('q-reveal').innerHTML = '<p class="hint">Which order is it? Look at the wings, antennae, legs and the shape of the body.</p>';
    $('q-card').innerHTML = '<div class="empty">Loading an insect&hellip;</div>';
    try { q = nextQ ? await nextQ : await build(); } catch (e) { q = null; }
    nextQ = null;
    if (!q) { $('q-card').innerHTML = `<div class="empty">Couldn’t reach iNaturalist for photos. Check your connection, then <button class="ghost" id="q-retry">Try again</button></div>`; $('q-retry').onclick = show; return; }
    $('q-card').innerHTML = `<div class="photo"><img src="${esc(q.url)}" alt="An insect to identify"><span class="credit">${esc(q.credit)}</span></div>
      <div class="prompt" style="padding:0 0 10px">Which order is this?</div>
      <div class="choices">${q.opts.map(n => { const l = label(n); return `<button class="choice" data-k="${n}">${esc(l.t)}${l.s ? `<small>${esc(l.s)}</small>` : ''}</button>`; }).join('')}</div>`;
    if (scroll) jumpTo($('q-card'));       // back up to the new photo after reading the answer
    nextQ = build().catch(() => null);   // get the next photo ready while you look
  }
  function answer(btn) {
    const ok = btn.dataset.k === q.ans, o = q.obs, t = o.taxon, d = ORDERS[q.ans];
    $('q-card').querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.k === q.ans) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    stats.n++; if (ok) { stats.right++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
    const s = stats.ord[q.ans] ||= { n: 0, right: 0 }; s.n++; if (ok) s.right++;
    if (!ok) { const k = [q.ans, btn.dataset.k].sort().join('|'); stats.mix[k] = (stats.mix[k] || 0) + 1; }
    save(); renderStats(); headerScore();
    const tip = ok ? '' : orderTip(q.ans, btn.dataset.k);
    const picked = btn.dataset.k;
    $('q-reveal').innerHTML = `<div class="verdict ${ok ? 'y' : 'n'}">${ok ? 'Correct' : `Not quite: it’s ${esc(q.ans)}`}</div>
      <h2><i>${esc(q.ans)}</i></h2><div class="aka">${esc(d.common)}</div>
      <p><b>This one:</b> ${esc(t.preferred_common_name || t.name)}${t.preferred_common_name ? ` (<i>${esc(t.name)}</i>)` : ''}${o.place_guess ? `, seen near ${esc(o.place_guess)}` : ''}.
        <a href="https://www.inaturalist.org/observations/${o.id}" target="_blank" rel="noopener">See it on iNaturalist</a></p>
      <p>${esc(d.marks)}</p>
      ${!ok ? `<div class="tip"><b>${esc(q.ans)} vs ${esc(picked)}.</b> ${esc(tip || ORDERS[picked].marks)}</div>` : ''}
      <button class="next" id="q-next">Next insect</button>
      ${d.view ? `<button class="ghost" id="q-diagram">See the ${esc(VIEW_INFO[d.view].label.toLowerCase())} diagram</button>` : ''}`;
    $('q-next').onclick = () => show(true);
    if (d.view) $('q-diagram').onclick = () => { tab('parts'); Parts.show(d.view); scrollTo({ top: 0 }); };
    if (innerWidth < 900) $('q-reveal').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function headerScore() {
    const el = $('score'); if ($('quiz').hidden) return;
    el.hidden = !stats.n; el.innerHTML = `${stats.streak ? '\u{1F525}' + stats.streak + ' · ' : ''}${Math.round(100 * stats.right / Math.max(1, stats.n))}%<small>${stats.n} answered</small>`;
  }
  function renderStats() {
    const rows = names.filter(n => stats.ord[n]?.n).sort((a, b) => stats.ord[a].right / stats.ord[a].n - stats.ord[b].right / stats.ord[b].n);
    const mixes = Object.entries(stats.mix).sort((a, b) => b[1] - a[1]).slice(0, 6);
    $('q-stats').innerHTML = (rows.length ? '<p class="hint" style="margin:8px 0 4px">Orders, hardest first</p>' : '<p class="hint" style="margin-top:8px">Answer a few to see your progress.</p>')
      + rows.map(n => `<div class="stat"><span>${esc(label(n).t)}</span><span class="bar"><i style="width:${100 * stats.ord[n].right / stats.ord[n].n}%"></i></span><span>${stats.ord[n].right}/${stats.ord[n].n}</span></div>`).join('')
      + (mixes.length ? '<p class="hint" style="margin:12px 0 4px">Your mix-ups</p>' + mixes.map(([k, c]) => { const [a, b] = k.split('|');
          return `<p style="margin:0 0 8px;font-size:15px"><b>${esc(a)} &harr; ${esc(b)}</b> &times;${c}<br><span class="eg">${esc(orderTip(a, b) || 'Compare their wings, antennae and mouthparts.')}</span></p>`; }).join('') : '')
      + (stats.n ? '<button class="ghost" id="q-reset" style="border-color:var(--bad);color:var(--bad)">Reset progress</button>' : '');
    if ($('q-reset')) $('q-reset').onclick = () => { Object.assign(stats, { n: 0, right: 0, streak: 0, best: 0, ord: {}, mix: {} }); save(); renderStats(); headerScore(); };
  }
  function settings() {
    [['q-level', 'level'], ['q-names', 'names']].forEach(([id, k]) => $(id).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S[k])));
  }
  [['q-level', 'level'], ['q-names', 'names']].forEach(([id, k]) => $(id).onclick = e => {
    const v = e.target.dataset.v; if (!v) return; S[k] = v; store.set('insectQuizSettings', S); settings(); nextQ = null; renderStats(); show();
  });
  $('q-card').addEventListener('click', e => { const b = e.target.closest('.choice'); if (b && !b.disabled) answer(b); });
  return { start() { headerScore(); if (started) return; started = true; settings(); renderStats(); show(); } };
})();
