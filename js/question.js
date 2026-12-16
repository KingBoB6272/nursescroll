// The parts of a question that the feed and the practice test share: what it asks
// (with any passage, table or chart) and the controls for the less common formats.
import { el } from './dom.js';

const HOW = { multi: 'Select all that apply', order: 'Tap them in order' };

export function askCard(card) {
  if (card.type === 'word') {
    return el('div', { class: 'ask' },
      el('p', { class: `big-word${card.question.length > 6 ? ' long' : ''}` }, card.question),
      el('p', { class: 'prompt' }, 'What does this word part mean?'));
  }
  return el('div', { class: 'ask' },
    material(card),
    el('h2', { class: 'question' }, card.question),
    HOW[card.type] && el('p', { class: 'prompt' }, HOW[card.type]));
}

// What the question is about, if it comes with something to read.
export const material = (card) => [
  card.passage && el('p', { class: 'passage' }, card.passage),
  card.table && dataTable(card.table),
  card.bars && barChart(card.bars),
];

// table: [[heading, ...], [cell, ...], ...]
function dataTable([head, ...rows]) {
  return el('table', { class: 'data' },
    el('thead', {}, el('tr', {}, head.map((h) => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c) => el('td', {}, c))))));
}

// bars: {title, rows: [[label, number], ...]}
function barChart({ title, rows }) {
  const top = Math.max(...rows.map(([, n]) => n));
  return el('div', { class: 'chart', role: 'img', 'aria-label': `${title}: ${rows.map(([l, n]) => `${l} ${n}`).join(', ')}` },
    el('p', { class: 'chart-title' }, title),
    rows.map(([label, n]) => el('div', { class: 'chart-row' },
      el('span', {}, label),
      el('span', { class: 'chart-track' }, el('span', { class: 'chart-bar', style: `width:${(n / top) * 100}%` })),
      el('b', {}, String(n)))));
}

// "Select all that apply" and "put in order": tap to add, tap again to take it back.
// `picked` is updated in place, so the caller can keep a half-finished answer.
export function pickSeveral({ card, order, picked, label, onSubmit }) {
  const ordered = card.type === 'order';
  const submit = el('button', { type: 'button', class: 'btn submit', onclick: () => onSubmit([...picked]) }, label);
  const buttons = order.map((answer) => el('button', {
    type: 'button', class: 'option', onclick: () => {
      const at = picked.indexOf(answer);
      if (at < 0) picked.push(answer); else picked.splice(at, 1);
      draw();
    },
  }, el('span', { class: 'box', 'aria-hidden': 'true' }), el('span', {}, answer)));
  function draw() {
    buttons.forEach((button, i) => {
      const at = picked.indexOf(order[i]);
      button.setAttribute('aria-pressed', String(at >= 0));
      button.setAttribute('aria-label', ordered && at >= 0 ? `${at + 1}: ${order[i]}` : order[i]);
      button.firstChild.textContent = at < 0 ? '' : ordered ? at + 1 : '✓';
    });
    submit.disabled = ordered ? picked.length < order.length : !picked.length;
  }
  draw();
  return { options: el('div', { class: `options several ${card.type}`, role: 'group', 'aria-label': 'Answers' }, buttons), submit };
}

// The same options after answering: what was right, what you missed, where each one belonged.
export function markedSeveral(card, order, picked) {
  const row = (answer, state, box, mark) => el('button', { type: 'button', class: `option ${state}`, disabled: true },
    el('span', { class: 'box', 'aria-hidden': 'true' }, box), el('span', {}, answer), mark && el('span', { class: 'mark' }, mark));
  const rows = card.type === 'order'
    ? card.correct.map((a, i) => (picked[i] === a ? row(a, 'right', i + 1, '✓') : row(a, 'wrong', i + 1, `You: ${picked.indexOf(a) + 1}`)))
    : order.map((a) => {
      const was = picked.includes(a);
      if (card.correct.includes(a)) return row(a, was ? 'right' : 'right overlooked', was ? '✓' : '', was ? '✓' : 'Missed');
      return was ? row(a, 'wrong', '✕', '✕') : row(a, 'dim', '');
    });
  return el('div', { class: `options several ${card.type}`, role: 'group', 'aria-label': 'Answers' }, rows);
}

export function typeForm({ card, value = '', label, onSubmit }) {
  const number = card.type === 'number';
  const input = el('input', {
    type: 'text', value, 'aria-label': number ? 'Your answer' : `What does ${card.question} mean?`, placeholder: number ? 'Type a number' : 'Type the meaning',
    ...(number && { inputmode: 'decimal' }),
    autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done',
  });
  return el('form', {
    class: 'type-form', onsubmit: (e) => {
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) return input.focus();
      input.blur();
      onSubmit(typed);
    },
  }, input, el('button', { class: 'btn', type: 'submit' }, label));
}
