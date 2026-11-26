const doorway = {
  title: "An der Ladentür",
  image: "./scenes/ladentuer.svg",
  alt: "Dreimal dieselbe offene Tür. Bei ante steht die Figur davor. Bei ad endet ihr Weg vor der Schwelle. Bei in führt ihr Weg über die Schwelle ins Innere.",
  examples: [
    ["ante tabernam", "vor dem Laden"],
    ["ad tabernam", "zum Laden"],
    ["in tabernam", "in den Laden hinein"]
  ]
};

const timeline = {
  title: "Zwei Zeitpunkte",
  image: "./scenes/zeitstrahl.svg",
  alt: "Auf einem Zeitstrahl steht ein Punkt für jetzt. Ein zweiter Punkt liegt ein kleines Stück weiter rechts. Die Klammer zeigt den kurzen Abstand.",
  examples: [
    ["nunc", "jetzt"],
    ["paulō post", "kurz darauf"]
  ]
};

const basket = {
  title: "Gemeinsam tragen",
  image: "./scenes/gemeinsam-tragen.svg",
  alt: "Zwei Freunde tragen einen gefüllten Korb. Die Freundin links greift den einen Henkel, ihr Freund hält den anderen.",
  examples: [
    ["Amīca amīcum adiuvat.", "Die Freundin hilft dem Freund."]
  ]
};

const scenesByWord = new Map([
  ["ante", doorway], ["ad", doorway], ["in", doorway], ["taberna", doorway],
  ["nunc", timeline], ["paulō", timeline], ["post", timeline], ["paulō post", timeline],
  ["amīca", basket], ["amīcus", basket], ["adiuvāre", basket]
]);

export function sceneFor(latin) {
  return scenesByWord.get(latin) ?? null;
}
