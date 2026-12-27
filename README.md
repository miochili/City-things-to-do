# Neapel und Barcelona

Reiseführer als normale Website: 431 Orte, Karte, Spaziergänge, Essen, Ausflüge, Quiz und Merkliste auf Deutsch, Englisch und Spanisch.
Reines HTML, CSS und JavaScript, kein Build-Schritt.

**Adresse:** https://miochili.github.io/City-things-to-do/

## Online stellen (GitHub Pages)

1. Im Repository **Settings → Pages** öffnen.
2. Bei *Source* **Deploy from a branch** wählen.
3. Den Branch wählen, Ordner **/ (root)**, dann **Save**.

Nach ein bis zwei Minuten ist die Website erreichbar. Jeder weitere Push aktualisiert sie von selbst.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `neapel.js`, `barcelona.js` | Orte, Essen, Ausflüge, Viertel, Touren, Feste, Tipps |
| `ideen.js` | Listen für jeden Moment (Regen, Sonnenuntergang, Kinder …) |
| `ausfluege.js`, `lage.js`, `wege.js` | Tipps zu den Ausflügen, Koordinaten, Wege der Touren |
| `daten.js` | Texte der Oberfläche in drei Sprachen, Kategorien, Quizfragen |
| `app.js`, `quiz.js`, `karte.js`, `extras.js` | Seiten, Quiz, Karte sowie Teilen, Standort, große Schrift, Offline |
| `start.js`, `start/`, `bahn.js` | Unterkunft als Startpunkt (Liste der Hotels und Straßen), Anreise mit Metro und zu Fuß, Tagesplan |
| `wissen.js` | „Schon gewusst?“ zu jedem Ort |
| `aktuell.js` | Aktuelle Sperrungen und Hinweise mit Prüfdatum; Einträge mit `bis` verschwinden von selbst, die anderen von Hand löschen |
| `sw.js` | Offline-Speicher; bei geänderten Bildern `MEDIA` hier und in `extras.js` hochzählen |
| `bilder/`, `karte/` | Fotos und Kartendaten |

Lokal ansehen: `python3 -m http.server` und http://localhost:8000 öffnen.

Fotos: siehe Seite „Bildnachweise“. Kartendaten: © OpenStreetMap, Overture Maps. Kartenprogramm: MapLibre GL JS. Schriften: Figtree und Young Serif (OFL 1.1).
