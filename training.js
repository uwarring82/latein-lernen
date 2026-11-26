import { decks } from "./vocabulary.js";

export const roundSize = 10;
const deckById = new Map(decks.map(deck => [deck.id, deck]));
const byLatin = new Map(decks[0].cards.map(word => [word.latin, word]));
export const lookup = latin => byLatin.get(latin);
const whole = n => Number.isSafeInteger(n) && n >= 0;

export function newState() {
  return { version: 1, active: "all", points: 0, seen: {}, rounds: {} };
}

export function restore(raw) {
  const empty = newState();
  try {
    const s = JSON.parse(raw);
    if (!s || s.version !== 1 || !deckById.has(s.active) || !whole(s.points)) return empty;
    const saved = { ...empty, active: s.active, points: s.points };
    for (const [word, count] of Object.entries(s.seen || {})) {
      if (byLatin.has(word) && whole(count)) saved.seen[word] = count;
    }
    for (const [id, r] of Object.entries(s.rounds || {})) {
      const deck = deckById.get(id);
      if (!deck || !r || !Array.isArray(r.cards) || !r.cards.length || r.cards.length > roundSize) continue;
      if (new Set(r.cards).size !== r.cards.length || !r.cards.every(w => deck.cards.includes(byLatin.get(w)))) continue;
      if (!Array.isArray(r.answers) || r.answers.length > r.cards.length || !r.answers.every(a => typeof a === "boolean")) continue;
      if (typeof r.retry !== "boolean" || typeof r.revealed !== "boolean") continue;
      saved.rounds[id] = r;
    }
    return saved;
  } catch {
    return empty;
  }
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function startRound(s, missed) {
  const candidates = missed ? shuffle([...missed]) : shuffle(deckById.get(s.active).cards.map(w => w.latin));
  if (!missed) candidates.sort((a, b) => (s.seen[a] || 0) - (s.seen[b] || 0));
  s.rounds[s.active] = { cards: candidates.slice(0, roundSize), answers: [], revealed: false, retry: Boolean(missed) };
  return s.rounds[s.active];
}

export function rate(s, known) {
  const r = s.rounds[s.active];
  const word = r.cards[r.answers.length];
  if (!word || !r.revealed) return;
  r.answers.push(known);
  r.revealed = false;
  s.seen[word] = (s.seen[word] || 0) + 1;
  if (known) s.points += r.retry ? 5 : 10;
}

export function missedWords(r) {
  return r.cards.filter((_, i) => r.answers[i] === false);
}
