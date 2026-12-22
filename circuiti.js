/* Circuiti: elenchi di esercizi standard (preimpostati, uguali per tutti), con un disegno animato per ciascun esercizio.
   Mobilità = solo elenco da consultare. Plank = timer in stile Tabata con durate regolabili. */
(() => {
  const q = s => document.querySelector(s);

  /* ---------- esercizi (per ora solo testo; i disegni arriveranno dopo) ---------- */
  const PLANK = [
    { name: 'Plank sui gomiti', txt: 'Appoggiati sugli avambracci, gomiti sotto le spalle. Corpo in linea retta dalla testa ai talloni, addome e glutei contratti.' },
    { name: 'Plank oscillato', txt: 'In plank sui gomiti, dondola avanti e indietro portando le spalle oltre i gomiti e poi di nuovo indietro. Corpo sempre in linea.' },
    { name: 'Plank, tocco avanti alternato', txt: 'In plank a braccia tese, stendi in avanti una mano alla volta come per toccare un punto davanti a te, senza ruotare il bacino. Alterna destra e sinistra.' },
    { name: 'Plank, gamba alzata alternata', txt: 'In plank sui gomiti, solleva una gamba tesa all’altezza del corpo, poi riappoggiala e cambia. Bacino fermo.' },
    { name: 'Plank spider', txt: 'In plank a braccia tese, porta un ginocchio verso il gomito dello stesso lato, poi torna indietro e cambia lato.' },
    { name: 'Plank, tocco spalla', txt: 'In plank a braccia tese, porta una mano a toccare la spalla opposta, poi riappoggiala e cambia. Cerca di non dondolare con il bacino.' },
    { name: 'Side plank destro', txt: 'Di lato, appoggiato sull’avambraccio destro con il gomito sotto la spalla. Alza il bacino e tieni il corpo in linea; braccio libero lungo il fianco o verso il soffitto.' },
    { name: 'Side plank sinistro', txt: 'Come il precedente, sul lato sinistro: appoggio sull’avambraccio sinistro, bacino alto, corpo in linea.' },
  ];
  const MOB = [
    { name: 'Rotazioni in quadrupedia', txt: 'Parti con mani e piedi a terra e il bacino alto, gambe larghe. Porta una mano a terra e ruota il busto aprendo l’altro braccio verso il soffitto, seguendolo con lo sguardo. Poi cambia lato.' },
    { name: 'Hip activation', txt: 'Seduto a terra in posizione 90/90: una gamba piegata davanti, l’altra piegata di lato. Tieni il busto dritto e passa da un lato all’altro ruotando le ginocchia.' },
    { name: 'Posizione del piccione', txt: 'Una gamba piegata davanti, l’altra distesa all’indietro. Scendi in avanti con il busto sopra la gamba piegata, braccia distese in avanti, e respira. Poi cambia lato.' },
    { name: 'Butterfly push up', txt: 'Dalla posizione a bacino alto, scendi in avanti con il petto e risali in estensione (cobra): le braccia si distendono, il bacino scende, lo sguardo va in alto. Poi torna indietro.' },
    { name: 'Windshield wipers (tergicristallo)', txt: 'Sdraiato a pancia in su, braccia aperte. Con le ginocchia piegate, lasciale cadere da un lato e poi dall’altro, tenendo le spalle a terra.' },
    { name: 'Ponte e incrocio', txt: 'In ponte inverso, appoggiato su mani e piedi con il bacino alto. Ruota il busto e porta un braccio verso il soffitto, passando sopra il corpo. Poi cambia braccio.' },
    { name: 'Scorpione a terra', txt: 'A pancia in giù, braccia aperte. Porta una gamba piegata dietro verso il lato opposto, ruotando il bacino, poi torna al centro e cambia lato.' },
  ];

  const CIRCUITS = {
    mob: { title: 'Mobilità', sub: '7 posizioni · 8-10 ripetizioni per ognuna', tag: 'Elenco', items: MOB,
      intro: 'Circuito di attivazione e mobilità attiva. Esegui 8-10 ripetizioni per ogni posizione, nell’ordine dell’elenco.' },
    plank: { title: 'Plank', sub: '8 esercizi a tempo', tag: 'Timer', timer: true, items: PLANK,
      intro: 'Regola i tempi e avvia il timer: gli esercizi si susseguono nell’ordine dell’elenco.' },
  };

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
      `<li class="ex-item"><div class="ex-txt"><b><i>${i + 1}</i>${e.name}</b><span>${e.txt}</span></div></li>`).join('') + '</ol>';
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
