// Butterflies of the Bay Area: browse family -> subfamily -> genus -> species, and a quiz at any of those ranks.
// The tree is built from iNaturalist: research-grade sightings within 120 km of San Francisco, with iNaturalist's taxonomy.
const Bfly = (() => {
  const API = 'https://api.inaturalist.org/v1/', AREA = 'lat=37.77&lng=-122.42&radius=120';
  const RANK = { superfamily: 'Superfamily', family: 'Family', subfamily: 'Subfamily', genus: 'Genus', species: 'Species' };
  const S = Object.assign({ view: 'browse', rank: 'family', names: 'both' }, store.get('bflySettings', {}));
  const stats = Object.assign({ n: 0, right: 0, streak: 0, best: 0, by: {} }, store.get('bflyStats', {}));
  let nodes = null, rootId = null, cur = null, started = false, q = null, nextQ = null, recent = [];
  const get = url => fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  const saveS = () => store.set('bflySettings', S);

  // ----- building the tree (cached on the device for a week) -----
  async function load() {
    const c = store.get('bflyTree2', null);
    if (c && Date.now() - c.t < 7 * 864e5 && c.nodes) { nodes = c.nodes; rootId = c.root; return; }
    const root = ((await get(`${API}taxa?q=Papilionoidea&rank=superfamily&per_page=5`)).results || []).find(t => t.name === 'Papilionoidea');
    if (!root) throw new Error('Papilionoidea not found');
    const counts = ((await get(`${API}observations/species_counts?taxon_id=${root.id}&${AREA}&quality_grade=research&per_page=500`)).results || [])
      .filter(r => r.taxon && r.taxon.rank === 'species');
    const n = {}, add = t => n[t.id] ||= { id: t.id, rank: t.rank, name: t.name, common: t.preferred_common_name || '',
      sq: t.default_photo ? t.default_photo.square_url || t.default_photo.url : '', credit: t.default_photo ? t.default_photo.attribution : '', kids: [], parent: null, count: 0, species: 0 };
    const link = (child, parent) => { child.parent = parent.id; if (!parent.kids.includes(child.id)) parent.kids.push(child.id); };
    add(root);
    for (let i = 0; i < counts.length; i += 30) {   // full records (with ancestors) for 30 species per request
      const batch = counts.slice(i, i + 30);
      for (const t of (await get(`${API}taxa/${batch.map(b => b.taxon.id).join(',')}`)).results || []) {
        let parent = n[root.id];
        for (const a of (t.ancestors || []).filter(a => ['family', 'subfamily', 'genus'].includes(a.rank))) { const x = add(a); link(x, parent); parent = x; }
        const s = add(t); link(s, parent); s.count = (batch.find(b => b.taxon.id === t.id) || {}).count || 0;
      }
    }
    const roll = id => { const x = n[id]; if (x.rank === 'species') { x.species = 1; return; }
      x.kids.forEach(roll); x.count = x.kids.reduce((a, k) => a + n[k].count, 0); x.species = x.kids.reduce((a, k) => a + n[k].species, 0); };
    roll(root.id);
    nodes = n; rootId = root.id;
    store.set('bflyTree2', { t: Date.now(), root: rootId, nodes });
  }
  const med = u => (u || '').replace('/square.', '/medium.');
  const chain = id => { const out = []; for (let x = nodes[id]; x; x = nodes[x.parent]) out.unshift(x); return out; };
  const up = (x, rank) => chain(x.id).find(a => a.rank === rank);
  const label = x => S.names === 'sci' || !x.common ? { t: x.name, s: '' } : S.names === 'common' ? { t: x.common, s: '' } : { t: x.common, s: x.name };
  const nameHTML = x => { const l = label(x); return `${x.rank === 'species' || x.rank === 'genus' || !l.s ? (l.t === x.name ? `<i>${esc(l.t)}</i>` : esc(l.t)) : esc(l.t)}${l.s ? ` <small><i>${esc(l.s)}</i></small>` : ''}`; };

  // ----- browse -----
  function browse(id = cur || rootId) {
    cur = id; const x = nodes[id], kids = x.kids.map(k => nodes[k]).sort((a, b) => b.count - a.count);
    const note = BFLY_NOTES[x.name], famNote = x.rank !== 'family' && x.rank !== 'superfamily' ? BFLY_NOTES[(up(x, 'family') || {}).name] : null;
    const title = x.id === rootId ? 'Butterflies of the Bay Area' : `${x.common ? esc(x.common) : `<i>${esc(x.name)}</i>`}`;
    $('b-head').innerHTML = `<div class="crumbs">${chain(id).map(a => a.id === id ? `<span>${esc(a.id === rootId ? 'Butterflies' : a.name)}</span>`
        : `<button data-id="${a.id}">${esc(a.id === rootId ? 'Butterflies' : a.name)}</button>`).join(' &rsaquo; ')}</div>
      <h2>${title}</h2>
      <div class="aka">${esc(RANK[x.rank] || x.rank)} <i>${esc(x.name)}</i> &middot; ${x.rank === 'species' ? `${x.count} sightings` : `${x.species} species, ${x.count.toLocaleString()} sightings`} within 120 km of SF</div>
      ${x.id === rootId ? '<p>Every butterfly family, subfamily, genus and species recorded around the Bay Area on iNaturalist. Tap a group to go down a level.</p>' : ''}
      ${note ? `<p>${esc(note.marks)}</p>${note.look ? `<p class="eg"><b>Look for:</b> ${esc(note.look)}</p>` : ''}` : ''}
      ${famNote && x.rank !== 'species' ? `<p class="eg">Family ${esc(up(x, 'family').name)}: ${esc(famNote.look)}</p>` : ''}
      ${x.rank === 'species' ? `${x.sq ? `<div class="photo"><img src="${esc(med(x.sq))}" alt=""><span class="credit">${esc(x.credit)}</span></div>` : ''}
        <p><a href="https://www.inaturalist.org/taxa/${x.id}" target="_blank" rel="noopener">About this species on iNaturalist</a> &middot;
        <a href="https://www.inaturalist.org/observations?taxon_id=${x.id}&${AREA}&quality_grade=research" target="_blank" rel="noopener">Bay Area sightings</a></p>` : ''}`;
    $('b-tiles').innerHTML = kids.map(k => `<button class="tile" data-id="${k.id}">${k.sq ? `<img src="${esc(k.sq)}" alt="" loading="lazy">` : '<span class="noimg"></span>'}
      <span class="tl">${nameHTML(k)}</span><span class="tc">${k.rank === 'species' ? `${k.count} sightings` : `${k.species} species`}</span></button>`).join('');
    $('b-tiles').hidden = !kids.length;
  }
  $('b-head').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { browse(+b.dataset.id); jumpTo($('bfly')); } });
  $('b-tiles').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { browse(+b.dataset.id); jumpTo($('bfly')); } });

  // ----- quiz: photo of a Bay Area butterfly, guess its family, subfamily or genus -----
  function pickSpecies() {
    const sp = Object.values(nodes).filter(x => x.rank === 'species' && x.count >= 3 && up(x, S.rank) && !recent.includes(x.id));
    const w = x => Math.sqrt(x.count) * (1 + 2 * ((stats.by[up(x, S.rank).name] || {}).miss || 0) / Math.max(1, (stats.by[up(x, S.rank).name] || {}).n || 1));
    const total = sp.reduce((a, x) => a + w(x), 0); let r = Math.random() * total;
    for (const x of sp) if ((r -= w(x)) <= 0) return x;
    return sp[0];
  }
  function options(target) {
    const all = Object.values(nodes).filter(x => x.rank === S.rank && x.id !== target.id);
    const near = r => all.filter(x => up(x, r) && up(target, r) && up(x, r).id === up(target, r).id);
    const tiers = S.rank === 'genus' ? [near('subfamily'), near('family'), all] : S.rank === 'subfamily' ? [near('family'), all] : [all];
    const out = [];
    for (const t of tiers) for (const x of shuffle(t.slice())) if (out.length < 3 && !out.includes(x)) out.push(x);
    return shuffle([target, ...out]);
  }
  async function build() {
    const sp = pickSpecies(); if (!sp) return null;
    recent = [...recent, sp.id].slice(-6);
    let url = med(sp.sq), credit = sp.credit, obs = null;
    try {
      const o = ((await get(`${API}observations?taxon_id=${sp.id}&quality_grade=research&photos=true&per_page=30&${AREA}`)).results || []).filter(o => o.photos && o.photos.length);
      if (o.length) { obs = o[Math.floor(Math.random() * o.length)]; url = med(obs.photos[0].url); credit = obs.photos[0].attribution; }
    } catch (e) {}
    const target = up(sp, S.rank);
    return { sp, target, url, credit, obs, opts: options(target) };
  }
  async function quiz(scroll = false) {
    $('b-reveal').innerHTML = `<p class="hint">Which ${esc(RANK[S.rank].toLowerCase())} is this butterfly in?</p>`;
    $('b-qcard').innerHTML = '<div class="empty">Loading a butterfly&hellip;</div>';
    q = nextQ ? await nextQ.catch(() => null) : await build().catch(() => null); nextQ = null;
    if (!q) { $('b-qcard').innerHTML = '<div class="empty">Couldn’t load a photo. Check your connection and try again.</div>'; return; }
    $('b-qcard').innerHTML = `<div class="photo"><img src="${esc(q.url)}" alt="A butterfly to identify"><span class="credit">${esc(q.credit)}</span></div>
      <div class="prompt" style="padding:0 0 10px">Which ${esc(RANK[S.rank].toLowerCase())}?</div>
      <div class="choices">${q.opts.map(x => `<button class="choice" data-id="${x.id}">${nameHTML(x)}</button>`).join('')}</div>`;
    if (scroll) jumpTo($('b-qcard'));
    nextQ = build();
  }
  function answer(btn) {
    const ok = +btn.dataset.id === q.target.id, sp = q.sp;
    $('b-qcard').querySelectorAll('.choice').forEach(b => { b.disabled = true; if (+b.dataset.id === q.target.id) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    stats.n++; if (ok) { stats.right++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); } else stats.streak = 0;
    const s = stats.by[q.target.name] ||= { n: 0, miss: 0 }; s.n++; if (!ok) s.miss++;
    store.set('bflyStats', stats);
    const fam = up(sp, 'family'), note = BFLY_NOTES[fam.name], sub = up(sp, 'subfamily'), subNote = sub && BFLY_NOTES[sub.name];
    const picked = nodes[+btn.dataset.id];
    $('b-reveal').innerHTML = `<div class="verdict ${ok ? 'y' : 'n'}">${ok ? 'Correct' : 'Not quite'}${stats.streak > 1 ? ` &middot; ${stats.streak} in a row` : ''}</div>
      <h2>${sp.common ? esc(sp.common) : `<i>${esc(sp.name)}</i>`}</h2><div class="aka"><i>${esc(sp.name)}</i></div>
      <div class="crumbs" style="margin-bottom:10px">${chain(sp.id).slice(1).map(a => `<button data-id="${a.id}" class="${a.id === q.target.id ? 'hl' : ''}">${esc(a.name)}</button>`).join(' &rsaquo; ')}</div>
      ${note ? `<p><b>${esc(fam.name)}:</b> ${esc(note.marks)}</p>` : ''}
      ${subNote ? `<p class="eg"><b>${esc(sub.name)}:</b> ${esc(subNote.marks)}</p>` : ''}
      ${!ok && picked && BFLY_NOTES[picked.name] ? `<div class="tip"><b>You said ${esc(picked.name)}:</b> ${esc(BFLY_NOTES[picked.name].look || BFLY_NOTES[picked.name].marks)}</div>` : ''}
      ${q.obs ? `<p class="eg"><a href="https://www.inaturalist.org/observations/${q.obs.id}" target="_blank" rel="noopener">This sighting on iNaturalist</a></p>` : ''}
      <button class="next" id="b-next">Next butterfly</button>`;
    $('b-next').onclick = () => quiz(true);
    if (innerWidth < 900) $('b-reveal').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('b-qcard').addEventListener('click', e => { const b = e.target.closest('.choice'); if (b && !b.disabled) answer(b); });
  $('b-reveal').addEventListener('click', e => { const b = e.target.closest('.crumbs [data-id]'); if (b) { setView('browse'); browse(+b.dataset.id); jumpTo($('bfly')); } });

  // ----- switches -----
  function setView(v) {
    S.view = v; saveS();
    $('b-views').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    $('b-browse').hidden = v !== 'browse'; $('b-quiz').hidden = v !== 'quiz';
    if (v === 'browse') browse(); else if (!q) quiz();
  }
  $('b-views').onclick = e => { const v = e.target.dataset.v; if (v) setView(v); };
  [['b-rank', 'rank'], ['b-names', 'names']].forEach(([id, k]) => $(id).onclick = e => {
    const v = e.target.dataset.v; if (!v) return; S[k] = v; saveS();
    $(id).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    nextQ = null; recent = []; if (S.view === 'quiz') quiz(); else browse();
  });
  async function start() {
    if (started) return; started = true;
    [['b-rank', 'rank'], ['b-names', 'names']].forEach(([id, k]) => $(id).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S[k])));
    $('b-head').innerHTML = '<div class="empty">Loading the Bay Area’s butterflies from iNaturalist&hellip;</div>';
    try { await load(); } catch (e) {
      started = false;
      $('b-head').innerHTML = '<div class="empty">Couldn’t reach iNaturalist. Check your connection, then open this tab again.</div>'; return;
    }
    setView(S.view);
  }
  return { start };
})();
