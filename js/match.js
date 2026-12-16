// Decides whether an answer is right, whatever the question format.

// Forgiving comparison for typed meanings.
export function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(and|the|of|a)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function editDistance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

// Small typos pass (about one per 12 letters, at most 2). Different words do not.
export function isMatch(typed, card) {
  const guess = normalize(typed);
  if (!guess) return false;
  return [card.correct, ...(card.accept || [])].some((answer) => {
    const target = normalize(answer);
    const allowed = Math.min(2, Math.floor(target.length / 12));
    return Math.abs(target.length - guess.length) <= allowed && editDistance(guess, target) <= allowed;
  });
}

// "$1,250", "45 mL" and ".5" all read as plain numbers. Anything else, like "3/4", is NaN.
export function toNumber(text) {
  const plain = String(text).trim().replace(/[−–]/g, '-').replace(/^\$|,(?=\d{3})/g, '').replace(/\s*[%°a-z].*$/i, '');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : NaN;
}

// `pick` is what was tapped or typed; '' means "I don't know". As on the real test,
// select-all and ordering questions are all or nothing.
export function isRight(card, pick) {
  const { type, correct } = card;
  if (type === 'number') return Math.abs(toNumber(pick) - toNumber(correct)) < 1e-9;
  if (type === 'order') return pick.length === correct.length && correct.every((a, i) => pick[i] === a);
  if (type === 'multi') return pick.length === correct.length && correct.every((a) => pick.includes(a));
  return pick === correct;
}

export const answerText = (card, answer = card.correct) => (Array.isArray(answer) ? answer.join(card.type === 'order' ? ' → ' : ', ') : answer);
