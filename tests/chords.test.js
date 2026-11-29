const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../src/chords.js');

const pc = (n) => K.NAMES.indexOf(n);
const pcs = (s) => s.split(' ').map(pc);
const id = (notes, bass) => K.identify(pcs(notes), pc(bass || notes.split(' ')[0]));

test('C E G → C mayor con tónica, tercera mayor y quinta justa', () => {
  const r = id('C E G');
  const main = r.exact[0];
  assert.equal(main.label, 'C');
  assert.equal(main.typeName, 'Mayor');
  assert.deepEqual(main.tones.map((t) => [K.NAMES[t.pc], t.interval]), [
    ['C', 'Tónica'], ['E', 'Tercera mayor'], ['G', 'Quinta justa'],
  ]);
  assert.equal(main.inversion, null);
});

test('notas repetidas en varias octavas cuentan una vez', () => {
  const r = K.identify(pcs('C E G C E'), pc('C'));
  assert.equal(r.exact[0].label, 'C');
});

test('inversiones según el bajo', () => {
  assert.equal(id('E G C').exact[0].label, 'C/E');
  assert.equal(id('E G C').exact[0].inversion, '1ª inversión (tercera en el bajo)');
  assert.equal(id('G C E').exact[0].label, 'C/G');
  assert.equal(id('G C E').exact[0].inversion, '2ª inversión (quinta en el bajo)');
});

test('menor, disminuido y aumentado', () => {
  assert.equal(id('A C E').exact[0].label, 'Am');
  assert.equal(id('B D F').exact[0].label, 'B°');
  assert.equal(id('C E G#').exact[0].label, 'C+');
});

test('cuatriadas', () => {
  assert.equal(id('G B D F').exact[0].label, 'G7');
  assert.equal(id('C E G B').exact[0].label, 'Cmaj7');
  assert.equal(id('D F A C').exact[0].label, 'Dm7');
  assert.equal(id('B D F A').exact[0].label, 'Bm7b5');
  const m7b5 = id('B D F A').exact[0];
  assert.deepEqual(m7b5.tones.map((t) => t.interval), ['Tónica', 'Tercera menor', 'Quinta disminuida', 'Séptima menor']);
});

test('C6 y Am7 tienen las mismas notas: decide el bajo', () => {
  const withC = id('C E G A', 'C');
  assert.equal(withC.exact[0].label, 'C6');
  assert.ok(withC.exact.some((r) => r.label === 'Am7/C'));
  const withA = id('A C E G', 'A');
  assert.equal(withA.exact[0].label, 'Am7');
  assert.ok(withA.exact.some((r) => r.label === 'C6/A'));
});

test('una tríada completa no ofrece lecturas sin quinta', () => {
  assert.deepEqual(id('A C E').exact.map((r) => r.label), ['Am']);
});

test('séptima sin quinta', () => {
  const r = id('C E A#');
  assert.equal(r.exact[0].label, 'C7');
  assert.equal(r.exact[0].noFifth, true);
  const fifth = r.exact[0].tones.find((t) => t.degree === '5');
  assert.equal(fifth.omitted, true);
});

test('dos notas: intervalo y acordes posibles', () => {
  const r = id('C E');
  assert.equal(r.interval, 'Tercera mayor');
  assert.deepEqual(r.exact, []);
  assert.ok(r.partial.some((p) => p.label === 'C' && K.NAMES[p.missing[0]] === 'G'));
  const power = id('E B');
  assert.equal(power.exact[0].label, 'E5');
  assert.equal(power.interval, 'Quinta justa');
});

test('una nota sola no forma acorde', () => {
  const r = id('C');
  assert.deepEqual(r.exact, []);
  assert.deepEqual(r.partial, []);
});

test('sin notas → null', () => {
  assert.equal(K.identify([], 0), null);
});

test('calidad para el círculo de quintas', () => {
  assert.equal(id('G B D F').exact[0].triad, 'major');
  assert.equal(id('D F A C').exact[0].triad, 'minor');
  assert.equal(id('B D F A').exact[0].triad, 'dim');
  assert.equal(id('C F G').exact[0].triad, null); // Csus4
});

