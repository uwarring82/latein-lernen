import { decks } from "./vocabulary.js?v=3";

export const roundSize = 10;
const deckById = new Map(decks.map(deck => [deck.id, deck]));
const byLatin = new Map(decks[0].cards.map(word => [word.latin, word]));
export const lookup = latin => byLatin.get(latin);
const whole = n => Number.isSafeInteger(n) && n >= 0;
const directions = ["la-de", "de-la"];
const emptyTrack = () => ({ stats: {}, rounds: {}, clock: 0 });

export function newState() {
  return { version: 2, active: "all", direction: "la-de", points: 0,
    tracks: { "la-de": emptyTrack(), "de-la": emptyTrack() } };
}
export const track = state => state.tracks[state.direction];

function restoreRounds(rounds, target) {
  for (const [id, r] of Object.entries(rounds || {})) {
    const deck = deckById.get(id);
    if (!deck || !r || !Array.isArray(r.cards) || !r.cards.length || r.cards.length > roundSize) continue;
    if (new Set(r.cards).size !== r.cards.length || !r.cards.every(w => deck.cards.includes(byLatin.get(w)))) continue;
    if (!Array.isArray(r.answers) || r.answers.length > r.cards.length || !r.answers.every(a => typeof a === "boolean")) continue;
    if (typeof r.retry !== "boolean" || typeof r.revealed !== "boolean") continue;
    target.rounds[id] = { cards: r.cards, answers: r.answers, retry: r.retry, revealed: r.revealed };
  }
}
const blankStats = () => ({ seen: 0, box: 0, last: 0 });

export function restore(raw) {
  const state = newState();
  try {
    const old = JSON.parse(raw);
    if (!old || ![1, 2].includes(old.version) || !deckById.has(old.active) || !whole(old.points)) return state;
    state.active = old.active;
    state.points = old.points;
    if (old.version === 1) {
      const t = track(state);
      restoreRounds(old.rounds, t);
      for (const [word, seen] of Object.entries(old.seen || {})) {
        if (byLatin.has(word) && whole(seen)) t.stats[word] = { ...blankStats(), seen };
      }
      // A v1 count includes retries and cannot establish mastery.
      for (const r of Object.values(t.rounds)) {
        for (const word of missedWords(r)) (t.stats[word] ??= blankStats()).box = 1;
      }
    } else {
      if (directions.includes(old.direction)) state.direction = old.direction;
      for (const direction of directions) {
        const src = old.tracks?.[direction];
        const t = state.tracks[direction];
        if (!src) continue;
        t.clock = whole(src.clock) ? src.clock : 0;
        restoreRounds(src.rounds, t);
        for (const [word, record] of Object.entries(src.stats || {})) {
          if (!byLatin.has(word) || !record) continue;
          const { seen, box, last } = record;
          if (whole(seen) && [0, 1, 2, 3].includes(box) && whole(last)) {
            t.stats[word] = { seen, box, last };
            t.clock = Math.max(t.clock, last);
          }
        }
      }
    }
    return state;
  } catch {
    return newState();
  }
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function pickCards(s) {
  const stats = track(s).stats;
  const candidates = shuffle(deckById.get(s.active).cards.map(w => w.latin));
  const weak = candidates.filter(w => stats[w]?.box === 1).sort((a, b) => stats[a].last - stats[b].last);
  const rest = candidates.filter(w => stats[w]?.box !== 1);
  const weight = w => (stats[w]?.seen || 0) * (stats[w]?.box === 3 ? 2 : 1);
  rest.sort((a, b) => weight(a) - weight(b));
  // Leave up to three seats for new or other words even in a difficult round.
  const n = Math.min(weak.length, roundSize - Math.min(3, rest.length));
  return shuffle([...weak.slice(0, n), ...rest.slice(0, roundSize - n)]);
}

export function startRound(s, missed) {
  const cards = missed ? shuffle([...missed]) : pickCards(s);
  return track(s).rounds[s.active] = { cards, answers: [], revealed: false, retry: Boolean(missed) };
}

export function rate(s, known) {
  const t = track(s);
  const r = t.rounds[s.active];
  const word = r?.cards[r.answers.length];
  if (!word || !r.revealed || typeof known !== "boolean") return null;
  const before = t.stats[word];
  const record = { ...(before || blankStats()) };
  const points = known ? (r.retry ? 5 : 10) : 0;
  const undo = { r, word, index: r.answers.length, before, points, clock: t.clock };
  if (!r.retry) {
    record.last = ++t.clock;
    record.seen++;
    record.box = known ? (record.box >= 2 ? 3 : 2) : 1;
  } else if (!known) record.box = 1;
  t.stats[word] = record;
  r.answers.push(known);
  r.revealed = false;
  s.points += points;
  return undo;
}

export function undoRating(s, action) {
  const t = track(s);
  const r = t.rounds[s.active];
  if (!action || r !== action.r || r.answers.length !== action.index + 1) return false;
  if (action.before) t.stats[action.word] = action.before;
  else delete t.stats[action.word];
  t.clock = action.clock;
  s.points -= action.points;
  r.answers.pop();
  r.revealed = true;
  return true;
}

export function missedWords(r) {
  return r.cards.filter((_, i) => r.answers[i] === false);
}

export function secureCount(s, deck) {
  return deck.cards.filter(w => track(s).stats[w.latin]?.box === 3).length;
}

export function resetDeck(s, deck) {
  const words = new Set(deck.cards.map(w => w.latin));
  for (const t of Object.values(s.tracks)) {
    for (const word of words) delete t.stats[word];
    for (const [id, r] of Object.entries(t.rounds)) {
      if (r.cards.some(w => words.has(w))) delete t.rounds[id];
    }
  }
}
