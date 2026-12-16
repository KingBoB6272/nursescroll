import test from 'node:test';
import assert from 'node:assert/strict';
import { parseImport } from '../js/import.js';
import { isMatch, isRight, toNumber } from '../js/match.js';

test('CSV with a header, quotes, commas and newlines inside cells', () => {
  const { cards, errors } = parseImport('topic,type,question,answers,correct,explanation\nLinux,mcq,"Which, exactly?",a1|b1|c1,b1,"He said ""hi""\nthen left"\n');
  assert.deepEqual(errors, []);
  assert.equal(cards[0].question, 'Which, exactly?');
  assert.deepEqual(cards[0].answers, ['a1', 'b1', 'c1']);
  assert.equal(cards[0].explanation, 'He said "hi"\nthen left');
  assert.equal(cards[0].subtopic, 'my:Linux');
});

test('two plain columns become flashcards, from commas or tabs', () => {
  for (const src of ['Hub,Repeats frames\nSwitch,Forwards by MAC', 'Hub\tRepeats frames\r\nSwitch\tForwards by MAC']) {
    const { cards, errors } = parseImport(src);
    assert.deepEqual(errors, []);
    assert.deepEqual(cards.map((c) => [c.type, c.question, c.correct]), [['flashcard', 'Hub', 'Repeats frames'], ['flashcard', 'Switch', 'Forwards by MAC']]);
  }
});

test('JSON array, {cards: []} wrapper and a single object all work', () => {
  const card = { question: 'cardi/o', type: 'word part', answers: ['heart', 'lung'], correct: 'heart' };
  for (const src of [[card], { cards: [card] }, card]) {
    const { cards, errors } = parseImport(JSON.stringify(src));
    assert.deepEqual(errors, []);
    assert.equal(cards[0].type, 'word');
  }
});

test('numeric JSON answers and letter answers are understood', () => {
  const { cards } = parseImport(JSON.stringify([{ question: 'q1', answers: [22, 23], correct: 23 }, { question: 'q2', answers: ['x', 'y', 'z'], correct: 'B' }]));
  assert.deepEqual(cards.map((c) => c.correct), ['23', 'y']);
});

test('good rows import even when others are bad, with a reason for each', () => {
  const { cards, errors } = parseImport(JSON.stringify([
    { question: 'ok', correct: 'yes' },
    { question: 'bad', answers: ['a1', 'b1'], correct: 'c1' },
    { correct: 'no question' },
    { question: 'odd', type: 'banana', correct: 'x' },
    null,
    { question: 'lonely', type: 'mcq', correct: 'x' },
  ]));
  assert.equal(cards.length, 1);
  assert.equal(errors.length, 5);
  assert.match(errors[0], /Card 2: correct answer “c1” is not one of the answers/);
});

test('broken JSON, empty input and headerless wide CSV explain themselves', () => {
  assert.match(parseImport('[{"question":}]').errors[0], /JSON/);
  assert.match(parseImport('   ').errors[0], /Paste/);
  assert.match(parseImport('a,b,c,d,e').errors[0], /header row/);
});

test('the other question formats import too, and bad ones say why', () => {
  const { cards, errors } = parseImport(JSON.stringify([
    { type: 'fill in the blank', question: 'Half of 5?', correct: 2.5 },
    { type: 'select all', question: 'Vowels?', answers: ['a1', 'e1', 'b1'], correct: 'a1|e1' },
    { type: 'order', question: 'Count', answers: 'one|two|three' },
    { type: 'reading', passage: 'It rained.', question: 'Weather?', answers: ['Wet', 'Dry'], correct: 'Wet' },
    { type: 'number', question: 'bad', correct: 'lots' },
    { type: 'multi', question: 'bad', answers: ['a1', 'b1', 'c1'], correct: 'a1|z1' },
    { type: 'reading', question: 'bad', answers: ['Wet', 'Dry'], correct: 'Wet' },
  ]));
  assert.deepEqual(cards.map((c) => [c.type, c.correct]), [['number', '2.5'], ['multi', ['a1', 'e1']], ['order', ['one', 'two', 'three']], ['passage', 'Wet']]);
  assert.equal(cards[3].passage, 'It rained.');
  assert.equal(errors.length, 3);
  for (const c of cards) assert.ok(isRight(c, c.correct), c.type);
});

test('numbers can be typed the way people write them', () => {
  for (const [typed, value] of [['1,250', 1250], ['$40.32', 40.32], ['.5', 0.5], ['45%', 45], ['70 kg', 70], ['50.24 cm2', 50.24], [' 7 ', 7], ['−5', -5]]) assert.equal(toNumber(typed), value, typed);
  for (const typed of ['', 'seven', '3/4', '1.2.3', '-']) assert.ok(Number.isNaN(toNumber(typed)), typed);
  assert.ok(!isRight({ type: 'number', correct: '0.45' }, '45%'));
});

test('re-importing the same card keeps its id', () => {
  const once = parseImport('Hub,Repeats frames').cards[0];
  const twice = parseImport('Hub,Repeats every frame').cards[0];
  assert.equal(once.id, twice.id);
});

test('typed meanings forgive case, hyphens and small typos but not wrong words', () => {
  const hips = { correct: 'Host-based Intrusion Prevention System' };
  assert.ok(isMatch('host based intrusion prevention system', hips));
  assert.ok(isMatch('Host-based Intrusion Prevension System', hips));
  assert.ok(!isMatch('Host-based Intrusion Detection System', hips));
  assert.ok(!isMatch('Network-based Intrusion Prevention System', hips));
  assert.ok(!isMatch('', hips));
  assert.ok(!isMatch('Recovery Point Objective', { correct: 'Recovery Time Objective' }));
  assert.ok(isMatch('mean time to recover', { correct: 'Mean Time to Repair', accept: ['Mean Time to Recover'] }));
  assert.ok(isMatch('confidentiality integrity availability', { correct: 'Confidentiality, Integrity, and Availability' }));
});
