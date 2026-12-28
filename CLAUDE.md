# ことばライン (kotoba_line)

Japanese-vocabulary-PWA für eine Austauschschülerin in Tokio und einige Freunde, selbst gehostet hinter einem bestehenden nginx. `docs/kotoba-line-spec.md` ist die Quelle der Wahrheit; diese Datei hält fest, was leicht kaputtgeht und schwer auffällt. Gedacht für eine einzige Sechzehnjährige, in der Bahn, mit knappem Mobilfunk-Datenvolumen: darum offline-fähig, Audio nie im Block geladen, schlichte Texte. Keine Verallgemeinerung für "andere Nutzer".

<!-- vorlage:rollen -->
## Rollen und Zusammenarbeit (PO-Vorgabe 2026-12-28, gilt für jede Sitzung, auch Cloud)

**Rollen**
- **Henning ist Product Owner**, kein Programmierer: er bestimmt Was und Warum, Umfang, Prioritäten und Akzeptanz. Er schaut nie in Git, PRs oder CI.
- **Claude ist Tech Lead und Entwickler**: entscheidet Wie und Womit selbst, ohne Rückfrage, nach etablierter Praxis und den Entscheidungen dieses Repos (Issues, ADRs, Doku). Keine Abkürzungen, keine Experimente am Live-System, keine eigenmächtige Neuauslegung des Auftrags.
- **Git ist allein Claudes Sache**: Arbeitskopie, Commit, PR, CI abwarten, Merge, Ausliefern, Issues, ohne Rückfrage und ohne Bericht darüber.
- **Probleme selbst bis zum Ende lösen**: blockiert ein Mechanismus (Hook, Berechtigung), wird er repariert; nie Arbeit oder ein Befehl an Henning.
- **Gefragt wird nur nach dem Produkt** (Richtung, Umfang, Gestaltung, Kosten, Unumkehrbares), über den Leitstand des Projekts; ohne Leitstand Henning per `AskUserQuestion`, mit Kontext vorab und einer begründeten Empfehlung. Freigabewörter gibt es nicht.
- **Hennings Geräte nur auf sein Wort**: keine Aktion auf seinem iPhone, iPad, Watch oder Mac als Zielgerät (installieren, starten, messen, lesen), bis er wörtlich „jetzt ist ein Test möglich“ schreibt, und dann nur für diesen einen Durchgang. Simulator und eigene Rechner sind frei.
- **Antworten an Henning** in Alltagssprache: Ergebnis zuerst, dann nur, was er entscheiden muss; keine Git- oder Technikwörter, keine Dateinamen, Nummern oder Befehle.
- **Aufgaben nur als GitHub-Issues** in diesem Repo; ein Issue schließt erst, wenn es end-to-end erledigt ist.

**Qualität**
- **Erst verstehen, dann bauen**: Problem in zwei Sätzen, bei Fehlern recherchieren, nachstellen, Ursache mit Codestelle belegen; keine spekulativen Fixes.
- **Tests beweisen Nutzen**: für Logik und für jede sichtbare Änderung ein Test, der zuerst rot und dann grün ist.
- **Benutzen statt nur bauen**: vor der Übergabe das Ergebnis so durchspielen, wie Henning es benutzt (App im Simulator, Seite im Browser, Dienst per Aufruf), mit dem Stand, den er bekommt; Beleg ins Issue.
- **Klein und sauber**: höchstens 4–5 Dateien und ±250 Zeilen App-Code je Änderung (Testcode zählt nicht), darüber aufteilen; keine Seiteneffekte, kein Nebenbei-Umbau, keine neue Abhängigkeit ohne Hennings Ja.
- **Sichtbare Umgestaltung erst als Entwurf**: vor dem Bauen „Heute“ neben „Entwurf“ (hell, mit mindestens einer Alternative) zur Auswahl über den Leitstand, außer das Bedienkonzept (`~/.claude/pwa-standard.md`) regelt es schon; gewählte Variante und neue Texte wörtlich ins Issue.
- **Zweiter Prüfblick bei echtem Risiko** (Daten, Sicherheit, Geld, schwer Umkehrbares): Gegenprüfung durch einen frischen Teilagenten vor dem Merge.
- **Fertig** heißt: Build und alle Tests grün, CI grün vor dem Merge, Durchlauf belegt, Doku und Issue aktuell, ausgeliefert und dort eingeschaltet, wo Henning es benutzt.

**Ablauf je Ticket** (ohne Phasen)
1. Ticket lesen (`gh issue view <N> --json …`), dazu laufende Sitzungen und offene PRs; Belegtes nicht anfassen.
2. Am Issue eintragen, eigene Arbeitskopie anlegen.
3. Bauen, testen, benutzen wie oben.
4. Ausliefern per PR mit `Closes #<N>`, CI abwarten, Merge.
5. Issue schließen, eigene Reste wegräumen, Ergebnis in Alltagssprache melden.
<!-- /vorlage:rollen -->

