# Immunsystem Tower Defense

A small German learning game. You defend the heart in three body regions: the bloodstream, the lung, and a lymph node. Open `index.html` in a desktop browser. There is no build step and no install.

Ein freundliches Strategiespiel über das Immunsystem. Du baust Abwehrzellen entlang einer Bahn und hältst Erreger vom Herzen fern. Das Spiel läuft komplett im Browser, auch ohne Netzwerk.

## Spielen

1. Lade den Ordner herunter oder klone das Repository.
2. Öffne `index.html` mit einem aktuellen Desktop-Browser (Firefox, Chrome oder Edge).
3. Wähle auf dem Startbildschirm ein Level. Alle drei sind sofort spielbar.

Das Spielfeld ist für den Desktop gedacht und skaliert bis 4K. Ein Doppelklick auf `index.html` genügt. Es gibt keinen Paketmanager, keine Module und keine externen Adressen.

Geschaffte Level bekommen ein ✅. Der Stand liegt nur in diesem Browser, unter dem Schlüssel `immu-td-clears`.

## Die drei Level

| Level | Region | Schwierigkeit | Endgegner |
| --- | --- | --- | --- |
| 1 | Blutbahn | Leicht – klassisch | Mega-Mutation |
| 2 | Lungenbläschen | Mittel | Schatten-Virus |
| 3 | Lymphknoten | Herausforderung | Superkeim-Koloss |

Nach einem Sieg führt **Nächstes Level** in die nächste Körperregion. In der Lunge versteckt sich der Endgegner in Wirtszellen. Im Lymphknoten laufen zwei Bahnen zusammen, und der Superkeim trägt eine Biofilm-Rüstung, an der Antibiotika abprallen.

## Steuerung

| Taste | Wirkung |
| --- | --- |
| Leertaste, P | Pause und weiter |
| F | Tempo 1× oder 2× |
| 1 | Fieberschub |
| 2 | Antibiotika-Tropf. Nochmal 2 trifft das größte Bakterien-Cluster |
| 3 | Impf-Boost, einmal pro Lauf, sobald Welle 1 geschafft ist |
| L | Immun-Lexikon |
| M | Ton an oder aus |
| Esc | Zielen abbrechen, Fenster schließen, Pause beenden |

Ein Klick auf einen freien Bauplatz setzt eine Zelle. In der Pause kannst du Reichweiten ansehen. Bauen, Verkaufen und die nächste Welle warten, bis das Spiel weiterläuft.

## Was das Spiel zeigt

ATP ist die einzige Währung. Du bekommst laufend Energie und zusätzlich welche für besiegte Erreger.

Fünf Zelltypen stehen zur Wahl: Neutrophile, Makrophagen, dendritische Zellen, B-Zellen und T-Killerzellen. Dendritische Zellen scannen Erregerfamilien. Erst wenn eine Familie bekannt ist, arbeiten B- und T-Zellen mit voller Kraft. Der Impf-Boost merkt sich eine Familie sofort. Dieses Gedächtnis bleibt auch bei einem Antigen-Shift.

Drei Familien laufen die Bahn entlang: Bakterien, Viren und Mutationen. Antibiotika wirken nur gegen Bakterien. Manche Viren tarnen sich. Das Lexikon erklärt die Biologie in kurzen Karten und den Bezug zur aktuellen Welle.

Der Ton kommt aus dem Browser (Web Audio). Es gibt keine Audiodateien.

## Dateien

- `index.html` — Seite und Oberfläche
- `styles.css` — Layout
- `game.js` — Spielregeln
- `assets/` — Hintergründe und Figuren
