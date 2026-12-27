(function () {
  'use strict';

  // Práctica → Diccionario de acordes: todas las posiciones de una lista juntas.
  const Shapes = window.ShapesCore;
  const K = window.ChordsCore;
  const S = window.Spelling;

  const RESET_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4.6 10a8 8 0 1 1-.4 5"/></svg>';

  const el = {
    root: document.getElementById('dict-root'),
    lists: document.getElementById('dict-lists'),
  };

  let root = 0;
  const open = new Set(); // tipos con las variantes desplegadas

  function mod(n) { return ((n % 12) + 12) % 12; }

  function make(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Un diagrama independiente: guarda sus trastes y se redibuja solo.
  function diagram(typeId, shape) {
    const placed = Shapes.place(shape, root);
    const config = { tuning: Shapes.TUNING, from: placed.from, frets: placed.to };
    const nth = (Shapes.TUNING.length - shape.string) + 'ª cuerda';
    let frets = placed.frets.slice();

    const box = make('div', 'shape');
    const head = make('div', 'shape-head');
    head.appendChild(make('span', '', 'Tónica en ' + nth));
    const reset = make('button', 'shape-reset');
    reset.type = 'button';
    reset.title = 'Volver a la posición original';
    reset.setAttribute('aria-label', reset.title);
    reset.innerHTML = RESET_ICON;
    head.appendChild(reset);
    const board = make('div');
    const foot = make('div', 'shape-foot');
    const name = make('span', 'shape-name');
    name.setAttribute('aria-live', 'polite');
    const alt = make('span', 'shape-alt');
    const play = make('button', 'mini-btn', '▶');
    play.type = 'button';
    play.setAttribute('aria-label', 'Escuchar');
    const names = make('div', 'shape-names');
    names.appendChild(name);
    names.appendChild(alt);
    foot.appendChild(names);
    foot.appendChild(play);
    [head, board, foot].forEach(function (x) { box.appendChild(x); });

    function draw() {
      const changed = frets.join() !== placed.frets.join();
      const r = changed ? Shapes.read(frets) : null;
      const reading = changed ? (r && r.readings[0]) || null : K.chordInfo(root, typeId);
      const degrees = {};
      if (reading) reading.tones.forEach(function (t) { degrees[t.pc] = t.degree; });

      window.Fretboard.render(board, config, function (s, f, note) {
        if (frets[s] !== f) return '';
        return 'selected' + (reading && reading.root === K.NAMES.indexOf(note) ? ' chord-root' : '');
      }, function (s, f, note) {
        return frets[s] === f ? degrees[K.NAMES.indexOf(note)] : null;
      });
      board.classList.add('mini');
      board.classList.toggle('at-nut', placed.from === 1);
      board.setAttribute('aria-label', 'Diagrama, tónica en ' + nth);
      board.querySelectorAll('.string-row').forEach(function (row) {
        row.classList.toggle('muted', frets[Number(row.firstChild.dataset.string)] === null);
      });

      box.classList.toggle('changed', changed);
      reset.hidden = !changed;
      play.disabled = changed && !r;
      name.classList.toggle('no-chord', !reading);
      name.textContent = reading ? reading.label
        : !r ? 'Sin notas'
        : r.interval || (r.notes.length === 1 ? 'Una sola nota' : 'Acorde no reconocido');
      const others = r ? r.readings.slice(1, 3).map(function (x) { return x.label; }) : [];
      alt.textContent = others.length ? 'o ' + others.join(', ') : '';
      alt.title = alt.textContent;
    }

    board.addEventListener('click', function (e) {
      const cell = e.target.closest('[data-note]');
      if (!cell) return;
      const s = Number(cell.dataset.string);
      const f = Number(cell.dataset.fret);
      // Una nota por cuerda: tocar otro traste la mueve; tocar la marcada la quita.
      frets[s] = frets[s] === f ? null : f;
      if (frets[s] !== null) window.Sound.tap(window.Fretboard.midiAt(config, s, f));
      draw();
    });
    reset.addEventListener('click', function () { frets = placed.frets.slice(); draw(); });
    play.addEventListener('click', function () {
      const midis = [];
      frets.forEach(function (f, s) { if (f !== null) midis.push(window.Fretboard.midiAt(config, s, f)); });
      window.Sound.chord(midis, false);
    });

    draw();
    return box;
  }

  function pairOf(typeId, shapes) {
    const pair = make('div', 'shape-pair');
    shapes.forEach(function (shape) { pair.appendChild(diagram(typeId, shape)); });
    return pair;
  }

  // Miniatura de una forma: solo el dibujo, sin textos ni clicks.
  function thumb(shape) {
    const placed = Shapes.place(shape, root);
    const board = make('span');
    window.Fretboard.render(board, { tuning: Shapes.TUNING, from: placed.from, frets: placed.to }, function (s, f) {
      if (placed.frets[s] !== f) return '';
      return 'selected' + (s === shape.string ? ' chord-root' : '');
    });
    board.classList.add('mini', 'thumb');
    board.setAttribute('aria-hidden', 'true');
    return board;
  }

  // Variantes: una tira atenuada con miniaturas, para que la vista vaya a las
  // principales; al tocarla se despliegan los diagramas completos.
  function variants(chord) {
    const box = make('div', 'shape-variants');
    const strip = make('button', 'variants-strip');
    strip.type = 'button';
    strip.appendChild(make('span', 'variants-label', 'Variantes'));
    chord.variants.forEach(function (shape) { strip.appendChild(thumb(shape)); });
    const pair = pairOf(chord.typeId, chord.variants);
    function sync() {
      const isOpen = open.has(chord.typeId);
      strip.setAttribute('aria-expanded', String(isOpen));
      pair.hidden = !isOpen;
    }
    strip.addEventListener('click', function () {
      if (!open.delete(chord.typeId)) open.add(chord.typeId);
      sync();
    });
    box.appendChild(strip);
    box.appendChild(pair);
    sync();
    return box;
  }

  function render() {
    el.lists.innerHTML = '';
    Shapes.LISTS.forEach(function (list) {
      const section = make('section', 'shape-list');
      section.appendChild(make('h3', 'sub-head', list.name));
      section.appendChild(make('p', 'view-hint', list.hint));
      const grid = make('div', 'shape-grid');
      list.chords.forEach(function (chord) {
        const type = K.typeById(chord.typeId);
        const card = make('article', 'shape-card');
        const title = make('h4', '', type.suffix);
        title.appendChild(make('small', '', type.name));
        card.appendChild(title);
        card.appendChild(pairOf(chord.typeId, chord.shapes));
        if (chord.variants) {
          card.appendChild(variants(chord));
        }
        grid.appendChild(card);
      });
      section.appendChild(grid);
      el.lists.appendChild(section);
    });
  }

  K.NAMES.forEach(function (n, pc) {
    const alt = S.enharmonic(n);
    el.root.appendChild(new Option(alt ? n + ' / ' + alt : n, String(pc)));
  });
  el.root.addEventListener('change', function () { root = mod(Number(el.root.value)); render(); });

  render();
})();
