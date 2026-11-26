// Pro Zeile: Stichwort | Formen- oder Gebrauchshinweis | deutsche Bedeutungen.
export const lessons = [
  { id: "two", number: 2, icon: "II", color: "#a05238", pages: [
    { page: 14, learn: [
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
    ], review: [
      "venīre|venit|kommen",
      "ibi|Adverb|dort",
      "adesse|adest|da sein, helfen",
      "rogāre|rogat|fragen, bitten (um)",
      "ubi?|Fragewort|wo?",
      "nunc|Adverb|jetzt, nun",
      "vidēre|videt|sehen",
      "stāre|stat|stehen, dastehen"
    ] },
    { page: 15, learn: [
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
    ] },
  ] },
  { id: "three", number: 3, icon: "III", color: "#4e637d", pages: [
    { page: 20, learn: [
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
    ], review: [
      "cūr?|Fragewort|warum?",
      "dēbēre|dēbeō|müssen, sollen, schulden",
      "hīc|Adverb|hier",
      "itaque||deshalb",
      "adesse|adsum|da sein, helfen",
      "exspectāre|exspectō|warten, erwarten",
      "venīre|veniō|kommen",
      "nunc|Adverb|jetzt, nun"
    ] },
    { page: 21, learn: [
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
    ] },
  ] },
];

const index = new Map();
for (const kind of ["learn", "review"]) {
  for (const lesson of lessons) {
    for (const page of lesson.pages) {
      for (const entry of page[kind] || []) {
        const [latin, hint, german] = entry.split("|");
        if (!index.has(latin)) index.set(latin, { latin, german, sources: [] });
        index.get(latin).sources.push({ page: page.page, lesson: lesson.number, kind, hint });
      }
    }
  }
}

export const words = [...index.values()];
export const decks = [
  { id: "all", title: "Alle Vokabeln", icon: "≡", cards: words },
  ...lessons.map(({ id, number, icon, color }) => ({
    id, number, icon, color, title: "Lektion " + number,
    cards: words.filter(w => w.sources.some(s => s.kind === "learn" && s.lesson === number))
  })),
  { id: "review", title: "Wiederholungswörter", icon: "↻", color: "#7e663d",
    cards: words.filter(w => w.sources.some(s => s.kind === "review")) }
];

export function sourceFor(word, deckId) {
  const deck = decks.find(d => d.id === deckId);
  return word.sources.find(s => deckId === "review" ? s.kind === "review" : s.lesson === deck?.number && s.kind === "learn") || word.sources[0];
}

export const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("de");
