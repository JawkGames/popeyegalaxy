# Popeye Galaxy

Node 22+. Install with `npm ci`. Serve this directory over HTTP for local play.
Run `node tools/sprites.mjs` after changing the source sheets. Commit the generated atlas, coordinates, icon, backgrounds, ship sheet and cover together.

- Keep fixed-step simulation in js/game.js and rendering/input in js/main.js.
- Edit combat tables and AdMob IDs in js/config.js. Keep the title invariant. Add localized strings at the same position for every language in js/i18n.js.
- Run `npm test` with Playwright Chromium installed or set CHROMIUM_PATH. The test intercepts every browser request and uses the web reward simulation.
- Android preparation lives in scripts/hazirla.js. Keep builds restricted to dispatch and mobil. Never commit credentials or generated Android projects.
