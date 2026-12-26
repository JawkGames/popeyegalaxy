// Offline browser test. No native bridge or external network.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 720, height: 1280 },
      locale: 'tr-TR',
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.origin !== 'http://localhost') {
        errors.push(u.href);
        return route.abort();
      }
      return route.fulfill({
        path: path.join(
          process.cwd(),
          u.pathname === '/' ? 'index.html' : u.pathname,
        ),
      });
    });
    await page.goto('http://localhost/?smoke');
    await page.waitForSelector('canvas');
    await page.waitForFunction(() => !document.querySelector('#load'));
    assert.equal(await page.title(), 'Popeye Galaxy');
    const tap = async (x, y) => {
      await page.touchscreen.tap(x, y);
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
    };
    for (const mode of [1, 2, 0]) {
      await tap(58, 60);
      assert.equal(await page.evaluate(() => galaxy.audio.mode), mode);
    }
    await tap(244, 1162);
    await tap(509, 357);
    await tap(476, 1162);
    await tap(360, 780);
    assert.equal(
      await page.evaluate(() => localStorage.getItem('pg.drag')),
      '1',
    );
    await tap(360, 780);
    await tap(360, 1015);
    await tap(360, 922);
    await page.waitForFunction(() => galaxy.w.mode === 'play');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: 108, y: 1160, id: 1 },
        { x: 598, y: 1160, id: 2 },
      ],
    });
    await page.waitForFunction(
      () => galaxy.w.p.x < 330 && galaxy.w.shots.items.some((s) => s.live),
    );
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await page.keyboard.press('p');
    assert.equal(await page.evaluate(() => galaxy.w.mode), 'paused');
    console.log(
      await page.evaluate(async () => {
        const { w, paint, ads, advance, revive } = galaxy;
        const { LANGUAGES, select, t } = await import('/js/i18n.js');
        const pass = [];
        function check(ok, label) {
          if (!ok) throw Error(label);
          pass.push(label);
        }
        for (const l of LANGUAGES) {
          select(l.code);
          if (!t(22)) throw Error(l.code);
        }
        check(LANGUAGES.length === 16, 'locales');
        const step = (n, input = {}) => {
          for (let i = 0; i < n; i++) w.step(input);
        };
        w.start();
        step(240);
        paint();
        check(
          w.enemies.length === 45 &&
            w.enemies.every((e) => e.state === 'idle' && e.x > 0 && e.x < 720),
          'formation',
        );
        step(20);
        let lead = w.enemies.find((e) => e.team?.lead === e);
        check(lead?.team.escorts.length === 2, 'wing dive');
        w.immune = 20;
        w.nextDive = 100;
        step(110);
        paint();
        check(
          w.shots.items.some((s) => s.live && s.enemy),
          'dive fire',
        );
        step(100);
        check(lead.state === 'return', 'wrap');
        step(80);
        check(lead.state === 'idle', 'return');
        const kill = (e) => {
          while (e.hp > 0 && !e.armor) w.damage(e);
        };
        w.dive(lead);
        lead.team.escorts.forEach(kill);
        const base = w.score;
        kill(lead);
        check(w.score - base === 3800, 'escort order');
        w.start();
        step(260);
        lead = w.enemies.find((e) => e.team?.lead === e);
        kill(lead);
        check(w.score === 800, 'early captain');
        w.start();
        w.collect('spinach');
        check(w.power.spinach === 8, 'spinach duration');
        for (const k of ['satellite', 'triple', 'shield', 'magnet'])
          w.collect(k);
        w.immune = 0;
        w.hurt();
        step(1, { fire: true });
        paint();
        check(
          w.lives === 3 && w.shots.items.filter((s) => s.live).length === 4,
          'shield and wing guns',
        );
        const laser = w.shots.items.find((s) => s.live && s.seen);
        const enemy = w.enemies[0];
        Object.assign(enemy, { x: 300, y: 500 });
        Object.assign(laser, { x: 300, y: 500, vx: 0, vy: 0 });
        w.collide();
        w.collide();
        check(enemy.hp === 1 && laser.live, 'pierce once');
        w.loot.add({ x: 100, y: 800, type: 'coin' });
        step(50);
        check(w.earned === 1, 'magnet');
        w.award(15000);
        w.award(20000);
        check(w.lives === 4, 'one extra life');
        w.stage(4);
        step(180);
        paint();
        check(!w.shots.items.some((s) => s.live), 'peaceful bonus');
        step(700);
        check(w.mode === 'clear' && w.misses === 16, 'bonus exit');
        w.stage(20);
        let old = w.score;
        w.enemies.forEach(kill);
        step(95);
        check(w.boss && w.score >= old + 5000, 'perfect bonus then boss');
        for (const n of [5, 10, 15]) {
          w.stage(n);
          step(130);
          paint();
          const b = w.boss;
          if (n !== 15) {
            w.damage(b);
            check(b.hp === b.max && b.armor, 'protected ' + b.type);
            w.enemies.filter((e) => e.side).forEach(kill);
            step(2);
            check(!b.armor, 'parts ' + b.type);
          } else check(w.p.x !== 360, 'gravity');
          w.immune = 60;
          for (let frame = 0; frame < 1500 && w.mode === 'play'; frame++)
            w.step({ target: b.x, fire: true });
          check(w.mode === 'clear', 'defeat ' + b.type);
        }
        let count = 0;
        const original = ads.maybeInterstitial.bind(ads);
        ads.maybeInterstitial = () => {
          count++;
          return original();
        };
        const gold = w.profile.gold,
          earned = w.earned;
        await advance(true);
        check(
          w.profile.gold === gold + earned && w.n === 16 && count === 1,
          'double + interstitial',
        );
        w.lives = 1;
        w.immune = 0;
        w.hurt();
        check(w.mode === 'over', 'death');
        await revive();
        check(
          w.lives === 1 && w.used && w.mode === 'play' && w.immune > 0,
          'reward continue',
        );
        w.credit(200);
        w.buy('blue');
        w.buy('rate');
        check(w.profile.skin === 'blue' && w.profile.rate === 1, 'shop');
        paint();
        return pass;
      }),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
