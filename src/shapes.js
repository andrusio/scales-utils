(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./chords.js'));
  else root.ShapesCore = factory(root.ChordsCore);
})(typeof self !== 'undefined' ? self : this, function (Chords) {
  'use strict';

  // Diccionario de posiciones: formas fijas de guitarra (afinación estándar) que se
  // corren por el mástil. Cada forma da, de la 6ª cuerda a la 1ª, el traste relativo
  // al de la tónica (null = la cuerda no suena); `string` es la cuerda de la tónica.
  // `shapes` son las posiciones principales y `variants` (opcional) las secundarias.
  const TUNING = ['E', 'A', 'D', 'G', 'B', 'E'];
  const OPEN = Chords.openPitches(TUNING);
  const X = null;

  const LISTS = [
    {
      id: 'shell',
      name: 'Shell voicings',
      hint: 'Los acordes de jazz reducidos a lo esencial: tónica, tercera y séptima (o sexta).',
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
  ];

  // Trastes que muestra cada diagrama: la forma y lugar para mover las notas.
  const WINDOW = 5;

  function mod(n) { return ((n % 12) + 12) % 12; }

  // Ubica una forma con la tónica `root` (0-11) lo más cerca posible de la cejuela,
  // sin usar cuerdas al aire. Devuelve {frets, from, to}: trastes reales por cuerda
  // y el tramo del mástil a mostrar.
  function place(shape, root) {
    const min = Math.min.apply(null, shape.frets.filter(function (f) { return f !== null; }));
    let rootFret = mod(root - OPEN[shape.string]);
    if (rootFret + min < 1) rootFret += 12;
    const from = Math.max(1, rootFret + min - 1);
    return {
      frets: shape.frets.map(function (f) { return f === null ? null : rootFret + f; }),
      from: from,
      to: from + WINDOW - 1,
    };
  }

  // Lecturas del acorde que forman los trastes `frets`, la sugerida primero, o
  // {interval} si son dos notas, o null si no suena ninguna. A diferencia del
  // identificador, acá se prefiere la que tiene la tónica en el bajo aunque le falte
  // la quinta: 1-3-6 es C6 antes que Am/C.
  function read(frets) {
    const pitches = [];
    frets.forEach(function (f, s) { if (f !== null) pitches.push(OPEN[s] + f); });
    if (!pitches.length) return null;
    const bass = mod(Math.min.apply(null, pitches));
    const r = Chords.identify(pitches, bass);
    const readings = r.all.slice();
    // 1-b3-6: además de m6 es la forma shell del disminuido séptima (sin b5).
    if (r.notes.map(function (n) { return mod(n - bass); }).join() === '0,3,9') {
      readings.unshift(Chords.chordInfo(bass, 'dim7'));
    }
    return { notes: r.notes, bass: bass, interval: r.interval, readings: readings };
  }

  return { TUNING: TUNING, LISTS: LISTS, WINDOW: WINDOW, place: place, read: read };
});
