(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./chords.js'));
  else root.ShapesCore = factory(root.ChordsCore);
})(typeof self !== 'undefined' ? self : this, function (Chords) {
  'use strict';

  // Diccionario de posiciones. Hay dos clases de lista:
  //  - `chords`: formas que se corren por el mástil. Cada una da, de la 6ª cuerda a
  //    la 1ª, el traste relativo al de la tónica; `string` es la cuerda de la tónica.
  //    `shapes` son las posiciones principales y `variants` las secundarias.
  //  - `groups`: acordes fijos, con su tónica (`root`, 0-11) y sus trastes reales,
  //    0 = al aire; `variants` (opcional) son otras formas del mismo acorde.
  // En las dos, null (X) es una cuerda que no suena.
  const X = null;

  // `open`: altura MIDI de cada cuerda al aire. `reentrant`: las cuerdas no van de
  // grave a aguda, así que el bajo no define inversiones.
  const GUITAR = { tuning: ['E', 'A', 'D', 'G', 'B', 'E'], open: [40, 45, 50, 55, 59, 64] };
  const RONROCO = { tuning: ['D', 'G', 'B', 'E', 'B'], open: [62, 67, 71, 64, 71], reentrant: true };

  const LISTS = [
    {
      id: 'shell',
      name: 'Shell voicings',
      tab: 'Shells de jazz',
      instrument: GUITAR,
      hint: 'Guitarra en afinación estándar: tónica, tercera y séptima (o sexta). Tocá otro traste para mover una nota.',
      chords: [
        {
          typeId: 'maj7',
          shapes: [{ string: 0, frets: [0, X, 1, 1, X, X] }, { string: 1, frets: [X, 0, -1, 1, X, X] }],
          variants: [{ string: 0, frets: [0, -1, 1, X, X, X] }, { string: 1, frets: [X, 0, X, 1, 2, X] }],
        },
        {
          typeId: '7',
          shapes: [{ string: 0, frets: [0, X, 0, 1, X, X] }, { string: 1, frets: [X, 0, -1, 0, X, X] }],
          variants: [{ string: 0, frets: [0, -1, 0, X, X, X] }, { string: 1, frets: [X, 0, X, 0, 2, X] }],
        },
        {
          typeId: 'm7',
          shapes: [{ string: 0, frets: [0, X, 0, 0, X, X] }, { string: 1, frets: [X, 0, -2, 0, X, X] }],
          variants: [{ string: 0, frets: [0, -2, 0, X, X, X] }, { string: 1, frets: [X, 0, X, 0, 1, X] }],
        },
        {
          typeId: 'mmaj7',
          shapes: [{ string: 0, frets: [0, X, 1, 0, X, X] }, { string: 1, frets: [X, 0, -2, 1, X, X] }],
          variants: [{ string: 0, frets: [0, -2, 1, X, X, X] }, { string: 1, frets: [X, 0, X, 1, 1, X] }],
        },
        {
          typeId: 'dim7',
          shapes: [{ string: 0, frets: [0, X, -1, 0, X, X] }, { string: 1, frets: [X, 0, -2, -1, X, X] }],
          variants: [{ string: 0, frets: [0, -2, -1, X, X, X] }, { string: 1, frets: [X, 0, X, -1, 1, X] }],
        },
        {
          typeId: '6',
          shapes: [{ string: 0, frets: [0, X, -1, 1, X, X] }, { string: 1, frets: [X, 0, -1, -1, X, X] }],
          variants: [{ string: 0, frets: [0, -1, -1, X, X, X] }, { string: 1, frets: [X, 0, X, -1, 2, X] }],
        },
      ],
    },
    {
      id: 'ronroco',
      name: 'Acordes de ronroco',
      tab: 'Ronroco',
      instrument: RONROCO,
      hint: 'Afinación D G B E B (de 5ª a 1ª). Tocá otro traste para mover una nota.',
      groups: [
        {
          name: 'Mayores',
          chords: [
            { root: 0, typeId: 'maj', frets: [X, 0, 1, 0, 1], variants: [[2, 0, 1, 0, 5]] },
            { root: 2, typeId: 'maj', frets: [0, 2, 3, 2, 3] },
            { root: 4, typeId: 'maj', frets: [2, 1, 0, 0, 0] },
            { root: 5, typeId: 'maj', frets: [3, 2, 1, 1, 1] },
            { root: 7, typeId: 'maj', frets: [0, 0, 0, 3, 0] },
            { root: 9, typeId: 'maj', frets: [2, 2, 2, 0, 2] },
            { root: 11, typeId: 'maj', frets: [4, 4, 4, 2, 0], variants: [[1, 4, 0, 2, 0]] },
            { root: 1, typeId: 'maj', frets: [3, 1, 2, 1, 2] },
            { root: 3, typeId: 'maj', frets: [1, 3, 4, 3, 4] },
            { root: 6, typeId: 'maj', frets: [4, 3, 2, 2, 2] },
            { root: 8, typeId: 'maj', frets: [1, 1, 1, 4, 1] },
            { root: 10, typeId: 'maj', frets: [0, 3, 3, 1, 3] },
          ],
        },
        {
          name: 'Menores',
          chords: [
            { root: 0, typeId: 'min', frets: [X, 0, 1, 3, 4], variants: [[1, 0, 1, 3, 1]] },
            { root: 2, typeId: 'min', frets: [0, 2, 3, 1, 3] },
            { root: 4, typeId: 'min', frets: [2, 0, 0, 0, 0] },
            { root: 5, typeId: 'min', frets: [X, 1, 1, 1, 1], variants: [[3, 1, 1, 1, 1]] },
            { root: 7, typeId: 'min', frets: [0, 3, 3, 3, 3], variants: [[5, 3, 3, 3, 3]] },
            { root: 9, typeId: 'min', frets: [X, 2, 1, 0, 1], variants: [[2, 2, 1, 0, 1]] },
            { root: 11, typeId: 'min', frets: [0, 4, 0, 2, 0] },
            { root: 1, typeId: 'min', frets: [2, 1, 2, 0, 2] },
            { root: 3, typeId: 'min', frets: [X, 3, 4, 2, 4] },
            { root: 6, typeId: 'min', frets: [4, 2, 2, 2, 2] },
            { root: 8, typeId: 'min', frets: [6, 4, 4, 4, 4] },
            { root: 10, typeId: 'min', frets: [3, 3, 2, 1, 2] },
          ],
        },
        {
          name: 'Séptima (dominante)',
          chords: [
            { root: 0, typeId: '7', frets: [2, 3, 1, 0, 1], variants: [[2, 3, 1, 3, 1]] },
            { root: 2, typeId: '7', frets: [0, 2, 1, 2, 3], variants: [[0, 2, 1, 2, 1]] },
            { root: 4, typeId: '7', frets: [0, 1, 0, 0, 0] },
            { root: 5, typeId: '7', frets: [1, 2, 1, 1, 1] },
            { root: 7, typeId: '7', frets: [0, 0, 0, 1, 0] },
            { root: 9, typeId: '7', frets: [2, 2, 2, 3, 2] },
            { root: 11, typeId: '7', frets: [1, 2, 0, 2, 0] },
          ],
        },
        {
          name: 'Séptima mayor (maj7)',
          chords: [
            { root: 0, typeId: 'maj7', frets: [2, 0, 1, 0, 0] },
            { root: 2, typeId: 'maj7', frets: [0, 2, 2, 2, 2] },
            { root: 4, typeId: 'maj7', frets: [1, 1, 0, 0, 0] },
            { root: 5, typeId: 'maj7', frets: [3, 2, 1, 0, 1] },
            { root: 7, typeId: 'maj7', frets: [0, 0, 0, 2, 0] },
            { root: 9, typeId: 'maj7', frets: [2, 2, 2, 4, 2] },
            { root: 11, typeId: 'maj7', frets: [1, 3, 0, 2, 0] },
          ],
        },
        {
          name: 'Menor séptima (m7)',
          chords: [
            { root: 0, typeId: 'm7', frets: [1, 3, 1, 3, 1] },
            { root: 2, typeId: 'm7', frets: [0, 2, 1, 1, 1] },
            { root: 4, typeId: 'm7', frets: [0, 0, 0, 0, 0] },
            { root: 5, typeId: 'm7', frets: [1, 1, 1, 1, 1] },
            { root: 7, typeId: 'm7', frets: [3, 3, 3, 3, 3] },
            { root: 9, typeId: 'm7', frets: [5, 5, 5, 5, 5] },
            { root: 11, typeId: 'm7', frets: [0, 2, 0, 2, 0] },
          ],
        },
      ],
    },
  ];

  // Trastes que muestra cada diagrama: la forma y lugar para mover las notas.
  const WINDOW = 5;

  function mod(n) { return ((n % 12) + 12) % 12; }

  // Ubica una forma con la tónica `root` (0-11) lo más cerca posible de la cejuela,
  // sin usar cuerdas al aire. Devuelve {frets, from, to}: trastes reales por cuerda
  // y el tramo del mástil a mostrar.
  function place(shape, root) {
    const min = Math.min.apply(null, shape.frets.filter(function (f) { return f !== null; }));
    let rootFret = mod(root - GUITAR.open[shape.string]);
    if (rootFret + min < 1) rootFret += 12;
    const from = Math.max(1, rootFret + min - 1);
    return {
      frets: shape.frets.map(function (f) { return f === null ? null : rootFret + f; }),
      from: from,
      to: from + WINDOW - 1,
    };
  }

  // Tramo del mástil para un acorde fijo: desde las cuerdas al aire, salvo que esté
  // todo pisado y más arriba del 4º traste.
  function frame(frets) {
    const played = frets.filter(function (f) { return f !== null; });
    const min = Math.min.apply(null, played);
    const max = Math.max.apply(null, played);
    const from = min > 0 && max >= WINDOW ? min - 1 : 0;
    return { frets: frets.slice(), from: from, to: Math.max(from + WINDOW - 1, max) };
  }

  // Lecturas del acorde que forman los trastes `frets`, la sugerida primero, o
  // {interval} si son dos notas, o null si no suena ninguna. A diferencia del
  // identificador, acá se prefiere la que tiene la tónica en el bajo aunque le falte
  // la quinta: 1-3-6 es C6 antes que Am/C.
  // En un instrumento reentrante no hay bajo: van primero las lecturas completas y,
  // entre ellas, las que tienen la tónica `root` del acorde de partida.
  function read(frets, instrument, root) {
    const ins = instrument || GUITAR;
    const pitches = [];
    frets.forEach(function (f, s) { if (f !== null) pitches.push(ins.open[s] + f); });
    if (!pitches.length) return null;
    const bass = ins.reentrant ? root : mod(Math.min.apply(null, pitches));
    const r = Chords.identify(pitches, bass);
    const readings = r.all.slice();
    if (ins.reentrant) {
      const weight = function (x) { return (x.incomplete ? 1000 : 0) + (x.root === root ? 0 : 500) + x.rank; };
      readings.sort(function (a, b) { return weight(a) - weight(b); });
    } else if (r.notes.map(function (n) { return mod(n - bass); }).join() === '0,3,9') {
      // 1-b3-6: además de m6 es la forma shell del disminuido séptima (sin b5).
      readings.unshift(Chords.chordInfo(bass, 'dim7'));
    }
    return {
      notes: r.notes,
      interval: r.interval,
      readings: readings,
      labels: readings.map(function (x) { return ins.reentrant ? x.baseLabel : x.label; }),
    };
  }

  return { GUITAR: GUITAR, RONROCO: RONROCO, LISTS: LISTS, WINDOW: WINDOW, place: place, frame: frame, read: read };
});
