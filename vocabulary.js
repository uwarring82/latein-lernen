// Pro Zeile: Stichwort | Formen- oder Gebrauchshinweis | deutsche Bedeutungen.
const lists = {
  14: [
    "ad|Präposition mit Akkusativ|zu, bei, nach",
    "properāre|properat|eilen, sich beeilen",
    "forum|forum · n.|das Forum, der Marktplatz",
    "circus|circum · m.|der Zirkus, die Rennbahn",
    "diū|Adverb|lange, lange Zeit",
    "amīcus|amīcum · m.|der Freund",
    "amīca|amīcam · f.|die Freundin",
    "per|Präposition mit Akkusativ|durch",
    "via|viam · f.|der Weg, die Straße",
    "reperīre|reperit|finden, wiederfinden",
    "audīre|audit|hören",
    "itaque||deshalb",
    "iterum|Adverb|wieder, wiederum, zum zweiten Mal",
    "iam|Adverb|schon, bereits, nun",
    "exspectāre|exspectat|warten, erwarten"
  ],
  15: [
    "narrāre|narrat|erzählen",
    "subitō|Adverb|plötzlich",
    "nōn iam|Wendung|nicht mehr",
    "iō!|Ausruf|Hurra! Ha! Ach!",
    "nōs|Akkusativ|uns",
    "adiuvāre|adiuvat · mit Akkusativ|helfen, unterstützen",
    "vocāre|vocat|rufen, nennen",
    "statim|Adverb|sofort, auf der Stelle",
    "aedificium|aedificium · n.|das Gebäude, das Haus",
    "bene|Adverb|gut",
    "taberna|tabernam · f.|das Gasthaus, der Laden, die Werkstatt",
    "senātor|senātōrem · m.|der Senator",
    "ecce!|Ausruf|Schau! Schaut! Sieh da! Seht da!",
    "ante|Präposition mit Akkusativ|vor",
    "semper|Adverb|immer",
    "bēstia|bēstiam · f.|das Tier"
  ],
  20: [
    "egō|betont|ich",
    "parāre|parō|bereiten, vorbereiten, vorhaben, erwerben",
    "tū|betont|du",
    "sedēre|sedeō|sitzen",
    "scīre|sciō|wissen, kennen",
    "aliter|Adverb|anders, sonst",
    "pārēre|pāreō|gehorchen",
    "rēctē|Adverb|richtig, zu Recht",
    "verbum|verbum · n.|das Wort, die Äußerung",
    "certē|Adverb|gewiss, sicherlich",
    "monēre|moneō|mahnen, ermahnen",
    "quīn?|im Hauptsatz|warum nicht?",
    "labōrāre|labōrō|arbeiten, sich anstrengen",
    "quid?|Fragewort|was?",
    "apud|Präposition mit Akkusativ|bei",
    "autem|nachgestellt|aber, andererseits",
    "paulō|Adverb|(um) ein wenig"
  ],
  21: [
    "post|Adverb|dann, später",
    "paulō post|Wendung|wenig später, kurz darauf",
    "salūtāre|salūtō|grüßen, begrüßen",
    "Salvē!|Gruß an eine Person|Sei gegrüßt!",
    "Salvēte!|Gruß an mehrere Personen|Seid gegrüßt!",
    "in|Präposition mit Akkusativ|in … hinein, nach (wohin?), gegen",
    "tum|Adverb|da, dann, damals",
    "intrāre|intrō|betreten, hineingehen",
    "cōnsilium|cōnsilium · n.|die Beratung, der Beschluss, der Plan, der Rat",
    "volō|1. Person Singular|ich will",
    "audēre|audeō|wagen, sich trauen",
    "necāre|necō|töten",
    "servāre|servō|retten, bewahren",
    "quemadmodum?|Fragewort|wie? auf welche Weise?",
    "propter|Präposition mit Akkusativ|wegen",
    "audācia|audāciam · f.|die Frechheit, die Kühnheit",
    "laudāre|laudō|loben"
  ]
};

const review = {
  14: [
    "venīre|venit|kommen",
    "ibi|Adverb|dort",
    "adesse|adest|da sein, helfen",
    "rogāre|rogat|fragen, bitten (um)",
    "ubi?|Fragewort|wo?",
    "nunc|Adverb|jetzt, nun",
    "vidēre|videt|sehen",
    "stāre|stat|stehen, dastehen"
  ],
  20: [
    "cūr?|Fragewort|warum?",
    "dēbēre|dēbeō|müssen, sollen, schulden",
    "hīc|Adverb|hier",
    "itaque||deshalb",
    "adesse|adsum|da sein, helfen",
    "exspectāre|exspectō|warten, erwarten",
    "venīre|veniō|kommen",
    "nunc|Adverb|jetzt, nun"
  ]
};

const index = new Map();
for (const [kind, pages] of [["learn", lists], ["review", review]]) {
  for (const [page, entries] of Object.entries(pages)) {
    for (const entry of entries) {
      const [latin, hint, german] = entry.split("|");
      if (!index.has(latin)) index.set(latin, { latin, german, sources: [] });
      index.get(latin).sources.push({ page: Number(page), lesson: Number(page) < 20 ? 2 : 3, kind, hint });
    }
  }
}

export const words = [...index.values()];
export const decks = [
  { id: "all", title: "Alle Vokabeln", cards: words },
  { id: "two", title: "Lektion 2", cards: words.filter(w => w.sources.some(s => s.kind === "learn" && s.lesson === 2)) },
  { id: "three", title: "Lektion 3", cards: words.filter(w => w.sources.some(s => s.kind === "learn" && s.lesson === 3)) },
  { id: "review", title: "Wiederholungswörter", cards: words.filter(w => w.sources.some(s => s.kind === "review")) }
];

export function sourceFor(word, deckId) {
  return (deckId === "review" && word.sources.find(s => s.kind === "review")) || word.sources[0];
}
