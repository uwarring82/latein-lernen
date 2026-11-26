import test from "node:test";
import assert from "node:assert/strict";
import { decks, normalize, sourceFor, words } from "./vocabulary.js";
import { lookup, missedWords, newState, rate, restore, startRound, track, secureCount, undoRating, resetDeck } from "./training.js";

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
  assert.equal(Object.keys(track(s).stats).length, 76);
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
  track(invalid).rounds.all.cards[0] = "unbekannt";
  assert.equal(track(restore(JSON.stringify(invalid))).rounds.all, undefined);
});

function grade(state, round, known) {
  round.revealed = true;
  return rate(state, known);
}

test("Übersprungene und nachgeholte Fehlkarten kommen in der nächsten regulären Runde", () => {
  for (const retry of [false, true]) {
    const s = newState();
    s.active = "two";
    const r = startRound(s);
    const weak = r.cards[0];
    for (const w of r.cards) grade(s, r, w !== weak);
    if (retry) grade(s, startRound(s, [weak]), true);
    assert.equal(track(s).stats[weak].seen, 1);
    assert.equal(track(s).stats[weak].box, 1);
    assert.ok(startRound(s).cards.includes(weak));
  }
});

test("Viele Fehlkarten werden fair verteilt, neue Wörter bekommen weiter Plätze", () => {
  const s = newState();
  s.active = "two";
  const deck = decks.find(d => d.id === s.active);
  const weak = deck.cards.slice(0, 14).map(w => w.latin);
  for (const word of weak) track(s).stats[word] = { seen: 1, box: 1, last: 0 };
  const tested = new Set();
  for (let i = 0; i < 2; i++) {
    const r = startRound(s);
    assert.equal(r.cards.filter(w => weak.includes(w)).length, 7);
    for (const word of r.cards) {
      if (weak.includes(word)) tested.add(word);
      grade(s, r, !weak.includes(word));
    }
  }
  assert.equal(tested.size, 14);
});

test("Sicher nach zwei regulären Treffern; Richtung separat; Rückgängig korrigiert Punkte und Fach", () => {
  const s = newState();
  const t = track(s);
  const word = "adiuvāre";
  for (let i = 0; i < 2; i++) {
    const r = t.rounds.all = { cards: [word], answers: [], retry: false, revealed: true };
    const before = structuredClone(s);
    const action = rate(s, true);
    assert.equal(undoRating(s, action), true);
    assert.deepEqual(s, before);
    grade(s, r, true);
  }
  assert.equal(s.points, 20);
  assert.equal(secureCount(s, decks[0]), 1);
  s.direction = "de-la";
  assert.equal(secureCount(s, decks[0]), 0);
  const reverse = startRound(s);
  grade(s, reverse, false);
  s.direction = "la-de";
  assert.equal(secureCount(s, decks[0]), 1);
  const r = t.rounds.all = { cards: [word], answers: [], retry: false, revealed: true };
  grade(s, r, false);
  assert.equal(secureCount(s, decks[0]), 0);
});

test("v1-Migration übernimmt Punkte, Zähler, Fehlwörter und geöffnete Runden", () => {
  const old = { version:1, active:"two", points:75, seen:{ad:4, forum:1},
    rounds:{two:{cards:["ad","forum"], answers:[false], retry:false, revealed:true, extra:"ignore"}} };
  const migrated = restore(JSON.stringify(old));
  assert.equal(migrated.version, 2); assert.equal(migrated.points, 75);
  assert.equal(migrated.active, "two");
  assert.deepEqual(track(migrated).stats.ad, { seen:4, box:1, last:0 });
  assert.equal(track(migrated).stats.forum.box, 0);
  assert.deepEqual(track(migrated).rounds.two, { cards:["ad","forum"], answers:[false], retry:false, revealed:true });
  assert.deepEqual(restore(JSON.stringify(migrated)), migrated);
});

test("Stapel zurücksetzen beachtet überlappende Wörter in beiden Richtungen", () => {
  const s = newState();
  for (const dir of ["la-de","de-la"]) {
    s.direction=dir;
    const t=track(s);
    for (const w of ["itaque","volō"]) t.stats[w]={seen:2,box:3,last:2};
    t.rounds.review={cards:["itaque"],answers:[],revealed:true,retry:false};
    t.rounds.three={cards:["volō"],answers:[],revealed:true,retry:false};
  }
  s.points=50;
  resetDeck(s, decks.find(d=>d.id==="two"));
  assert.equal(s.points,50);
  for (const t of Object.values(s.tracks)) {
    assert.equal(t.stats.itaque,undefined); assert.ok(t.stats.volō);
    assert.equal(t.rounds.review,undefined); assert.ok(t.rounds.three);
  }
});

test("Vokabeln haben Quellen, klare Bedeutungen und durchsuchbare Längenzeichen", () => {
  for (const w of words) {
    assert.ok(w.german.trim()); assert.ok(w.latin.trim()); assert.ok(w.sources.length);
    for (const source of w.sources) {
      assert.ok(Number.isInteger(source.lesson) && Number.isInteger(source.page));
      assert.ok(["learn","review"].includes(source.kind));
    }
  }
  assert.deepEqual(words.filter(w=>normalize(w.latin).includes(normalize("properare"))).map(w=>w.latin),["properāre"]);
});
