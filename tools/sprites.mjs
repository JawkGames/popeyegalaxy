import sharp from 'sharp';
import { openSync } from 'fontkit';
import { writeFile } from 'node:fs/promises';
const root = 'assets/src/',
  frames = {},
  atlas = [],
  cuts = {};
async function add(name, input) {
  const { data, info } = await sharp(input)
    .trim({ threshold: 32 })
    .resize(188, 188, { fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = (atlas.length % 8) * 192 + 2,
    top = Math.floor(atlas.length / 8) * 192 + 2;
  frames[name] = ['atlas', left, top, info.width, info.height];
  atlas.push({ input: data, left, top });
  cuts[name] = await sharp(input).trim({ threshold: 32 }).png().toBuffer();
}
async function sheet(file, names, xs, ys, inset = 0) {
  const n = xs.length - 1;
  for (const [k, name] of names.split(' ').entries()) {
    const i = k % n,
      j = Math.floor(k / n);
    const data = await sharp(root + file + '.png')
      .extract({
        left: xs[i] + inset,
        top: ys[j] + inset,
        width: xs[i + 1] - xs[i] - 2 * inset,
        height: ys[j + 1] - ys[j] - 2 * inset,
      })
      .png()
      .toBuffer();
    await add(name, data);
  }
}
await sheet(
  'fleet',
  ['jelly', 'octo', 'gull', 'captain', 'crab']
    .flatMap((k) => [k + 0, k + 1, k + 2])
    .join(' '),
  [0, 324, 647, 971],
  [0, 323, 623, 903, 1241, 1619],
);
await sheet('boss', 'kraken left right', [0, 479, 836, 1254], [0, 380]);
await sheet(
  'boss',
  'carrier generator turret',
  [0, 488, 854, 1254],
  [380, 787],
);
await sheet('boss', 'worm segment mine', [0, 468, 851, 1254], [787, 1254]);
await sheet(
  'items',
  'spinach triple shield magnet satellite coin blast fist',
  [0, 318, 631, 946, 1261],
  [0, 312, 624],
);
await sheet(
  'items',
  'bolt plasma laser spark',
  [0, 253, 631, 946, 1261],
  [624, 905],
);
await sheet(
  'items',
  'planet0 planet1 planet2 planet3',
  [0, 327, 631, 914, 1261],
  [905, 1247],
);
const pilot = await sharp(root + 'pilot.png')
  .extract({ left: 230, top: 0, width: 812, height: 630 })
  .composite([
    {
      input: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="812" height="630" viewBox="115 0 406 315"><path d="M135 0H521V240H390L398 279Q370 300 237 304Q160 332 153 283Q122 271 124 211L146 196Q150 180 188 176L141 110Z"/></svg>',
      ),
      blend: 'dest-in',
    },
  ])
  .png()
  .toBuffer();
await add('pilot', pilot);
const layers = [];
const blank = (width, height) =>
  sharp({ create: { width, height, channels: 4, background: '#00000000' } });
for (let row = 0; row < 3; row++) {
  for (let i = 0; i < 4; i++) {
    const hull = await sharp(root + 'hulls.png')
      .extract({
        left: (i % 2) * 627,
        top: i > 1 ? 627 : 0,
        width: 627,
        height: 627,
      })
      .modulate({ hue: [0, 112, -113][row] })
      .png()
      .toBuffer();
    const face = await sharp(pilot).resize(310).png().toBuffer();
    const ship = await sharp(hull)
      .composite([{ input: face, left: 170, top: i > 1 ? 58 : 122 }])
      .png()
      .toBuffer();
    layers.push({ input: ship, left: i * 627, top: row * 627 });
  }
}
await blank(2508, 1881)
  .composite(layers)
  .png()
  .toFile(root + 'ships.png');
await sheet(
  'ships',
  ['', 'blue', 'red']
    .flatMap((k) => ['idle', 'shoot', 'hurt', 'strong'].map((p) => k + p))
    .join(' '),
  [0, 627, 1254, 1881, 2508],
  [0, 627, 1254, 1881],
);
await sharp({
  create: { width: 1536, height: 1344, channels: 4, background: '#00000000' },
})
  .composite(atlas)
  .webp({ quality: 94 })
  .toFile('assets/atlas.webp');
await writeFile(
  'js/atlas.js',
  'export default ' + JSON.stringify(frames, null, 2) + ';\n',
);
async function layer(name, size, left, top, flip = false) {
  return {
    input: await sharp(cuts[name])
      .resize(size, size, { fit: 'inside' })
      .flop(flip)
      .png()
      .toBuffer(),
    left,
    top,
  };
}
await sharp({
  create: { width: 512, height: 512, channels: 4, background: '#00000000' },
})
  .composite([await layer('idle', 504, 48, 4)])
  .png()
  .toFile('assets/icon.png');
for (const [i, hue] of [0, 84, -70, 142].entries())
  await sharp(root + 'space.png')
    .resize(720, 1280)
    .modulate({ hue })
    .webp({ quality: 89 })
    .toFile('assets/sky' + i + '.webp');
const font = openSync('assets/lilita-one-latin-400-normal.woff2');
function title(word, y, width, fill) {
  let x = 0;
  const paths = font
    .layout(word)
    .glyphs.map((g) => {
      const path =
        '<path transform="translate(' + x + ' 0)" d="' + g.path.toSVG() + '"/>';
      x += g.advanceWidth;
      return path;
    })
    .join('');
  const s = width / x;
  return [
    [13, 154, '#080e27'],
    [10, 82, '#bd361a'],
    [0, 72, '#14132d'],
    [0, 0, fill],
  ]
    .map(
      ([dy, stroke, color]) =>
        `<g transform="translate(${360 - width / 2} ${y + dy}) scale(${s} ${-s})" fill="${color}" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round">${paths}</g>`,
    )
    .join('');
}
const label = Buffer.from(
  `<svg width="720" height="1280" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="a" x2="0" y2="1"><stop offset=".48" stop-color="#0b0927" stop-opacity="0"/><stop offset=".71" stop-color="#0b0927" stop-opacity=".89"/></linearGradient></defs><path fill="url(#a)" d="M0 0H720V1280H0Z"/><g transform="rotate(-5 360 180)">${title('POPEYE', 185, 456, '#fff3d3')}${title('GALAXY', 319, 560, '#ffbc21')}</g></svg>`,
);
await sharp('assets/sky0.webp')
  .composite([
    await layer('planet0', 306, 0, 349),
    await layer('gull2', 126, 33, 320),
    await layer('octo2', 149, 552, 344),
    await layer('jelly0', 124, 36, 588),
    await layer('crab2', 130, 565, 587),
    await layer('idle', 450, 176, 337),
    { input: label },
  ])
  .webp({ quality: 94 })
  .toFile('assets/cover.webp');
