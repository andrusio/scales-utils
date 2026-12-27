const test = require('node:test');
const assert = require('node:assert/strict');
const Shapes = require('../src/shapes.js');
const K = require('../src/chords.js');

const OPEN = Shapes.GUITAR.open;
const mod = (n) => ((n % 12) + 12) % 12;
const shell = Shapes.LISTS.find((l) => l.id === 'shell');
const names = (frets) => Shapes.read(frets).readings.map((r) => r.label);

test('cada shell tiene la tónica, la tercera y la séptima o sexta en sus cuerdas', () => {
  const degrees = { maj7: [0, 4, 11], '7': [0, 4, 10], m7: [0, 3, 10], mmaj7: [0, 3, 11], dim7: [0, 3, 9], '6': [0, 4, 9] };
  assert.deepEqual(shell.chords.map((c) => c.typeId), ['maj7', '7', 'm7', 'mmaj7', 'dim7', '6']);
  for (const chord of shell.chords) {
    assert.deepEqual(chord.shapes.map((s) => s.string), [0, 1]);
    assert.deepEqual(chord.variants.map((s) => s.string), [0, 1]);
    for (const shape of chord.shapes.concat(chord.variants)) {
      for (let root = 0; root < 12; root++) {
        const p = Shapes.place(shape, root);
        const got = [];
        p.frets.forEach((f, s) => {
          if (f === null) return;
          assert.ok(f >= p.from && f <= p.to && f >= 1, 'traste visible');
          got.push(mod(OPEN[s] + f - root));
        });
        assert.equal(mod(OPEN[shape.string] + p.frets[shape.string]), root);
        assert.deepEqual(got.sort((a, b) => a - b), degrees[chord.typeId]);
        // Sin tocar nada, la lectura sugerida es el mismo acorde.
        const r = Shapes.read(p.frets).readings[0];
        assert.equal(r.typeId, chord.typeId);
        assert.equal(r.root, root);
      }
    }
  }
});

test('al mover una nota se nombra el acorde que queda', () => {
  const X = null;
  assert.equal(names([X, 3, 2, 3, X, X])[0], 'C7');           // Cmaj7 con la séptima un traste abajo
  assert.equal(names([X, 3, 1, 4, X, X])[0], 'Cm(maj7)');     // ...o la tercera
  assert.equal(names([X, 3, 3, 3, X, X])[0], 'C7sus4');
  assert.deepEqual(names([X, 3, 2, 2, X, X]), ['C6', 'Am/C']);
  assert.deepEqual(names([X, 3, 1, 2, X, X]).slice(0, 2), ['C°7', 'Cm6']);
  assert.equal(names([X, 3, 1, 3, 4, X])[0], 'Cm7');
  assert.equal(names([X, 3, 2, 4, 3, X])[0], 'Cmaj9');
});

test('casos sin acorde', () => {
  const X = null;
  assert.equal(Shapes.read([X, X, X, X, X, X]), null);
  const two = Shapes.read([X, 3, 2, X, X, X]);
  assert.equal(two.interval, 'Tercera mayor');
  assert.equal(two.readings.length, 0);
});

test('cada acorde de ronroco tiene exactamente las notas de su nombre', () => {
  const { tuning, open } = Shapes.RONROCO;
  assert.deepEqual(open.map((p) => K.NAMES[mod(p)]), tuning);
  const list = Shapes.LISTS.find((l) => l.id === 'ronroco');
  assert.deepEqual(list.groups.map((g) => g.chords.length), [12, 12, 7, 7, 7]);
  for (const chord of list.groups.flatMap((g) => g.chords)) {
    const want = K.chordInfo(chord.root, chord.typeId).tones.map((t) => t.pc).sort((a, b) => a - b);
    [chord.frets].concat(chord.variants || []).forEach((frets, i) => {
      const label = K.NAMES[chord.root] + chord.typeId + ' ' + frets;
      assert.equal(frets.length, 5);
      const got = [...new Set(frets.flatMap((f, s) => (f === null ? [] : [mod(open[s] + f)])))].sort((a, b) => a - b);
      // El C7 más cómodo va sin quinta; la forma completa está como variante.
      const noFifth = i === 0 && chord.root === 0 && chord.typeId === '7';
      assert.deepEqual(got, noFifth ? [0, 4, 10] : want, label);
      const r = Shapes.read(frets, Shapes.RONROCO, chord.root).readings[0];
      assert.deepEqual([r.root, r.typeId], [chord.root, chord.typeId], label);
      const w = Shapes.frame(frets);
      frets.forEach((f) => assert.ok(f === null || (f >= w.from && f <= w.to), label));
    });
  }
});

test('en el ronroco los nombres no llevan bajo', () => {
  assert.equal(Shapes.read([2, 0, 1, 0, 1], Shapes.RONROCO, 0).labels[0], 'C');
  assert.equal(Shapes.read([0, 0, 0, 0, 0], Shapes.RONROCO, 7).labels[0], 'G6');
});
