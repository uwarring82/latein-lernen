# Latein lernen

[**Karteikartentrainer öffnen**](https://uwarring82.github.io/latein-lernen/)

Nenne zuerst die Übersetzung aus dem Gedächtnis. Tippe auf die Karte und vergleiche deine Antwort. „Gewusst“ bringt zehn Punkte. Bei „Noch üben“ bleibt das Wort für die kommenden Runden vorgemerkt. Wer es am Rundenende nachholt, erhält fünf Punkte.

## Wortschatz und Merkhilfen

| Stapel | Inhalt | Karten |
| --- | --- | ---: |
| Alle Vokabeln | Unterschiedliche Wörter und Wendungen der vier Buchseiten | 76 |
| Lektion 2 | Lernwörter auf S. 14–15 | 31 |
| Lektion 3 | Lernwörter auf S. 20–21 | 34 |
| Wiederholungswörter | Wiederholungslisten auf S. 14 und 20 | 13 |

*itaque* und *exspectāre* gehören jeweils zu zwei Stapeln. Jede Vokabel erscheint im Gesamtstapel einmal.

Unter **Wortliste → Merkhilfen entdecken** lassen sich drei eigene Zeichnungen öffnen. Die Ladentür veranschaulicht *ante*, *ad* und *in* mit Akkusativ. Der Zeitstrahl zeigt *nunc* und *paulō post*. Beim gemeinsamen Tragen eines Korbes hilft eine Freundin ihrem Freund. Bei elf passenden Vokabeln bietet die Rückseite die Skizze direkt an. Die nächste Abfrage beginnt wieder mit dem Wort allein.

Die Wortschatzseiten passen zu Clement Utz und Andrea Kammerer (Hrsg.), *prima. Latein lernen. Begleitband*, C.C.Buchner, Bamberg, ISBN 978-3-661-40550-6. Die Druckauflage des fotografierten Exemplars ist offen. Angaben zur Freigabe der Wortlisten und die Wahl einer Codelizenz werden im Issue verfolgt. [Verlagsangaben](https://www.ccbuchner.de/produkt/prima-begleitband-7980) · [Issue #1](https://github.com/uwarring82/latein-lernen/issues/1)

## Lernrunden

- Eine reguläre Runde umfasst bis zu zehn verschiedene Wörter. Noch zu übende Wörter kommen bevorzugt zurück, auch nach einem erfolgreichen Nachholversuch. Gibt es viele Fehlwörter, bekommen bis zu drei andere Wörter Platz. Fällige Fehlwörter wechseln sich nach dem letzten regulären Abruf ab.
- Nach einer selbstständig richtigen regulären Antwort ist ein Wort im zweiten Fach. Zwei reguläre Treffer in Folge zählen als **sicher**. Ein Fehler setzt es ins erste Fach zurück. Nachholversuche erhöhen die Punktzahl bei Erfolg. Sie erhöhen weder Fach noch regulären Abfragezähler.
- Unter **Lernoptionen** kann man die Richtung wählen. Latein → Deutsch und Deutsch → Latein haben eigene Fächer und angefangene Runden. Punkte werden gemeinsam gezählt.
- **Rückgängig** nimmt die letzte Bewertung in der gerade geöffneten Runde zurück, einschließlich der Punkte. Das geht auch am Rundenende, solange keine neue Runde begonnen wurde.
- Bei der Tastaturbedienung deckt die Leertaste auf. Auf der Rückseite bewertet 1 oder ← als „Noch üben“, 2 oder → als „Gewusst“.
- Der Stapel-Reset löscht den Lernstand seiner Wörter in beiden Richtungen, auch in überlappenden Stapeln. Die Gesamtpunkte bleiben erhalten. Der vollständige Reset löscht auch die Punkte. Beide Aktionen verlangen eine Bestätigung.

Der Lernstand bleibt im Browser auf dem jeweiligen Gerät. Vorhandene v1-Spielstände werden beim ersten Öffnen in das v2-Format übernommen. Frühere Punkte, Zähler und angefangene Runden bleiben erhalten. Aus der bloßen Anzahl früherer Abfragen lässt sich kein sicher beherrschtes Wort ableiten.

## Offline üben

Die Seite einmal online öffnen. Sobald unter **Lernoptionen** der Hinweis „Für die Offline-Nutzung auf diesem Gerät gespeichert“ erscheint, sind die Anwendung, alle Karten und die drei Skizzen für den Offlinebetrieb vorbereitet. Ein Symbol für den Home-Bildschirm ist im Webmanifest hinterlegt. Das Löschen der Websitedaten entfernt den lokalen Lernstand und den Offline-Speicher.

## Entwicklung

Mit `python3 -m http.server 8000` im Projektverzeichnis starten und `http://localhost:8000` öffnen. `node --test` prüft Wortschatz, Wiederholungslogik, Migration, Bedienfunktionen und Offline-Paket.

Neue Lektionen werden in `lessons` in `vocabulary.js` mit stabiler ID, Lektionsnummer, Anzeige und Buchseiten eingetragen. Stapel und Zähler entstehen daraus. Die festen Prüfsummen der Buchseiten in den Tests dienen der unabhängigen Kontrolle der Transkription. Bei Änderungen am Offline-Paket muss die Cache-Version in `sw.js` erhöht werden.
