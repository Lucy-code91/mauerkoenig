# 🦎 Mauerkönig

Ein Rollenspiel mit Eidechsen fürs Handy: jagen, Sonne tanken, Gegner besiegen, ein Volk aufbauen und mit Begleitern durch den Garten ziehen.

**Spielen:** https://lucy-code91.github.io/mauerkoenig/

- Deutsch und Englisch (King of the Wall)
- Läuft im Browser, ohne Anmeldung und ohne Installation
- Version 3: der tiefe Bau, Funde mit legendären Kräften, vier Freunde mit eigener Geschichte
- Spielstände liegen nur im Browser. Umziehen: im Menü Zahnrad → Code kopieren
- Gebaut mit Vite und Canvas 2D, ohne Spiel-Framework

## Entwickeln

```sh
npm ci
npm run dev     # http://127.0.0.1:5177/mauerkoenig/
npm run build   # Ergebnis in dist/
npm run sim     # Spieltempo simulieren
node sim/texte.mjs   # fehlen Übersetzungen?
```

Jeder Push auf `main` veröffentlicht das Spiel automatisch.

Schriften: Grandstander und Atkinson Hyperlegible, siehe `public/schriften-lizenzen.txt`.
