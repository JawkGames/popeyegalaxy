import {
  C,
  powers,
  skins,
  stock,
  foes,
  paths,
  waves,
  bosses,
} from './config.js';
import { read, save } from './save.js';
import { audio } from './audio.js';

const dt = 1 / C.fps,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const hit = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r;
const powerKeys = Object.keys(powers);

class Pool {
  constructor(n) {
    this.items = Array.from({ length: n }, () => ({ live: false }));
  }
  add(props) {
    const item = this.items.find((o) => !o.live);
    if (item) Object.assign(item, props, { live: true });
    return item;
  }
  reset() {
    for (const o of this.items) o.live = false;
  }
}

export class World {
  constructor() {
    this.mode = 'menu';
    this.best = +read('best', 0);
    this.profile = {
      skin: 'green',
      gold: 0,
      rate: 0,
      shield: 0,
      life: 0,
      duration: 0,
      ...JSON.parse(read('profile', '{}')),
    };
    this.shots = new Pool(100);
    this.loot = new Pool(60);
    this.fx = new Pool(130);
    this.grid = Array.from({ length: 10 * 13 }, () => []);
  }
  credit(value) {
    this.profile.gold += value;
    save('profile', JSON.stringify(this.profile));
  }
  buy(k) {
    const p = this.profile,
      skin = skins.includes(k);
    if (!(skin && (k === 'green' || p[k]))) {
      const cost = stock[k][p[k] || 0];
      if (!cost || p.gold < cost) return;
      p[k] = (p[k] || 0) + 1;
      p.gold -= cost;
    }
    if (skin) p.skin = k;
    this.credit(0);
  }
  start() {
    this.time = this.score = 0;
    this.lives = C.lives + this.profile.life;
    this.used = false;
    this.extra = false;
    this.stage(1);
  }
  stage(n) {
    this.n = n;
    this.mode = 'play';
    this.earned = 0;
    this.p = { x: 360, y: 986 };
    this.power = {};
    this.immune = 2;
    this.cool =
      this.flash =
      this.shake =
      this.fist =
      this.fire =
      this.notice =
      this.elapsed =
        0;
    this.nextDive = 4.2;
    this.enemies = [];
    this.boss = null;
    this.misses = 0;
    this.finish = null;
    for (const pool of [this.shots, this.fx, this.loot]) pool.reset();
    const spec = waves.find((w) => n % w.every === 0);
    this.phase = spec.type;
    if (spec.type === 'boss') return this.spawnBoss();
    const add = (type, col, row, delay) =>
      this.enemies.push({
        ...foes[type],
        type,
        col,
        row,
        x: 360,
        y: -80,
        state: spec.type === 'bonus' ? 'pass' : 'enter',
        age: -delay,
        hurt: 0,
      });
    if (spec.type === 'bonus') {
      for (let i = 0; i < spec.count; i++)
        add(i % 2 ? 'jelly' : 'gull', i % 4, Math.floor(i / 4), i * 0.53);
    } else
      spec.rows.forEach((line, row) =>
        [...line].forEach((k, col) =>
          add(spec.types[k], col, row, 0.38 * row + 0.095 * col),
        ),
      );
    this.total = this.enemies.length;
  }
  spawnBoss() {
    const spec = bosses[(this.n / 5 - 1) % bosses.length],
      hp = spec.hp + Math.floor(this.n / 20) * 6;
    this.phase = 'boss';
    this.boss = {
      ...spec,
      max: hp,
      hp,
      r: 77,
      x: 360,
      y: -120,
      age: 0,
      wait: 2,
      hurt: 0,
    };
    this.enemies = spec.parts.map((type, i) => ({
      type,
      side: i ? 1 : -1,
      hp: 9,
      r: 41,
      x: 360,
      y: -120,
      hurt: 0,
      state: 'part',
      points: 500,
    }));
    this.enemies.push(this.boss);
  }
  get pressure() {
    return 1 - this.enemies.length / this.total;
  }
  dive(lead) {
    const ready = this.enemies.filter(
      (e) =>
        e.state === 'idle' &&
        e !== lead &&
        e.row === lead.row &&
        Math.abs(e.col - lead.col) === 1 &&
        e.type !== 'captain',
    );
    const escorts =
      lead.type === 'captain'
        ? ready
        : Math.random() < 0.4
          ? ready.slice(0, 1)
          : [];
    const team = { lead, escorts, kills: 0 };
    const target = clamp(this.p.x, 95, 625);
    for (const e of [lead, ...escorts]) {
      Object.assign(e, {
        team,
        state: 'dive',
        age: 0,
        sx: e.x,
        sy: e.y,
        target: target + 65 * (e.col - lead.col),
        sign: lead.x < 360 ? 1 : -1,
        path: escorts.length ? 'wing' : lead.path,
        duration:
          2.85 /
          (lead.speed *
            (1 + this.pressure * 0.5 + Math.min(this.n, 25) * 0.016)),
        fired: false,
      });
    }
  }
  move(e) {
    e.age += dt;
    if (e.age < 0) return;
    const t = this.elapsed,
      u = e.age;
    if (e.state === 'pass') {
      e.x = 360 + 285 * Math.sin(u * 1.72 + e.row * Math.PI);
      e.y = -40 + u * 301 + 54 * Math.sin(u * 3);
      if (e.y > 1100) {
        e.hp = 0;
        this.misses++;
      }
      return;
    }
    if (e.state === 'dive') {
      const f = Math.min(1, u / e.duration);
      e.x = clamp(
        e.sx + (e.target - e.sx) * f + paths[e.path](f) * e.sign,
        26,
        694,
      );
      e.y = e.sy + (1110 - e.sy) * f * f - 60 * Math.sin(Math.PI * f);
      if (!e.fired && f > 0.48) {
        this.attack(e);
        e.fired = true;
      }
      if (f >= 1)
        Object.assign(e, { state: 'return', age: 0, y: -60, team: null });
      return;
    }
    const x =
      360 + 42 * Math.sin(t * 1.33) + (e.col - 4) * (67 + 4 * Math.cos(t * 2));
    const y =
      212 +
      e.row * (67 + 3 * Math.sin(t * 2)) +
      10 * Math.sin(t * 2 + e.col * 0.38);
    const f =
      e.state === 'idle'
        ? 1
        : Math.min(1, u / (e.state === 'enter' ? 1.48 : 1.18));
    e.x = x + (e.col < 4 ? 1 : -1) * Math.sin(Math.PI * f) * 218;
    e.y = -60 + (y + 60) * (1 - (1 - f) ** 2);
    if (f === 1) e.state = 'idle';
  }
  attack(e) {
    if (e.attack === 'mine') return this.shot(e, 0, 122, true, 'mine');
    const aim = clamp((this.p.x - e.x) * 0.54, -200, 200);
    for (const offset of e.attack) this.shot(e, aim + offset, 330, true);
  }
  moveBoss() {
    const b = this.boss,
      t = (b.age += dt);
    b.x = 360 + 174 * Math.sin(t * 0.96);
    b.y = Math.min(288, -125 + t * 300) + 35 * Math.sin(t * 1.7);
    b.armor = this.enemies.some((e) => e.side && e.hp > 0);
    for (const e of this.enemies)
      if (e.side) {
        e.x = b.x + e.side * (120 + 22 * Math.sin(4 * t));
        e.y =
          b.y +
          60 +
          (b.attack === 'fan' ? 110 * (1 + Math.sin(t * 2 + e.side)) : 0);
      }
    if (b.attack === 'pull')
      this.p.x = clamp(
        this.p.x + Math.sign(b.x - this.p.x) * dt * (92 + 75 * Math.cos(3 * t)),
        47,
        673,
      );
    if ((b.wait -= dt) <= 0) {
      b.wait = b.period;
      if (b.attack === 'sweep') {
        if (b.armor) {
          b.wait = 1.25;
          this.shot(b, (this.p.x - b.x) * 0.45, 322, true);
        } else this.shot(b, Math.sin(t * 2) * 270, 400, true);
      } else {
        for (let i = -2; i <= 2; i++)
          this.shot(b, i * 103 + Math.sin(t) * 80, 330, true);
      }
    }
  }
  shot(o, vx, vy, enemy = false, type = enemy ? 'plasma' : 'bolt') {
    this.shots.add({
      x: o.x,
      y: o.y + (enemy ? 12 : -36),
      vx,
      vy,
      enemy,
      type,
      r: type === 'laser' ? 16 : type === 'mine' ? 20 : 9,
      seen: type === 'laser' ? new Set() : null,
    });
  }
  shoot() {
    const laser = this.power.spinach;
    for (const vx of this.power.triple ? [-198, 0, 198] : [0])
      this.shot(this.p, vx, -910, false, laser ? 'laser' : 'bolt');
    if (this.power.satellite) this.shot(this.satellite(), 0, -900);
    this.cool = (laser ? 0.091 : 0.206) / (1 + 0.14 * this.profile.rate);
    this.fire = 0.08;
    audio.play('pop');
  }
  satellite() {
    return { x: this.p.x + (this.p.x > 600 ? -65 : 65), y: this.p.y - 5 };
  }
  award(points) {
    this.score += points;
    if (!this.extra && this.score >= C.extra) {
      this.lives++;
      this.extra = true;
      audio.play('pickup');
    }
    if (this.score > this.best) {
      this.best = this.score;
      save('best', this.best);
    }
  }
  burst(o, size) {
    this.fx.add({ x: o.x, y: o.y, vx: 0, vy: 0, ttl: 0.32, r: size });
    for (let i = 0; i < (this.low ? 3 : 9); i++)
      this.fx.add({
        x: o.x,
        y: o.y,
        vx: Math.cos(i * 7) * 190,
        vy: Math.sin(i * 7) * 190,
        ttl: 0.29,
        r: 3,
      });
  }
  damage(e) {
    if (e.hp <= 0 || e.armor) return;
    e.hurt = 0.11;
    if (--e.hp > 0) {
      this.fx.add({ x: e.x, y: e.y, vx: 0, vy: 0, ttl: 0.11, r: 4 });
      return;
    }
    this.burst(e, e === this.boss ? 180 : 78);
    audio.play('squash');
    let points = (e.points || 4000) * (e.state === 'dive' ? 2 : 1);
    if (e.state === 'dive' && e.team) {
      const team = e.team;
      if (e !== team.lead) team.kills++;
      else if (team.kills === 2) {
        points += 3000;
        this.message('+3000 ★');
      }
    }
    this.award(points);
    if (Math.random() < 0.54)
      this.loot.add({
        type: Math.random() < 0.26 ? pick(powerKeys) : 'coin',
        x: e.x,
        y: e.y,
      });
  }
  message(label) {
    this.label = label;
    this.notice = 1.6;
  }
  collect(type) {
    audio.play('pickup');
    if (type === 'coin') {
      this.earned++;
      this.credit(1);
      return;
    }
    this.power[type] =
      powers[type] +
      this.profile.duration +
      (type === 'shield' ? 2 * this.profile.shield : 0);
    if (type === 'spinach') {
      this.shake = 0.38;
      this.fist = 0.65;
      for (const s of this.shots.items) if (s.enemy) s.live = false;
      audio.play('shield');
    }
  }
  hurt() {
    if (this.immune || this.power.shield || this.mode !== 'play') return;
    this.flash = 0.34;
    this.shake = 0.25;
    this.immune = C.immune;
    this.burst(this.p, 105);
    audio.play('die');
    if (--this.lives <= 0) this.mode = 'over';
  }
  // Index centres in 96px cells. Largest radius plus laser width is 93px.
  collide() {
    for (const bin of this.grid) bin.length = 0;
    for (const e of this.enemies) {
      if (e.y < 100 || e.y > 1060 || !e.hp) continue;
      this.grid[Math.floor(e.x / 96) + 10 * Math.floor(e.y / 96)].push(e);
      if (e.state !== 'pass' && hit(e, this.p, e.r + 23)) this.hurt();
    }
    for (const s of this.shots.items)
      if (s.live) {
        s.x += dt * s.vx;
        s.y += dt * s.vy;
        if (s.y < 90 || s.y > 1070 || s.x < 0 || s.x > 720) {
          s.live = false;
          continue;
        }
        if (s.enemy) {
          if (hit(s, this.p, s.r + 22)) {
            s.live = false;
            this.hurt();
          }
          continue;
        }
        const cell = Math.floor(s.x / 96) + 10 * Math.floor(s.y / 96);
        for (let j = -10; j <= 10 && s.live; j += 10)
          for (let i = -1; i <= 1 && s.live; i++) {
            for (const e of this.grid[cell + j + i] || []) {
              if (!e.hp || s.seen?.has(e) || !hit(s, e, e.r + s.r)) continue;
              this.damage(e);
              if (s.seen) s.seen.add(e);
              else {
                s.live = false;
                break;
              }
            }
          }
      }
  }
  step(input) {
    if (this.mode !== 'play') return;
    this.time += dt;
    this.elapsed += dt;
    for (const k of [
      'fire',
      'flash',
      'immune',
      'shake',
      'cool',
      'fist',
      'notice',
    ])
      this[k] = Math.max(0, this[k] - dt);
    for (const k in this.power) this.power[k] = Math.max(0, this.power[k] - dt);
    this.p.x = clamp(
      this.p.x +
        (input.target == null
          ? (input.turn || 0) * 450 * dt
          : clamp(input.target - this.p.x, -14, 14)),
      47,
      673,
    );
    if (input.fire && !this.cool) this.shoot();
    for (const e of this.enemies) e.hurt = Math.max(0, e.hurt - dt);
    if (this.boss?.hp) this.moveBoss();
    else {
      for (const e of this.enemies) this.move(e);
      if (this.phase === 'fleet' && (this.nextDive -= dt) <= 0) {
        const idle = this.enemies.filter((e) => e.state === 'idle');
        if (idle.length) {
          const leader = idle.find(
            (e) =>
              e.type === 'captain' &&
              idle.filter(
                (a) => a.row === e.row && Math.abs(a.col - e.col) === 1,
              ).length === 2,
          );
          this.dive(
            leader && (this.elapsed < 5 || Math.random() < 0.3)
              ? leader
              : pick(idle),
          );
          this.nextDive = Math.max(
            0.49,
            2.45 - this.pressure * 1.55 - this.n * 0.043,
          );
        }
      }
    }
    this.collide();
    for (const o of this.loot.items)
      if (o.live) {
        o.y += dt * 217;
        if (o.type === 'coin' && this.power.magnet)
          o.x += clamp(this.p.x - o.x, -520 * dt, 520 * dt);
        if (hit(o, this.p, 56)) {
          o.live = false;
          this.collect(o.type);
        }
        if (o.y > 1060) o.live = false;
      }
    for (const o of this.fx.items)
      if (o.live) {
        o.x += dt * o.vx;
        o.y += dt * o.vy;
        if ((o.ttl -= dt) <= 0) o.live = false;
      }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
    if (this.enemies.length || this.mode !== 'play') return;
    if (this.finish === null) {
      this.finish = 1.45;
      this.shots.reset();
      if (this.phase === 'bonus' && !this.misses) {
        this.award(5000);
        this.message('★ +5000');
      }
    }
    if ((this.finish -= dt) > 0) return;
    if (
      this.phase === 'bonus' &&
      this.n % waves.find((w) => w.type === 'boss').every === 0
    ) {
      this.finish = null;
      this.spawnBoss();
      return;
    }
    this.earned += 5 + this.n;
    this.credit(5 + this.n);
    this.mode = 'clear';
    audio.play('clear');
  }
}
