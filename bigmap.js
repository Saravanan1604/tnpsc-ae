/* TNPSC AE app: big picture maps. One wide map for each section of the syllabus, drawn live from the app's own data, so it
   always holds everything the topic pages hold.  Loaded before app.js. app.js calls TN_BIG(helpers) and adds these routes:
   #big  #big-5 (maps of one unit)  #big-5-t (one map)  #big-5-t-t4 (the same map, opened at a topic)
   Kept on this device only: tn-big (picture or list view). */
window.TN_BIG = H => {
  const { $, main, esc, get, ic, sayBtn, units, unit, setNav, crumbs, toast, sub } = H;
  const PW = 400, GAP = 14, GUT = 92, MID = 470, HEAD = 104;   // panel width, gap, arrow lane, middle column, topic header
  const CP = { 1: { 'Sine wave': 'a1', 'Three phase': 'p1', 'Transients and resonance': 't1', Units: 'e1' }, 2: { 'Basic constants': 'e1', 'Field facts': 'h2' }, 3: { Displays: 'e2', 'Meters and bridges': 'm4', 'Signals and sensors': 't1' },
    4: { 'Time response': 't1', 'Frequency response': 'f1' }, 5: { Transformer: 't1', 'DC machine': 'd3', 'AC machines': 'i2', 'Insulation classes, hottest temperature': 't4' }, 6: { Generation: 'p2', 'Lines, cables and insulators': 't2', HVDC: 't4', Protection: 'r1' },
    7: { 'Diodes and rectifiers': 'd2', Amplifiers: 'b3', Digital: 'g1' }, 8: { Converters: 'c1', Choppers: 'c3', 'Inverters and drives': 'i1' }, 9: { 8085: 'p1', '8086 and 8051': 'p3', 'Support chips': 'p4', 'Communication and DSP': 'c1' },
    10: { 'Solar radiation': 's1', 'Solar cell and MPPT': 's2', Wind: 'w1', 'Hydro and world potential': 'r2', 'Fuel cells, batteries and EV': 'b2' } };
  let CC, SS, KK, AL;
  const data = async n => { AL ||= await get('data/also.json'); if (n < 11) { CC ||= await get('data/concepts.json'); SS ||= await get('data/strategy.json'); KK ||= await get('data/constants.json'); } return await unit(n); };
  const clip = (s, n) => { s = s.replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + ' …' : s; };

  /* ---------- the panels of one topic ---------- */
  const box = (k, t, b, c) => `<section class="mp k-${k}"><h5>${t}${c ? `<em>${c}</em>` : ''}</h5>${b}</section>`;
  const parts = (L, n) => { const o = []; for (let i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o; };
  // a long line of the source was cut in two: put the second half back
  const join = L => L.reduce((a, l) => !a ? l : a + (/^[a-z(–]/.test(l) && !/[=≈∝]/.test(l) && a.split('<br>').pop().replace(/<[^>]+>/g, '').length > 37 ? ' ' : '<br>') + l, '');
  const cont = i => i ? ' (more)' : '';
  function panels(U, it) {
    const r = it.read || {}, w = it.warm || {}, n = U.n, o = [];
    o.push(box('idea', 'In short', `<p>${sub(esc(w.what || ''))}</p>${w.hook ? `<p class="hk">${ic('lightbulb')} ${sub(esc(w.hook))}</p>` : ''}${w.asks && w.asks.length ? `<ul>${w.asks.map(a => `<li>${sub(esc(a))}</li>`).join('')}</ul>` : ''}`));
    (r.fig || []).forEach(f => o.push(box('fig', f.title, `<div class="im"><img src="${f.img[0]}" width="${f.img[1]}" height="${f.img[2]}" alt="${esc(f.title)}"></div>${f.boxes ? `<div class="bx">${f.boxes.map(([h, t, c]) => `<div class="c-${c}"><b>${h}</b> ${t}</div>`).join('')}</div>` : ''}${f.bottom || f.cap ? `<p>${f.bottom || f.cap}</p>` : ''}${f.qq ? `<p class="qq">${f.qq} <b>→ ${f.qa}</b></p>` : ''}`)));
    if (r.f) parts(r.f, 5).forEach((L, i) => o.push(box('form', (n > 11 ? 'Must know' : 'Formulas') + cont(i), L.map(f => `<div class="fo"><b>${f.name}</b><div>${join(f.f)}</div>${f.notes.map(z => `<small>${z}</small>`).join('')}</div>`).join(''))));
    (r.tab || []).forEach(t => o.push(box('tab', t.title || 'Compare', `<table${t.rows[0] && t.rows[0].length > 4 ? ' class="w5"' : ''}>${t.head ? `<tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${t.rows.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`)));
    if (n < 11) {
      const ideas = CC.c.filter(c => c.u === n && c.i === it.id).sort((a, b) => b.r.length - a.r.length);
      parts(ideas, 8).forEach((L, i) => o.push(box('ask', 'TNPSC asks this again and again' + cont(i), L.map(c => `<div class="fo"><a href="#ask-${c.n}"><b>${esc(c.t)}</b> <i class="ct">${c.r.length}×</i></a><div>${c.f}</div></div>`).join(''))));
      const facts = Object.entries(CC.q).filter(([, v]) => v[0] === n && v[6] === it.id && !v[7] && v[5] === 'T');
      parts(facts, 9).forEach((L, i) => o.push(box('fact', 'Asked in the exam' + cont(i), `<ul>${L.map(([ref, v]) => `<li><a href="#pyq-${ref}">${sub(esc(clip(v[2], 170)))}</a> <b>→ ${sub(esc(clip(v[4], 110)))}</b></li>`).join('')}</ul>`, i ? '' : `${facts.length}`)));
      const K = KK.u.find(u => u.n === n), rows = K ? K.g.filter(([g]) => CP[n][g] === it.id) : [];
      rows.forEach(([g, L]) => o.push(box('num', 'Numbers: ' + esc(g), `<table>${L.map(x => `<tr><td>${esc(x[0])}</td><td><b>${esc(x[1])}</b></td></tr>`).join('')}</table>`)));
    } else {
      const F = it.tn.map(id => [id, U.Q[id]]).filter(([, q]) => q && q.o && q.ok >= 0 && !q.img && !q.fig).map(([id, q]) => { const d = document.createElement('div'); d.innerHTML = q.q.split(/<br\s*\/?><span class="ta">/)[0].replace(/<br\s*\/?>/g, ' '); const a = document.createElement('div'); a.innerHTML = String((q.o[q.ok] || [])[1] || ''); return [id, d.textContent, a.textContent.split('\n')[0]]; })
        .filter(([, q, a]) => q.length > 8 && q.length < 150 && a && a.length < 90 && !/incorrectly paired|following statements|Assertion/i.test(q)).slice(0, 36);
      parts(F, 9).forEach((L, i) => o.push(box('fact', 'Asked in the exam' + cont(i), `<ul>${L.map(([, q, a]) => `<li>${esc(q)} <b>→ ${esc(a)}</b></li>`).join('')}</ul>`, i ? '' : `${F.length}`)));
    }
    if (it.concepts && it.concepts.length) parts(it.concepts, 8).forEach((L, i) => o.push(box('key', 'Key points' + cont(i), `<ul>${L.map(c => `<li>${sub(esc(c.t))}</li>`).join('')}</ul>`)));
    const al = AL[n + '-' + it.id]; if (al) parts(al, 9).forEach((L, i) => o.push(box('also', 'Also know' + cont(i), `<ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`)));
    if (r.notes) o.push(box('key', 'Notes', `<ul>${r.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`));
    if (r.why) o.push(box('why', 'Why it happens', r.why.map(([a, b]) => `<div class="fo"><b>${a}</b><div>${b}</div></div>`).join('')));
    if (r.terms) o.push(box('term', 'Words to know', r.terms.map(([a, b]) => `<p><b>${a}</b>: ${b}</p>`).join('')));
    if (r.mis) o.push(box('trap', 'Traps', r.mis.map(([a, b]) => `<p class="mno">✗ ${a}</p><p class="myes">✓ ${b}</p>`).join('')));
    return o;
  }
  const asked = (n, id) => { if (n > 10) return 0; const t = SS.u[n - 1].t.find(t => t.i === id); return t ? t.c.reduce((a, b) => a + b, 0) : 0; };

  /* ---------- draw one map: fills el, returns its natural size ---------- */
  // plain text such as P_max becomes P with a small "max"; tags and blanks (____) stay as they are
  const subs = h => h.replace(/>[^<]+/g, t => t.replace(/([A-Za-z\u0370-\u03ff)])_(?!_)([a-z]+|[A-Z]{1,3}(?!_)|\d|\u0394)/g, '$1<sub>$2</sub>'));
  function html(U, k) {
    const I = U.items.filter(i => i.part === k);
    return subs(I.map((it, j) => { const c = asked(U.n, it.id) || it.tn.length;
      return `<div class="bt" data-t="${it.id}"><header><div class="hg"><span class="mn">${j + 1}</span><h4>${esc(it.title)}</h4><span class="tg">${c}<small>asked</small></span></div><p class="sy">${it.syl && it.syl !== it.title ? `<b>Syllabus:</b> ${esc(it.syl)}` : ''}</p></header>${panels(U, it).join('')}</div>`; }).join(''));
  }
  function draw(el, U, k, nextK) {
    const P = U.parts.find(p => p.k === k), I = U.items.filter(i => i.part === k);
    el.className = 'bm'; el.style.cssText = `width:${PW}px;height:auto`; el.innerHTML = html(U, k);
    [...el.querySelectorAll('.mp')].filter(p => p.scrollWidth > p.clientWidth + 1).forEach(p => p.classList.add('wx'));   // a wide table: let its words break
    const T = [...el.querySelectorAll('.bt')].map((t, j) => ({ el: t, it: I[j], ps: [...t.querySelectorAll('.mp')].map(p => ({ p, h: p.offsetHeight })) }));
    const pack = (t, c) => { const y = Array(c).fill(HEAD + GAP), at = t.ps.map(({ h }) => { let m = 0; for (let i = 1; i < c; i++) if (y[i] < y[m] - 40) m = i; const r = [m, y[m]]; y[m] += h + GAP; return r; }); return { at, h: Math.max(...y) }; };
    // split the topics into a left and a right side of nearly equal height, and pick the number of columns that gives a good page shape
    let best;
    for (let c = 1; c <= 5; c++) { const hs = T.map(t => pack(t, c).h + 60), W = (T.length > 1 ? 2 : 1) * (c * (PW + GAP) + GUT) + MID + 80;
      for (let m = T.length > 1 ? 1 : 0; m < 1 << (T.length - 1); m++) {   // m says which topics go to the right; topic 1 always stays on the left
        const R = hs.reduce((a, b, i) => a + (i && m >> (i - 1) & 1 ? b : 0), 0), L = hs.reduce((a, b) => a + b, 0) - R, Hh = Math.max(L, R) + 220, sc = Math.abs(Math.log(W / Hh / 1.35)) + Math.abs(L - R) / Hh * .9;
        if (!best || sc < best.sc) best = { sc, c, m, W };
      } }
    const { c, m: side2, W } = best, side = c * (PW + GAP) - GAP, one = T.length === 1, L0 = 40, R0 = one ? 0 : W - 40 - side, midX = one ? L0 + side + GUT : L0 + side + GUT, lines = [], hubs = [];
    const y = [60, 60]; let hubY = [330, 330];
    T.forEach((t, j) => {
      const R = j && side2 >> (j - 1) & 1 ? 1 : 0, x0 = R ? R0 : L0, pk = pack(t, c), y0 = y[R];
      t.el.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${side}px;height:${pk.h}px`; t.y = y0; t.x = x0; t.h = pk.h; t.el.classList.toggle('lf', !R);
      // column 0 is the one next to the middle, so the arrows reach the first panels
      t.ps.forEach((p, i) => { const [m, py] = pk.at[i], col = R ? m : c - 1 - m; p.p.style.cssText = `position:absolute;left:${col * (PW + GAP)}px;top:${py}px;width:${PW}px`; p.col = m; p.y = y0 + py; const cx = x0 + col * (PW + GAP) + PW / 2; lines.push({ k: `M${cx} ${p.y - GAP - 2}V${p.y}` }); });
      const hw = 210, hx = R ? midX + MID - hw : midX, hy = Math.max(hubY[R], y0 + 8); hubY[R] = hy + 130;
      hubs.push(`<button class="hub" data-go="${t.it.id}" style="left:${hx}px;top:${hy}px;width:${hw}px"><b>${j + 1}.</b> ${esc(clip(t.it.title.split(':')[0], 62))}</button>`);
      const hyc = hy + 46, ed = R ? hx + hw : hx, gx = R ? ed + GUT * .45 : ed - GUT * .45, tx = R ? x0 : x0 + side, d = R ? -1 : 1, f = Math.round;
      const q = yy => Math.abs(yy - hyc) < 14 ? `M${ed} ${hyc}H${tx + d * 6}` : `M${ed} ${hyc}H${gx - (R ? 1 : -1) * 12}Q${gx} ${hyc} ${gx} ${hyc + Math.sign(yy - hyc) * 12}V${yy - Math.sign(yy - hyc) * 12}Q${gx} ${yy} ${gx + (R ? 1 : -1) * 12} ${yy}H${tx + d * 6}`;
      lines.push(q(y0 + HEAD / 2)); t.ps.filter(p => !p.col).forEach(p => lines.push(q(f(p.y + 22))));
      const sx = midX + MID / 2; lines.push({ s: `M${sx} ${hyc}H${R ? hx : hx + hw}` }); y[R] += pk.h + 60;
    });
    const last = Math.max(...hubY), Ht = Math.max(y[0], y[1], last + 330) + 20, Wt = one ? midX + MID + 40 : W, sx = midX + MID / 2;
    const marks = U.n < 11 ? `${U.q} questions in this unit` : `${U.q} questions`, ask = I.reduce((a, i) => a + (asked(U.n, i.id) || i.tn.length), 0), pi = U.parts.indexOf(P);
    const mid = `<div class="ttl" style="left:${midX + 75}px;top:60px;width:${MID - 150}px"><small>Unit ${U.n} · ${esc(U.name)}</small><b>${esc(P.name)}</b><span>${marks}</span><span>${ask} past questions here</span></div>`;
    const end = `<div class="end" style="left:${sx - 75}px;top:${last + 90}px"${nextK ? ` data-next="${nextK[0]}-${nextK[1]}"` : ''}><b>${nextK ? pi + 2 > U.parts.length ? '✓' : pi + 2 : '✓'}</b><small>${nextK ? esc(nextK[2]) : 'All maps done'}</small></div>`;
    el.style.cssText = `width:${Wt}px;height:${Ht}px`;
    el.insertAdjacentHTML('afterbegin', `<svg class="ar" width="${Wt}" height="${Ht}" viewBox="0 0 ${Wt} ${Ht}"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10L3 5z"/></marker></defs><path class="sp" d="M${sx} 250V${last + 90}"/>${lines.map(l => l.k ? `<path class="kn" d="${l.k}"/>` : l.s ? `<path class="sp" d="${l.s}"/>` : `<path d="${l}" marker-end="url(#ah)"/>`).join('')}</svg>`);
    el.insertAdjacentHTML('beforeend', mid + hubs.join('') + end);
    return { W: Wt, H: Ht, T };
  }

  /* ---------- pages ---------- */
  const col = u => `--u:${u.col}`;
  async function vBig(n) {
    setNav('menu'); const I = await units(), R = I.units.filter(u => u.ready), U = n && R.find(u => u.n === n) ? [R.find(u => u.n === n)] : R;
    main.innerHTML = `${crumbs(['#home', 'Home'], ...(n ? [['#big', 'Big picture maps'], [0, 'Unit ' + n]] : [[0, 'Big picture maps']]))}<div class="card hero"><h2 style="margin:0 0 4px">${ic('layout-grid')} Big picture maps</h2><p class="small">One wide map for each part of the syllabus: pictures, formulas, tables, numbers, traps and the facts TNPSC asked, joined by arrows. Zoom in to read, or switch to the list.</p><p class="small"><a href="https://drive.google.com/drive/folders/11-XpsaawBDf8j__1C0nfUhUtyTHvR0Iw" target="_blank" rel="noopener">${ic('download')} The same maps as PDF, in your Drive</a></p></div><div id="bl"><div class="card">Opening…</div></div>`; scrollTo(0, 0);
    const O = await order(), o = []; for (const u of U) { o.push(`<div class="card" style="${col(u)}"><h3 style="margin-top:0;color:var(--u)">${u.n > 10 ? 'Paper I' : 'Unit ' + u.n} · ${esc(u.name)}</h3>${O.filter(m => m[0] === u.n).map(([, pk, pn, L], i) => { return `<a class="item" href="#big-${u.n}-${pk}"><span class="n">${i + 1}</span><span class="t"><b>${esc(pn)}</b><span class="tiny">${L.length} topic${L.length > 1 ? 's' : ''}: ${esc(clip(L.join(' · '), 110))}</span></span></a>`; }).join('')}</div>`); }
    const b = $('#bl'); if (b) b.innerHTML = o.join('');
  }
  // the list of all maps is kept in also.json, so one map opens offline without the other units
  const order = async () => { AL ||= await get('data/also.json'); return AL._maps; };
  const VIEW = { get: () => { try { return localStorage.getItem('tn-big') || 'map'; } catch (e) { return 'map'; } }, set: v => { try { localStorage.setItem('tn-big', v); } catch (e) { /* private mode */ } } };
  async function vMap(n, k, at) {
    setNav('menu'); const U = await data(n), P = U.parts.find(p => p.k === k) || U.parts[0]; k = P.k;
    const O = await order(), i = O.findIndex(x => x[0] === n && x[1] === k), nx = O[i + 1], pv = O[i - 1], I = U.items.filter(t => t.part === k), list = VIEW.get() === 'list';
    main.innerHTML = `<div class="bigv"><div class="bh">${crumbs(['#big', 'Big picture maps'], ['#big-' + n, 'Unit ' + n], [0, P.name])}<h1>${esc(P.name)}</h1>
      <div class="bc" role="group" aria-label="Topics">${I.map((t, j) => `<button data-go="${t.id}"><b>${j + 1}</b> ${esc(clip(t.title.split(':')[0], 34))}</button>`).join('')}</div>
      <div class="row bt0"><div class="seg2" role="group" aria-label="View"><button data-v="map" aria-pressed="${!list}">${ic('layout-grid')} Map</button><button data-v="list" aria-pressed="${list}">${ic('list-checks')} List</button></div><button class="btn sm" id="bsay">${ic('volume-2')} Read aloud</button><button class="btn sm" id="bfs" aria-label="Full screen">${ic('maximize')}<span>Full screen</span></button></div></div>
      <div id="bsx" hidden></div>
      <div class="stage${list ? ' off' : ''}" id="stg" tabindex="0" aria-label="Map. Drag to move, pinch or use the buttons to zoom."><div id="bmw"><div id="bm"></div></div><div class="zb"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="fit" aria-label="Show the whole map">Fit</button></div></div>
      <div id="bls" class="bls"${list ? '' : ' hidden'}></div>
      <div class="row" style="justify-content:space-between;margin:14px 0">${pv ? `<a class="btn sm" href="#big-${pv[0]}-${pv[1]}">‹ ${esc(clip(pv[2], 24))}</a>` : '<span></span>'}${nx ? `<a class="btn sm go" href="#big-${nx[0]}-${nx[1]}">${esc(clip(nx[2], 24))} ›</a>` : ''}</div></div>`;
    scrollTo(0, 0);
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const bm = $('#bm'), stg = $('#stg'), w = $('#bmw'); if (!bm) return;
    stg.classList.remove('off'); const M = draw(bm, U, k, nx); stg.classList.toggle('off', list);
    /* zoom and move */
    let z = 1, x = 0, y = 0; const fitZ = () => Math.min(stg.clientWidth / M.W, stg.clientHeight / M.H);
    const put = an => { const f = fitZ(); z = Math.max(f * .9, Math.min(2.5, z)); const sw = stg.clientWidth, sh = stg.clientHeight, mw = M.W * z, mh = M.H * z; x = mw <= sw ? (sw - mw) / 2 : Math.max(sw - mw - 40, Math.min(40, x)); y = mh <= sh ? (sh - mh) / 2 : Math.max(sh - mh - 90, Math.min(40, y)); w.style.transition = an && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'transform .35s' : 'none'; w.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
    const zoom = (f, cx, cy, an) => { const o = z; z = Math.max(fitZ() * .9, Math.min(2.5, z * f)); x = cx - (cx - x) * z / o; y = cy - (cy - y) * z / o; put(an); };
    const fit = an => { z = fitZ(); x = y = 0; put(an); };
    const go = (id, an) => { const j = I.findIndex(t => t.id === id), t = M.T[j]; if (!t) return;
      if (VIEW.get() === 'list') { const e = $('#bls').querySelector(`[data-t="${id}"]`); if (e) e.scrollIntoView({ block: 'start', behavior: an ? 'smooth' : 'auto' }); return; }
      const sw = stg.clientWidth, side = t.el.offsetWidth; z = sw < 700 ? sw / (PW + 24) : Math.min(1, sw / (side + 80)); const near = j < 0 ? 0 : t.x; const inner = t.ps[0].p.offsetLeft;
      x = sw < 700 ? -(near + inner - 12) * z : -(near - 40) * z; y = -(t.y - 10) * z; put(an); };
    if (!list) at ? go(at) : fit();
    const ptr = new Map(); let mv = 0, lx, ly, d0;
    stg.onpointerdown = e => { if (e.target.closest('.zb')) return; ptr.set(e.pointerId, e); if (ptr.size === 1) { mv = 0; lx = e.clientX; ly = e.clientY; } else { const [a, b] = [...ptr.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } };
    stg.onpointermove = e => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, e); const r = stg.getBoundingClientRect();
      if (ptr.size === 1) { const dx = e.clientX - lx, dy = e.clientY - ly; mv += Math.abs(dx) + Math.abs(dy); if (mv < 5) return; if (!stg.hasPointerCapture(e.pointerId)) stg.setPointerCapture(e.pointerId); lx = e.clientX; ly = e.clientY; x += dx; y += dy; put(); }
      else if (ptr.size === 2) { mv = 99; const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (d0) zoom(d / d0, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top); d0 = d; } };
    stg.onpointerup = stg.onpointercancel = e => { ptr.delete(e.pointerId); const r = [...ptr.values()][0]; if (r) { lx = r.clientX; ly = r.clientY; } };
    stg.addEventListener('click', e => { if (mv > 5) { e.preventDefault(); e.stopPropagation(); mv = 0; } }, true);
    stg.ondragstart = () => false;
    stg.ondblclick = e => { if (e.target.closest('.zb,.hub')) return; const r = stg.getBoundingClientRect(); zoom(2, e.clientX - r.left, e.clientY - r.top, true); };
    stg.addEventListener('wheel', e => { e.preventDefault(); const r = stg.getBoundingClientRect(); if (e.ctrlKey || !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) zoom(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); else { x -= e.deltaX || e.deltaY; put(); } }, { passive: false });
    stg.onkeydown = e => { const K = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (K) { x += K[0]; y += K[1]; put(); e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(1.3, stg.clientWidth / 2, stg.clientHeight / 2, true); else if (e.key === '-') zoom(1 / 1.3, stg.clientWidth / 2, stg.clientHeight / 2, true); else if (e.key === '0') fit(true); };
    stg.querySelector('.zb').onclick = e => { const v = e.target.dataset.z; if (v === 'fit') fit(true); else if (v) zoom(v === 'in' ? 1.6 : 1 / 1.6, stg.clientWidth / 2, stg.clientHeight / 2, true); };
    const rz = new ResizeObserver(() => { if (!stg.isConnected) return rz.disconnect(); if (stg.clientWidth) put(); }); rz.observe(stg);
    /* list view, topics, full screen, read aloud */
    const fill = () => { const b = $('#bls'); if (!b.innerHTML) b.innerHTML = `<div class="bm ls">${html(U, k)}</div>`; }; if (list) { fill(); if (at) go(at); }
    let cur = at || I[0].id;
    main.querySelector('.bigv').onclick = e => {
      const g = e.target.closest('[data-go]'); if (g) { cur = g.dataset.go; say(); return go(cur, true); }
      const v = e.target.closest('[data-v]'); if (v) { VIEW.set(v.dataset.v); const l = v.dataset.v === 'list'; if (l) fill(); $('#bls').hidden = !l; stg.classList.toggle('off', l); main.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b === v)); if (!l) fit(); return; }
      const e2 = e.target.closest('[data-next]'); if (e2) location.hash = '#big-' + e2.dataset.next;
    };
    const say = () => { const t = I.find(t => t.id === cur), m = M.T[I.indexOf(t)]; $('#bsx').innerHTML = `<div id="bsy">${esc(t.title)}. ${m.ps.filter(p => /k-(idea|key|also|fact|why|term)/.test(p.p.className)).map(p => p.p.innerText.replace(/→/g, ', ')).join('. ')}</div>`; $('#bsay').dataset.say = 'bsy'; $('#bsay').className = 'say'; };
    say();
    $('#bfs').onclick = () => { const b = main.querySelector('.bigv'); if (document.fullscreenElement) document.exitFullscreen(); else if (b.requestFullscreen) b.requestFullscreen().catch(() => b.classList.toggle('fs')); else b.classList.toggle('fs'); };
  }
  return { vBig, vMap, draw, data, order };
};