test('alturas de las cuerdas al aire (afinación estándar)', () => {
  assert.deepEqual(K.openPitches(['E', 'A', 'D', 'G', 'B', 'E']), [4, 9, 14, 19, 23, 28]);
});

test('nombres bien escritos', () => {
  const bb = id('A# D F');
  assert.equal(bb.exact[0].label, 'Bb');
  assert.deepEqual(bb.exact[0].tones.map((t) => t.name), ['Bb', 'D', 'F']);
  assert.equal(id('D F# A C#').exact[0].label, 'Dmaj7');
  assert.equal(id('D# G A#').exact[0].label, 'Eb');
  assert.equal(id('G A# D', 'G').exact[0].label, 'Gm');
  assert.deepEqual(id('G A# D', 'G').exact[0].tones.map((t) => t.name), ['G', 'Bb', 'D']);
});

test('chordInfo arma la etiqueta con bajo', () => {
  assert.equal(K.chordInfo(0, 'maj', 4).label, 'C/E');
  assert.equal(K.chordInfo(10, 'm7').label, 'Bbm7');
});

test('qué escala tocar sobre cada acorde', () => {
  const C = 0;
  assert.equal(K.chordScale(7, '7', C).scale, 'Mixolidio');
  assert.equal(K.chordScale(7, '7', C).numeral, 'V');
  assert.equal(K.chordScale(2, 'm7', C).scale, 'Dórico');
  assert.equal(K.chordScale(4, 'min', C).scale, 'Frigio');
  assert.equal(K.chordScale(5, 'maj7', C).scale, 'Lidio');
  assert.equal(K.chordScale(11, 'm7b5', C).scale, 'Locrio');
  // fuera de la tonalidad: según el tipo
  const out = K.chordScale(10, '7', C);
  assert.equal(out.diatonic, false);
  assert.equal(out.scale, 'Mixolidio');
  assert.equal(K.chordScale(0, '7', C).diatonic, false); // C7 no es diatónico en C
  assert.equal(K.chordScale(9, 'min', null).scale, 'Dórico');
});

test('alturas para escuchar un acorde', () => {
  assert.deepEqual(K.chordPitches(0, 'maj', null, 48), [48, 52, 55]);
  assert.deepEqual(K.chordPitches(0, 'maj', 4, 48), [40, 48, 52, 55]);
});

test('acordes nuevos: sextas con novena, add11 y suspendidos con séptima', () => {
  assert.equal(id('C E G A D').exact[0].label, 'C6/9');
  assert.equal(id('C D# G A D').exact[0].label, 'Cm6/9');
  assert.equal(id('C E F G').exact[0].label, 'Cadd11');
  assert.equal(id('C D# F G').exact[0].label, 'Cm(add11)');
  assert.equal(id('C F G A# D').exact[0].label, 'C9sus4');
  assert.equal(id('C D G A#').exact[0].label, 'C7sus2');
});

test('acordes nuevos: extensiones con notas omitidas', () => {
  assert.equal(id('C E G A# D F').exact[0].label, 'C11');
  assert.equal(id('C D# G A# D F').exact[0].label, 'Cm11');
  assert.equal(id('C E G A# D A').exact[0].label, 'C13');
  assert.equal(id('C E G B D A').exact[0].label, 'Cmaj13');
  assert.equal(id('C D# G B D').exact[0].label, 'Cm(maj9)');
  const c13 = id('C E A# A').exact[0];
  assert.equal(c13.label, 'C13');
  assert.equal(c13.omittedText, 'sin quinta, sin novena');
  assert.deepEqual(c13.tones.filter((t) => t.omitted).map((t) => t.degree), ['5', '9']);
});

