// Run this after editing data/cards.json. It catches the mistakes that are easy to make by hand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isMatch, isRight, toNumber } from '../js/match.js';

const { topics, cards, exam } = JSON.parse(readFileSync(new URL('../data/cards.json', import.meta.url), 'utf8'));
const TYPES = ['mcq', 'passage', 'number', 'multi', 'order', 'word', 'flashcard', 'fact'];
const place = new Map(topics.flatMap((t) => t.subtopics.map((s) => [s.id, t.id])));
const each = (check) => cards.forEach((c) => check(c, `card "${c.id}"`));

test('ids are unique and topics exist', () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length, 'two cards share an id');
  each((c, name) => {
    assert.match(c.id, /^[a-z0-9-]+$/, name);
    assert.ok(!c.id.startsWith('my-'), `${name}: "my-" is reserved for imported cards`);
    assert.equal(place.get(c.subtopic), c.topic, `${name}: unknown topic or subtopic`);
    assert.ok(TYPES.includes(c.type), `${name}: unknown type`);
  });
});

test('every card has the fields its type needs', () => each((c, name) => {
  assert.ok(c.question?.trim(), `${name}: no question`);
  assert.ok(c.explanation?.trim(), `${name}: no explanation`);
  assert.ok(Array.isArray(c.answers), `${name}: answers must be a list`);
  assert.equal(new Set(c.answers.map((a) => a.toLowerCase())).size, c.answers.length, `${name}: duplicate answers`);
  if (c.type === 'passage') assert.ok(c.passage?.trim(), `${name}: no passage`);
  if (c.type === 'fact') return assert.deepEqual([c.answers, c.correct], [[], null], name);
  if (c.type === 'number') return assert.ok(!c.answers.length && !Number.isNaN(toNumber(c.correct)), `${name}: correct answer must be a number`);
  if (c.type === 'order') {
    assert.deepEqual(c.correct, c.answers, `${name}: list the answers in the right order in both places`);
    return assert.ok(c.answers.length >= 4 && c.answers.length <= 6, `${name}: the TEAS uses 4 to 6`);
  }
  if (c.type === 'multi') {
    assert.ok(c.correct.length >= 2 && c.correct.length < c.answers.length, `${name}: needs at least 2 right and 1 wrong`);
    assert.ok(c.correct.every((a) => c.answers.includes(a)), `${name}: a correct answer is not in the list`);
    return assert.ok([5, 6].includes(c.answers.length), `${name}: the TEAS uses 5 or 6`);
  }
  assert.ok(c.answers.includes(c.correct), `${name}: correct answer is not one of the answers`);
  assert.equal(c.answers.length, c.type === 'flashcard' ? 1 : 4, `${name}: wrong number of answers`);
}));

test('tables and charts are complete', () => each((c, name) => {
  if (c.table) assert.ok(c.table.length > 1 && c.table.every((r) => r.length === c.table[0].length), `${name}: uneven table`);
  if (c.bars) assert.ok(c.bars.title && c.bars.rows.every(([l, n]) => l && n > 0), `${name}: bad chart`);
}));

test('the right answer is marked right and every other one wrong', () => each((c, name) => {
  if (c.type === 'fact' || c.type === 'flashcard') return;
  assert.ok(isRight(c, c.correct), name);
  assert.ok(!isRight(c, ''), `${name}: "I don’t know" must count as a miss`);
  if (c.type === 'number') return assert.ok(!isRight(c, String(toNumber(c.correct) + 1)), name);
  if (c.type === 'order') return assert.ok(!isRight(c, [...c.correct].reverse()), name);
  if (c.type === 'multi') return assert.ok(!isRight(c, c.answers) && !isRight(c, c.correct.slice(1)) && isRight(c, [...c.correct].reverse()), name);
  for (const a of c.answers) assert.equal(isRight(c, a), a === c.correct, name);
}));

test('cards are short enough for a phone screen', () => each((c, name) => {
  assert.ok(c.question.length <= 165, `${name}: question is ${c.question.length} characters`);
  assert.ok((c.passage?.length ?? 0) <= 290, `${name}: passage is ${c.passage?.length} characters`);
  assert.ok(c.explanation.length <= 150, `${name}: explanation is ${c.explanation.length} characters`);
  c.answers.forEach((a) => assert.ok(a.length <= (c.type === 'flashcard' ? 110 : 60), `${name}: answer too long`));
}));

test('no question appears twice in the same type', () => {
  const seen = new Map();
  each((c, name) => {
    const key = [c.type, c.question, c.passage, JSON.stringify(c.table ?? c.bars)].join('|').toLowerCase();
    assert.ok(!seen.has(key), `${name} repeats ${seen.get(key)}`);
    seen.set(key, c.id);
  });
});

test('typing the right meaning passes and typing a wrong option fails', () => {
  for (const c of cards.filter((x) => x.type === 'word')) {
    for (const a of c.answers) assert.equal(isMatch(a, c), a === c.correct, `card "${c.id}": "${a}"`);
  }
});

test('answer length does not give the answer away', () => {
  for (const type of ['mcq', 'passage', 'word']) {
    const all = cards.filter((c) => c.type === type);
    const longest = all.filter((c) => c.answers.every((a) => a === c.correct || a.length < c.correct.length));
    assert.ok(longest.length / all.length < 0.36, `${type}: the right answer is the longest in ${longest.length} of ${all.length}`);
  }
});

test('the bank is big and varied enough', () => {
  assert.ok(cards.length >= 400);
  for (const type of TYPES) assert.ok(cards.filter((c) => c.type === type).length >= 20, `too few ${type} cards`);
  for (const sub of place.keys()) {
    const types = new Set(cards.filter((c) => c.subtopic === sub).map((c) => c.type));
    assert.ok(types.size >= 4, `${sub} has only ${[...types]}`);
  }
});

test('every TEAS 7 objective has at least three cards', () => {
  assert.equal(exam, 'ATI TEAS 7');
  const outline = { r1: 6, r2: 4, r3: 4, m1: 10, m2: 5, s1: 12, s2: 5, s3: 6, s4: 4, e1: 3, e2: 3, e3: 2 };
  assert.equal(Object.values(outline).reduce((a, b) => a + b), 64);
  for (const [sub, count] of Object.entries(outline)) {
    for (let i = 1; i <= count; i++) {
      const objective = `${sub[0].toUpperCase()}.${sub[1]}.${i}`;
      const n = cards.filter((c) => c.subtopic === sub && c.objective === objective).length;
      assert.ok(n >= 3, `objective ${objective} has ${n}`);
    }
    assert.ok(cards.filter((c) => c.subtopic === sub).every((c) => c.objective.startsWith(`${sub[0].toUpperCase()}.${sub[1]}.`)), sub);
  }
});
