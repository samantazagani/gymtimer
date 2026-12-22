/* Massimali: ogni persona registra i propri, solo su questo telefono (nessun account, nessun server). */
(() => {
  const KEY = 'semmytimer.massimali.v1';
  const q = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const SUGGESTED = ['Squat', 'Squat sumo', 'Stacco', 'Panca piana', 'Military press', 'Front squat', 'Muscle up', 'Trazioni zavorrate', 'Clean', 'Snatch', 'Thruster'];

  let data = load();
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && Array.isArray(d.exercises)) return { step: [0.5, 1, 2.5].includes(d.step) ? d.step : 0.5, exercises: d.exercises };
    } catch {}
    return { step: 0.5, exercises: [] };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }

  const roundTo = (v, step) => Math.round(v / step) * step;
  const fmtKg = v => (Math.round(v * 100) / 100).toString().replace('.', ',');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fmtDate = iso => {
    const d = new Date(iso + 'T12:00:00'); if (isNaN(d)) return iso;
    const opt = { day: 'numeric', month: 'short' }; if (d.getFullYear() !== new Date().getFullYear()) opt.year = 'numeric';
    return d.toLocaleDateString('it-IT', opt);
  };
  // massimale stimato: con più ripetizioni si usa la formula di Epley
  const e1rm = (kg, reps) => reps <= 1 ? kg : kg * (1 + reps / 30);
  // ogni esercizio ha una sua unità di misura: kg (con stima del massimale) oppure ripetizioni (nessuna stima)
  const isReps = e => e.u === 'reps';
  const exUnit = ex => ex.unit === 'reps' || (ex.entries[0] && isReps(ex.entries[0])) ? 'reps' : 'kg';
  const val = e => isReps(e) ? e.reps : roundTo(e1rm(e.kg, e.reps || 1), 0.5);
  const unitOf = e => isReps(e) ? 'rip.' : 'kg';
  const isEst = e => !isReps(e) && (e.reps || 1) > 1;
  // "Effettivo" = 1 ripetizione davvero fatta; "Stimato" = calcolato dalle ripetizioni
  const kind = e => isReps(e) ? 'Effettivo · massimo di ripetizioni' : isEst(e) ? `Stimato da ${e.reps} rip. × ${fmtKg(e.kg)} kg` : 'Effettivo · 1 ripetizione';
  const formula = (kg, reps) => `Formula di Epley: massimale = peso × (1 + ripetizioni ÷ 30)\n${fmtKg(kg)} × (1 + ${reps} ÷ 30) = ${fmtKg(roundTo(e1rm(kg, reps), 0.5))} kg`;
  const sorted = ex => [...ex.entries].sort((a, b) => b.date.localeCompare(a.date) || (b.t || 0) - (a.t || 0));

  /* ---------- lista ---------- */
  function renderList() {
    const box = q('#max-list');
    if (!data.exercises.length) {
      box.innerHTML = '<p class="max-empty">Ancora nessun massimale.<br>Tocca + per aggiungerne uno.</p>';
      return;
    }
    const exs = [...data.exercises].sort((a, b) => a.name.localeCompare(b.name, 'it'));
    box.innerHTML = exs.map(ex => {
      const h = sorted(ex), cur = h[0], prev = h[1];
      let sub = cur ? fmtDate(cur.date) : '';
      if (cur && prev) { const d = val(cur) - val(prev); if (d !== 0) sub += ` · ${d > 0 ? '+' : '−'}${fmtKg(Math.abs(d))} ${unitOf(cur)}`; }
      const tag = cur ? `<span class="max-tag ${isEst(cur) ? 'est' : 'eff'}">${esc(kind(cur))}</span>` : '';
      const note = cur && cur.note ? `<span class="max-cnote">${esc(cur.note)}</span>` : '';
      return `<button class="max-card" data-id="${esc(ex.id)}"><span><span class="max-name">${esc(ex.name)}</span><span class="max-sub">${esc(sub)}</span>${tag}${note}</span><span class="max-val">${cur ? fmtKg(val(cur)) : '—'}<small>${cur ? unitOf(cur) : ''}</small></span></button>`;
    }).join('');
  }

  /* ---------- sheet (dettaglio / nuovo valore), con una sola voce di cronologia ---------- */
  const sheet = q('#max-sheet'), card = q('#max-sheet-card');
  let sheetOpen = false, sheetGen = 0;
  function openSheet() {
    if (!sheetOpen) { sheetOpen = true; sheetGen++; try { history.pushState({ gt: 'maxsheet' }, ''); } catch {} }
    sheet.hidden = false;
  }
  function hideSheet() { sheet.hidden = true; sheetOpen = false; renderList(); }
  function closeSheetByUser() {            // la chiusura vera avviene in popstate
    if (!sheetOpen) return;
    const g = sheetGen;
    history.back();
    setTimeout(() => { if (sheetOpen && sheetGen === g) hideSheet(); }, 400);   // solo se è ancora la stessa finestra
  }

  function showDetail(id) {
    const ex = data.exercises.find(e => e.id === id); if (!ex) return hideSheet();
    const h = sorted(ex), cur = h[0], base = cur ? val(cur) : 0, reps = exUnit(ex) === 'reps', un = reps ? 'rip.' : 'kg';
    const best = h.length ? Math.max(...h.map(val)) : 0;
    const pcts = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50];
    card.innerHTML = `
      <h2>${esc(ex.name)}</h2>
      <div class="max-big">${fmtKg(base)}<small>${un}</small></div>
      ${cur ? `<p class="max-note"><span class="max-tag ${isEst(cur) ? 'est' : 'eff'}">${esc(kind(cur))}</span></p>` : ''}
      ${cur && isEst(cur) ? `<p class="max-formula">${esc(formula(cur.kg, cur.reps))}</p>` : ''}
      ${cur && cur.note ? `<p class="max-cnote c">${esc(cur.note)}</p>` : ''}
      ${best > base ? `<p class="max-note">Record: ${fmtKg(best)} ${un}</p>` : ''}
      ${reps ? '' : `<div class="max-sec">Percentuali</div>
      <div class="choice max-step" role="group" aria-label="Arrotondamento">
        ${[0.5, 1, 2.5].map(s => `<button data-step="${s}" class="${data.step === s ? 'on' : ''}">${fmtKg(s)} kg</button>`).join('')}
      </div>
      <div class="max-pcts">${pcts.map(p => `<div><span>${p}%</span><b>${fmtKg(roundTo(base * p / 100, data.step))}</b></div>`).join('')}</div>`}
      <div class="max-sec">Storico</div>
      <ul class="max-hist">${h.map(e => `<li><div class="hl"><span>${esc(fmtDate(e.date))}</span><span><b>${fmtKg(val(e))} ${unitOf(e)}</b></span><button class="max-x" data-del="${esc(e.id)}" aria-label="Elimina">✕</button></div><div class="hn"><span class="max-tag ${isEst(e) ? 'est' : 'eff'}">${esc(kind(e))}</span>${e.note ? `<span class="max-cnote">${esc(e.note)}</span>` : ''}</div></li>`).join('')}</ul>
      <button class="primary" id="md-new">NUOVO VALORE</button>
      <button class="secondary" id="md-rename">Rinomina</button>
      <button class="danger" id="md-delete">Elimina esercizio</button>
      <button class="secondary" id="md-close">Chiudi</button>`;
    card.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { data.step = +b.dataset.step; save(); showDetail(id); }));
    card.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Eliminare questo valore?')) return;
      ex.entries = ex.entries.filter(e => e.id !== b.dataset.del); save();
      if (!ex.entries.length) { data.exercises = data.exercises.filter(x => x !== ex); save(); closeSheetByUser(); } else showDetail(id);
    }));
    q('#md-new').addEventListener('click', () => showForm(ex));
    q('#md-rename').addEventListener('click', () => {
      const n = (prompt('Nuovo nome', ex.name) || '').trim();
      if (n) { ex.name = n.slice(0, 40); save(); showDetail(id); }
    });
    q('#md-delete').addEventListener('click', () => {
      if (!confirm(`Eliminare "${ex.name}" e tutto il suo storico?`)) return;
      data.exercises = data.exercises.filter(x => x !== ex); save(); closeSheetByUser();
    });
    q('#md-close').addEventListener('click', closeSheetByUser);
    openSheet();
  }

  const REPS_DEFAULT = ['muscle up'];       // esercizi che di solito si contano in ripetizioni
  function showForm(ex) {
    const h = ex ? sorted(ex) : [], last = h[0];
    let unit = ex ? exUnit(ex) : 'kg';
    const free = SUGGESTED.filter(n => !data.exercises.some(e => e.name.toLowerCase() === n.toLowerCase()));
    card.innerHTML = `
      <h2>${ex ? esc(ex.name) : 'Nuovo massimale'}</h2>
      ${ex ? '' : `<label class="max-lbl">Esercizio<input id="mf-name" type="text" maxlength="40" placeholder="es. Squat" autocomplete="off"></label>
      <div class="max-chips">${free.map(n => `<button type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <div class="max-lbl">Unità di misura
        <div class="choice max-unit" role="group" aria-label="Unità di misura"><button type="button" data-u="kg">Kg</button><button type="button" data-u="reps">Ripetizioni</button></div>
      </div>`}
      <div class="max-row2">
        <label class="max-lbl" id="mf-kgwrap">Peso (kg)<input id="mf-kg" type="number" inputmode="decimal" step="0.5" min="0" placeholder="100" value="${last && !isReps(last) ? last.kg : ''}"></label>
        <label class="max-lbl"><span id="mf-replbl">Ripetizioni</span><input id="mf-reps" type="number" inputmode="numeric" step="1" min="1" max="999" value="1"></label>
      </div>
      <label class="max-lbl">Data<input id="mf-date" type="date" value="${todayISO()}"></label>
      <label class="max-lbl">Nota (facoltativa)<input id="mf-note" type="text" maxlength="80" placeholder="es. con cintura, fermo 2 secondi" autocomplete="off"></label>
      <div id="mf-prev" class="max-formula"></div>
      <button class="primary" id="mf-save">SALVA</button>
      <button class="secondary" id="mf-cancel">Annulla</button>`;
    const kg = q('#mf-kg'), reps = q('#mf-reps');
    const num = el => parseFloat(String(el.value).replace(',', '.'));
    const prev = () => {
      const k = num(kg), r = parseInt(reps.value, 10) || 0;
      q('#mf-prev').innerHTML = unit === 'reps'
        ? (r > 0 ? `<b>EFFETTIVO</b> · ${r} ripetizioni<br>Nessuna stima: è il numero di ripetizioni che hai fatto davvero.` : 'Inserisci le ripetizioni che hai fatto: con questa unità di misura non c\'è nessuna stima.')
        : (k > 0 ? (r > 1
          ? `<b>STIMATO</b> · ${r} ripetizioni × ${fmtKg(k)} kg<br>${esc(formula(k, r)).replace('\n', '<br>')}`
          : `<b>EFFETTIVO</b> · 1 ripetizione con ${fmtKg(k)} kg<br>Nessuna stima: è il carico che hai sollevato davvero.`)
          : 'Inserisci peso e ripetizioni: con 1 ripetizione il massimale è effettivo, con più ripetizioni viene stimato con la formula di Epley.');
    };
    const applyUnit = (u, resetReps) => {
      unit = u;
      card.querySelectorAll('[data-u]').forEach(b => b.classList.toggle('on', b.dataset.u === u));
      q('#mf-kgwrap').hidden = u === 'reps';
      q('#mf-replbl').textContent = u === 'reps' ? 'Ripetizioni fatte' : 'Ripetizioni';
      if (resetReps) reps.value = u === 'reps' ? '' : '1';
      reps.placeholder = u === 'reps' ? 'es. 8' : '';
      prev();
    };
    kg.addEventListener('input', prev); reps.addEventListener('input', prev);
    applyUnit(unit, true);
    card.querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => applyUnit(b.dataset.u, true)));
    card.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => {
      q('#mf-name').value = b.dataset.n;
      applyUnit(REPS_DEFAULT.includes(b.dataset.n.toLowerCase()) ? 'reps' : 'kg', true);
      (unit === 'reps' ? reps : kg).focus();
    }));
    q('#mf-cancel').addEventListener('click', () => ex ? showDetail(ex.id) : closeSheetByUser());
    q('#mf-save').addEventListener('click', () => {
      const k = num(kg), r = parseInt(reps.value, 10) || 0;
      if (unit === 'reps' ? !(r > 0) : !(k > 0)) { (unit === 'reps' ? reps : kg).focus(); return; }
      let target = ex;
      if (!target) {
        const name = q('#mf-name').value.trim().slice(0, 40);
        if (!name) { q('#mf-name').focus(); return; }
        target = data.exercises.find(e => e.name.toLowerCase() === name.toLowerCase());
        if (target && exUnit(target) !== unit) { alert(`"${target.name}" è già registrato in ${exUnit(target) === 'reps' ? 'ripetizioni' : 'kg'}: scegli quell'unità o un altro nome.`); return; }
        if (!target) { target = { id: uid(), name, unit, entries: [] }; data.exercises.push(target); }
      }
      const reps1 = unit === 'reps' ? Math.min(999, r) : Math.min(30, Math.max(1, r || 1));
      target.entries.push({ id: uid(), u: unit === 'reps' ? 'reps' : undefined, kg: unit === 'reps' ? 0 : Math.round(k * 100) / 100, reps: reps1, date: q('#mf-date').value || todayISO(), note: q('#mf-note').value.trim().slice(0, 80), t: Date.now() });
      save(); showDetail(target.id);
    });
    openSheet();
  }

  /* ---------- backup (un piccolo file, nessun account) ---------- */
  async function exportBackup() {
    const blob = new Blob([JSON.stringify({ app: 'SemmyTimer', kind: 'massimali', v: 1, ...data }, null, 1)], { type: 'application/json' });
    const name = `semmytimer-massimali-${todayISO()}.json`;
    try {
      const f = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Massimali SemmyTimer' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function importBackup(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || !Array.isArray(d.exercises)) throw 0;
        let added = 0;
        for (const ex of d.exercises) {
          if (!ex || typeof ex.name !== 'string' || !Array.isArray(ex.entries)) continue;
          let t = data.exercises.find(e => e.id === ex.id) || data.exercises.find(e => e.name.toLowerCase() === ex.name.toLowerCase());
          if (!t) { t = { id: ex.id || uid(), name: ex.name.slice(0, 40), unit: ex.unit === 'reps' ? 'reps' : 'kg', entries: [] }; data.exercises.push(t); }
          for (const en of ex.entries) {
            if (!(en.u === 'reps' ? en.reps > 0 : en.kg > 0) || typeof en.date !== 'string' || t.entries.some(x => x.id === en.id)) continue;
            if (exUnit(t) !== (en.u === 'reps' ? 'reps' : 'kg')) continue;
            t.entries.push({ id: en.id || uid(), u: en.u === 'reps' ? 'reps' : undefined, kg: en.u === 'reps' ? 0 : +en.kg, reps: Math.min(en.u === 'reps' ? 999 : 30, Math.max(1, +en.reps || 1)), date: en.date.slice(0, 10), note: typeof en.note === 'string' ? en.note.slice(0, 80) : '', t: en.t || 0 }); added++;
          }
        }
        save(); renderList(); alert(added ? `Backup ripristinato: ${added} valori aggiunti.` : 'Nessun valore nuovo: era già tutto presente.');
      } catch { alert('File non valido: scegli un backup di SemmyTimer.'); }
    };
    r.readAsText(file);
  }

  /* ---------- apertura / chiusura schermata ---------- */
  function openMaxes() {
    renderList();
    ui.show('maxes');
    try { history.pushState({ gt: 'max' }, ''); } catch {}
  }
  // chiamata da app.js quando arriva "indietro": ritorna true se l'ha gestito
  window.__maxBack = () => {
    if (sheetOpen) { hideSheet(); return true; }
    if (q('#maxes').classList.contains('active')) { ui.show('setup'); return true; }
    return false;
  };

  q('#btn-maxes').addEventListener('click', openMaxes);
  q('#max-back').addEventListener('click', () => { history.back(); setTimeout(() => { if (q('#maxes').classList.contains('active')) ui.show('setup'); }, 400); });
  q('#max-add').addEventListener('click', () => showForm(null));
  q('#max-list').addEventListener('click', e => { const b = e.target.closest('.max-card'); if (b) showDetail(b.dataset.id); });
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheetByUser(); });
  q('#max-export').addEventListener('click', exportBackup);
  q('#max-import').addEventListener('click', () => q('#max-file').click());
  q('#max-file').addEventListener('change', e => { const f = e.target.files[0]; if (f) importBackup(f); e.target.value = ''; });
})();