test('acordes nuevos: alterados', () => {
  assert.equal(id('C E G A# C#').exact[0].label, 'C7b9');
  assert.equal(id('C E G A# D#').exact[0].label, 'C7#9');
  assert.equal(id('C E A# D#').exact[0].label, 'C7#9');
  assert.equal(id('C E F# A#').exact[0].label, 'C7b5');
  assert.equal(id('C E G A# F#').exact[0].label, 'C7#11');
  assert.equal(id('C E G B F#').exact[0].label, 'Cmaj7#11');
  assert.equal(id('C E G# B').exact[0].label, 'Cmaj7#5');
  const hendrix = id('E G# B D G', 'E').exact[0];
  assert.equal(hendrix.label, 'E7#9');
  assert.equal(hendrix.tones.find((t) => t.degree === '#9').interval, 'Novena aumentada');
});

test('con 4 notas o más se prefiere la lectura con el bajo como tónica', () => {
  const r = id('C E A D', 'C');
  assert.equal(r.exact[0].label, 'C6/9');
  assert.ok(r.exact.some((x) => x.label === 'Am(add11)/C'));
  // con 3 notas manda la tríada completa
  assert.equal(id('C E A', 'C').exact[0].label, 'Am/C');
});

test('escalas sugeridas para los acordes nuevos', () => {
  const C = 0;
  assert.equal(K.chordScale(7, '13', C).scale, 'Mixolidio');
  assert.equal(K.chordScale(2, 'm11', C).scale, 'Dórico');
  assert.equal(K.chordScale(5, 'maj7#11', C).scale, 'Lidio');
  assert.equal(K.chordScale(5, 'maj7#11', C).numeral, 'IV');
  assert.equal(K.chordScale(0, 'maj7#11', C).diatonic, false);
  assert.equal(K.chordScale(7, '7b9', C).scale, 'Disminuida (semitono-tono)');
  assert.equal(K.chordScale(7, '7#9', null).scale, 'Alterada');
  assert.equal(K.chordScale(2, '7#11', null).scale, 'Lidio dominante');
});

test('toda escala sugerida existe en el catálogo del visor', () => {
  const S = require('../src/scales.js');
  for (const type of K.TYPES) {
    const sug = K.chordScale(0, type.id, null);
    assert.ok(S.viewScale(sug.scale), `${type.id} → ${sug.scale}`);
  }
});

test('las extensiones suenan una octava arriba', () => {
  assert.deepEqual(K.chordPitches(0, '13', null, 48), [48, 52, 55, 58, 62, 69]);
});

// ---- Diccionario de acordes ----

test('las familias del diccionario cubren cada tipo reconocido, una sola vez', () => {
  const listed = K.FAMILIES.flatMap((f) => f.types);
  assert.deepEqual([...listed].sort(), K.TYPES.map((t) => t.id).sort());
});

function readsBack(pitches, root, typeId) {
  const bass = Math.min(...pitches) % 12;
  const r = K.identify(pitches, bass);
  return r.exact.some((x) => x.root === root && x.typeId === typeId);
}

test('cada acorde del diccionario tiene digitación de guitarra que se lee de vuelta', () => {
  const open = K.openPitches(['E', 'A', 'D', 'G', 'B', 'E']);
  for (const type of K.TYPES) {
    for (let root = 0; root < 12; root++) {
      const v = K.voicing(root, type.id, open, 15);
      assert.ok(v, `${K.NAMES[root]} ${type.id} sin digitación`);
      const pitches = v.map((p) => open[p.string] + p.fret);
      assert.ok(readsBack(pitches, root, type.id), `${K.NAMES[root]} ${type.id} no se lee de vuelta`);
      assert.equal(new Set(v.map((p) => p.string)).size, v.length);
    }
  }
});

test('digitación de bajo (4 cuerdas): omite quinta/novena cuando no entran', () => {
  const open = K.openPitches(['E', 'A', 'D', 'G']);
  const v = K.voicing(pc('C'), '13', open, 15);
  assert.ok(v);
  assert.equal(v.length, 4);
  assert.ok(readsBack(v.map((p) => open[p.string] + p.fret), pc('C'), '13'));
});

