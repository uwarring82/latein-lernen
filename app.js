import { decks, normalize, sourceFor } from "./vocabulary.js?v=3";
import { lookup, missedWords, newState, rate, resetDeck, restore, secureCount, startRound, track, undoRating } from "./training.js?v=3";
import { sceneFor } from "./scenes.js?v=3";

const el = id => document.getElementById(id);
const storageKey = "latein-lernen:v2";
const oldKey = "latein-lernen:v1";
let state = newState();
let lastRating;
try {
  state = restore(localStorage.getItem(storageKey) ?? localStorage.getItem(oldKey));
} catch {
  el("storage-warning").hidden = false;
}
const currentDeck = () => decks.find(d => d.id === state.active);
const currentRound = () => track(state).rounds[state.active] || startRound(state);
const currentWord = () => {
  const r = currentRound();
  return lookup(r.cards[r.answers.length]);
};

function save(retireOldState = false) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    if (retireOldState) localStorage.removeItem(oldKey);
  } catch {
    el("storage-warning").hidden = false;
  }
}

function selectDeck(id) {
  if (id !== state.active) lastRating = null;
  state.active = id;
  updateView();
}
el("deck-picker").addEventListener("change", event => selectDeck(event.target.value));
for (const deck of decks) {
  el("deck-picker").add(new Option(deck.title, deck.id));
  const button = document.createElement("button");
  button.type = "button";
  button.className = "deck";
  button.dataset.deck = deck.id;
  if (deck.color) button.style.setProperty("--tile", deck.color);
  const tile = document.createElement("span");
  tile.className = "tile";
  tile.setAttribute("aria-hidden", "true");
  tile.textContent = deck.icon;
  const label = document.createElement("span");
  const title = document.createElement("b");
  title.textContent = deck.title;
  label.append(title, document.createElement("small"));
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
  const reverse = state.direction === "de-la";
  el("score").textContent = state.points;
  el("round-label").textContent = r.retry ? deck.title + " · Nachholen" : deck.title;
  el("deck-picker").value = deck.id;
  el("direction").value = state.direction;
  el("instruction").textContent = reverse ? "Nenne das lateinische Wort. Dreh dann die Karte um." : "Nenne die deutsche Bedeutung. Dreh dann die Karte um.";
  el("reset-deck").textContent = "Stapel „" + deck.title + "“ zurücksetzen";
  el("mastery").textContent = (reverse ? "Deutsch → Latein" : "Latein → Deutsch") + " · " + secureCount(state, deck) + " von " + deck.cards.length + " Wörtern sicher";
  const stage = r.retry ? "Nachholen" : "Karte";
  el("position").textContent = done ? "Runde beendet" : stage + " " + (answered + 1) + " von " + r.cards.length;
  el("progress").style.width = (100 * answered / r.cards.length) + "%";
  for (const button of el("decks").children) {
    const item = decks.find(d => d.id === button.dataset.deck);
    button.setAttribute("aria-pressed", item.id === state.active);
    button.querySelector("small").textContent = secureCount(state, item) + " von " + item.cards.length + " sicher";
  }
  el("undo").disabled = !lastRating || lastRating.r !== r;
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
  const word = currentWord();
  const source = sourceFor(word, state.active);
  const back = r.revealed;
  const latinSide = reverse === back;
  const scene = back && sceneFor(word.latin);
  el("card").classList.toggle("back", back);
  el("card").classList.toggle("german-side", !latinSide);
  el("face").textContent = latinSide ? "Latein" : "Deutsch";
  el("source").textContent = "Lektion " + source.lesson + " · S. " + source.page;
  el("source").hidden = Boolean(scene);
  el("card-scene").hidden = !scene;
  el("prompt").textContent = latinSide ? word.latin : word.german;
  el("prompt").lang = latinSide ? "la" : "de";
  el("detail").textContent = back ? (reverse ? word.german : word.latin) : (reverse ? "" : source.hint);
  el("detail").lang = back && !reverse ? "la" : "de";
  el("flip").hidden = back;
  el("grading").hidden = !back;
  el("right").textContent = hits;
  el("wrong").textContent = missed.length;
  el("reward").textContent = r.retry ? "+5" : "+10";
}

function updateView(message = "", retireOldState = false) {
  render();
  save(retireOldState);
  el("announcement").textContent = message;
  if (!document.querySelector("dialog[open]")) {
    (el("summary").hidden ? el("prompt") : el("summary-title")).focus({ preventScroll: true });
  }
}

