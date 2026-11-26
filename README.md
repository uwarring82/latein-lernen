# Latein lernen

[**Karteikartentrainer öffnen**](https://uwarring82.github.io/latein-lernen/)

In jeder Runde erscheinen bis zu zehn lateinische Wörter. Nenne die deutsche Bedeutung, drehe die Karte um und schätze deine Antwort selbst ein. „Gewusst“ bringt zehn Punkte. Am Rundenende kannst du die Karten aus „Noch üben“ erneut durchgehen. Jedes nachgeholte Wort bringt fünf Punkte.

## Wortschatz

| Stapel | Inhalt | Karten |
| --- | --- | ---: |
| Alle Vokabeln | Alle unterschiedlichen Wörter und Wendungen der vier Wortschatzseiten | 76 |
| Lektion 2 | Lernwörter auf S. 14–15 | 31 |
| Lektion 3 | Lernwörter auf S. 20–21 | 34 |
| Wiederholungswörter | Wiederholungslisten auf S. 14 und 20 | 13 |

*itaque* und *exspectāre* stehen sowohl unter den Lernwörtern als auch unter den Wiederholungswörtern. Der gemeinsame Stapel enthält jedes Stichwort einmal. Der Trainer fragt die Wortschatztabellen ab. Die Vokabeln sind in `vocabulary.js` erfasst.

Neue Runden bevorzugen bisher selten geübte Wörter. Punkte und angefangene Runden werden auf dem verwendeten Gerät im Browserspeicher abgelegt. Über **Wortliste** lässt sich der gewählte Stapel auf Latein und Deutsch durchsuchen.

## Lokal verwenden

Im Projektverzeichnis `python3 -m http.server 8000` ausführen und `http://localhost:8000` öffnen. Die statischen Dateien benötigen keinen Build. Die Prüfungen laufen mit `node --test`.
