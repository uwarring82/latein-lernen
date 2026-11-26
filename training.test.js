import test from "node:test";
import assert from "node:assert/strict";
import { decks, sourceFor } from "./vocabulary.js";
import { lookup, missedWords, newState, rate, restore, startRound } from "./training.js";

test("Stapel enthalten alle Lern- und Wiederholungswörter der vier Seiten", () => {
  assert.deepEqual(decks.map(d => d.cards.length), [76, 31, 34, 13]);
  const words = decks[0].cards;
  assert.equal(new Set(words.map(w => w.latin)).size, words.length);
  const sources = words.flatMap(w => w.sources);
  assert.deepEqual([14, 15, 20, 21].map(page => sources.filter(s => s.page === page && s.kind === "learn").length), [15, 16, 17, 17]);
  assert.deepEqual([14, 20].map(page => sources.filter(s => s.page === page && s.kind === "review").length), [8, 8]);
  assert.equal(sourceFor(lookup("exspectāre"), "review").hint, "exspectō");
  assert.equal(sourceFor(lookup("exspectāre"), "all").hint, "exspectat");
});

test("Punkte gibt es erst nach dem Aufdecken, Nachholen bringt einmal fünf Punkte", () => {
  const s = newState();
  const round = startRound(s);
  rate(s, true);
  assert.equal(s.points, 0);
  for (let i = 0; i < 10; i++) {
    round.revealed = true;
    rate(s, i !== 4);
    rate(s, true);
  }
  assert.equal(s.points, 90);
  const retry = startRound(s, missedWords(round));
  assert.deepEqual(retry.cards, [round.cards[4]]);
  retry.revealed = true;
  rate(s, true);
  assert.equal(s.points, 95);
});

test("Alle 76 Wörter erscheinen vor dem Ende der achten Zehnerrunde", () => {
  const s = newState();
  for (let i = 0; i < 8; i++) {
    const r = startRound(s);
    assert.equal(new Set(r.cards).size, 10);
    for (const _ of r.cards) { r.revealed = true; rate(s, true); }
  }
  assert.equal(Object.keys(s.seen).length, 76);
});

test("Stapel, offene Karte und Punktestand lassen sich fortsetzen", () => {
  const s = newState();
  const r = startRound(s);
  r.revealed = true;
  rate(s, true);
  r.revealed = true;
  s.active = "two";
  startRound(s);
  assert.deepEqual(restore(JSON.stringify(s)), s);
  assert.deepEqual(restore("kaputt"), newState());
  const invalid = structuredClone(s);
  invalid.rounds.all.cards[0] = "unbekannt";
  assert.equal(restore(JSON.stringify(invalid)).rounds.all, undefined);
});
