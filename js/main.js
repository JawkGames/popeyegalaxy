import { C, skins, stock } from './config.js';
import { World } from './game.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { platform } from './platform.js';
import { LANGUAGES, t, select, gameTitle } from './i18n.js';
import atlas from './atlas.js';
const w = new World(),
  native = platform.isNativeApp(),
  keys = new Set(),
  pads = new Map(),
  images = {};
if (location.search === '?smoke' && !native)
  window.galaxy = { w, audio, ads, advance, revive, paint };
document.title = gameTitle;
platform.applyBodyClass();
let c,
  canvas,
  buttons = [],
  popup = '',
  busy = false,
  acc = 0,
  slow = 0,
  unavailable = 0;
const ink = '#090f28',
  cream = '#fff3cd',
  red = '#df4229',
  teal = '#234c89',
  gold = '#ffbf32',
  aqua = '#58f6ef';
const input = { turn: 0, target: null, fire: false };
function rect(x, y, a, b, r, col, line = 0, edge = ink) {
  c.beginPath();
  c.roundRect(x, y, a, b, r);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function text(v, x, y, size, color = cream, max = 1000, stroke = 0) {
  c.font = size + 'px Lilita, "Noto Color Emoji", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.strokeText(v, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(v, x, y, max);
}
function art(key, x, y, size, a = 0) {
  const [file, sx, sy, sw, sh] = atlas[key],
    s = size / Math.max(sw, sh);
  c.save();
  c.translate(x, y);
  if (a) c.rotate(a);
  c.drawImage(
    images[file],
    sx,
    sy,
    sw,
    sh,
    (-sw * s) / 2,
    (-sh * s) / 2,
    sw * s,
    sh * s,
  );
  c.restore();
}
function button(label, x, y, a, b, fn, col = red, size = 28) {
  buttons.push({ x, y, a, b, fn });
  rect(x - a / 2, y - b / 2 + 6, a, b, b * 0.42, ink, 4);
  rect(x - a / 2, y - b / 2, a, b, b * 0.42, col, 4);
  rect(
    x - a / 2 + 4,
    y - b / 2 + 4,
    a - 8,
    b - 8,
    b * 0.38,
    '#ffffff08',
    2,
    '#ffffff60',
  );
  text(label, x, y + 1, size, col === gold ? ink : cream, a - 20);
}
function ring(x, y, r, color, width = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
import { read, save } from './save.js';
let auto = read('auto', '0') === '1';
function hero(x, y, size, skin, pose) {
  if (pose === 'shoot') {
    y -= size * 0.118;
    size *= 1.236;
  }
  art((skin === 'green' ? '' : skin) + pose, x, y, size);
}
let drag = read('drag', '0') === '1';
function drawStage() {
  const clock = w.time,
    p = w.p,
    theme = Math.floor(w.n / 5) % 4;
  c.drawImage(images['sky' + theme], 0, 0);
  c.globalAlpha = 0.44;
  art(
    'planet' + theme,
    526 + Math.sin(clock * 0.12) * 80,
    ((clock * 13 + 500) % 1370) - 150,
    282,
  );
  c.globalAlpha = 1;
  for (let i = 0; i < (w.low ? 68 : 170); i++) {
    const d = 1 + (i % 3);
    c.fillStyle = ['#d6f8ff55', '#d6f8ff99', '#ffffff'][d - 1];
    c.fillRect(
      (i * 289.75) % 720,
      (i * 531 + clock * d * 54) % 1060,
      d,
      d * 1.8,
    );
  }
  c.save();
  c.translate(
    Math.sin(clock * 175) * w.shake * 23,
    Math.cos(clock * 140) * w.shake * 20,
  );
  const b = w.boss;
  if (b?.hp && b.attack === 'pull')
    for (let i = 4; i; i--)
      art(
        'segment',
        b.x + Math.sin(clock * 3 - i) * 47,
        b.y - i * 52,
        118 - 10 * i,
        1.55,
      );
  for (const e of w.enemies) {
    if (e.y < 0 || e.y > 1100) continue;
    const dive = e.state === 'dive' || e.state === 'pass';
    const sprite =
      e === b || e.side
        ? e.type
        : e.type + (dive ? 2 : Math.floor(clock * 4 + e.col * 0.2) % 2);
    c.globalAlpha = e.hurt ? 0.46 : 1;
    art(sprite, e.x, e.y, e.r * 2.45, dive ? 0.19 * Math.sin(e.age * 6) : 0);
    c.globalAlpha = 1;
    if (e.team?.escorts.length === 2)
      ring(e.x, e.y, e.r + 6, e === e.team.lead ? gold : aqua, 2);
  }
  if (b?.hp && b.armor) ring(b.x, b.y, 98, aqua, 5);
  if (b?.hp && b.attack === 'sweep' && !b.armor)
    art('turret', b.x, b.y + 76, 67, 1.57 - Math.sin(b.age * 2) * 0.59);
  for (const o of w.loot.items)
    if (o.live) art(o.type, o.x, o.y, o.type === 'coin' ? 33 : 51);
  for (const s of w.shots.items)
    if (s.live)
      art(
        s.type,
        s.x,
        s.y,
        s.type === 'laser' ? 83 : s.type === 'mine' ? 47 : 35,
        s.type === 'plasma' ? Math.atan2(s.vy, s.vx) : 0,
      );
  if (w.power.shield) ring(p.x, p.y, 60, aqua, 5);
  if (w.power.satellite) {
    const a = w.satellite();
    art('satellite', a.x, a.y, 49);
  }
  if (w.immune) c.globalAlpha = 0.7 + 0.29 * Math.cos(clock * 30);
  hero(
    p.x,
    p.y,
    126,
    w.profile.skin,
    w.flash ? 'hurt' : w.power.spinach ? 'strong' : w.fire ? 'shoot' : 'idle',
  );
  c.globalAlpha = 1;
  for (const o of w.fx.items)
    if (o.live) {
      c.globalAlpha = Math.min(1, o.ttl * 6);
      if (o.r > 10) art('blast', o.x, o.y, o.r * (1.4 - o.ttl * 3), o.ttl);
      else rect(o.x, o.y, 6, 6, 3, gold);
    }
  c.globalAlpha = 1;
  if (w.fist) {
    ring(p.x, p.y, (0.66 - w.fist) * 1850, '#bfff7099', 14);
    art('fist', p.x, p.y - 1100 * (0.65 - w.fist), 145, -0.9);
  }
  c.restore();
  if (w.flash) rect(0, 0, 720, 1060, 0, '#ff33333a');
  if (w.notice) text(w.label, 360, 740, 50, gold, 600, 7);
  if (w.phase === 'bonus') text('★ BONUS ★', 360, 165, 27, gold, 330, 4);
  rect(0, 0, 720, 144, 0, '#0a0b26dd');
  art('pilot', 48, 40, 75);
  text('×' + w.lives, 108, 42, 31);
  text(t(1) + ' ' + w.n, 235, 42, 27, cream, 146);
  text(String(w.score).padStart(7, '0'), 424, 42, 35, gold);
  if (b?.hp) {
    rect(220, 97, 350, 20, 10, ink);
    rect(223, 100, (344 * b.hp) / b.max, 14, 7, b.armor ? aqua : red);
  }
  rect(0, 1062, 720, 220, 0, '#101433', 4, '#696ca3');
  if (drag) {
    rect(32, 1123, 394, 94, 47, teal, 3, aqua);
    ring(68 + p.x * 0.45, 1170, 29, cream, 5);
    text('↔', 229, 1170, 39);
  } else
    for (const [x, dir] of [
      [119, -1],
      [330, 1],
    ]) {
      rect(
        x - 88,
        1094,
        176,
        151,
        48,
        input.turn === dir ? '#348ece' : teal,
        4,
        aqua,
      );
      c.beginPath();
      c.moveTo(x + dir * 29, 1170);
      c.lineTo(x - dir * 21, 1135);
      c.lineTo(x - dir * 21, 1205);
      c.closePath();
      c.fillStyle = cream;
      c.fill();
    }
  rect(512, 1086, 168, 168, 84, input.fire ? '#fc682e' : red, 5, '#ffcc77');
  ring(596, 1170, 73, '#ffad71');
  text(t(13), 596, 1170, 36, cream, 126, 4);
  let i = 0;
  for (const k in w.power)
    if (w.power[k]) {
      const y = 870 - 61 * i++;
      art(k, 36, y, 44);
      text(Math.ceil(w.power[k]), 78, y, 25, cream, 42, 4);
    }
}
function panel(title) {
  rect(0, 0, 720, 1280, 0, '#02152999');
  rect(36, 190, 648, 900, 48, '#151a42fa', 5, '#ffc454');
  text(title, 360, 269, 49, gold, 560, 5);
}
function shop() {
  panel(t(12));
  const p = w.profile;
  skins.forEach((k, i) => {
    const x = 172 + i * 188,
      owned = k === 'green' || p[k];
    hero(x, 403, 156, k, 'idle');
    button(
      p.skin === k ? '✓' : owned ? '◆' : '● ' + stock[k][0],
      x,
      530,
      146,
      64,
      () => w.buy(k),
      p.skin === k ? gold : teal,
    );
  });
  ['rate', 'shield', 'life', 'duration'].forEach((k, i) => {
    const y = 640 + i * 90,
      cost = stock[k][p[k]];
    text(t(15 + i), 209, y, 29, cream, 266);
    text('+' + p[k], 386, y, 30, aqua);
    button(
      cost ? '● ' + cost : '✓',
      535,
      y,
      158,
      61,
      () => w.buy(k),
      cost ? gold : teal,
    );
  });
}
function paint() {
  buttons = [];
  const menu = w.mode === 'menu';
  if (menu) c.drawImage(images.cover, 0, 0);
  else drawStage();
  if (popup) {
    if (popup === 'shop') shop();
    if (popup === 'lang') {
      panel(t(10));
      LANGUAGES.forEach(({ flag, name, code }, i) =>
        button(
          flag + ' ' + name,
          211 + 298 * (i % 2),
          357 + Math.floor(i / 2) * 79,
          278,
          62,
          () => {
            select(code);
            popup = '';
          },
          teal,
          26,
        ),
      );
    }
    if (popup === 'settings') {
      panel(t(19));
      button(
        t(14) + '   ' + (auto ? '✓' : '×'),
        360,
        488,
        470,
        92,
        () => {
          auto = !auto;
          save('auto', +auto);
        },
        auto ? gold : teal,
        36,
      );
      button(
        ['♫  +  ♪', '♪', '×'][audio.mode],
        360,
        634,
        270,
        85,
        () => audio.cycle(),
        teal,
        39,
      );
      button(
        t(20) + '  ·  ' + t(drag ? 22 : 21),
        360,
        780,
        494,
        91,
        () => {
          drag = !drag;
          save('drag', +drag);
        },
        teal,
        34,
      );
      text('v' + C.surum, 360, 918, 28);
    }
    button('×', 360, 1015, 110, 73, () => (popup = ''), red, 46);
  } else {
    if (menu) {
      text('★  ' + t(8) + '   ' + w.best, 360, 819, 32, cream, 550, 5);
      button(t(0), 360, 922, 438, 106, () => w.start(), gold, 59);
      button(t(12), 360, 1048, 438, 85, () => (popup = 'shop'), '#168663', 40);
      button(t(10), 244, 1162, 213, 76, () => (popup = 'lang'), teal, 31);
      button(t(19), 476, 1162, 213, 76, () => (popup = 'settings'), teal, 31);
    } else if (w.mode === 'play') {
      button('', 61, 107, 78, 55, pause, teal);
      for (const x of [50, 64]) rect(x, 95, 8, 24, 2, cream);
    } else {
      const paused = w.mode === 'paused',
        clear = w.mode === 'clear';
      panel(t(paused ? 2 : clear ? 7 : 5));
      text(t(1) + ' ' + w.n, 360, 386, 37);
      text(w.score, 360, 475, 64, gold);
      if (clear) text('●  +' + w.earned, 360, 554, 36, gold);
      if (clear || (!paused && !w.used))
        button(
          clear ? '▶  ● ×2' : '▶  ' + t(6),
          360,
          667,
          480,
          92,
          clear ? () => advance(true) : revive,
          gold,
          39,
        );
      button(
        t(paused || clear ? 3 : 11),
        360,
        794,
        480,
        90,
        paused ? pause : clear ? () => advance(false) : () => w.start(),
        '#168663',
        39,
      );
      button(t(4), 360, 934, 330, 78, () => (w.mode = 'menu'), red, 34);
    }
    button(
      ['♫', '♪', '×'][audio.mode],
      menu ? 58 : 145,
      menu ? 60 : 107,
      74,
      55,
      () => audio.cycle(),
      teal,
      31,
    );
    if (!native) button('⛶', 663, 110, 78, 55, full, teal, 32);
  }
  rect(544, 13, 162, 54, 27, '#092235ed', 2, gold);
  art('coin', 576, 40, 41);
  text(w.profile.gold, 645, 41, 29, gold, 90);
  if (unavailable > performance.now())
    text('⚠ AdMob', 360, 1040, 30, cream, 430, 5);
}
async function advance(double) {
  busy = true;
  try {
    if (double) {
      if (!(await ads.showRewardedInterstitial())) {
        unavailable = performance.now() + 2000;
        return;
      }
      w.credit(w.earned);
    }
    if (w.n % 3 === 0) await ads.maybeInterstitial();
    w.stage(w.n + 1);
  } finally {
    busy = false;
  }
}
async function revive() {
  busy = true;
  try {
    if (await ads.showRewarded()) {
      w.used = true;
      w.lives = 1;
      w.immune = C.immune;
      w.mode = 'play';
    } else unavailable = performance.now() + 2000;
  } finally {
    busy = false;
  }
}
async function full() {
  if (native) return;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      screen.orientation?.unlock?.();
    } else {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('portrait');
    }
  } catch {}
}
function pause() {
  keys.clear();
  pads.clear();
  if (w.mode === 'play') w.mode = 'paused';
  else if (w.mode === 'paused') w.mode = 'play';
}
window.galaxyBack = () => {
  if (busy) return true;
  if (popup) popup = false;
  else if (w.mode === 'menu') return false;
  else if (w.mode === 'over' || w.mode === 'clear') w.mode = 'menu';
  else pause();
  return true;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (w.mode === 'play') {
      w.mode = 'paused';
      pads.clear();
      keys.clear();
    }
    audio.ctx?.suspend();
  } else if (!busy) audio.ctx?.resume();
});
window.onkeydown = (e) => {
  if (e.repeat || busy) return;
  audio.init();
  keys.add(e.code);
  if (!native && e.code === 'KeyO') full();
  if (e.code === 'KeyP' || e.code === 'Escape') window.galaxyBack();
  if (e.code === 'Enter' && !popup) {
    if (w.mode === 'menu') w.start();
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  pads.clear();
};
function pointer(e) {
  if (busy) return;
  const r = canvas.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 720) / r.width,
    y = ((e.clientY - r.top) * 1280) / r.height;
  if (e.type === 'pointerdown') {
    audio.init();
    canvas.setPointerCapture(e.pointerId);
    const b = buttons.find(
      (b) => Math.abs(b.x - x) < b.a / 2 && Math.abs(b.y - y) < b.b / 2,
    );
    if (b) {
      audio.play('click');
      buttons = [];
      b.fn();
      return;
    }
    if (w.mode !== 'play') return;
    if (Math.hypot(x - 596, y - 1170) < 101) {
      pads.set(e.pointerId, 'fire');
      return;
    }
    if (x > 463 || y < 1062) return;
  } else if (typeof pads.get(e.pointerId) !== 'object') return;
  pads.set(
    e.pointerId,
    drag ? { target: (x - 68) / 0.45 } : { turn: x > 223 ? 1 : -1 },
  );
}
const key = (a, b) => Number(keys.has(a) || keys.has(b));
function tick() {
  if (busy || document.hidden) return;
  if (w.mode !== 'play') {
    pads.clear();
    return;
  }
  input.turn = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA');
  input.fire = auto || keys.has('Space');
  input.target = null;
  for (const pad of pads.values()) {
    if (typeof pad === 'string') input[pad] = true;
    else Object.assign(input, pad);
  }
  w.step(input);
}
class Galaxy extends Phaser.Scene {
  create() {
    canvas = this.game.canvas;
    canvas.onpointerdown = canvas.onpointermove = pointer;
    canvas.onpointerup = canvas.onpointercancel = (e) =>
      pads.delete(e.pointerId);
    this.surface = this.textures.createCanvas('sky0', 720, 1280);
    c = this.surface.context;
    this.add.image(0, 0, 'sky0').setOrigin(0);
    paint();
    document.querySelector('#load').remove();
    ads.init(audio);
  }
  update(time, delta) {
    acc += Math.min(120, delta);
    while (acc >= 1000 / C.fps) {
      tick();
      acc -= 1000 / C.fps;
    }
    slow = Math.max(0, slow + (delta > 1000 / C.lowFPS ? 1 : -1));
    if (slow > 70 && !w.low) {
      w.low = true;
      c.imageSmoothingQuality = 'low';
      c.imageSmoothingEnabled = false;
    }
    paint();
  }
}
await Promise.all([
  document.fonts.load('32px Lilita'),
  document.fonts.load('32px Lilita', 'Ş'),
]);
await new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(resolve)),
);
let loaded = 0;
await Promise.all(
  ['cover', 'sky0', 'atlas', 'sky1', 'sky2', 'sky3'].map(async (name) => {
    const img = new Image();
    img.src = 'assets/' + name + '.webp';
    try {
      await img.decode();
      images[name] = img;
    } catch (e) {
      throw e;
    }
    document.querySelector('#color').style.clipPath =
      'inset(0 ' + (100 - (++loaded * 100) / 6) + '% 0 0)';
  }),
);
await new Promise((resolve) => setTimeout(resolve, 120));
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 720,
  height: 1280,
  scene: Galaxy,
  banner: false,
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE },
});