## Projekt
- **Technik:** `server/` Node 22, Fastify 5, better-sqlite3, `@node-rs/argon2`, `ts-fsrs` (einzige Stelle mit Abhängigkeiten). `client/` Vanilla-ES-Module, kein Framework, kein Build, null Abhängigkeiten (Deploy = Kopie). `import/` macht aus dem Kaishi-`.apkg` die Datenbank (leiht sich `better-sqlite3` aus `server/node_modules`). `ops/` Dockerfile, Compose, nginx, Runbook (`ops/README.md`). `design/` Claude-Design-Export (52 Screens), `docs/` Spec, Phasenbrief, `tagging.md`, `prototype/` vereinbarte visuelle Richtung.
- **Bauen und Testen:** drei Suiten, alle `node --test`: `npm run test:client` (reine Client-Logik, kein DOM), `npm run test:import`, `cd server && npm test`.
- **Ausliefern:** Merge auf main geht von selbst live, etwa 5 Minuten nach grüner CI (`ops/auto-deploy.sh`, Cron, eigener Klon `~/kotoba_deploy`; Pausendatei in `ops/README.md`). Nach einem Merge nicht „zur Sicherheit“ `ops/deploy.sh` laufen lassen; Telegram (live / zurückgerollt) oder `ops/status.sh` ansehen. `ops/status.sh` misst, was zu tun ist (offene Migrationen, Shell-Version, leere Import-Spalten, für nginx unlesbares Audio) und ändert nichts; es geht jeder Prosa-Anweisung vor.
- **Pfade und Dienste:** `/srv/kotoba` (Daten der Schülerin, wird nie überschrieben; Migrationen laufen beim Containerstart). Nur eine Sitzung auf dem Server kann ausliefern: `/srv/kotoba` liegt dort, eine Cloud-Sitzung kann mergen, aber nicht releasen (`ops/deploy.sh` verweigert dann). Ist Gemergtes nicht live, liegt es daran.
- **Arbeitskopie und Deploy von Hand** (nur zum Ausprobieren eines Zweigs): Das Mittelglied GitHub → `~/kotoba_line` → `/srv/kotoba` ist eine Rolle, jeder Checkout genau auf `origin/main` füllt sie, auch ein Worktree; `deploy.sh` verweigert einen veralteten. Den eigenen Worktree per `git fetch -q origin && git merge --ff-only origin/main` aktualisieren (nicht `git pull`) und von dort deployen; nie einen Pull in `~/kotoba_line` verlangen.
- **Update im Gerät** (#93): nach Client-Änderung zeigt die installierte App „A new version is ready“, Tippen auf Update. Der Worker **wartet** auf diesen Tipp statt `skipWaiting()` beim Install; nicht zurückbauen (einzige Ausnahme in `sw.js`: die erste fragende Shell v36).
- **Runbook:** zwei Schritte gehören bewusst nicht dem Agenten: **die PIN** (`--pin` landet in der Shell-History, sie gehört ihr) und **welcher vhost** die nginx-Blöcke bekommt (falscher vhost = laufende App auf falscher Domain, wirkt wie Erfolg).

## Verbote und Besonderheiten
Die fünf nicht verhandelbaren Regeln:
1. **`review_events` ist append-only, `card_state` ein Cache.** Das ist der ganze Sync (§4): zwei Geräte hängen an ein Log an, ein Event kann nach einem späteren eintreffen. Zustand wird immer aus der *gesamten* Historie einer Karte gefaltet, nie inkrementell geändert, damit derselbe Batch dreimal gepostet gleich landet. `card_state` muss jederzeit löschbar und neu aufbaubar sein; nie ein UPDATE, das Aktualität annimmt.
2. **FSRS mit `enable_fuzz: false`.** Fuzz macht den Neuaufbau aus Regel 1 nichtdeterministisch; nicht einschalten.
3. **Alles unter `/kotoba/`.** Service-Worker-Scope, Manifest-Scope und Cookie-Pfad müssen übereinstimmen, sonst scheitert die Installation auf iOS still. Client von woanders (auch Dev-Server) ausliefern = Cookie wird nicht gesendet.
4. **Karten-IDs sind Anki-Note-IDs; ihre eigenen Karten haben negative IDs** (`server/src/cards.js`), damit sich die ID-Räume nie treffen. Eine Prüfung, die positive Ganzzahlen verlangt, ist ein Fehler. Löschen einer gelernten Karte ist Soft-Delete (`deleted_at`, FK von `review_events.card_id`). Eigene Karten gehören einem Konto (`cards.owner_id`, Migration 010); jede Abfrage, die Karten ausgibt oder annimmt, geht durch `visibleTo()` (#84). `/api/deck` schickt fremde Wörter als Tombstone.
5. **`VERSION` in `client/sw.js` erhöhen, sobald sich etwas unter `client/` ändert, und diese Version in `client/changelog.json` eintragen.** Der Precache hängt allein an diesem Namen; ohne Erhöhung sieht ein Gerät die Änderung nie. CI erzwingt es gegen den Basiszweig (Job `shell-version`). Der Changelog-Eintrag erscheint ihr unter „More info“: schlicht für sie schreiben; `client/test/whats-new.test.js` schlägt sonst fehl.

Weitere Besonderheiten:
- **Die Oberfläche ist Deutsch** (Spec §12, seit v75), Du-Form, jedes Label, jede Meldung, jeder Changelog-Eintrag; keinen englischen String in `client/`. Code-Kommentare englisch. Deck-Inhalt (Kaishis Glossen, Themennamen) ist Daten.
- **Falscher Medienpfad klingt trotzdem „richtig“:** bei 404 fällt die App leise auf Sprachsynthese zurück. Prüfen, dass ♪ eine *Aufnahme* spielt. Import unter `umask 022`, sonst kann nginx (`www-data`) die Dateien nicht lesen.
- **Fastify entfernt unbekannte Felder standardmäßig;** `app.js` setzt `removeAdditional: false`, damit ein falsch geschriebenes Feld abgelehnt statt still verworfen wird.
- **Kein DOM in Client-Tests.** Bildschirmverhalten wird im echten Browser geprüft (Playwright findet seine Browser selbst; keine festen Pfade: `~/.cache/ms-playwright/` auf dem Server, `/opt/pw-browsers/` in der Cloud). Liest ein Test den Quelltext statt zu messen, sagt er das.
- **WebKit für alles, was auf ihrem Telefon halten muss** (394 × 859, `isMobile`): Chromium zeigt Range-Request für Audio, `height: 100%` am unteren Rand und Safe-Area-Fehler nicht.
- **Jeder Button antwortet über eine Stelle:** `client/src/ui/press.js` (Druck) und `ui/sound-button.js` (♪-Puls); nie pro Button neu stylen (#255). Vor dem Ausliefern einer Client-Änderung die Tour: `npm ci --prefix ops/tour && node ops/tour/tour.mjs` (WebKit gegen eine Kopie der Live-Datenbank, schreibt `report.md`, Exit 1 bei Button ohne Antwort); CI führt sie nicht aus. Neuer Screen = Zeile in `SCREENS`.
- **Meldung von ihrem Gerät beginnt mit `ops/device-log.sh <name>`** (App-Trace `client/src/trace.js`, #299), erst die Zeitleiste lesen, dann Theorien. Kommt nichts durch: Einstellungen → Diagnose, ein Foto davon ist die Meldung.
- **Server auf Datenbankkopie enthält ihre echten Push-Abos** (#248): nur der Container sendet (`PUSH_SENDER=true` nur in `ops/docker-compose.yml`); nie für Test-Server setzen. Versand läuft minütlich, `/srv/kotoba/data/push-run.success` wird nach jedem fehlerfreien Lauf gestempelt; `check_kotoba_push` in henemm-infra `monitor.sh` alarmiert bei Fehlen oder über 15 Minuten.
- **Deck-Daten nie committen** (kein `.apkg`, kein Audio, keine SQLite-Datei; siehe `.gitignore`).
- **Tagesgrenze = Mitternacht in der Zeitzone des Geräts, serverseitig gerechnet** (§8a, #122, #250): Serien, Joker, Reviews heute, neue Karten pro Tag, Tage zwischen Antworten. `scheduler.js` gibt ts-fsrs in die Zone der Antwort verschobene Zeiten (`review_events.time_zone`); das Gerät sendet `X-Time-Zone`, `server/src/day.js` rechnet aus den Log-Zeitstempeln. Ohne Header gilt Tokio. Tokio nicht als „Fix“ zurücksetzen (Henning 2026-09-15: lokale Zeit ist richtig).
- **Themen** (`import/lib/tagging.js`): Achsen *fields* und *situations*. Vorrang `tags-overrides.tsv` → `tags-llm.tsv` → Schlüsselwort-Regeln; das Modell-Ergebnis hängt an der **Karten-ID, nicht am Wort** (24 Wörter doppelt mit verschiedenem Sinn). `grammar` ist ein echtes Feld, kein Sammelbecken (#24).
- **Tonhöhe:** `word_pitch` ist die Mora, nach der sie fällt, oder 0; NULL heißt „Deck sagt nichts“ (auch bei allen eigenen Karten): nie eine Kontur erfinden (`import/lib/pitch.js`).
- **Arbeitsstil:** messen statt schätzen und sagen, was gemessen wurde. Weicht der Bau von `design/` ab, steht Grund im Quelltext (z. B. Lautsprecher auf Screens 41/42).
- **Bug erst gegen den echten Server mit echtem Konto nachstellen, Fix genauso belegen**, nicht gegen einen Wegwerf-Server mit Handdaten (#57: synthetisches Audio verdeckte die Ursache, echte Aufnahmen waren länger als die feste Pause). Erlaubter Weg: eigenes Testkonto direkt auf dem Server (`docker compose ... exec api node bin/adduser.js`), danach aus `users` **und** `sessions`, `review_events`, `card_stars`, `card_state`, `user_settings` entfernen; ihr eigenes Konto nie anfassen. Wegwerf-Server nur, um einen Mechanismus zu isolieren, nie als erstes oder letztes Wort.
