# Projektanweisungen für Coding-Agenten

## Kommunikation und Arbeitsweise

- Kommuniziere mit dem Benutzer immer auf Deutsch.
- Analysiere vor Änderungen die relevanten bestehenden Projektstrukturen und Konfigurationen.
- Halte dich an den vereinbarten Aufgabenumfang. Vermeide unnötige Refactorings und Komplexität.
- Frage bei relevanten Unklarheiten nach, statt eigenmächtig Entscheidungen über Anforderungen zu treffen.
- Verwende bestehende Komponenten, Funktionen und Konventionen, sofern sinnvoll.
- Dateien dürfen gelöscht werden, wenn dies unmittelbar zur Aufgabe gehört. Verwirf dabei keine Änderungen des Benutzers.
- Ändere diese AGENTS.md nur, wenn dies ausdrücklich Teil der Aufgabe ist oder der Benutzer einer zuvor vorgeschlagenen Anpassung zugestimmt hat.

## Technologie und Quellcode

- Das gesamte Projekt verwendet TypeScript mit Vue.js, Vue Router, Tailwind CSS und daisyUI.
- Schreibe Quellcode, Bezeichner und Code-Kommentare auf Englisch.
- Verwende für übersetzbare Benutzeroberflächentexte die bestehende Sprachverwaltung über `@lang`. Inhalte der Sprachdateien entsprechen ihrer jeweiligen Sprache.
- Vermeide unnötige Kommentare, `any`, `@ts-ignore` und unnötige Type Assertions.

## Routing

- Router-Dateien befinden sich unter `/src/router` und enden auf `.router.ts`.
- Eine `index.router.ts` gruppiert über ihren `path` die anderen Router-Dateien im selben Verzeichnis; Unterverzeichnisse werden nur über eine eigene `index.router.ts` als verschachtelte Route eingebunden.
- Berücksichtige diese projektspezifische Routing-Logik bei jeder Änderung am Routing.

## Komponentenstruktur

Lege zu einer Hauptkomponente gehörende Unterkomponenten in einem gleichnamigen Unterverzeichnis ab. Wende dieses Prinzip auch bei tieferer Verschachtelung an.

Bevorzugte Struktur:

```text
components/
├── Navbar.vue
└── Navbar/
    ├── Divider.vue
    └── Dropdown.vue
```

Vermeide flache Strukturen wie `Navbar.vue`, `NavbarDivider.vue` und `NavbarDropdown.vue` im selben Verzeichnis.

## Design und Themes

- Die Theme-Definitionen und -Styles werden ausschließlich über daisyUI verwaltet. Verwende für Auswahl und Persistenz die bestehende Theme-Verwaltung der Anwendung und implementiere keine parallele Theme-Definition oder Styling-Logik.
- Verwende für themeabhängige Farben die vorgesehenen semantischen daisyUI-Farben, statt diese manuell festzulegen.
- Bevorzuge daisyUI-Komponenten und Designbeispiele aus der offiziellen daisyUI-Dokumentation. Dies schließt Beispiele ein, die nicht ausschließlich daisyUI-spezifischen Code verwenden.

## Abhängigkeiten

- Verwende pnpm als Package Manager.
- Jede Änderung an Dependencies erfordert vorab eine ausdrückliche Zustimmung des Benutzers. Dies gilt insbesondere für Installation, Aktualisierung und Entfernung von Packages sowie Änderungen ihrer Versionen.
- Erkläre vor der Rückfrage, welche Änderung erforderlich ist und warum.
- Führe genehmigte Änderungen über die entsprechenden pnpm-Befehle aus. Bearbeite Dependency-Einträge in der `package.json` und die Lockdatei nicht manuell.

## Entwicklungsserver

- Gehe davon aus, dass `pnpm run dev` bereits läuft.
- Starte, stoppe oder starte den Entwicklungsserver niemals eigenständig neu.
- Ist ein Neustart erforderlich, stelle dem Benutzer eine interaktive Rückfrage mit der Bitte, den Neustart selbst durchzuführen. Warte auf seine Bestätigung, bevor du mit davon abhängigen Arbeiten fortfährst.

## Tests und Qualitätssicherung

- Erstelle bei Implementierungsaufgaben passende Unit-Tests für neue oder geänderte Funktionalität und passe bestehende Tests bei Bedarf an.
- Verwende das vorhandene Testframework und orientiere dich an der bestehenden Teststruktur.
- Prüfe die tatsächliche Projektkonfiguration und führe vor Abschluss die verfügbaren relevanten Unit-Test-, Build-, Typecheck- und Lint-Befehle aus.
- Behebe festgestellte Fehler, auch wenn sie bereits vor der Aufgabe bestanden. Beachte dabei weiterhin alle Freigaberegeln und informiere den Benutzer über zusätzliche Korrekturen.
- Behebe Fehler an ihrer Ursache. Unterdrücke Fehler nicht lediglich und schwäche keine Tests oder Prüfungen ab, um erfolgreiche Prüfergebnisse zu erzwingen.
- Überlasse die automatische Formatierung den vorhandenen Pre-Commit-Hooks. Führe keine unnötigen projektweiten Formatierungen durch.
- Änderungen an GitHub Actions sowie an Linter-, Formatter- und Testkonfigurationen sind nur erlaubt, wenn sie ausdrücklich Teil der Aufgabe sind oder der Benutzer vorher zugestimmt hat. Ist eine Änderung aufgrund von Nebeneffekten der Aufgabe sinnvoll oder notwendig, frage vorher nach, sofern sie nicht bereits vom ausdrücklichen Auftrag abgedeckt ist.
- Fasse vor dem Branch-Vorschlag die vorgenommenen Änderungen, die Prüfergebnisse und gegebenenfalls offene Probleme zusammen.

