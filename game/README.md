# Gelieferter Godot-Webbuild

Aktuelle Hauptversion: **v134-31** mit den Paketen `pc` und `handy`, Stand 10.12.2026 (zusammen mit Server v134-31).

`game.html` lädt den Client erst nach dem bestehenden Account-/Gaststart:
`game/survival-v134-31-pc.html?build=v134-31-pc-20261210`, auf Handys
`game/survival-v134-31-handy.html?build=v134-31-handy-20261210` (ETC2 und kein S3TC, dazu Apple-Mobilgeräte mit ETC2, `gamePackageSource` in `game-entry.js`).
Die bestehende zentrale ZHServer-Sitzung wird über die unveränderte
`game-auth-bridge.js` übernommen.

Ein Paket besteht aus sechzehn zusammengehörigen Dateien (das Spielpaket in sieben Teilen zu höchstens 24 MiB, damit Browser es zwischenspeichern), hier am Beispiel `pc`:

- `survival-v134-31-pc.html`
- `survival-v134-31-pc.js`
- `survival-v134-31-pc.wasm`
- `survival-v134-31-pc.pack-loader.js`
- `survival-v134-31-pc.pck.part00`
- `survival-v134-31-pc.pck.part01`
- `survival-v134-31-pc.pck.part02`
- `survival-v134-31-pc.pck.part03`
- `survival-v134-31-pc.pck.part04`
- `survival-v134-31-pc.pck.part05`
- `survival-v134-31-pc.pck.part06`
- `survival-v134-31-pc.audio.worklet.js`
- `survival-v134-31-pc.audio.position.worklet.js`
- `survival-v134-31-pc.apple-touch-icon.png`
- `survival-v134-31-pc.icon.png`
- `survival-v134-31-pc.png`

Der gelieferte Loader setzt die Packteile verlustfrei zusammen. Kein einzelner
Teil überschreitet 100 MiB. Keine zweite Auth-, Gasttimer- oder
Persistence-Lösung auf der Homepage.

Öffentlich liegt die Hauptversion v134-31 mit den Paketen `pc` und `handy` auf `game.html`,
`game-test-v130.html` und `game-test-handy.html` (zusammen mit Server v134-31).
v134-30 ist der Rückweg, alle drei Seiten in einem Commit, gleichzeitig mit dem Server zurück auf v134-30: dann zeigen sie auf
`game/survival-v134-30-pc.html?build=v134-30-pc-20261209` und
`game/survival-v134-30-handy.html?build=v134-30-handy-20261209`. Den Wiki-Commit „Münzen“ dabei mit zurücknehmen. R2 bleibt dabei an (`R2_LIVE=1`), außer die Dateien kommen aus R2 nicht an; dann `R2_LIVE=0` wie im Commit 9c50f23. In `game/` liegen
nur v134-31, v134-30 und v134-28. Archiviert sind v134-27 (`C:ZHServer-Archivhomepage-builds134-27`), v134-26 (`C:ZHServer-Archivhomepage-builds134-26`), v134-25 (`C:\ZHServer-Archiv\homepage-builds\v134-25\`), v134-24 (`C:\ZHServer-Archiv\homepage-builds\v134-24\`), v134-21 (`C:\ZHServer-Archiv\homepage-builds\v134-21\`), v134-23 (`C:\ZHServer-Archiv\homepage-builds\v134-23\`), v134-20 (`C:\ZHServer-Archiv\homepage-builds\v134-20\`), v134-19 (`C:\ZHServer-Archiv\homepage-builds\v134-19\`), v134-18 (`C:\ZHServer-Archiv\homepage-builds\v134-18\`), v134-17 (`C:\ZHServer-Archiv\homepage-builds\v134-17\`), v134-16 (`C:\ZHServer-Archiv\homepage-builds\v134-16\`), v134-15 (`C:\ZHServer-Archiv\homepage-builds\v134-15\`), v134-14 (`C:\ZHServer-Archiv\homepage-builds\v134-14\`), v134-10 (`C:\ZHServer-Archiv\homepage-builds\v134-10\`), v134-13 (`C:\ZHServer-Archiv\homepage-builds\v134-13\`), v134-9 (`C:\ZHServer-Archiv\homepage-builds\v134-9\`), v134-12 (`C:\ZHServer-Archiv\homepage-builds\v134-12\`), v134-11 (`C:\ZHServer-Archiv\homepage-builds\v134-11\`), v134-8 (`C:\ZHServer-Archiv\homepage-builds\v134-8\`), v134-6 (`C:\ZHServer-Archiv\homepage-builds\v134-6\`), v134-3 (`C:\ZHServer-Archiv\homepage-builds\v134-3\`), v134-2 (`C:\ZHServer-Archiv\homepage-builds\v134-2\`), v134-1 (`C:\ZHServer-Archiv\homepage-builds\v134-1\`), v134 (`C:\ZHServer-Archiv\homepage-builds\v134\`),
v133 (`C:\ZHServer-Archiv\homepage-builds\v133\`), v132-3 (`C:\ZHServer-Archiv\homepage-builds\v132-3\`), probe3-handy
(`C:\ZHServer-Archiv\homepage-builds\probe3-handy\`), v131-11 (`C:\ZHServer-Archiv\homepage-builds\v131-11\`),
probe1 (`C:\ZHServer-Archiv\homepage-builds\probe1-handy\`),
v130-2 (`C:\ZHServer-Archiv\homepage-builds\v130-2\`), v132-1
(`C:\ZHServer-Archiv\homepage-builds\v132-1\`) und v132-2
(`C:\ZHServer-Archiv\homepage-builds\v132-2\`).
Jede Spielversion hat eigene Dateinamen; vorhandene Dateien werden nie
überschrieben. Ältere Builds (zuletzt v134-27, v134-26, v134-25, v134-24, v134-21, v134-23, v134-20, v134-19, v134-18, v134-17, v134-16, v134-15, v134-14, v134-10, v134-13, v134-9, v134-12, v134-11, v134-8, v134-6, v134-3, v134-2, v134-1, v134, v133, v132-3, probe3-handy, v131-11, v132-2, v132-1, v130-2 und probe1) sind außerhalb des Repositorys
archiviert.

Prüfstand und Freigabegrenzen: `../docs/GAME_ENTRY_CHECKPOINT.md`.
