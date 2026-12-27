(function () {
  'use strict';

  // Práctica → Diccionario de acordes: todas las posiciones de una lista juntas.
  const Shapes = window.ShapesCore;
  const K = window.ChordsCore;
  const S = window.Spelling;

  const RESET_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4.6 10a8 8 0 1 1-.4 5"/></svg>';

  const el = {
    root: document.getElementById('dict-root'),
    rootBox: document.getElementById('dict-root-box'),
    select: document.getElementById('dict-select'),
    lists: document.getElementById('dict-lists'),
  };

  let listId = Shapes.LISTS[0].id;
  let root = 0; // tónica de las listas de formas que se corren
  const open = new Set(); // acordes con las variantes desplegadas

  function mod(n) { return ((n % 12) + 12) % 12; }

  function make(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Un diagrama independiente: guarda sus trastes y se redibuja solo.
  // `d`: {typeId, root, instrument, placed ({frets, from, to}), caption, notes}. Con
  // `notes` muestra las notas del acorde mientras no se lo modifica, y no su nombre.
  function diagram(d) {
    const placed = d.placed;
    const ins = d.instrument;
    const config = { tuning: ins.tuning, from: placed.from, frets: placed.to };
    let frets = placed.frets.slice();

    const box = make('div', 'shape');
    const head = make('div', 'shape-head');
    head.appendChild(d.caption);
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
      const r = changed ? Shapes.read(frets, ins, d.root) : null;
      const reading = changed ? (r && r.readings[0]) || null : K.chordInfo(d.root, d.typeId);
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
      board.classList.toggle('from-open', placed.from === 0);
      board.setAttribute('aria-label', 'Diagrama: ' + d.caption.textContent);
      board.querySelectorAll('.string-row').forEach(function (row) {
        row.classList.toggle('muted', frets[Number(row.firstChild.dataset.string)] === null);
      });

      box.classList.toggle('changed', changed);
      reset.hidden = !changed;
      play.disabled = changed && !r;
      const sounding = frets.map(function (f, s) { return f === null ? null : mod(ins.open[s] + f); });
      const asNotes = d.notes && !changed;
      name.classList.toggle('no-chord', !reading || !!asNotes);
      name.textContent = asNotes ? reading.tones.filter(function (t) { return sounding.indexOf(t.pc) >= 0; }).map(function (t) { return t.name; }).join(' ')
        : reading ? (r ? r.labels[0] : reading.label)
        : !r ? 'Sin notas'
        : r.interval || (r.notes.length === 1 ? 'Una sola nota' : 'Acorde no reconocido');
      const others = r ? r.labels.slice(1, 3) : [];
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
      if (frets[s] !== null) window.Sound.tap(ins.open[s] + f);
      draw();
    });
    reset.addEventListener('click', function () { frets = placed.frets.slice(); draw(); });
    play.addEventListener('click', function () {
      const midis = [];
      frets.forEach(function (f, s) { if (f !== null) midis.push(ins.open[s] + f); });
      window.Sound.chord(midis, false);
    });

    draw();
    return box;
  }

  // Diagrama de una forma que se corre, con la tónica elegida.
  function movable(list, typeId, shape) {
    return {
      typeId: typeId, root: root, instrument: list.instrument, placed: Shapes.place(shape, root),
      caption: make('span', '', 'Tónica en ' + (list.instrument.tuning.length - shape.string) + 'ª cuerda'),
    };
  }

  // Diagrama de un acorde fijo; el título es el nombre y su enarmónico (Db / C#).
  function fixed(list, chord, frets) {
    const info = K.chordInfo(chord.root, chord.typeId);
    const caption = make('span', 'shape-title', info.label);
    const alt = S.enharmonic(info.rootName);
    if (alt) caption.appendChild(make('small', '', ' ' + alt + info.suffix));
    return {
      typeId: chord.typeId, root: chord.root, instrument: list.instrument,
      placed: Shapes.frame(frets), caption: caption, notes: true,
    };
  }

  function pairOf(diagrams) {
    const pair = make('div', 'shape-pair');
    diagrams.forEach(function (d) { pair.appendChild(diagram(d)); });
    return pair;
  }

  // Miniatura de una forma: solo el dibujo, sin textos ni clicks.
  function thumb(d) {
    const placed = d.placed;
    const board = make('span');
    window.Fretboard.render(board, { tuning: d.instrument.tuning, from: placed.from, frets: placed.to }, function (s, f, note) {
      if (placed.frets[s] !== f) return '';
      return 'selected' + (K.NAMES.indexOf(note) === d.root ? ' chord-root' : '');
    });
    board.classList.add('mini', 'thumb');
    board.setAttribute('aria-hidden', 'true');
    return board;
  }

  // Variantes: una tira atenuada con miniaturas, para que la vista vaya a las
  // principales; al tocarla se despliegan los diagramas completos.
  function variants(key, diagrams) {
    const box = make('div', 'shape-variants');
    const strip = make('button', 'variants-strip');
    strip.type = 'button';
    strip.appendChild(make('span', 'variants-label', diagrams.length > 1 ? 'Variantes' : 'Variante'));
    diagrams.forEach(function (d) { strip.appendChild(thumb(d)); });
    const pair = pairOf(diagrams);
    function sync() {
      const isOpen = open.has(key);
      strip.setAttribute('aria-expanded', String(isOpen));
      pair.hidden = !isOpen;
    }
    strip.addEventListener('click', function () {
      if (!open.delete(key)) open.add(key);
      sync();
    });
    box.appendChild(strip);
    box.appendChild(pair);
    sync();
    return box;
  }

  // Lista de formas que se corren: una tarjeta por tipo de acorde.
  function renderChords(section, list) {
    const grid = make('div', 'shape-grid');
    list.chords.forEach(function (chord) {
      const type = K.typeById(chord.typeId);
      const toDiagram = function (shape) { return movable(list, chord.typeId, shape); };
      const card = make('article', 'shape-card');
      const title = make('h4', '', type.suffix);
      title.appendChild(make('small', '', type.name));
      card.appendChild(title);
      card.appendChild(pairOf(chord.shapes.map(toDiagram)));
      if (chord.variants) card.appendChild(variants(list.id + chord.typeId, chord.variants.map(toDiagram)));
      grid.appendChild(card);
    });
    section.appendChild(grid);
  }

  // Lista de acordes fijos: un diagrama por acorde, agrupados por tipo.
  function renderGroups(section, list) {
    list.groups.forEach(function (group) {
      section.appendChild(make('h4', 'shape-group', group.name));
      const grid = make('div', 'fixed-grid');
      group.chords.forEach(function (chord) {
        const toDiagram = function (frets) { return fixed(list, chord, frets); };
        const card = make('article', 'fixed-card');
        card.appendChild(diagram(toDiagram(chord.frets)));
        if (chord.variants) card.appendChild(variants(list.id + chord.root + chord.typeId, chord.variants.map(toDiagram)));
        grid.appendChild(card);
      });
      section.appendChild(grid);
    });
  }

  function render() {
    const list = Shapes.LISTS.filter(function (l) { return l.id === listId; })[0];
    el.select.innerHTML = '';
    Shapes.LISTS.forEach(function (l) {
      const b = make('button', '', l.tab);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(l.id === listId));
      b.addEventListener('click', function () { setList(l.id); window.practiceApp.syncHash(); });
      el.select.appendChild(b);
    });
    el.rootBox.hidden = !list.chords; // los acordes fijos ya tienen su tónica
    el.lists.innerHTML = '';
    const section = make('section', 'shape-list');
    section.appendChild(make('h3', 'sub-head', list.name));
    section.appendChild(make('p', 'view-hint', list.hint));
    if (list.chords) renderChords(section, list);
    else renderGroups(section, list);
    el.lists.appendChild(section);
  }

  function setList(id) {
    if (!Shapes.LISTS.some(function (l) { return l.id === id; })) return;
    listId = id;
    render();
  }

  K.NAMES.forEach(function (n, pc) {
    const alt = S.enharmonic(n);
    el.root.appendChild(new Option(alt ? n + ' / ' + alt : n, String(pc)));
  });
  el.root.addEventListener('change', function () { root = mod(Number(el.root.value)); render(); });

  render();

  window.dictApp = { setList: setList, getList: function () { return listId; } };
})();