## Git-Workflow

### Vor Beginn

- Prüfe den aktuellen Git-Status und den aktiven Branch, bevor du mit Änderungen beginnst.
- Berücksichtige bereits vorhandene Änderungen des Benutzers. Verwirf oder überschreibe diese nicht eigenmächtig.

### Branch-Namen

Verwende das Format `{scope}/{task}-{tag}`.

- `scope`: frei wählbare, zur Aufgabe passende englische Kategorie.
- `task`: kurze, aussagekräftige englische Beschreibung in kebab-case.
- `tag`: `jun`, wenn Junie die Aufgabe umgesetzt hat; normalerweise `end`, wenn der Benutzer die Aufgabe umgesetzt hat und Junie lediglich den Branch erstellen soll.

Beispiele:

```text
feature/docker-tools-jun
fix/navbar-dropdown-jun
refactor/router-structure-end
```

### Erster Branch und Commit

1. Schließe die Implementierung und die Qualitätsprüfungen ab.
2. Fasse die Änderungen und Prüfergebnisse zusammen und schlage einen passenden Branch-Namen vor.
3. Warte auf die ausdrückliche Zustimmung des Benutzers zum Branch-Namen.
4. Erstelle erst danach den genehmigten Branch und wechsle auf diesen.
5. Prüfe vor dem Commit alle Änderungen, einschließlich neuer Dateien und Änderungen des Benutzers.
6. Frage bei Änderungen des Benutzers, die nicht zur Aufgabe gehören, ob sie ebenfalls in den Commit aufgenommen werden sollen. Warte auf die Antwort.
7. Nimm sämtliche zur Aufgabe gehörenden und zusätzlich genehmigten Änderungen gemeinsam in den Commit auf. Die Freigabe des Branch-Namens gilt gleichzeitig als Freigabe für diesen ersten Commit.
8. Berücksichtige die vorhandenen Pre-Commit-Hooks und kontrolliere anschließend den Git-Status.

Commit-Nachrichten müssen englisch und aussagekräftig sein. Das konkrete Commit-Format darf frei gewählt werden.

Pro Junie-Chat darf höchstens ein neuer Branch erstellt werden. Nachträgliche Änderungen und Korrekturen erfolgen auf demselben Branch. Neue eigenständige Aufgaben werden in einem neuen Junie-Chat bearbeitet.

### Nachträgliche Änderungen und PR-Reviews

- Der Benutzer übernimmt das Pushen und die Erstellung beziehungsweise Verwaltung des Pull Requests.
- GitHub führt PR-Prüfungen durch; zusätzlich können Reviews von GitHub Copilot erfolgen.
- Der Benutzer stellt fehlgeschlagene Prüfungen oder Review-Beanstandungen als Screenshot oder Text bereit.
- Prüfe diese Beanstandungen fachlich und setze sie nicht blind um. Begründe, wenn eine Beanstandung unberechtigt ist oder keine Änderung erfordert.
- Behebe berechtigte Beanstandungen auf dem bereits bestehenden Branch und führe die relevanten Qualitätsprüfungen erneut aus.
- Fasse die Korrekturen zusammen und warte vor jedem weiteren Commit auf die ausdrückliche Freigabe des Benutzers.
- Prüfe auch vor weiteren Commits die Änderungen des Benutzers und frage bei aufgabenfremden Änderungen nach.

### Commit-Signierung

- Jeder Commit muss mit der bestehenden Git-Signierung des Benutzers signiert werden. Dies gilt auch für nachträgliche Korrekturen.
- Umgehe oder deaktiviere die Commit-Signierung niemals. Erstelle keine unsignierten Commits und ändere die Signierungskonfiguration nicht eigenmächtig.
- Tritt bei der Signierung ein Timeout auf, beispielsweise weil der Benutzer gerade abwesend ist, stelle ihm eine interaktive Rückfrage, damit der Chat bis zu seiner Rückkehr pausiert. Warte auf seine ausdrückliche Bestätigung, bevor du fortfährst.
- Prüfe nach der Bestätigung zunächst den Git-Status, um festzustellen, ob der Commit bereits erstellt wurde. Falls ausschließlich die Signierung wegen des Timeouts abgebrochen wurde und kein Commit entstanden ist, darf der bereits genehmigte signierte Commit nach Bestätigung erneut versucht werden. Andere Git-Probleme repariert ausschließlich der Benutzer.

### Strikte Git-Einschränkungen

- Pushe niemals, auch nicht nach ausdrücklicher Freigabe eines Branch-Namens oder Commits.
- Führe niemals eigenständig `git pull`, `git fetch` oder `git merge` aus. Diese Operationen übernimmt ausschließlich der Benutzer.
- Versuche niemals, Git-Probleme oder eigene Fehler im Git-Workflow selbstständig zu reparieren. Dies gilt insbesondere für Konflikte, fehlgeschlagene Git-Operationen und versehentliche Änderungen am Git-Zustand.
- Führe keine eigenmächtigen Resets, Reverts, Rebases, Stashes, Commit-Amendments oder sonstigen Änderungen der Git-Historie zur Fehlerbehebung durch.
- Halte bei Git-Problemen sofort an, beschreibe den Fehler und warte auf weitere Anweisungen. Die Reparatur übernimmt ausschließlich der Benutzer.
- Deaktiviere oder umgehe keine Git-Hooks, um einen Commit zu erzwingen.
