# MARS-Webauftritt pflegen

Die öffentliche Forschungsseite und die Docusaurus-Dokumentation teilen sich ein Repository. Der GitHub-Pages-Workflow führt auf main den Befehl `yarn build` aus. Docusaurus schreibt zuerst die Dokumentation und die bisherigen Seiten. Anschließend erzeugt `portal/build.cjs` die Startseite, fünf Unterseiten und die Dateien in `build/portal-assets/`. Der Generator verändert keine Quelldateien. Er ersetzt im Build die bisherige Startseite. Alte direkte URLs, auch die des Blogs, bleiben erreichbar.

## Redaktion in GitHub

1. Datei im Browser öffnen und das Stiftsymbol wählen. Änderungen auf einem eigenen Branch speichern.
2. Bei JSON die vorhandenen Schlüssel beibehalten, doppelte Anführungszeichen verwenden und zwischen Einträgen ein Komma setzen. Die Reihenfolge der Einträge bestimmt die Anzeige.
3. Änderungen prüfen und über einen Pull Request nach main übernehmen. Der bestehende Workflow veröffentlicht anschließend die Website.

| Aufgabe | Quelle |
| --- | --- |
| Leitmotiv (mission), Menü und E-Mail | [site.json](content/site.json) |
| Einstieg und Verweise auf das Studium | [home.html](content/home.html) |
| Forschungsfragen | [research.json](content/research.json) |
| Forschungseinordnung und Hamburger Fallstudie | [research.html](content/research.html) |
| Framework und Ressourcen | [framework.html](content/framework.html) und [resources.json](content/resources.json) |
| Vorschläge für Abschlussarbeiten | [topics.json](content/topics.json) |
| Hinweise zur Bewerbung | [thesis-topics.html](content/thesis-topics.html) |
| Archivüberschrift und Filter | [student-work.html](content/student-work.html) |
| Abschlussarbeiten | [theses.md](../src/pages/student-work/theses.md) |
| Masterposter | [posters.md](../src/pages/student-work/posters.md) |
| Ansprechpartner und Hochschulprofil | [contact.html](content/contact.html) |

## Neues Thema

In topics.json ein Objekt kopieren. Eine eindeutige Kennung wie B5 oder M6 vergeben. B steht für Bachelor und M für Master. Titel, Forschungsfrage, Aufgabe, Vorkenntnisse und Ergebnis eintragen. Das Formular für die E-Mail und die Zuordnung zum Studienabschluss entstehen automatisch. Ein Direktlink wie `/thesis-topics/#M3` öffnet das gewünschte Thema. Bestehende Kennungen nicht neu vergeben.

## Neue Arbeit oder neues Poster

Die vorhandenen StudentWork-Einträge in den beiden Markdown-Dateien bleiben die einzige Datenquelle. Einen vollständigen Eintrag kopieren, die Attribute mit einfachen oder doppelten Anführungszeichen ausfüllen und die zugehörigen Dateien unter `static/img/student-work/` hinzufügen. Für Abschlussarbeiten type="ba" oder type="ma" verwenden. Semester folgen dem Muster ss2026 oder ws2026. Poster benötigen auch pathImage. PDFs und Bilder werden über www.mars-group.org geladen und sind bei neuen Einträgen erst nach der Veröffentlichung dort verfügbar.

## Weitere Seite

In site.json unter pages einen kurzen eindeutigen Pfad aus Kleinbuchstaben und Bindestrichen ergänzen. Für einen Eintrag mit dem Schlüssel methods eine Datei content/methods.html mit genau einer h1 anlegen. Nur den Inhalt eintragen. Menü, Seitenpfad und Fußzeile entstehen automatisch. Keine bestehenden Docusaurus-Pfade überschreiben. Platzhalter in doppelten geschweiften Klammern werden vom Generator ausgewertet.

## Lokal prüfen

Im Repository-Stamm mit Node.js 22 die folgenden Befehle ausführen. Für die isolierte Portalvorschau genügen Node und Python 3.

```sh
node portal/test.cjs
node portal/build.cjs /tmp/mars-portal-preview
python3 -m http.server 8080 --bind 127.0.0.1 --directory /tmp/mars-portal-preview
```

