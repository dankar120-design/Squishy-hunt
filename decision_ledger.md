<decision_ledger>
  <record id="001" kategori="Arkitektur">
    <beslut>Bygg Squishie Hunt som en Vanilla HTML5/CSS3/ES6 JS-app på GitHub Pages i repot dankar120-design/Squishy-hunt.</beslut>
    <kärna>Kompakt, lättviktig, 0ms laddningstid och 100% mobilanpassad utan tunga ramverk.</kärna>
    <motivering>Enkel distribution via länk/QR, garanterad snabbhet på iPhone Safari och noll byggsteg.</motivering>
  </record>
  <record id="002" kategori="Spelmekanik">
    <beslut>Co-op lagläge (Squishy Squad) med 5 aktiva nivåer för Del 1 i vecka 32, samt Mystery Unboxing modaler och Web Audio API ljud-synthesizer.</beslut>
    <kärna>Gemensam jakt på 1 eller 2 mobiler med roliga gåtor till Tvättmaskinen, Mollys bädd, Matbordet, DK:s kalsonger och Frysen.</kärna>
    <motivering>Skapar maximal YouTube/TikTok unboxing-känsla för 10- och 11-åringarna med koder (BOOM, SLIME, GOOFY, BANAN, SMÖR).</motivering>
  </record>
  <record id="003" kategori="Git-Integration">
    <beslut>Commit-Triggered Del 2 via hunts.json och visibilitychange event listeners i Safari.</beslut>
    <kärna>När sista paketen anländer 17-22 aug behöver DK bara aktivera Del 2 i hunts.json och göra git commit för att låsa upp Del 2 automatiskt i deras appar.</kärna>
    <motivering>Eliminerar spoiler-risken och fungerar klanderfritt utan backend-server på GitHub Pages.</motivering>
  </record>
  <record id="004" kategori="Deployment">
    <beslut>Git repo initierat och pushad till main på GitHub (https://github.com/dankar120-design/Squishy-hunt.git).</beslut>
    <kärna>Initierat git, skapat main-branch, kopplat remote origin och pushat alla källkodsfiler.</kärna>
    <motivering>Automatiserar publiceringen till GitHub Pages direkt från terminalen.</motivering>
  </record>
  <record id="005" kategori="Bugfix">
    <beslut>Löst CDN render-blocking, whitespace-validering och saknad CSS klass.</beslut>
    <kärna>Lagt till defer i script-tagg, bytt .trim() till .replace(/\s+/g, '') i valideringen, samt fixat .shake-animation.</kärna>
    <motivering>Löstes som svar på granskning via den fientliga revisionen, för att öka mobil robusthet för barn.</motivering>
  </record>
  <record id="006" kategori="UX & Polering">
    <beslut>Förbättrat flödet vid vinst och dynamisk knapptext i unboxing-modalen.</beslut>
    <kärna>Lagt till 'Spela om denna jakt' på Victory-skärmen samt dynamisk knapptext ('VISA SEGERN 🏆' på sista nivån).</kärna>
    <motivering>Eliminerar risken att fastna på segerskärmen utan möjlighet att nollställa för ett nytt lag.</motivering>
  </record>
  <record id="007" kategori="UX & Prestanda">
    <beslut>Lagt till 30s throttle för visibilitychange-fetchar samt visuell markering (.selected) i jaktlistan.</beslut>
    <kärna>Förhindrar rate-limiting/DDoS mot GitHub Pages vid skärmlåsningar och ger tydlig feedback om vald jakt när fler jakter är aktiva.</kärna>
    <motivering>Löstes som svar på Granska 2.0 för att säkra stabil drift på iOS Safari och god användarupplevelse inför Del 2.</motivering>
  </record>
  <record id="008" kategori="Funktion & Test">
    <beslut>Implementerat MILF Preview Mode / Test Mode aktiverat via URL-parameter (?milf=true / ?test=true).</beslut>
    <kärna>Rendrerar en rosa topp-banner och visar facit-kod direkt under varje gåta i spelet.</kärna>
    <motivering>Gör att mamman/föräldrar enkelt kan inspektera och provspela alla gåtor och koder utan att behöva leta runt i huset.</motivering>
  </record>
</decision_ledger>
