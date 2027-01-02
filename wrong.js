/* TNPSC AE app: every wrong answer of every test on one page (#wrong), the analysis (#wrong-a) and the PDF document.
   Read only from what is already on this device: tn-exams (each test: option chosen, seconds, date) and tn-p (last answer in practice). */
window.TN_WRONG = H => {
  const { $, $$, main, esc, ic, sayBtn, toast, units, unit, UD, itemOfQ, itemOf, qCard, qBody, reveal, right, setNav, crumbs, P, TV } = H, { secs, papers, results, pager, onPage } = TV;
  const LT = 'ABCD', plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, by = (L, f) => L.reduce((g, x) => { const k = f(x); (g[k] ||= []).push(x); return g; }, {});
  const date = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), full = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const week = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getTime(); }, wkNm = w => { const e = new Date(w); e.setDate(e.getDate() + 6); return `${date(w)} to ${date(e)}`; };
  let I0;
  const F = { st: 'all', u: '', t: '', w: '', s: 'new', p: 0 };

  // every answer given: {k: unit file, id, q, n: unit, it: topic, a: option, ok, t: seconds, d: date, e: test key or 0, nm}
  async function attempts() {
    const I = I0 = await units(), L = await papers(), U = I.units.filter(u => u.ready); await Promise.all([...U.map(u => unit(u.n)), unit('me')]);
    const A = [], last = {}, one = (k, id, x) => { const q = UD[k] && UD[k].Q[id]; if (!q || !(x.a >= 0 && x.a < 4)) return; const n = typeof k === 'number' ? k : q.u, it = typeof k === 'number' ? (itemOfQ(UD[k], id) || {}).id : q.i; A.push({ k, id, q, n, it, ok: right(q, x.a), ...x }); };
    results().forEach(R => { const p = L.find(x => x.id === R.id), Q = R.q || (p && p.o); if (!Q) return; Q.forEach(([k, id], j) => { const a = R.a[j]; if (!(a >= 0 && a < 4)) return; (last[id] ||= []).push([R.sv || R.d, a, !R.sv]); one(k, id, { a, t: (R.pt && R.pt[j]) || 0, d: R.d, e: R.k, nm: R.nm + (p && !/paper/i.test(R.nm) ? ` Paper ${p.p}` : '') }); }); });
    // practice keeps only the last answer. Skip it when it is the copy that a finished test left there.
    [...U.map(u => u.n), 'me', 'mm', 'mh'].forEach(k => UD[k] && Object.keys(UD[k].Q).forEach(id => { const v = P.a[id]; if (!v) return; const d = v[2] || 0; if ((last[id] || []).some(([t, a, old]) => a === v[1] && (old || Math.abs(t - d) < 5000))) return; one(k, id, { a: v[1], t: 0, d, e: 0, nm: 'Practice' }); }));
    return { A, I };
  }
  // one row for each question that was wrong at least once, with every time it was wrong
  const books = A => Object.values(by(A, x => x.id)).filter(L => L.some(x => !x.ok)).map(L => { L.sort((a, b) => b.d - a.d); const w = L.filter(x => !x.ok); return { ...w[0], w, all: L, won: L[0].ok }; });
  const title = x => { const t = x.it && UD[x.n] && itemOf(UD[x.n], x.it); return t ? t.title : ''; };
  const keys = q => [0, 1, 2, 3].filter(i => right(q, i)), opt = (q, i) => `<b class="wl">${LT[i]}</b><span>${q.o && !q.img && q.o[i] ? q.o[i][1] : 'Option ' + LT[i]}</span>`;
  const when = x => `${x.e ? esc(x.nm) : 'Practice'}${x.d ? ', ' + date(x.d) : ''}${x.t ? ` · ${secs(x.t)}` : ''}`;
  const pair = x => `<div class="wp no"><small>${ic('circle-x')} You chose</small><div>${opt(x.q, x.a)}</div></div>${keys(x.q).map((i, j) => `<div class="wp ok"><small>${ic('circle-check')} ${j ? 'Also right' : 'Right answer'}</small><div>${opt(x.q, i)}</div></div>`).join('')}`;

  async function vWrong(tab) {
    setNav('menu'); main.innerHTML = '<div class="card">Finding your wrong answers…</div>'; const from = location.hash, { A, I } = await attempts(); if (location.hash !== from) return;
    const B = books(A), un = n => I.units.find(u => u.n === +n), still = B.filter(x => !x.won).length, nm = n => `${n <= 10 ? n + '. ' : ''}${un(n).name}`;
    const head = `${crumbs(['#home', 'Home'], [0, 'My wrong answers'])}<div class="card hero"><h1>${ic('circle-x')} My wrong answers</h1>`;
    if (!B.length) { main.innerHTML = `${head}<p>No wrong answers yet. When you miss a question in any test, it comes here with the option you chose and the right option.</p></div><a class="btn go" href="#exam">${ic('clipboard-check')} Take an exam</a>`; return; }
    main.innerHTML = `${head}<p id="wi">${plural(B.length, 'question')} from all your tests and practice. ${still} still wrong, ${B.length - still} won back.</p>
        <div class="tiles"><div><b>${B.length}</b>questions</div><div><b>${still}</b>still wrong</div><div><b>${B.length - still}</b>won back</div><div><b>${B.filter(x => x.w.length > 1).length}</b>wrong again</div></div>
        <div class="row" style="margin-top:12px">${sayBtn('wi')}<button class="btn sm" id="wdoc">${ic('file-text')} Make a PDF</button></div></div>
      <nav class="wtab" aria-label="Wrong answers"><a href="#wrong"${tab ? '' : ' aria-current="page"'}>${ic('list-checks')} Question list</a><a href="#wrong-a"${tab ? ' aria-current="page"' : ''}>${ic('chart-column')} Analysis</a></nav><div id="wb"></div>`;
    $('#wdoc').onclick = () => docAsk(B, A, nm); if (tab) analysis(A, B, nm); else list(A, B, nm);
  }

  const cut = B => B.map(x => { const w = x.w.filter(y => (!F.t || String(y.e) === F.t) && (!F.w || String(week(y.d)) === F.w)); return w.length ? { ...x, ...w[0] } : null; })
    .filter(x => x && (!F.u || x.n === +F.u) && (F.st === 'all' || (F.st === 'won') === x.won)).sort((a, b) => F.s === 'many' ? b.w.length - a.w.length || b.d - a.d : F.s === 'slow' ? b.t - a.t : b.d - a.d);
  function list(A, B, nm) {
    const W = B.flatMap(x => x.w), T = by(W, x => x.e), K = by(W.filter(x => x.d), x => week(x.d)), cnt = (L) => new Set(L.map(x => x.id)).size, N = 10; let Z;
    const o = (v, t, c) => `<option value="${v}"${String(v) === F[c] ? ' selected' : ''}>${t}</option>`, pickr = (c, l, h) => `<label><span>${l}</span><select data-f="${c}">${h}</select></label>`;
    if (F.t && !T[F.t]) F.t = ''; if (F.w && !K[F.w]) F.w = ''; if (F.u && !B.some(x => x.n === +F.u)) F.u = '';
    $('#wb').innerHTML = `<div class="wf">${pickr('st', 'Show', o('all', 'All', 'st') + o('still', 'Still wrong', 'st') + o('won', 'Won back', 'st'))}${pickr('u', 'Unit', o('', 'All units', 'u') + Object.entries(by(B, x => x.n)).map(([n, L]) => o(n, `${esc(nm(n))} (${L.length})`, 'u')).join(''))}
      ${pickr('t', 'Test', o('', 'All tests', 't') + Object.entries(T).sort((a, b) => b[1][0].d - a[1][0].d).map(([k, L]) => o(k, `${+k ? esc(L[0].nm) + ', ' + date(L[0].d) : 'Practice'} (${cnt(L)})`, 't')).join(''))}${pickr('w', 'Week', o('', 'All weeks', 'w') + Object.keys(K).sort((a, b) => b - a).map(k => o(k, `${wkNm(+k)} (${cnt(K[k])})`, 'w')).join(''))}${pickr('s', 'Order', o('new', 'Newest first', 's') + o('many', 'Most times wrong', 's') + o('slow', 'Most time taken', 's'))}</div>
      <div class="row"><b id="wn" aria-live="polite"></b>${B.some(x => !x.won) ? `<a class="btn sm go" href="#mock-w">${ic('timer')} Test me on my wrong answers</a>` : ''}</div><div id="wl"></div>`;
    const draw = top => {
      Z = cut(B); const pg = Math.max(1, Math.ceil(Z.length / N)); F.p = Math.min(F.p, pg - 1); $('#wn').textContent = plural(Z.length, 'question');
      $('#wl').innerHTML = (Z.slice(F.p * N, F.p * N + N).map((x, i) => `<article class="card wq" style="--c:${I0.units.find(u => u.n === x.n).col}"><div class="row"><span class="chip">${esc(nm(x.n))}</span>${x.won ? `<span class="st ok">${ic('circle-check')} won back</span>` : `<span class="st no">${ic('circle-x')} still wrong</span>`}${x.w.length > 1 ? `<span class="chip W">wrong ${x.w.length} times</span>` : ''}</div>
          <div id="wq${i}">${qBody(x.q)}${pair(x)}</div><p class="small wm"><b>${title(x) ? esc(title(x)) : ''}</b>${title(x) ? '<br>' : ''}${x.w.map(y => `${when(y)}${x.w.length > 1 ? ` · chose ${LT[y.a]}` : ''}`).join('<br>')}</p>
          <div class="row">${x.q.img ? '' : sayBtn('wq' + i)}<button class="btn sm" data-why="${i}">${ic('eye')} Explanation</button><button class="btn sm" data-again="${i}">${ic('repeat')} Answer again</button>${x.it ? `<a class="btn sm" href="#u${x.n}-${x.it}-read">${ic('book-open')} Read topic</a>` : ''}</div><div class="wx"></div></article>`).join('') || '<div class="card">Nothing here. Change the choices above.</div>') + pager(F.p, pg);
      const open = (b, again) => { const x = Z[F.p * N + +(b.dataset.why ?? b.dataset.again)], box = b.closest('.wq').querySelector('.wx'), md = again ? 'a' : 'e'; if (box.dataset.m === md) { box.innerHTML = ''; box.dataset.m = ''; return; } box.dataset.m = md; box.innerHTML = qCard(UD[x.k], x.id, { bare: true, noReveal: true }); if (!again) reveal(box.querySelector('.q'), x.a); };
      $$('[data-why]').forEach(b => { b.onclick = () => open(b); }); $$('[data-again]').forEach(b => { b.onclick = () => open(b, 1); });
      onPage(p => { F.p = p; draw(1); }); if (top) $('#wl').scrollIntoView();
    };
    $$('[data-f]').forEach(s => { s.onchange = () => { F[s.dataset.f] = s.value; F.p = 0; draw(); }; }); draw();
  }

  // figures for the page and the document
  function facts(A, B) {
    const W = A.filter(x => !x.ok), topic = Object.values(by(A.filter(x => x.it), x => x.n + '-' + x.it)).map(L => ({ x: L[0], a: L.length, w: L.filter(y => !y.ok).length })).filter(v => v.w).sort((a, b) => b.w - a.w || b.w / b.a - a.w / a.a);
    const un = Object.values(by(A, x => x.n)).map(L => ({ x: L[0], a: L.length, w: L.filter(y => !y.ok).length })).filter(v => v.w).sort((a, b) => b.w / b.a - a.w / a.a || b.w - a.w);
    const wk = Object.entries(by(A.filter(x => x.d), x => week(x.d))).map(([k, L]) => { const T = L.filter(x => x.t); return { k: +k, a: L.length, w: L.filter(x => !x.ok).length, n: new Set(L.filter(x => x.e).map(x => x.e)).size, t: T.length ? T.reduce((s, x) => s + x.t, 0) / T.length : 0 }; }).sort((a, b) => b.k - a.k);
    const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); W.forEach(x => { const k = keys(x.q); if (k.length === 1) M[x.a][k[0]]++; });
    const av = L => L.length ? L.reduce((s, x) => s + x.t, 0) / L.length : 0, tm = A.filter(x => x.t), tw = tm.filter(x => !x.ok);
    const sum = x => x.q.num || (x.q.A && x.q.A.st === 'S');
    return { W, topic, un, wk, M, tr: av(tm.filter(x => x.ok)), tw: av(tw), fast: tw.filter(x => x.t < 20).length, slow: tw.filter(x => x.t > 90).length, nt: tw.length, kind: [['Theory', A.filter(x => !sum(x))], ['Sums', A.filter(sum)]].map(([t, L]) => ({ t, a: L.length, w: L.filter(x => !x.ok).length })).filter(v => v.a), again: B.filter(x => x.w.length > 1), same: B.filter(x => x.w.length > 1 && new Set(x.w.map(y => y.a)).size < x.w.length) };
  }
  const grid = M => { const mx = Math.max(1, ...M.flat()); return `<div class="tw"><table class="wg"><tr><th>You chose</th>${[...LT].map(l => `<th>Right: ${l}</th>`).join('')}<th>Total</th></tr>${M.map((r, i) => `<tr><th>${LT[i]}</th>${r.map((v, j) => `<td style="--p:${i === j ? 0 : Math.round(v / mx * 45)}%">${i === j ? '–' : v}</td>`).join('')}<td><b>${r.reduce((a, b) => a + b, 0)}</b></td></tr>`).join('')}</table></div>`; };
  function analysis(A, B, nm) {
    const f = facts(A, B), bar = (t, s, w, a, h, c) => `<${h ? `a href="${h}"` : 'div'} class="mtr"><span class="mt">${t}${s ? `<small>${s}</small>` : ''}</span><span class="mv"><b>${w}</b> wrong of ${a}</span><span class="bar"><i style="width:${w / a * 100}%;background:${c || 'var(--bad)'}"></i></span></${h ? 'a' : 'div'}>`;
    const tot = f.M.map(r => r.reduce((a, b) => a + b, 0)), mxo = tot.indexOf(Math.max(...tot)), T = f.topic[0], n = f.un.find(v => v.a > 9), big = f.W.length > 9;
    const line = [T ? `Most mistakes are in ${title(T.x)}: ${T.w} wrong of ${T.a}.` : '', big && n ? `Weakest unit: ${nm(n.x.n)}, ${Math.round(n.w / n.a * 100)} percent wrong.` : '', big && tot[mxo] ? `When you are wrong, you chose option ${LT[mxo]} most often, ${plural(tot[mxo], 'time')}.` : '', f.nt > 4 && f.fast / f.nt > .3 ? `${f.fast} wrong answers took less than 20 seconds. Read all four options before you press.` : '', f.again.length ? `${plural(f.again.length, 'question')} went wrong more than once. Win these back first.` : ''].filter(Boolean);
    $('#wb').innerHTML = `<div class="card"><h2>${ic('lightbulb')} What your mistakes say</h2><ul id="wa">${line.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${sayBtn('wa')}</div>
      <div class="cols"><div><div class="card"><h3>${ic('target')} Weak topics, most mistakes first</h3>${f.topic.slice(0, 10).map(v => bar(esc(title(v.x)), esc(nm(v.x.n)), v.w, v.a, `#u${v.x.n}-${v.x.it}-read`)).join('') || '<p class="small">No topic yet.</p>'}</div>
        <div class="card"><h3>${ic('book-open')} Unit by unit, weakest first</h3>${f.un.map(v => bar(esc(nm(v.x.n)), '', v.w, v.a, '#u' + v.x.n)).join('')}</div></div>
      <div><div class="card"><h3>${ic('calendar-check')} Week by week</h3>${f.wk.slice(0, 12).map(v => bar(wkNm(v.k), [v.n ? plural(v.n, 'test') : 'practice only', v.t ? secs(v.t) + ' for each question' : ''].filter(Boolean).join(' · '), v.w, v.a)).join('')}</div>
        <div class="card"><h3>${ic('circle-x')} Wrong option and right option</h3><p class="small">Each row is the option you chose. Each column is the option that was right.</p>${grid(f.M)}</div>
        <div class="card"><h3>${ic('timer')} Your time</h3>${f.nt ? `<table class="wt"><tr><td>A right answer</td><td><b>${f.tr ? secs(f.tr) : '–'}</b></td></tr><tr><td>A wrong answer</td><td><b>${secs(f.tw)}</b></td></tr><tr><td>Wrong in under 20 s (too fast)</td><td><b>${f.fast}</b></td></tr><tr><td>Wrong after 90 s (too slow)</td><td><b>${f.slow}</b></td></tr></table><p class="tiny">Average time in your tests. The exam gives 54 s for each question.</p>` : '<p class="small">Take a test to see your time here.</p>'}</div>
        <div class="card"><h3>${ic('calculator')} Theory and sums</h3>${f.kind.map(v => bar(v.t, '', v.w, v.a)).join('')}</div>
        ${f.again.length ? `<div class="card"><h3>${ic('repeat')} Wrong more than once</h3><p class="small">${plural(f.again.length, 'question')}. In ${f.same.length} of them you chose the same wrong option again.</p><button class="btn sm" id="wag">${ic('list-checks')} Show them</button></div>` : ''}</div></div>`;
    const g = $('#wag'); if (g) g.onclick = () => { Object.assign(F, { st: 'all', u: '', t: '', w: '', s: 'many', p: 0 }); location.hash = '#wrong'; };
  }

  /* ---------- the document: a clean white page that the phone or PC saves as a PDF ---------- */
  function docAsk(B, A, nm) {
    const d = document.createElement('dialog'), Z = cut(B), part = Z.length !== B.length; d.className = 'wdlg';
    d.innerHTML = `<h3>${ic('file-text')} Make a PDF document</h3><label><input type="radio" name="wd" value="all" checked> <span>All ${plural(B.length, 'wrong question')}</span></label>${part ? `<label><input type="radio" name="wd" value="cut"> <span>Only the ${Z.length} chosen in the list now</span></label>` : ''}<label><input type="radio" name="wd" value="still"> <span>Only the ${B.filter(x => !x.won).length} still wrong</span></label>
      <label><input type="checkbox" id="wde"> <span>Add the explanations (a longer document)</span></label><p class="tiny">In the next screen choose “Save as PDF”.</p><div class="row"><button class="btn go" id="wdg">Make it</button><button class="btn" id="wdx">Cancel</button></div>`;
    document.body.append(d); d.onclose = () => d.remove(); d.showModal(); $('#wdx').onclick = () => d.close();
    $('#wdg').onclick = async () => { const v = d.querySelector('[name=wd]:checked').value, ex = $('#wde').checked, L = v === 'all' ? B : v === 'cut' ? Z : B.filter(x => !x.won); if (!L.length) return toast('No question to put in the document.'); d.close(); await makeDoc(L, A, B, nm, ex); };
  }
  async function makeDoc(L, A, B, nm, ex) {
    const old = $('#prn'); if (old) old.remove(); const f = facts(A, B), d = document.createElement('div'); d.id = 'prn'; let n = 0;
    const why = x => { const t = document.createElement('div'); t.innerHTML = qCard(UD[x.k], x.id, { bare: true, noReveal: true }); reveal(t.firstElementChild, x.a); t.querySelectorAll('button').forEach(b => b.remove()); return `<div class="pe">${t.querySelector('.exp').innerHTML}</div>`; };
    d.innerHTML = `<h1>TNPSC AE Electrical: my wrong answers</h1><p>Made on ${full(Date.now())}. ${plural(L.length, 'question')} in this document.</p>
      <h2>Analysis of all my tests</h2><table><tr><th>Weak topic</th><th>Unit</th><th>Wrong</th><th>Answered</th></tr>${f.topic.slice(0, 10).map(v => `<tr><td>${esc(title(v.x))}</td><td>${esc(nm(v.x.n))}</td><td>${v.w}</td><td>${v.a}</td></tr>`).join('')}</table>
      <table><tr><th>Week</th><th>Tests</th><th>Wrong</th><th>Answered</th><th>Time for each</th></tr>${f.wk.slice(0, 12).map(v => `<tr><td>${wkNm(v.k)}</td><td>${v.n}</td><td>${v.w}</td><td>${v.a}</td><td>${v.t ? secs(v.t) : '–'}</td></tr>`).join('')}</table>${grid(f.M)}
      ${Object.entries(by(L, x => x.n)).map(([u, Q]) => `<h2>${esc(nm(u))} <small>${plural(Q.length, 'question')}</small></h2>${Q.map(x => `<div class="pq"><div class="pn">${++n}. ${esc(title(x))} <small>${x.w.map(when).join(' | ')}${x.won ? ' | won back' : ''}</small></div>${qBody(x.q)}${pair(x)}${ex ? why(x) : ''}</div>`).join('')}`).join('')}`;
    document.body.append(d); d.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
    toast('Preparing your document…'); await Promise.race([Promise.all([...d.querySelectorAll('img')].map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 8000))]);
    document.body.classList.add('prn'); window.addEventListener('afterprint', () => { document.body.classList.remove('prn'); d.remove(); }, { once: true }); window.print();
  }
  return { vWrong, attempts, books };
};