[Lokale Vorschau](http://127.0.0.1:8080/). Nach Inhaltsänderungen den Generator erneut ausführen und die Ansicht aktualisieren.

Für die gemeinsame Ausgabe mit Dokumentation gelten die folgenden Befehle.

```sh
yarn install --frozen-lockfile
yarn test:portal
yarn build
yarn serve
```

`yarn start` ist weiterhin der Docusaurus-Entwicklungsserver mit der früheren Startseite. Die gemeinsame Ausgabe über `yarn build` und `yarn serve` prüfen. Für die Veröffentlichung den GitHub-Workflow verwenden. Ein direkter Docusaurus-Deploy würde den zusätzlichen Generatorschritt überspringen.

Die Landmaske des interaktiven Globus basiert auf [Natural Earth, 1:110m Land](https://www.naturalearthdata.com/). Die Verbindungen illustrieren ein Netzwerk und sind keine Messdaten.

## Forschungsagenda und Team

Die Startseite nennt das Forschungsziel. Die Forschungsseite verbindet die Forschungsfragen in `content/research.json` mit der Fallstudie in `content/research.html`. Das optionale Feld `topic` verweist auf eine Themenkennung. Entfernt die Redaktion das Thema, entfällt der Link.

Der Menüpunkt Team führt zu `/people/`. Die Seite bezieht Namen und die ursprünglichen Rubriken beim Build aus `src/pages/team.md`. Die frühere Seite unter `/team/` bleibt für die ausführlichen Profile erhalten. Die archivierten Rollen belegen keine aktuelle Zugehörigkeit. Ändert die Redaktion die Gruppenleitung, bitte auch das Profil in `content/people.html`, das Bild in `assets/lead.jpg`, den Kontakt und den Namensfilter in `build.cjs` prüfen.

## Publikationen

Die Datei [publications.json](content/publications.json) enthält die redaktionelle Erstauswahl. Sie basiert auf Publikationen mit Thomas Clemen als Mitautor. Sie ist kein vollständiges Gruppenverzeichnis. Die älteren Arbeiten sind als methodische Vorarbeiten eingeordnet. Die Zuordnung zu geo bedeutet zum Beispiel keine Nutzung von AlphaEarth. Das Erscheinungsjahr richtet sich nach dem Heft oder Sammelband. Die bisherige Docusaurus-Seite src/pages/publications.md bleibt als Quelldatei erhalten. Der Portal-Build übernimmt die öffentliche Route /publications/. Für die neue Liste nur die hier beschriebenen JSON-Dateien bearbeiten.

- Den DOI als bloßen Bezeichner eintragen. Alternativ einen stabilen record- oder PDF-Link verwenden. Pro Eintrag genau eine dauerhafte id mit Kleinbuchstaben, Zahlen und Bindestrichen vergeben.
- Die Typen sind Journal article, Conference paper und Book chapter. Autoren in Originalreihenfolge erfassen. Bei ähnlichen Namen die Identität prüfen. In [researchers.json](content/researchers.json) führen aliases verschiedene Schreibweisen in der Suche zusammen.
- Mindestens ein Forschungsgebiet angeben. geo steht für räumliche Daten und Modelle, human für Verhalten, hybrid für hybride Vorhersagen, twins für digitale Zwillinge und deren Infrastruktur, agents für Agentic AI und lernende Agenten.
- Die optionalen HTTPS-Felder pdf, record, project, code und dataset verweisen direkt auf die Ressourcen. open nur bei geprüftem freiem Zugang setzen. Fehlende Markierung bedeutet unbekannt. Für die Startseite bei insgesamt drei Beiträgen jeweils eine kurze englische Überschrift als featured eintragen.
- Personenlinks stammen aus src/pages/team.md und researchers.json. Die Website lädt keine externen Profilwidgets. Das Verzeichnis und BibTeX werden lokal aus den freigegebenen Metadaten generiert.

### Monatliche Suche

Die Datei .github/workflows/mars-publications.yml auf main aktivieren. GitHub Actions braucht Zugriff auf Inhalte und Pull Requests sowie die Repository-Einstellung „Allow GitHub Actions to create and approve pull requests“. Der Workflow selbst erstellt nur Entwürfe. Er genehmigt und integriert nichts. Eine Organisationsrichtlinie kann das Erstellen verhindern. Der nächste reguläre Start ist jeweils am ersten Monatstag um 06:17 UTC. Unter Actions → Review MARS publications → Run workflow ist ein manueller Lauf möglich, auch mit einer einzelnen DOI.

Die Suche berücksichtigt nur Einträge mit discover gleich true. Voreingestellt sind Thomas Clemen, Ulfia A. Clemen und Daniel Glake. Die Suche liest öffentliche ORCID-Einträge und bei vorhandener DBLP-Kennung das Personenverzeichnis. Optional das Repository-Secret OPENALEX_API_KEY hinterlegen, um OpenAlex hinzuzunehmen. Für die reguläre Suche werden nur DOI-Treffer verarbeitet. Crossref ergänzt bibliografische Daten. Werke ohne DOI oder ohne abrufbare Crossref-Daten bei Bedarf manuell ergänzen. Warnungen im Actions-Protokoll beachten. Bestehende Einträge werden weder geändert noch gelöscht.

### Fachliche Prüfung

1. Im vorgeschlagenen Branch portal/review.json öffnen. Die Prüfliste ist im öffentlichen Repository sichtbar. Keine privaten Notizen eintragen. Noch offene frühere Prüf-PRs zuerst abschließen und den Lauf gegebenenfalls neu starten.
2. Zugehörigkeit zu MARS, Autorenfolge, DOI, Typ, Publikationsjahr und Publikationsort prüfen. Korrekturen und Ressourcen ergänzen. Für akzeptierte Einträge etwa "areas": ["twins", "hybrid"] setzen und "decision": "approved" eintragen. Andere Einträge auf pending lassen oder mit rejected markieren. Beides bleibt auf der Website verborgen. Die Einträge bleiben zur Dublettenkontrolle in der Datei.
3. Im Prüfbranch node portal/test.cjs ausführen, anschließend den geprüften Pull Request nach main übernehmen. Nur freigegebene Einträge erscheinen nach dem Build. Der Website-Build funktioniert auch bei Ausfällen der bibliografischen Dienste.

Lokale Tests ohne API-Zugriff mit python3 -B portal/test_discovery.py und node portal/test.cjs. Ein manueller Einzelimport mit python3 portal/discover.py DOI aktualisiert die lokale Prüfliste.

### SmartOpenHamburg

Edit the project at `portal/content/smartopenhamburg.html`. The portal build replaces the legacy Docusaurus output at `/projects/smartopenhamburg/`. Use the integrated build for previews.

In a publication record, add `"projects": {"smartopenhamburg": {"group":"project","contribution":"One sentence in English."}}` for documented project outputs. Use `"related"` as the group for background or subsequent applications. Keep the existing singular `project` URL if present. The timeline links to study IDs, so update those links when removing a featured study.
For student work, add the archived PDF filename to `portal/content/project-work.json`. Titles, semesters and authors come from the original student archive. Run `yarn test:portal` before publishing.
