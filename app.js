import { decks, sourceFor } from "./vocabulary.js";
import { lookup, missedWords, rate, restore, startRound } from "./training.js";

const el = id => document.getElementById(id);
const storageKey = "latein-lernen:v1";
let state;
try {
  state = restore(localStorage.getItem(storageKey));
} catch {
  state = restore(null);
  el("storage-warning").hidden = false;
}

const currentDeck = () => decks.find(d => d.id === state.active);
const currentRound = () => state.rounds[state.active] || startRound(state);

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    el("storage-warning").hidden = false;
  }
}

function selectDeck(id) {
  state.active = id;
  updateView();
}

el("deck-picker").addEventListener("change", event => selectDeck(event.target.value));

const icons = { all: "≡", two: "II", three: "III", review: "↻" };
for (const deck of decks) {
  const option = new Option(deck.title, deck.id);
  el("deck-picker").add(option);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "deck";
  button.dataset.deck = deck.id;
  const tile = document.createElement("span");
  tile.className = "tile";
  tile.setAttribute("aria-hidden", "true");
  tile.textContent = icons[deck.id];
  const label = document.createElement("span");
  const title = document.createElement("b");
  title.textContent = deck.title;
  const count = document.createElement("small");
  count.textContent = deck.cards.length + " Vokabeln";
  label.append(title, count);
  button.append(tile, label);
  button.addEventListener("click", () => selectDeck(deck.id));
  el("decks").append(button);
}

function render() {
  const deck = currentDeck();
  const r = currentRound();
  const answered = r.answers.length;
  const done = answered === r.cards.length;
  const missed = missedWords(r);
  const hits = answered - missed.length;
  el("score").textContent = state.points;
  el("round-label").textContent = r.retry ? deck.title + " · Nachholen" : deck.title;
  el("deck-picker").value = deck.id;
  const stage = r.retry ? "Nachholen" : "Karte";
  el("position").textContent = done ? "Runde beendet" : stage + " " + (answered + 1) + " von " + r.cards.length;
  el("progress").style.width = (100 * answered / r.cards.length) + "%";
  for (const button of el("decks").children) button.setAttribute("aria-pressed", button.dataset.deck === state.active);
  el("play").hidden = done;
  el("summary").hidden = !done;
  if (done) {
    el("result").textContent = hits + " von " + r.cards.length + (r.cards.length === 1 ? " Karte gewusst." : " Karten gewusst.");
    el("points-earned").textContent = "+" + hits * (r.retry ? 5 : 10) + " Punkte in dieser Runde";
    el("retry").hidden = !missed.length;
    el("retry").textContent = missed.length === 1 ? "1 Karte nachholen" : missed.length + " Karten nachholen";
    el("next").className = missed.length ? "secondary" : "primary";
    return;
  }
  const word = lookup(r.cards[answered]);
  const source = sourceFor(word, state.active);
  const back = r.revealed;
  el("card").classList.toggle("back", back);
  el("face").textContent = back ? "Deutsch" : "Latein";
  el("source").textContent = "Lektion " + source.lesson + " · S. " + source.page;
  el("prompt").textContent = back ? word.german : word.latin;
  el("prompt").lang = back ? "de" : "la";
  el("detail").textContent = back ? word.latin : source.hint;
  el("detail").lang = back ? "la" : "de";
  el("flip").hidden = back;
  el("grading").hidden = !back;
  el("right").textContent = hits;
  el("wrong").textContent = missed.length;
  el("reward").textContent = r.retry ? "+5" : "+10";
}

function focusCard() {
  (el("summary").hidden ? el("prompt") : el("summary-title")).focus({ preventScroll: true });
}

function updateView(message = "") {
  render();
  save();
  el("announcement").textContent = message;
  focusCard();
}

el("flip").addEventListener("click", () => {
  currentRound().revealed = true;
  updateView();
});
for (const [id, known] of [["hit", true], ["miss", false]]) {
  el(id).addEventListener("click", () => {
    const value = currentRound().retry ? 5 : 10;
    rate(state, known);
    updateView(known ? value + " Punkte erhalten." : "Zum Nachholen vorgemerkt.");
  });
}
el("next").addEventListener("click", () => {
  startRound(state);
  updateView();
});
el("retry").addEventListener("click", () => {
  const missed = missedWords(currentRound());
  if (!missed.length) return;
  startRound(state, missed);
  updateView();
});

const normalize = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("de");
function listWords() {
  const deck = currentDeck();
  const query = normalize(el("query").value.trim());
  const matches = deck.cards.filter(w => normalize(w.latin + " " + w.german).includes(query))
    .sort((a, b) => a.latin.localeCompare(b.latin, "de"));
  el("list-info").textContent = deck.title + " · " + matches.length + (matches.length === 1 ? " Eintrag" : " Einträge");
  el("entries").replaceChildren();
  for (const word of matches) {
    const row = document.createElement("div");
    row.className = "entry";
    const latin = document.createElement("b");
    latin.lang = "la";
    latin.textContent = word.latin;
    const german = document.createElement("span");
    german.textContent = word.german;
    row.append(latin, german);
    el("entries").append(row);
  }
}
el("open-list").addEventListener("click", () => {
  el("query").value = "";
  listWords();
  el("word-list").showModal();
});
el("close-list").addEventListener("click", () => el("word-list").close());
el("query").addEventListener("input", listWords);
window.addEventListener("storage", event => {
  if (event.key !== storageKey) return;
  state = restore(event.newValue);
  render();
  if (el("word-list").open) listWords();
});
render();
save();
