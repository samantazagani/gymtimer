/* Circuiti: elenchi di esercizi standard (preimpostati, uguali per tutti), con un disegno animato per ciascun esercizio.
   Mobilità = solo elenco da consultare. Plank = timer in stile Tabata con durate regolabili. */
(() => {
  const q = s => document.querySelector(s);

  /* ---------- disegni: omino stilizzato in due pose che si alternano ---------- */
  const pl = pts => `<polyline class="l" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
  const mir = pts => pts.map(([x, y]) => [140 - x, y]);
  // una posa: h = testa, t = tronco, n = arti vicini (pieni), f = arti lontani (più tenui)
  function pose(p, m) {
    const f = m ? mir : (x => x);
    const far = (p.f || []).map(a => pl(f(a))).join('');
    const near = [p.t, ...(p.n || [])].map(a => pl(f(a))).join('');
    const [hx, hy] = m ? [140 - p.h[0], p.h[1]] : p.h;
    return `<g class="far">${far}</g><g>${near}<circle class="hd" cx="${hx}" cy="${hy}" r="7"/></g>`;
  }
  function draw(A, B, opts = {}) {
    const m = !!opts.mirror, still = !B || JSON.stringify(A) === JSON.stringify(B);
    return `<svg class="ill${still ? ' still' : ''}" viewBox="0 0 140 90" aria-hidden="true"><line class="ground" x1="6" y1="79" x2="134" y2="79"/>` +
      `<g class="pa">${pose(A, m)}</g>${still ? '' : `<g class="pb">${pose(B, m)}</g>`}</svg>`;
  }
  // dall'alto (per gli esercizi a terra visti dall'alto): niente linea del pavimento
  function drawTop(A, B) {
    return `<svg class="ill" viewBox="0 0 140 90" aria-hidden="true"><g class="pa">${pose(A)}</g><g class="pb">${pose(B)}</g></svg>`;
  }

  // plank sui gomiti: base (vista laterale, testa a destra)
  const ELB = { h: [100, 51], t: [[88, 57], [52, 66]], n: [[[88, 57], [88, 77]], [[88, 77], [110, 77]], [[52, 66], [34, 71], [16, 77]]] };
  // plank a braccia tese
  const ARM = (extra = {}) => ({ h: [100, 49], t: [[88, 55], [52, 65]], n: [[[52, 65], [34, 70.5], [16, 77]], ...(extra.n || [])], f: extra.f || [[[88, 55], [88, 77]]] });

  const PLANK = [
    { name: 'Plank sui gomiti', txt: 'Appoggiati sugli avambracci, gomiti sotto le spalle. Corpo in linea retta dalla testa ai talloni, addome e glutei contratti.',
      svg: () => draw(ELB) },
    { name: 'Plank oscillato', txt: 'In plank sui gomiti, dondola avanti e indietro portando le spalle oltre i gomiti e poi di nuovo indietro. Corpo sempre in linea.',
      svg: () => draw(
        { h: [91, 52], t: [[80, 58], [48, 68]], n: [[[80, 58], [88, 77]], [[88, 77], [110, 77]], [[48, 68], [32, 72.5], [16, 77]]] },
        { h: [109, 50], t: [[98, 56], [57, 66]], n: [[[98, 56], [88, 77]], [[88, 77], [110, 77]], [[57, 66], [36, 71.5], [16, 77]]] }) },
    { name: 'Plank, tocco avanti alternato', txt: 'In plank a braccia tese, stendi in avanti una mano alla volta come per toccare un punto davanti a te, senza ruotare il bacino. Alterna destra e sinistra.',
      svg: () => draw(
        ARM({ n: [[[88, 55], [104, 53], [121, 53]]] }),
        ARM({ f: [[[88, 55], [104, 53], [121, 53]]], n: [[[88, 55], [88, 77]]] })) },
    { name: 'Plank, gamba alzata alternata', txt: 'In plank sui gomiti, solleva una gamba tesa all’altezza del corpo, poi riappoggiala e cambia. Bacino fermo.',
      svg: () => draw(
        { ...ELB, n: [ELB.n[0], ELB.n[1], [[52, 66], [34, 62], [16, 58]]], f: [[[52, 66], [34, 71], [16, 77]]] },
        { ...ELB, n: [ELB.n[0], ELB.n[1], [[52, 66], [34, 71], [16, 77]]], f: [[[52, 66], [34, 62], [16, 58]]] }) },
    { name: 'Plank spider', txt: 'In plank a braccia tese, porta un ginocchio verso il gomito dello stesso lato, poi torna indietro e cambia lato.',
      svg: () => draw(
        { h: [100, 49], t: [[88, 55], [52, 65]], n: [[[88, 55], [88, 77]], [[52, 65], [77, 60], [59, 69]]], f: [[[52, 65], [34, 70.5], [16, 77]]] },
        { h: [100, 49], t: [[88, 55], [52, 65]], n: [[[88, 55], [88, 77]], [[52, 65], [34, 70.5], [16, 77]]], f: [[[52, 65], [77, 60], [59, 69]]] }) },
    { name: 'Plank, tocco spalla', txt: 'In plank a braccia tese, porta una mano a toccare la spalla opposta, poi riappoggiala e cambia. Cerca di non dondolare con il bacino.',
      svg: () => draw(
        ARM({ n: [[[88, 55], [100, 42], [90, 48]]] }),
        ARM({ f: [[[88, 55], [100, 42], [90, 48]]], n: [[[88, 55], [88, 77]]] })) },
    { name: 'Side plank destro', txt: 'Di lato, appoggiato sull’avambraccio destro con il gomito sotto la spalla. Alza il bacino e tieni il corpo in linea; braccio libero lungo il fianco o verso il soffitto.',
      svg: () => SIDE(true) },
    { name: 'Side plank sinistro', txt: 'Come il precedente, sul lato sinistro: appoggio sull’avambraccio sinistro, bacino alto, corpo in linea.',
      svg: () => SIDE(false) },
  ];
  function SIDE(mirror) {
    const base = { h: [38, 46], t: [[48, 54], [84, 62]], n: [[[48, 54], [48, 77]], [[84, 62], [101, 69], [118, 77]]], f: [[[84, 62], [100, 70], [118, 76]]] };
    const A = { ...base, n: [...base.n, [[48, 54], [64, 58], [82, 61]]] };
    const B = { ...base, n: [...base.n, [[48, 54], [48, 36], [48, 18]]] };
    return draw(A, B, { mirror });
  }

  // gli altri esercizi a terra (vista laterale, testa a destra)
  const QUAD = { h: [112, 46], t: [[100, 52], [58, 52]] };
  const MOB = [
    { name: 'Rotazioni in quadrupedia', txt: 'In quadrupedia, una mano dietro la testa. Ruota il busto portando il gomito prima verso il basso, poi su verso il soffitto, seguendolo con lo sguardo. Poi cambia lato.',
      svg: () => draw(
        { ...QUAD, n: [[[100, 52], [100, 77]], [[58, 52], [58, 77], [42, 77]], [[100, 52], [107, 66], [112, 50]]] },
        { ...QUAD, n: [[[100, 52], [100, 77]], [[58, 52], [58, 77], [42, 77]], [[100, 52], [106, 30], [112, 43]]] }) },
    { name: 'Hip activation', txt: 'In quadrupedia, porta indietro una gamba e sollevala all’altezza del bacino contraendo il gluteo, senza inarcare la schiena. Controlla il movimento e poi cambia gamba.',
      svg: () => draw(
        { ...QUAD, n: [[[100, 52], [100, 77]], [[58, 52], [58, 77], [42, 77]]], f: [[[62, 52], [62, 77], [46, 77]]] },
        { ...QUAD, n: [[[100, 52], [100, 77]], [[58, 52], [38, 52], [18, 52]]], f: [[[62, 52], [62, 77], [46, 77]]] }) },
    { name: 'Posizione del piccione', txt: 'Una gamba piegata davanti, l’altra distesa all’indietro. Resta con il busto eretto, poi scendi in avanti con il petto verso terra. Respira e poi cambia lato.',
      svg: () => draw(
        { h: [66, 26], t: [[66, 38], [62, 66]], n: [[[66, 38], [80, 77]], [[62, 66], [92, 70], [70, 77]], [[62, 66], [38, 74], [14, 77]]] },
        { h: [110, 64], t: [[98, 60], [62, 66]], n: [[[98, 60], [126, 77]], [[62, 66], [92, 70], [70, 77]], [[62, 66], [38, 74], [14, 77]]] }) },
    { name: 'Butterfly push up', txt: 'Flessioni con le mani larghe: scendi controllando fino a sfiorare il pavimento con il petto, poi risali spingendo con decisione. Corpo in linea.',
      svg: () => draw(
        ARM(),
        { h: [101, 62], t: [[90, 66], [54, 70]], n: [[[90, 66], [76, 68], [90, 77]], [[54, 70], [35, 73.5], [16, 77]]] }) },
    { name: 'Windshield wipers (tergicristallo)', txt: 'Sdraiato a pancia in su, braccia aperte e ginocchia piegate. Ruota le gambe da un lato all’altro come un tergicristallo, tenendo le spalle a terra.',
      svg: () => drawTop(
        { h: [70, 12], t: [[70, 19], [70, 50]], n: [[[28, 26], [112, 26]], [[70, 50], [62, 64], [34, 75]]], f: [[[70, 50], [68, 64], [42, 82]]] },
        { h: [70, 12], t: [[70, 19], [70, 50]], n: [[[28, 26], [112, 26]], [[70, 50], [78, 64], [106, 75]]], f: [[[70, 50], [72, 64], [98, 82]]] }) },
    { name: 'Ponte e incrocio', txt: 'Dal ponte (bacino in alto, piedi e spalle a terra), incrocia una gamba appoggiando la caviglia sul ginocchio opposto. Torna al ponte e cambia gamba.',
      svg: () => draw(
        { h: [14, 70], t: [[28, 75], [64, 54]], n: [[[28, 77], [60, 77]], [[64, 54], [88, 50], [92, 77]]], f: [[[64, 54], [86, 52], [90, 77]]] },
        { h: [14, 70], t: [[28, 75], [64, 54]], n: [[[28, 77], [60, 77]], [[64, 54], [100, 44], [90, 52]]], f: [[[64, 54], [88, 50], [92, 77]]] }) },
    { name: 'Scorpione a terra', txt: 'A pancia in giù, braccia aperte. Porta un piede verso la mano opposta ruotando il bacino, poi torna al centro e cambia lato.',
      svg: () => drawTop(
        { h: [70, 12], t: [[70, 19], [70, 50]], n: [[[28, 24], [112, 24]], [[70, 50], [76, 84]]], f: [[[70, 50], [64, 84]]] },
        { h: [70, 12], t: [[70, 19], [70, 50]], n: [[[28, 24], [112, 24]], [[70, 50], [52, 64], [34, 56]]], f: [[[70, 50], [64, 84]]] }) },
  ];

  const CIRCUITS = {
    mob: { title: 'Mobilità', sub: '7 posizioni · 8-10 ripetizioni per ognuna', tag: 'Elenco', items: MOB,
      intro: 'Circuito di attivazione e mobilità attiva. Esegui 8-10 ripetizioni per ogni posizione, nell’ordine dell’elenco.' },
    plank: { title: 'Plank', sub: '8 esercizi a tempo', tag: 'Timer', timer: true, items: PLANK,
      intro: 'Regola i tempi e avvia il timer: gli esercizi si susseguono nell’ordine dell’elenco, con il disegno di quello in corso.' },
  };

  window.__circIll = (kind, i) => (kind === 'plank' && PLANK[i]) ? PLANK[i].svg() : '';

  /* ---------- schermata ---------- */
  let view = 'list', cur = null;
  const body = q('#circ-body');

  function renderList() {
    view = 'list'; cur = null;
    q('#circ-title').textContent = 'Circuiti';
    q('#circ-foot').hidden = true;
    body.innerHTML = Object.entries(CIRCUITS).map(([k, c]) =>
      `<button class="circ-card" data-k="${k}"><span><span class="max-name">${c.title}</span><span class="max-sub">${c.sub}</span><span class="circ-tag${c.timer ? ' t' : ''}">${c.tag}</span></span>` +
      `<svg class="circ-chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`).join('');
    body.scrollTop = 0;
  }

  function renderDetail(k) {
    view = 'detail'; cur = k;
    const c = CIRCUITS[k];
    q('#circ-title').textContent = c.title;
    let html = `<p class="circ-intro">${c.intro}</p>`;
    if (c.timer) html += '<section id="circ-fields" class="fields circ-fields"></section><div class="summary"><span>Durata totale</span><strong id="circ-total">—</strong></div>';
    html += '<ol class="ex-list">' + c.items.map((e, i) =>
      `<li class="ex-item"><div class="ex-ill">${e.svg()}</div><div class="ex-txt"><b><i>${i + 1}</i>${e.name}</b><span>${e.txt}</span></div></li>`).join('') + '</ol>';
    body.innerHTML = html;
    q('#circ-foot').hidden = !c.timer;
    if (c.timer) renderFields();
    body.scrollTop = 0;
  }

  function renderFields() {
    const box = q('#circ-fields');
    box.innerHTML = '';
    for (const f of FIELDS.plank) {
      const row = document.createElement('div');
      row.className = 'field';
      row.innerHTML = `<span class="name">${f.label}</span><div class="stepper"><button data-d="-1" aria-label="Diminuisci ${f.label}">−</button><output>${fmtValue(state.plank[f.key], f.fmt)}</output><button data-d="1" aria-label="Aumenta ${f.label}">+</button></div>`;
      row.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
        const next = Math.min(f.max, Math.max(f.min, state.plank[f.key] + Number(btn.dataset.d) * f.step));
        state.plank[f.key] = next; saveState();
        row.querySelector('output').textContent = fmtValue(next, f.fmt);
        renderTotal();
      }));
      box.appendChild(row);
    }
    renderTotal();
  }
  function renderTotal() { const t = q('#circ-total'); if (t) t.textContent = fmtClock(totalDuration(buildSegments('plank', state.plank))); }

  /* ---------- cronologia: elenco = {gt:'circ'}, dettaglio = {gt:'circd'} ---------- */
  function openCirc() {
    renderList();
    ui.show('circ');
    try { history.pushState({ gt: 'circ' }, ''); } catch {}
  }
  function openDetail(k) {
    renderDetail(k);
    try { history.pushState({ gt: 'circd' }, ''); } catch {}
  }
  // da app.js: dopo l'allenamento si torna qui (alla vista in cui eravamo)
  window.__circReturn = () => 'circ';
  // chiamata da app.js a ogni "indietro" che nessun altro ha gestito; st = stato della cronologia dopo il tasto
  window.__circBack = (st) => {
    if (!q('#circ').classList.contains('active')) return false;
    const gt = st && st.gt;
    if (gt === 'circd') return true;                                   // (rientro dopo l'allenamento) nessun cambio
    if (gt === 'circ') { if (view !== 'list') renderList(); return true; }
    ui.show('setup'); return true;                                      // oltre l'elenco: home
  };

  q('#btn-circ').addEventListener('click', openCirc);
  q('#circ-back').addEventListener('click', () => {
    const was = view;
    history.back();
    setTimeout(() => {          // se il telefono non ha gestito la cronologia, torniamo comunque indietro
      if (!q('#circ').classList.contains('active')) return;
      if (was === 'detail' && view === 'detail') renderList();
      else if (was === 'list' && view === 'list') ui.show('setup');
    }, 400);
  });
  body.addEventListener('click', e => { const b = e.target.closest('.circ-card'); if (b) openDetail(b.dataset.k); });
  q('#circ-start').addEventListener('click', () => startWorkout('plank'));
})();
