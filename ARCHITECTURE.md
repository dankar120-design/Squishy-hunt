# ARCHITECTURE.md - Squishie Hunt 2026

## 🎯 Systemöversikt & Mål
Squishie Hunt är en mobilanpassad skattjakts-webbapplikation avsedd för distribution via GitHub Pages. Appen är optimerad för snabb laddningstid (0ms nätverks-overheads), fungerar offline/offline-first via standard webb-API:er, och lagrar framsteg lokalt i webbläsaren utan beroende av externa databaser.

---

## 🏗️ Katalogstruktur & Ansvarsseparation

```
Squishy-hunt/
├── ARCHITECTURE.md          # Denna fil: Systemarkitektur & principer
├── decision_ledger.md       # XML-logg över arkitektoniska & operativ beslut
├── index.html               # Applikationens HTML5-skelett och vy-containrar
├── hunts.json               # Metadata för publicerade/kommande jakter (Git-trigger)
├── css/
│   ├── main.css             # CSS-variabler, globala stilar, typography & resets
│   └── components.css       # Modaler, kort, knappar, progress-bars & animationer
└── js/
    ├── game-data.js         # Speldata: Gåtor, koder, emojis, squishies (isolerat per jakt)
    ├── audio.js             # Web Audio API Synthesizer (ljudeffekter utan externa filer)
    └── app.js               # Huvudmotor: State machine, LocalStorage & Safari Lifecycle
```

---

## 🧱 Komponenter & Datamodell

### 1. Presentation & Vy-hantering (`index.html` + `css/`)
* **Vy-växling**: Enkel SPA-arkitektur (Single Page Application) där vyer styrs via `.active`-klasser i CSS utan tunga ramverk.
* **Vyer**:
  1. `lobby-view`: Lag-namn inmatning & val av tillgänglig jakt.
  2. `game-view`: Gåtor, kodinmatning, progress-bar och galleri över hittade squishies.
  3. `unboxing-modal`: Skakande kista, konfetti och kortvisning för hittad squishy.
  4. `victory-view`: Vinstskärm med slutlig trofé och sammanfattning.

### 2. Speldata & Säkerhet (`js/game-data.js` & `hunts.json`)
* `hunts.json`: Publiceras via git. Innehåller endast metadata (id, titel, status).
* `game-data.js`: Innehåller exklusivt gåtor och koder för *aktiva* jakter för att undvika spoilers i källkoden.

### 3. Ljud-synthesizer (`js/audio.js`)
* **Web Audio API**: Genererar ljudvågor i realtid (squish-pop, vinst-fanfar, felkod-brumm).
* **Noll nätverk**: Inga MP3/WAV-filer laddas ned, vilket eliminerar CORS- och laddningsproblem i iOS Safari.

### 4. Tillståndsmaskin & Persistence (`js/app.js`)
* **Partitionerad LocalStorage**: Spardata isoleras per `hunt_id` (t.ex. `squishy_squad_hunt_1_progress`).
* **Safari Visibility Lifecycle**: Lyssnar på `visibilitychange` och `focus` för att utföra `fetch('hunts.json?t=' + Date.now())` när appen öppnas igen.

---

## ⚡ Nätverk & Deployment
* **Hosting**: GitHub Pages (`https://dankar120-design.github.io/Squishy-hunt/`).
* **CORS / Assets**: Endast externa CDN-beroenden är Canvas Confetti (`canvas-confetti.browser.min.js`) samt Google Fonts (Inter & Luckiest Guy).
