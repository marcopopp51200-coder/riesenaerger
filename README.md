# Riesenärger

Riesen laufen auf euer Dorf zu, und ihr haltet sie auf: mit 50 Gebäuden, eigenen Waffen und Spezialangriffen, auf 16 Karten. Allein oder mit bis zu acht Leuten.

[![Für Windows herunterladen](app/bilder/knopf.svg)](../../releases/latest/download/Riesenaerger-Setup.exe)

![Riesen auf dem Weg ins Dorf](app/bilder/tal.jpg)

## So geht es los

1. Oben auf den grünen Knopf klicken. `Riesenaerger-Setup.exe` wird heruntergeladen, rund 100 MB.
2. Die Datei starten.
3. Meldet Windows „Der Computer wurde durch Windows geschützt“: auf **Weitere Informationen** und dann auf **Trotzdem ausführen** klicken. Die App ist nicht signiert, deshalb kommt der Hinweis.

Das Herunterladen ist nur einmal nötig. Gibt es eine neue Fassung, zeigt das Startmenü den Knopf **Update laden**. Spielstände bleiben erhalten.

**Kein Windows?** `riesenaerger.html` oben in der Liste anklicken, auf das Download-Zeichen klicken und die Datei mit Chrome oder Edge öffnen. Dafür braucht es Internet.

## Mit Freunden

Einer klickt auf **Mit Freunden** und erstellt einen Raum, die anderen geben den Code ein. Alle brauchen dieselbe Version. Die PCs verbinden sich direkt miteinander.

| Modus | Worum es geht |
| --- | --- |
| Normal | Welle für Welle das Dorf verteidigen |
| Duell | Zwei Teams auf eigenen Karten schicken sich Riesen, allein auch gegen den Computer |
| Arena (Test) | Keine Gebäude, nur ihr mit euren Waffen gegen frei laufende Riesen |
| Du bist der Riese (Test) | Einer spielt den Riesen und trampelt das Dorf nieder, die anderen bauen dagegen |

![Zuckerland](app/bilder/zucker.jpg)
![Mond](app/bilder/mond.jpg)

---

## Für den Betreiber

**Update herausbringen:** oben **Add file → Upload files**, die neue `riesenaerger.html` hineinziehen, **Commit changes**. Den Rest macht GitHub:

- `version.json` wird passend zur neuen Datei geschrieben. Danach bieten die Apps das Update an.
- Das neue Setup wird gebaut und liegt etwa zehn Minuten später unter **Releases**.

Ob alles geklappt hat, steht oben unter **Actions**. Ein grüner Haken heißt fertig, bei einem roten Kreuz steht der Grund dahinter.

**Setup von Hand einstellen**, falls das Bauen nicht klappt: rechts **Releases → Create a new release**, bei **Choose a tag** die Nummer eintippen (zum Beispiel `v1.5.1`), `Riesenaerger-Setup.exe` hineinziehen, **Publish release**. In dem Fall bei Updates auch `version.json` mit hochladen.

Die Ablage muss öffentlich sein (**Public**), sonst kommen die Apps nicht an die Updates.

| Datei | Wofür |
| --- | --- |
| `riesenaerger.html` | das ganze Spiel |
| `version.json` | Nummer der Fassung, Neuigkeiten, Prüfsumme |
| `app/` | Quelltext der Windows-App, `app/bau/` baut das Setup |
| `.github/workflows/app.yml` | der Ablauf, den GitHub nach jedem Hochladen startet |

Das Spiel benutzt [three.js](https://threejs.org) und [PeerJS](https://peerjs.com) (beide MIT-Lizenz), die Windows-App außerdem [Electron](https://www.electronjs.org) (MIT-Lizenz). Die Schriften Titan One und Fredoka stehen unter der SIL Open Font License. Das Spiel ist mit Hilfe von KI entstanden.
