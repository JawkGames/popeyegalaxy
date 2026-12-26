export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~5056452641',
  interstitialId: 'ca-app-pub-7983529419004158/3495958967',
  rewardedId: 'ca-app-pub-7983529419004158/5140213127',
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/6555210458',
  isTestMode: false,
  interstitialCooldown: 0,
  afterRewardQuiet: 0,
};
export const C = {
  surum: '0.01',
  fps: 60,
  lowFPS: 36,
  lives: 3,
  extra: 15000,
  immune: 3,
};
export const powers = {
  spinach: 8,
  triple: 10,
  shield: 5,
  magnet: 12,
  satellite: 10,
};
export const skins = ['green', 'blue', 'red'];
export const stock = {
  rate: [30, 75, 150],
  shield: [25, 60, 120],
  life: [100, 250],
  duration: [40, 90, 180],
  blue: [50],
  red: [90],
};
export const foes = {
  jelly: { hp: 1, r: 21, points: 100, speed: 1, path: 'arc', attack: [0] },
  octo: {
    hp: 2,
    r: 24,
    points: 180,
    speed: 0.92,
    path: 'arc',
    attack: [-140, 0, 140],
  },
  gull: { hp: 1, r: 21, points: 160, speed: 1.34, path: 'zig', attack: [0] },
  captain: {
    hp: 3,
    r: 27,
    points: 400,
    speed: 0.9,
    path: 'wing',
    attack: [-70, 70],
  },
  crab: { hp: 1, r: 22, points: 140, speed: 1, path: 'arc', attack: 'mine' },
};
export const paths = {
  arc: (u) => 155 * Math.sin(2 * Math.PI * u),
  zig: (u) => 98 * Math.sin(5 * Math.PI * u),
  wing: (u) => 118 * Math.sin(2 * Math.PI * u),
};
export const waves = [
  { every: 4, type: 'bonus', count: 16 },
  { every: 5, type: 'boss' },
  {
    every: 1,
    type: 'fleet',
    rows: ['ocoooooco', 'gogkgkgog', 'kjgjkjgjk', 'jjjjjjjjj', 'jjjjjjjjj'],
    types: { o: 'octo', g: 'gull', k: 'crab', j: 'jelly', c: 'captain' },
  },
];
export const bosses = [
  {
    type: 'kraken',
    hp: 32,
    parts: ['left', 'right'],
    period: 1.3,
    attack: 'fan',
  },
  {
    type: 'carrier',
    hp: 42,
    parts: ['generator', 'generator'],
    period: 0.24,
    attack: 'sweep',
  },
  { type: 'worm', hp: 48, parts: [], period: 0.92, attack: 'pull' },
];