el("flip").addEventListener("click", () => {
  currentRound().revealed = true;
  updateView();
});
for (const [id, known] of [["hit", true], ["miss", false]]) {
  el(id).addEventListener("click", () => {
    const action = rate(state, known);
    if (!action) return;
    lastRating = action;
    updateView(known ? action.points + " Punkte erhalten." : "Zum Wiederholen vorgemerkt.");
  });
}
el("undo").addEventListener("click", () => {
  if (!undoRating(state, lastRating)) return;
  lastRating = null;
  updateView("Letzte Bewertung zurückgenommen.");
});
for (const id of ["next", "retry"]) {
  el(id).addEventListener("click", () => {
    const r = currentRound();
    if (r.answers.length !== r.cards.length) return;
    const missed = missedWords(r);
    if (id === "retry" && !missed.length) return;
    lastRating = null;
    startRound(state, id === "retry" ? missed : undefined);
    updateView();
  });
}

document.addEventListener("keydown", event => {
  if (event.repeat || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (document.querySelector("dialog[open]") || event.target.closest("input, select, textarea, [contenteditable=true]")) return;
  const r = currentRound();
  if (r.answers.length === r.cards.length) return;
  let button;
  if (!r.revealed && event.key === " " && !event.target.closest("button,a,summary")) button = "flip";
  if (r.revealed && ["1", "ArrowLeft"].includes(event.key)) button = "miss";
  if (r.revealed && ["2", "ArrowRight"].includes(event.key)) button = "hit";
  if (button) {
    event.preventDefault();
    el(button).click();
  }
});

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

function showScene(scene) {
  if (!scene) return;
  el("scene-title").textContent = scene.title;
  el("scene-img").src = scene.image;
  el("scene-img").alt = scene.alt;
  el("scene-examples").replaceChildren();
  for (const [latin, german] of scene.examples) {
    const term = document.createElement("dt");
    term.lang = "la";
    term.textContent = latin;
    const meaning = document.createElement("dd");
    meaning.textContent = german;
    el("scene-examples").append(term, meaning);
  }
  el("scene-dialog").showModal();
}
const scenes = new Map();
for (const word of decks[0].cards) {
  const scene = sceneFor(word.latin);
  if (scene) scenes.set(scene.image, scene);
}
for (const scene of scenes.values()) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary";
  button.textContent = scene.title;
  button.onclick = () => showScene(scene);
  el("scene-links").append(button);
}

el("card-scene").onclick = () => showScene(sceneFor(currentWord().latin));
el("close-scene").onclick = () => el("scene-dialog").close();
el("open-list").onclick = () => {
  el("query").value = "";
  el("scene-library").open = false;
  listWords();
  el("word-list").showModal();
};
el("close-list").onclick = () => el("word-list").close();
el("query").addEventListener("input", listWords);
el("open-options").onclick = () => el("options").showModal();
el("close-options").onclick = () => el("options").close();
el("direction").onchange = event => {
  state.direction = event.target.value;
  lastRating = null;
  el("options").close();
  updateView();
};

let resetTarget;
for (const [id, all] of [["reset-deck", false], ["reset-all", true]]) {
  el(id).onclick = () => {
    resetTarget = all ? "everything" : state.active;
    el("reset-info").textContent = all
      ? "Alle Lernfächer, angefangenen Runden und Punkte auf diesem Gerät werden gelöscht."
      : "Die Wörter aus „" + currentDeck().title + "“ beginnen in beiden Richtungen neu, auch in überlappenden Stapeln. Betroffene Runden enden. Deine Punkte bleiben erhalten.";
    el("confirm-reset").showModal();
  };
}
el("cancel-reset").onclick = () => el("confirm-reset").close();
el("confirm-action").onclick = () => {
  if (resetTarget === "everything") state = newState();
  else resetDeck(state, decks.find(d => d.id === resetTarget));
  lastRating = null;
  el("confirm-reset").close();
  el("options").close();
  updateView("Lernstand zurückgesetzt.", resetTarget === "everything");
};

window.addEventListener("storage", event => {
  if (event.key !== storageKey) return;
  state = restore(event.newValue);
  lastRating = null;
  render();
  if (el("word-list").open) listWords();
});
render();
save(true);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      el("offline-status").textContent = "Für die Offline-Nutzung auf diesem Gerät gespeichert.";
      el("offline-status").hidden = false;
    }).catch(() => {});
}