test('cada acorde del diccionario tiene forma en el piano y se lee de vuelta', () => {
  for (const type of K.TYPES) {
    for (let root = 0; root < 12; root++) {
      const pitches = K.pianoPitches(root, type.id, 48);
      assert.ok(Math.min(...pitches) >= 48 && Math.max(...pitches) <= 72);
      assert.ok(readsBack(pitches, root, type.id), `${K.NAMES[root]} ${type.id}`);
    }
  }
});

// ---- Posiciones en el mástil e inversiones en el piano ----

const STD = K.openPitches(['E', 'A', 'D', 'G', 'B', 'E']);
const shape = (v) => v.frets.map((f) => (f === null ? 'x' : f)).join('-');
const pitchesOf = (v, open) => v.frets.map((f, s) => (f === null ? null : open[s] + f)).filter((p) => p !== null);

test('cada tipo tiene posiciones (y shells si corresponde) que se leen de vuelta', () => {
  for (const type of K.TYPES) {
    for (let root = 0; root < 12; root++) {
      for (const shell of [false, true]) {
        if (shell && !K.hasShell(type.id)) continue;
        const ps = K.positions(root, type.id, STD, 15, shell);
        assert.ok(ps.length > 0, `${K.NAMES[root]} ${type.id}${shell ? ' shell' : ''} sin posiciones`);
        for (const v of ps) {
          assert.ok(readsBack(pitchesOf(v, STD), root, type.id), `${K.NAMES[root]} ${type.id} ${shape(v)}`);
          assert.equal(v.frets[v.string], v.fret);
        }
      }
    }
  }
});

test('posiciones habituales: acordes abiertos, cejillas y shells', () => {
  const shapes = (root, type, shell) => K.positions(pc(root), type, STD, 15, shell).map(shape);
  assert.ok(shapes('C', 'maj').includes('x-3-2-0-1-0'));
  assert.ok(shapes('C', 'maj').includes('8-10-10-9-8-8'));
  assert.ok(shapes('A#', 'maj').includes('x-1-3-3-3-1'));
  assert.ok(!shapes('A#', 'maj').includes('x-1-0-3-3-1'));
  assert.ok(shapes('E', 'maj7').includes('x-7-9-8-9-7'));
  assert.ok(shapes('E', 'maj7', true).includes('x-7-6-8-x-x'));
  assert.ok(shapes('G', '7').includes('3-2-0-0-0-1'));
  // Ordenadas a lo largo del mástil.
  const frets = K.positions(pc('C'), 'maj', STD, 15, false).map((v) => v.fret);
  assert.deepEqual(frets, [...frets].sort((a, b) => a - b));
});

test('las tríadas no tienen shell; las cuatriadas sí', () => {
  assert.equal(K.hasShell('maj'), false);
  assert.equal(K.hasShell('maj7'), true);
  assert.deepEqual(K.positions(0, 'maj', STD, 15, true), []);
});

test('inversiones en el piano: el grado elegido va en el bajo', () => {
  for (const type of K.TYPES) {
    const degs = K.inversionDegrees(type.id);
    for (let root = 0; root < 12; root++) {
      degs.forEach((d, inv) => {
        const p = K.pianoPitches(root, type.id, 48, inv);
        assert.ok(Math.min(...p) >= 48 && Math.max(...p) <= 72);
        const bass = Math.min(...p) % 12;
        const r = K.identify(p, bass);
        const reading = r.exact.find((x) => x.root === root && x.typeId === type.id);
        assert.ok(reading, `${K.NAMES[root]} ${type.id} inv ${inv}`);
        assert.equal(reading.tones.find((t) => t.pc === bass).degree, d);
      });
    }
  }
  assert.deepEqual(K.inversionDegrees('9'), ['1', '3', '5', 'b7']);
  assert.deepEqual(K.pianoPitches(pc('C'), 'maj', 48, 1).map((p) => K.NAMES[p % 12]), ['E', 'G', 'C']);
});
