(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./spelling.js'));
  else root.ChordsCore = factory(root.Spelling);
})(typeof self !== 'undefined' ? self : this, function (Spelling) {
  'use strict';

  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  function mod(n) { return ((n % 12) + 12) % 12; }
  function noteIndex(name) { return NAMES.indexOf(name); }

  // Grados de un acorde: semitonos desde la tónica y nombre del intervalo.
  const DEGREE_SEMIS = {
    '1': 0, '2': 2, 'b3': 3, '3': 4, '4': 5, 'b5': 6, '5': 7, '#5': 8,
    '6': 9, 'bb7': 9, 'b7': 10, '7': 11,
    'b9': 1, '9': 2, '#9': 3, '11': 5, '#11': 6, '13': 9,
  };
  const DEGREE_NAMES = {
    '1': 'Tónica',
    '2': 'Segunda mayor',
    'b3': 'Tercera menor',
    '3': 'Tercera mayor',
    '4': 'Cuarta justa',
    'b5': 'Quinta disminuida',
    '5': 'Quinta justa',
    '#5': 'Quinta aumentada',
    '6': 'Sexta mayor',
    'bb7': 'Séptima disminuida',
    'b7': 'Séptima menor',
    '7': 'Séptima mayor',
    'b9': 'Novena menor',
    '9': 'Novena mayor',
    '#9': 'Novena aumentada',
    '11': 'Oncena justa',
    '#11': 'Oncena aumentada',
    '13': 'Trecena mayor',
  };

  // Nombre corto de una nota que se puede omitir ("sin quinta").
  const OMIT_NAMES = { '5': 'quinta', '9': 'novena', '11': 'oncena' };

  // Intervalo entre dos notas sueltas (de la más grave a la otra).
  const INTERVAL_NAMES = [
    'Unísono / octava', 'Segunda menor', 'Segunda mayor', 'Tercera menor',
    'Tercera mayor', 'Cuarta justa', 'Tritono (cuarta aumentada / quinta disminuida)',
    'Quinta justa', 'Sexta menor', 'Sexta mayor', 'Séptima menor', 'Séptima mayor',
  ];

  // Tipos de acorde, de más simple a más complejo (el orden desempata lecturas).
  // `triad`: con qué acorde del círculo de quintas se ubica (null = no tiene lugar).
  const TYPES = [
    { id: 'maj',   suffix: '',        name: 'Mayor',                 tones: ['1', '3', '5'],             triad: 'major' },
    { id: 'min',   suffix: 'm',       name: 'Menor',                 tones: ['1', 'b3', '5'],            triad: 'minor' },
    { id: 'dim',   suffix: '°',       name: 'Disminuido',            tones: ['1', 'b3', 'b5'],           triad: 'dim' },
    { id: 'aug',   suffix: '+',       name: 'Aumentado',             tones: ['1', '3', '#5'],            triad: null },
    { id: 'sus4',  suffix: 'sus4',    name: 'Suspendido de cuarta',  tones: ['1', '4', '5'],             triad: null },
    { id: 'sus2',  suffix: 'sus2',    name: 'Suspendido de segunda', tones: ['1', '2', '5'],             triad: null },
    { id: '5',     suffix: '5',       name: 'Quinta (power chord)',  tones: ['1', '5'],                  triad: null },
    { id: '7',     suffix: '7',       name: 'Séptima dominante',     tones: ['1', '3', '5', 'b7'],       triad: 'major' },
    { id: 'maj7',  suffix: 'maj7',    name: 'Séptima mayor',         tones: ['1', '3', '5', '7'],        triad: 'major' },
    { id: 'm7',    suffix: 'm7',      name: 'Menor séptima',         tones: ['1', 'b3', '5', 'b7'],      triad: 'minor' },
    { id: 'm7b5',  suffix: 'm7b5',    name: 'Semidisminuido',        tones: ['1', 'b3', 'b5', 'b7'],     triad: 'dim' },
    { id: 'dim7',  suffix: '°7',      name: 'Disminuido séptima',    tones: ['1', 'b3', 'b5', 'bb7'],    triad: 'dim' },
    { id: 'mmaj7', suffix: 'm(maj7)', name: 'Menor séptima mayor',   tones: ['1', 'b3', '5', '7'],       triad: 'minor' },
    { id: '6',     suffix: '6',       name: 'Sexta',                 tones: ['1', '3', '5', '6'],        triad: 'major' },
    { id: 'm6',    suffix: 'm6',      name: 'Menor sexta',           tones: ['1', 'b3', '5', '6'],       triad: 'minor' },
    { id: 'add9',  suffix: 'add9',    name: 'Mayor con novena',      tones: ['1', '3', '5', '9'],        triad: 'major' },
    { id: 'madd9', suffix: 'm(add9)', name: 'Menor con novena',      tones: ['1', 'b3', '5', '9'],       triad: 'minor' },
    { id: '7sus4', suffix: '7sus4',   name: 'Séptima suspendida',    tones: ['1', '4', '5', 'b7'],       triad: null },
    { id: '7#5',   suffix: '7#5',     name: 'Séptima aumentada',     tones: ['1', '3', '#5', 'b7'],      triad: null },
    { id: '9',     suffix: '9',       name: 'Novena dominante',      tones: ['1', '3', '5', 'b7', '9'],  triad: 'major' },
    { id: 'maj9',  suffix: 'maj9',    name: 'Novena mayor',          tones: ['1', '3', '5', '7', '9'],   triad: 'major' },
    { id: 'm9',    suffix: 'm9',      name: 'Menor novena',          tones: ['1', 'b3', '5', 'b7', '9'], triad: 'minor' },
    // Sextas con novena, oncenas agregadas y suspendidos con séptima.
    { id: '69',    suffix: '6/9',     name: 'Sexta con novena',      tones: ['1', '3', '5', '6', '9'],   triad: 'major' },
    { id: 'm69',   suffix: 'm6/9',    name: 'Menor sexta con novena', tones: ['1', 'b3', '5', '6', '9'], triad: 'minor' },
    { id: 'add11', suffix: 'add11',   name: 'Mayor con oncena',      tones: ['1', '3', '5', '11'],       triad: 'major' },
    { id: 'madd11', suffix: 'm(add11)', name: 'Menor con oncena',    tones: ['1', 'b3', '5', '11'],      triad: 'minor' },
    { id: '9sus4', suffix: '9sus4',   name: 'Novena suspendida',     tones: ['1', '4', '5', 'b7', '9'],  triad: null },
    { id: '7sus2', suffix: '7sus2',   name: 'Séptima con segunda suspendida', tones: ['1', '2', '5', 'b7'], triad: null },
    // Extensiones (en la guitarra suelen tocarse sin quinta y, en los 11 y 13, sin novena).
    { id: 'mmaj9', suffix: 'm(maj9)', name: 'Menor novena mayor',    tones: ['1', 'b3', '5', '7', '9'],  triad: 'minor' },
    { id: '11',    suffix: '11',      name: 'Oncena',                tones: ['1', '3', '5', 'b7', '9', '11'], triad: 'major', optional: ['5', '9'] },
    { id: 'm11',   suffix: 'm11',     name: 'Menor oncena',          tones: ['1', 'b3', '5', 'b7', '9', '11'], triad: 'minor', optional: ['5', '9'] },
    { id: '13',    suffix: '13',      name: 'Trecena',               tones: ['1', '3', '5', 'b7', '9', '13'], triad: 'major', optional: ['5', '9'] },
    { id: 'm13',   suffix: 'm13',     name: 'Menor trecena',         tones: ['1', 'b3', '5', 'b7', '9', '13'], triad: 'minor', optional: ['5', '9'] },
    { id: 'maj13', suffix: 'maj13',   name: 'Trecena mayor',         tones: ['1', '3', '5', '7', '9', '13'], triad: 'major', optional: ['5', '9'] },
    // Dominantes alterados y acordes con quinta o oncena alterada.
    { id: '7b9',   suffix: '7b9',     name: 'Séptima con novena menor', tones: ['1', '3', '5', 'b7', 'b9'], triad: 'major' },
    { id: '7#9',   suffix: '7#9',     name: 'Séptima con novena aumentada (Hendrix)', tones: ['1', '3', '5', 'b7', '#9'], triad: 'major' },
    { id: '7b5',   suffix: '7b5',     name: 'Séptima con quinta disminuida', tones: ['1', '3', 'b5', 'b7'], triad: 'major' },
    { id: '7#11',  suffix: '7#11',    name: 'Séptima con oncena aumentada', tones: ['1', '3', '5', 'b7', '#11'], triad: 'major' },
    { id: 'maj7#11', suffix: 'maj7#11', name: 'Séptima mayor con oncena aumentada (lidio)', tones: ['1', '3', '5', '7', '#11'], triad: 'major' },
    { id: 'maj7#5', suffix: 'maj7#5', name: 'Séptima mayor aumentada', tones: ['1', '3', '#5', '7'],    triad: null },
  ];

  // Familias para el diccionario de acordes: cada tipo de TYPES en un solo grupo.
  const FAMILIES = [
    { id: 'triads',   name: 'Tríadas',               types: ['maj', 'min', 'dim', 'aug'] },
    { id: 'sus',      name: 'Suspendidos y quintas', types: ['sus2', 'sus4', '5', '7sus4', '7sus2', '9sus4'] },
    { id: 'sevenths', name: 'Séptimas',              types: ['7', 'maj7', 'm7', 'm7b5', 'dim7', 'mmaj7', '7#5', 'maj7#5'] },
    { id: 'added',    name: 'Sextas y agregados',    types: ['6', 'm6', '69', 'm69', 'add9', 'madd9', 'add11', 'madd11'] },
    { id: 'ext',      name: 'Novenas y extensiones', types: ['9', 'maj9', 'm9', 'mmaj9', '11', 'm11', '13', 'm13', 'maj13'] },
    { id: 'altered',  name: 'Alterados',             types: ['7b9', '7#9', '7b5', '7#11', 'maj7#11'] },
  ];

  // Variantes a comparar: cada tipo completo y versiones con notas omitidas,
  // como se tocan en la guitarra: sin quinta justa en los de 4 o más notas, y
  // en los 11 y 13 también sin novena. Cuantas más notas faltan, menos prioridad.
  const VARIANTS = [];
  TYPES.forEach(function (type, i) {
    VARIANTS.push({ type: type, omitted: [], rank: i });
    let optional = type.optional || [];
    if (!type.optional && type.tones.length >= 4 && type.tones.indexOf('5') >= 0) optional = ['5'];
    // Todas las combinaciones no vacías de notas omitibles.
    for (let mask = 1; mask < (1 << optional.length); mask++) {
      const omitted = optional.filter(function (_, j) { return mask & (1 << j); });
      VARIANTS.push({ type: type, omitted: omitted, rank: 100 * omitted.length + i });
    }
  });

  function variantPcs(root, variant) {
    return variant.type.tones
      .filter(function (d) { return variant.omitted.indexOf(d) < 0; })
      .map(function (d) { return mod(root + DEGREE_SEMIS[d]); });
  }

  function inversionText(bassDegree) {
    if (!bassDegree || bassDegree === '1') return null;
    if (bassDegree === '3' || bassDegree === 'b3') return '1ª inversión (tercera en el bajo)';
    if (bassDegree === '5' || bassDegree === 'b5' || bassDegree === '#5') return '2ª inversión (quinta en el bajo)';
    if (bassDegree === 'b7' || bassDegree === '7' || bassDegree === 'bb7') return '3ª inversión (séptima en el bajo)';
    return 'Con ' + DEGREE_NAMES[bassDegree].toLowerCase() + ' en el bajo';
  }

  // Una "lectura" del acorde: tónica + tipo, con cada nota y su intervalo.
  // Los nombres se escriben según el acorde (Bb D F, no A# D F).
  function makeReading(root, variant, bassPc, missing) {
    const miss = missing || [];
    const sp = Spelling.spell(root, variant.type.tones);
    const tones = variant.type.tones.map(function (d, i) {
      const omitted = variant.omitted.indexOf(d) >= 0;
      const isMissing = miss.indexOf(d) >= 0;
      return {
        degree: d,
        pc: mod(root + DEGREE_SEMIS[d]),
        name: sp.notes[i],
        interval: DEGREE_NAMES[d],
        present: !omitted && !isMissing,
        omitted: omitted,
        missing: isMissing,
      };
    });
    const bassTone = tones.filter(function (t) { return t.present && t.pc === bassPc; })[0];
    const base = sp.root + variant.type.suffix;
    const bassName = bassTone ? bassTone.name : Spelling.SHARPS[bassPc];
    return {
      root: root,
      rootName: sp.root,
      typeId: variant.type.id,
      typeName: variant.type.name,
      suffix: variant.type.suffix,
      triad: variant.type.triad,
      baseLabel: base,
      label: bassPc !== root ? base + '/' + bassName : base,
      bass: bassPc,
      inversion: inversionText(bassTone ? bassTone.degree : null),
      tones: tones,
      noFifth: variant.omitted.indexOf('5') >= 0,
      incomplete: variant.omitted.length > 0,
      omittedText: variant.omitted.map(function (d) { return 'sin ' + OMIT_NAMES[d]; }).join(', '),
      missing: miss.map(function (d) { return mod(root + DEGREE_SEMIS[d]); }),
      missingNames: tones.filter(function (t) { return t.missing; }).map(function (t) { return t.name; }),
      rank: variant.rank,
    };
  }

  function byPreference(bassPc) {
    return function (a, b) {
      const ra = a.root === bassPc ? 0 : 1;
      const rb = b.root === bassPc ? 0 : 1;
      return ra - rb || a.rank - b.rank || a.root - b.root;
    };
  }

  // Identifica el acorde formado por las notas `pcs` (números 0-11), con `bassPc`
  // como nota más grave. Devuelve null si no hay notas.
  //  - exact: lecturas cuyas notas coinciden exactamente (la primera es la sugerida).
  //  - all: todas las exactas, también las que omiten notas aunque haya completas.
  //  - partial: si no hay exactas, acordes a los que les falta una sola nota.
  //  - interval: con dos notas, el intervalo desde el bajo.
  function identify(pcs, bassPc) {
    const set = [];
    pcs.forEach(function (p) { const n = mod(p); if (set.indexOf(n) < 0) set.push(n); });
    if (set.length === 0) return null;
    const bass = set.indexOf(mod(bassPc)) >= 0 ? mod(bassPc) : set[0];
    const notes = set.slice().sort(function (a, b) { return mod(a - bass) - mod(b - bass); });

    const exact = [];
    const partial = [];
    for (const root of notes) {
      for (const v of VARIANTS) {
        const vp = variantPcs(root, v);
        const covers = notes.every(function (n) { return vp.indexOf(n) >= 0; });
        if (!covers) continue;
        if (vp.length === notes.length) {
          exact.push(makeReading(root, v, bass));
        } else if (v.omitted.length === 0 && vp.length === notes.length + 1 && notes.length >= 2) {
          const missing = v.type.tones.filter(function (d) {
            return notes.indexOf(mod(root + DEGREE_SEMIS[d])) < 0;
          });
          partial.push(makeReading(root, v, bass, missing));
        }
      }
    }
    exact.sort(byPreference(bass));
    partial.sort(byPreference(bass));
    // Las lecturas con notas omitidas solo se ofrecen si no hay ninguna completa
    // (A C E es Am, no un C6 sin quinta).
    const complete = exact.filter(function (r) { return !r.incomplete; });
    // Con 4 o más notas, si ninguna lectura completa tiene al bajo como tónica,
    // va primero la que sí lo tiene aunque le falte una nota (C E A D con C en
    // el bajo es C6/9 sin quinta, más que Am(add11)/C).
    let readings = complete.length ? complete : exact;
    if (complete.length && notes.length >= 4 && !complete.some(function (r) { return r.root === bass; })) {
      const onBass = exact.filter(function (r) { return r.incomplete && r.root === bass; });
      if (onBass.length) readings = [onBass[0]].concat(complete);
    }

    return {
      notes: notes,
      bass: bass,
      interval: notes.length === 2 ? INTERVAL_NAMES[mod(notes[1] - notes[0])] : null,
      exact: readings,
      all: exact,
      partial: exact.length ? [] : partial.slice(0, 5),
    };
  }

  // Altura absoluta (en semitonos) de cada cuerda al aire, asumiendo que cada
  // cuerda suena más aguda que la anterior (afinaciones de guitarra y bajo).
  function openPitches(tuning) {
    const out = [];
    tuning.forEach(function (name, i) {
      const pc = noteIndex(name);
      if (i === 0) { out.push(pc); return; }
      const prev = out[i - 1];
      out.push(prev + (mod(pc - prev) || 12));
    });
    return out;
  }

  function typeById(id) {
    return TYPES.filter(function (t) { return t.id === id; })[0] || null;
  }

  // Acorde a partir de tónica, tipo y bajo (para transportar o rearmar lecturas).
  function chordInfo(root, typeId, bassPc) {
    const type = typeById(typeId);
    const bass = bassPc === undefined || bassPc === null ? root : mod(bassPc);
    return makeReading(mod(root), { type: type, omitted: [], rank: 0 }, bass);
  }

  // Alturas de un acorde en posición cerrada desde `base` (para escucharlo).
  function chordPitches(root, typeId, bassPc, base) {
    const type = typeById(typeId);
    const b = base === undefined ? 48 : base;
    // Las extensiones (9, 11, 13) suenan una octava arriba.
    const semis = type.tones.map(function (d) { return DEGREE_SEMIS[d] + (Number(d.replace(/[#b]/g, '')) >= 9 ? 12 : 0); });
    const rootPitch = b + mod(root - b);
    const out = semis.map(function (x) { return rootPitch + x; });
    if (bassPc !== undefined && bassPc !== null && mod(bassPc) !== mod(root)) {
      out.unshift(rootPitch - 12 + mod(bassPc - root));
    }
    return out;
  }

  // Una digitación del acorde para un instrumento de cuerdas: una nota por cuerda,
  // en cuerdas contiguas, con la tónica en la más grave y dentro de un tramo corto
  // del mástil. `open`: alturas de las cuerdas al aire (openPitches). Si hay más
  // notas que cuerdas se omiten la quinta y la novena (si el tipo lo permite).
  // Devuelve [{string, fret}] o null si no hay forma de tocarlo.
  function voicing(root, typeId, open, frets) {
    const type = typeById(typeId);
    if (!type) return null;
    const degrees = type.tones.slice();
    const droppable = type.optional || (type.tones.length >= 4 && type.tones.indexOf('5') >= 0 ? ['5'] : []);
    droppable.forEach(function (d) {
      const i = degrees.indexOf(d);
      if (degrees.length > open.length && i >= 0) degrees.splice(i, 1);
    });
    if (degrees.length > open.length) return null;
    const pcs = degrees.map(function (d) { return mod(root + DEGREE_SEMIS[d]); });
    const n = pcs.length;

    function fill(s, lo, hi, left, chosen) {
      if (s === chosen.start + n) return true;
      const candidates = s === chosen.start ? [pcs[0]] : left;
      for (const pc of candidates) {
        for (let f = lo + mod(pc - open[s] - lo); f <= hi; f += 12) {
          chosen.frets[s] = f;
          if (fill(s + 1, lo, hi, left.filter(function (p) { return p !== pc; }), chosen)) return true;
        }
      }
      return false;
    }

    for (let span = 3; span <= frets; span++) {
      for (let f0 = 0; f0 <= Math.max(0, frets - span); f0++) {
        for (let start = 0; start + n <= open.length; start++) {
          const chosen = { start: start, frets: {} };
          if (fill(start, f0, Math.min(frets, f0 + span), pcs.slice(1), chosen)) {
            const out = [];
            for (let s = start; s < start + n; s++) out.push({ string: s, fret: chosen.frets[s] });
            return out;
          }
        }
      }
    }
    return null;
  }

  // Alturas de un acorde en el piano: la tónica en la octava que empieza en `low`
  // y el resto arriba, a menos de una octava (así entra en un teclado corto).
  // Grados que pueden ir en el bajo para invertir el acorde: los de la tríada y la
  // séptima o sexta (no las extensiones 9, 11, 13). Índice 0 = fundamental.
  function inversionDegrees(typeId) {
    return typeById(typeId).tones.filter(function (d) { return Number(d.replace(/[#b]/g, '')) < 9; });
  }

  // Con `inversion` (índice en inversionDegrees) ese grado va en el bajo y el resto
  // arriba en posición cerrada. Siempre entra entre `low` y `low` + 23.
  function pianoPitches(root, typeId, low, inversion) {
    const type = typeById(typeId);
    const bassDeg = inversionDegrees(typeId)[inversion || 0] || '1';
    const bassSemi = DEGREE_SEMIS[bassDeg];
    const bassPitch = low + mod(root + bassSemi - low);
    return type.tones.map(function (d) { return bassPitch + mod(DEGREE_SEMIS[d] - bassSemi); })
      .sort(function (a, b) { return a - b; });
  }

  // Notas que se pueden omitir al tocarlo (las mismas que acepta identify).
  function omittable(type) {
    if (type.optional) return type.optional;
    return type.tones.length >= 4 && type.tones.indexOf('5') >= 0 ? ['5'] : [];
  }

  // ¿Tiene versión "shell" (sin las notas omitibles: 1-3-7 en un maj7)?
  // Solo si así se sigue leyendo como el mismo acorde (C E A sería Am/C, no C6).
  function hasShell(typeId) {
    const type = typeById(typeId);
    const opt = omittable(type);
    if (!opt.length) return false;
    const pcs = type.tones.filter(function (d) { return opt.indexOf(d) < 0; }).map(function (d) { return DEGREE_SEMIS[d] % 12; });
    return identify(pcs, 0).exact.some(function (x) { return x.root === 0 && x.typeId === typeId; });
  }

  // Posiciones del acorde a lo largo del mástil, como se suelen tocar: una por cada
  // tónica en las cuerdas graves (6ª, 5ª y 4ª en guitarra), con la forma más cómoda
  // que la tenga en el bajo. Reglas de "tocable": una nota por cuerda, a lo sumo un
  // hueco entre cuerdas, 4 trastes de abertura, 4 dedos (los del traste más bajo
  // pueden ir con cejilla) y cuerdas al aire solo cerca de la cejuela.
  // `shell`: solo las notas esenciales (sin quinta; en 11 y 13 sin novena), una vez cada una.
  // Devuelve [{frets: [traste o null por cuerda], string, fret}] ordenado por traste.
  function positions(root, typeId, open, frets, shell) {
    const type = typeById(typeId);
    const opt = omittable(type);
    if (shell && !hasShell(typeId)) return [];
    const pcOf = function (d) { return mod(root + DEGREE_SEMIS[d]); };
    const allPcs = type.tones.map(pcOf);
    const required = type.tones.filter(function (d) { return opt.indexOf(d) < 0; }).map(pcOf);
    const usable = shell ? required : allPcs;
    const n = open.length;
    const anchorLimit = Math.max(1, Math.min(3, n - 2));
    const minNotes = shell ? required.length : Math.min(3, required.length);
    const best = {};
    const cur = new Array(n).fill(null);

    function evaluate() {
      const played = [];
      cur.forEach(function (f, s) { if (f !== null) played.push({ s: s, f: f, p: open[s] + f }); });
      if (played.length < minNotes) return;
      if (shell && played.length !== required.length) return;
      let bass = played[0];
      played.forEach(function (x) { if (x.p < bass.p) bass = x; });
      if (mod(bass.p) !== root || bass.s >= anchorLimit) return;
      const have = [];
      played.forEach(function (x) { if (have.indexOf(mod(x.p)) < 0) have.push(mod(x.p)); });
      if (!required.every(function (p) { return have.indexOf(p) >= 0; })) return;
      if (shell && have.length !== played.length) return;
      const first = played[0].s;
      const last = played[played.length - 1].s;
      let gaps = 0;
      for (let s = first; s <= last; s++) if (cur[s] === null) gaps++;
      if (gaps > 1) return;
      const fretted = played.filter(function (x) { return x.f > 0; });
      const lo = fretted.length ? Math.min.apply(null, fretted.map(function (x) { return x.f; })) : 0;
      const hi = fretted.length ? Math.max.apply(null, fretted.map(function (x) { return x.f; })) : 0;
      const opens = played.length - fretted.length;
      // Dos notas en el traste más bajo con una cuerda al aire en el medio: la
      // cejilla apagaría esa cuerda (x-1-0-3-3-1 no se toca así).
      const atLo = fretted.filter(function (x) { return x.f === lo; });
      if (atLo.length >= 2) {
        const a = atLo[0].s;
        const b = atLo[atLo.length - 1].s;
        if (played.some(function (x) { return x.f === 0 && x.s > a && x.s < b; })) return;
      }
      const fingers = fretted.length - atLo.length + (atLo.length ? 1 : 0);
      if (fingers > 4) return;
      const score = played.length * 10 + (have.length === allPcs.length ? 6 : 0) - gaps * 12 - (hi - lo) * 3 +
        (last >= n - 2 ? 4 : 0) + (hi <= 4 ? 2 * opens : 0);
      const key = bass.s + ':' + bass.f;
      if (best[key] && score <= best[key].score) return;
      // Sin quinta puede leerse como otro acorde (C E A es Am/C, no C6): descartarla.
      if (have.length < allPcs.length) {
        const r = identify(played.map(function (x) { return x.p; }), mod(bass.p));
        if (!r.exact.some(function (x) { return x.root === root && x.typeId === typeId; })) return;
      }
      {
        best[key] = { frets: cur.slice(), string: bass.s, fret: bass.f, score: score };
      }
    }

    // lo/hi: trastes pisados mínimo y máximo hasta ahora (para podar temprano).
    function rec(s, lo, hi, anyOpen) {
      if (s === n) { evaluate(); return; }
      cur[s] = null;
      rec(s + 1, lo, hi, anyOpen);
      for (let f = 0; f <= frets; f++) {
        if (usable.indexOf(mod(open[s] + f)) < 0) continue;
        const nlo = f > 0 ? Math.min(lo, f) : lo;
        const nhi = f > 0 ? Math.max(hi, f) : hi;
        if (nhi - nlo > 3) continue;
        if ((anyOpen || f === 0) && nhi > 4) continue;
        cur[s] = f;
        rec(s + 1, nlo, nhi, anyOpen || f === 0);
      }
      cur[s] = null;
    }
    rec(0, Infinity, -Infinity, false);

    return Object.keys(best).map(function (k) { return best[k]; })
      .sort(function (a, b) { return a.fret - b.fret || a.string - b.string; })
      .map(function (v) { return { frets: v.frets, string: v.string, fret: v.fret }; });
  }

  // Qué escala tocar sobre un acorde. Con tonalidad (`key`, mayor) y si el acorde
  // es diatónico, el modo de su grado (ii → dórico, V → mixolidio...). Si no, una
  // escala típica según el tipo de acorde.
  const DIATONIC = [
    { offset: 0,  triad: 'major', numeral: 'I',    scale: 'Jónico' },
    { offset: 2,  triad: 'minor', numeral: 'ii',   scale: 'Dórico' },
    { offset: 4,  triad: 'minor', numeral: 'iii',  scale: 'Frigio' },
    { offset: 5,  triad: 'major', numeral: 'IV',   scale: 'Lidio' },
    { offset: 7,  triad: 'major', numeral: 'V',    scale: 'Mixolidio' },
    { offset: 9,  triad: 'minor', numeral: 'vi',   scale: 'Eólico' },
    { offset: 11, triad: 'dim',   numeral: 'vii°', scale: 'Locrio' },
  ];
  const BY_TYPE = {
    maj: 'Jónico', '6': 'Jónico', maj7: 'Jónico', add9: 'Jónico', maj9: 'Jónico',
    '7': 'Mixolidio', '9': 'Mixolidio', sus4: 'Mixolidio', sus2: 'Mixolidio', '7sus4': 'Mixolidio',
    min: 'Dórico', m7: 'Dórico', m9: 'Dórico', m6: 'Dórico', madd9: 'Dórico',
    mmaj7: 'Menor melódica', dim: 'Locrio', m7b5: 'Locrio',
    dim7: 'Disminuida (tono-semitono)', aug: 'Tonos enteros', '7#5': 'Tonos enteros',
    '5': 'Pentatónica menor',
    '69': 'Jónico', add11: 'Jónico', maj13: 'Jónico',
    m69: 'Dórico', m11: 'Dórico', m13: 'Dórico', madd11: 'Dórico',
    '9sus4': 'Mixolidio', '7sus2': 'Mixolidio', '11': 'Mixolidio', '13': 'Mixolidio',
    mmaj9: 'Menor melódica',
    '7b9': 'Disminuida (semitono-tono)', '7#9': 'Alterada', '7b5': 'Tonos enteros',
    '7#11': 'Lidio dominante', 'maj7#11': 'Lidio', 'maj7#5': 'Lidio aumentado',
  };

  // Grados en los que cada tipo es diatónico en una tonalidad mayor (si el tipo
  // no figura, alcanza con que la tríada coincida). Lista vacía: nunca.
  const DIATONIC_OK = {
    '7': ['V'], '9': ['V'], '11': ['V'], '13': ['V'],
    maj7: ['I', 'IV'], maj9: ['I', 'IV'], maj13: ['I', 'IV'], 'maj7#11': ['IV'],
    add11: ['I', 'V'], '6': ['I', 'IV', 'V'], '69': ['I', 'IV', 'V'],
    m9: ['ii', 'vi'], m11: ['ii', 'vi'], madd9: ['ii', 'vi'],
    m6: ['ii'], m69: ['ii'], m13: ['ii'],
    mmaj7: [], mmaj9: [], '7b9': [], '7#9': [], '7b5': [], '7#11': [], dim7: [],
  };

  function chordScale(root, typeId, key) {
    const type = typeById(typeId);
    if (key !== null && key !== undefined && type.triad) {
      const d = DIATONIC.filter(function (x) { return mod(root - key) === x.offset && x.triad === type.triad; })[0];
      // Las notas agregadas tienen que estar en la tonalidad: C7 en C mayor no es diatónico.
      const allowed = DIATONIC_OK[typeId];
      if (d && (!allowed || allowed.indexOf(d.numeral) >= 0)) {
        return { root: root, scale: d.scale, numeral: d.numeral, diatonic: true };
      }
    }
    return { root: root, scale: BY_TYPE[typeId] || 'Jónico', numeral: null, diatonic: false };
  }

  return {
    NAMES: NAMES, DEGREE_NAMES: DEGREE_NAMES, INTERVAL_NAMES: INTERVAL_NAMES, TYPES: TYPES, FAMILIES: FAMILIES,
    voicing: voicing, pianoPitches: pianoPitches, inversionDegrees: inversionDegrees,
    positions: positions, hasShell: hasShell,
    identify: identify, openPitches: openPitches,
    typeById: typeById, chordInfo: chordInfo, chordPitches: chordPitches, chordScale: chordScale,
  };
});
