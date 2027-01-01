'use strict';

const W = 1600;
const H = 900;
const FAMS = ['bacteria', 'virus', 'mutation'];
const FAM_NAME = { bacteria: 'Bakterien', virus: 'Viren', mutation: 'Mutationen' };

const TOWERS = {
  neutrophil: {
    name: 'Neutrophiler', file: 'neutrophil', cost: 50, upCost: 90,
    upName: 'NET-Netz', upText: 'Höheres Tempo und alle 5 s ein klebriges Netz.',
    blurb: 'Schnelle Erstabwehr gegen Bakterien.',
    range: 168, interval: 0.4, interval2: 0.3, dmg: 12,
    shot: 'orb', shotSpeed: 580, color: '#9FDBFF', innate: true,
  },
  macrophage: {
    name: 'Makrophage', file: 'macrophage', cost: 80, upCost: 110,
    upName: 'Riesen-Fresszelle', upText: 'Größerer Radius. Schwache Bakterien werden sofort gefressen.',
    blurb: 'Frisst mehrere Erreger auf einmal.',
    range: 128, range2: 162, interval: 0.82, dmg: 15,
    shot: 'chomp', color: '#2CE6C5', innate: true,
  },
  dendritic: {
    name: 'Dendritische Zelle', file: 'dendritic', cost: 70, upCost: 90,
    upName: 'Turbo-Scanner', upText: 'Riesiger Scan, doppeltes Tempo, Nachbarn feuern schneller.',
    blurb: 'Scannt unbekannte Erreger.',
    range: 150, interval: 1.15, dmg: 4, scan: 190, scan2: 300,
    shot: 'spark', shotSpeed: 440, color: '#FFD166', innate: true,
  },
  bcell: {
    name: 'B-Zelle', file: 'bcell', cost: 100, upCost: 130,
    upName: 'Gedächtniszelle', upText: 'Zwei Antikörper, stärkere Markierung und Verlangsamung.',
    blurb: 'Antikörper, stark nach dem Scan.',
    range: 225, interval: 0.95, dmg: 12,
    shot: 'y', shotSpeed: 440, color: '#56CCF2', innate: false,
  },
  tkill: {
    name: 'T-Killerzelle', file: 'tkill', cost: 120, upCost: 150,
    upName: 'Präzisions-Killer', upText: 'Kritische Treffer, schneller, extra stark gegen Mutationen.',
    blurb: 'Knackt Tarnung, Panzer und Bosse.',
    range: 260, interval: 1.12, interval2: 0.76, dmg: 32,
    shot: 'needle', shotSpeed: 940, color: '#C9A6FF', innate: false,
  },
};

const ENEMIES = {
  bacteria: { family: 'bacteria', hp: 44, speed: 86, leak: 1, atp: 6, r: 26, sprite: 'bacteria' },
  armored: { family: 'bacteria', hp: 110, armor: 64, speed: 66, leak: 1, atp: 11, r: 30, sprite: 'bacteria' },
  virus: { family: 'virus', hp: 34, speed: 128, leak: 1, atp: 8, r: 24, sprite: 'virus', camo: true },
  mutation: { family: 'mutation', hp: 340, speed: 44, leak: 2, atp: 18, r: 36, sprite: 'mutation' },
  minivirus: { family: 'virus', hp: 24, speed: 156, leak: 1, atp: 4, r: 16, sprite: 'virus', camo: true },
  boss: {
    family: 'mutation', hp: 2400, armor: 80, speed: 40, leak: 5, atp: 80, r: 64,
    sprite: 'boss', boss: true, bossName: 'Mega-Mutation', shiftAt: 0.5,
  },
  shadow: {
    family: 'virus', hp: 1700, armor: 36, speed: 48, leak: 5, atp: 90, r: 62,
    sprite: 'bossLung', boss: true, bossName: 'Schatten-Virus', tip: 'shadow',
    phases: [0.65, 0.35],
  },
  colossus: {
    family: 'bacteria', hp: 2300, armor: 340, speed: 32, leak: 6, atp: 100, r: 72,
    sprite: 'bossLymph', boss: true, bossName: 'Superkeim-Koloss', tip: 'colossus',
    resistAnti: true, biofilm: true, shiftAt: 0.4,
  },
};

const TIPS = {
  start: {
    entry: 'neutrophil',
    text: 'Starte mit einem Neutrophilen! Platziere früh eine Dendritische Zelle zum Scannen.',
  },
  virus: {
    entry: 'virus',
    text: 'Viren verstecken sich in Zellen! Antibiotika helfen hier nicht – T-Killerzellen sind deine Antwort!',
  },
  anti: {
    entry: 'virus',
    text: 'Aha! Antibiotika greifen nur Bakterien an, niemals Viren!',
  },
  mutation: {
    entry: 'mutation',
    text: 'Mutierte Zellen sind zäh – markiere sie mit Antikörpern (B-Zelle)!',
  },
  shift: {
    entry: 'mutation',
    text: 'Antigen-Shift! Die Mutation hat ihre Tarnung geändert – deine Dendritische Zelle scannt neu!',
  },
  shadow: {
    entry: 'lung',
    text: 'Schatten-Virus in der Lunge! T-Killerzellen knacken seine Tarnung!',
  },
  colossus: {
    entry: 'biofilm',
    text: 'Superkeim mit Biofilm-Rüstung! Antibiotika prallen ab – kombiniere Antikörper & T-Killerzellen!',
  },
};

const LEX = [
  ['neutrophil', 'Neutrophiler', 'neutrophil',
    'Neutrophile sind die schnellen Ersthelfer im Blut. Sie stellen den Großteil der weißen Blutzellen und stürzen sich als Erste auf Bakterien. Manche werfen sogar Netze aus ihrer eigenen DNA, um Erreger festzuhalten.',
    'Günstig und flink. Das NET-Upgrade bremst ganze Gruppen.'],
  ['macrophage', 'Makrophage', 'macrophage',
    'Makrophagen sind große Fresszellen. Sie verschlingen Erreger und Zelltrümmer und räumen so das Gewebe auf. Außerdem zeigen sie anderen Immunzellen, wen es als Nächstes zu suchen gilt.',
    'Stell sie an Engstellen. Ab Stufe 2 fressen sie angeschlagene Bakterien sofort.'],
  ['dendritic', 'Dendritische Zelle', 'dendritic',
    'Dendritische Zellen sind die Späher des Immunsystems. Sie nehmen Antigene auf und tragen die Information in die Lymphknoten. Dort startet die erworbene Abwehr.',
    'Ohne Scan bleiben B- und T-Zellen schwach. Der Turbo-Scanner beschleunigt die Nachbarn.'],
  ['bcell', 'B-Zelle & Antikörper', 'bcell',
    'B-Zellen bilden Antikörper, Y-förmige Erkennungsmoleküle. Antikörper heften sich an Erreger, markieren sie für andere Zellen und können sie verklumpen. Gedächtniszellen merken sich das Muster.',
    'Erst nach dem Scan entfalten sie die Markierung. Stark gegen Schleimkapseln.'],
  ['tkill', 'T-Killerzelle', 'tkill',
    'T-Killerzellen erkennen Körperzellen, die von Viren befallen sind oder sich stark verändert haben, und schalten genau diese aus. Sie arbeiten sehr präzise.',
    'Dein Werkzeug gegen Tarn-Viren, Panzer und den Boss.'],
  ['bacteria', 'Bakterien', 'bacteria',
    'Bakterien sind eigenständige Lebewesen mit einer Zellhülle. Manche bilden eine Schleimkapsel als Panzer. Antibiotika stören ihren Bau oder ihre Vermehrung – Viren haben diesen Aufbau nicht.',
    'Der Tropf trifft nur diese Familie. Antikörper knacken die Schleimkapsel.'],
  ['virus', 'Viren & Antibiotika', 'virus',
    'Viren sind keine Zellen. Sie schleusen ihr Erbgut in Wirtszellen und lassen sich dort nachbauen. Antibiotika finden an ihnen keinen Angriffspunkt. Befallene Zellen kann eine T-Killerzelle erkennen.',
    'Gelbe Tarnblase: Neutrophile schauen weg. Fieber oder eine T-Killerzelle hilft.'],
  ['vaccine', 'Impfung / Gedächtniszellen', 'bcell',
    'Beim Impfen bekommt der Körper harmlose Antigene. Gedächtniszellen speichern das Muster, sodass die Abwehr beim echten Kontakt sofort startet, ohne lange Lernpause.',
    'Einmal pro Lauf, sobald Welle 1 geschafft ist. Der Schutz bleibt sogar beim Antigen-Shift.'],
  ['fever', 'Fieber', 'neutrophil',
    'Fieber ist eine bewusste Erhöhung der Körpertemperatur. Viele Erreger kommen damit schlechter zurecht, und Teile der Immunabwehr arbeiten schneller.',
    'Sechs Sekunden: Erreger langsamer, deine Zellen schneller, Tarnung fällt.'],
  ['mutation', 'Mutierte Zellen', 'mutation',
    'Zellen verändern sich ständig. Das Immunsystem entfernt viele entartete Zellen, bevor sie gefährlich werden. Wechseln ihre Erkennungsmerkmale, muss die Abwehr neu hinschauen. Das nennt man Antigen-Shift.',
    'Zähe Tanks. Markiere sie mit Antikörpern und hol den T-Killer. Der Boss tarnt sich einmal neu.'],
  ['lung', 'Lungenbläschen / Atemwege', 'bossLung',
    'In den Lungenbläschen geht der Sauerstoff aus der Atemluft ins Blut über. Die Wand ist hauchdünn, damit der Austausch klappt. Viren nisten sich gern in diesen Zellen ein und sind dann für viele Abwehrzellen schwer zu erkennen.',
    'Das Schatten-Virus kapselt sich in eine Wirtszelle. T-Killerzellen treffen es trotzdem. Fieber reißt die Blase auf.'],
  ['biofilm', 'Biofilm & Resistenzen', 'bossLymph',
    'Ein Biofilm ist eine Schleimschicht, in der Bakterien zusammenkleben. Antibiotika dringen dort schlecht ein, und manche Keime werden dadurch resistent. Antikörper markieren die Hülle, damit andere Immunzellen sie aufbrechen können.',
    'Der Superkeim ist immun gegen den Tropf. Markiere ihn mit Antikörpern und schick T-Killerzellen hinterher.'],
];

function weave(groups) {
  const buckets = groups.map(([type, n]) => Array.from({ length: n }, () => type));
  const out = [];
  let guard = 0;
  while (buckets.some((b) => b.length) && guard < 400) {
    guard += 1;
    for (const bucket of buckets) if (bucket.length) out.push(bucket.pop());
  }
  return out;
}

const bossSeq = weave([['armored', 4], ['virus', 4]]);
bossSeq.splice(Math.floor(bossSeq.length / 2), 0, 'boss');

const WAVE_SEQ = [
  Array(8).fill('bacteria'),
  Array(12).fill('bacteria'),
  weave([['bacteria', 6], ['virus', 4]]),
  weave([['bacteria', 8], ['armored', 4]]),
  weave([['bacteria', 10], ['virus', 6]]),
  weave([['bacteria', 6], ['mutation', 2]]),
  weave([['virus', 8], ['armored', 6]]),
  weave([['armored', 8], ['virus', 6], ['mutation', 2]]),
  weave([['virus', 10], ['bacteria', 8], ['mutation', 4]]),
  bossSeq,
];
const WAVE_GAPS = [1.55, 0.72, 0.86, 0.9, 0.68, 1.05, 0.62, 0.68, 0.56, 0.82];
const WAVE_EXPECT = [
  { bacteria: 8 },
  { bacteria: 12 },
  { bacteria: 6, virus: 4 },
  { bacteria: 8, armored: 4 },
  { bacteria: 10, virus: 6 },
  { bacteria: 6, mutation: 2 },
  { virus: 8, armored: 6 },
  { armored: 8, virus: 6, mutation: 2 },
  { virus: 10, bacteria: 8, mutation: 4 },
  { armored: 4, virus: 4, boss: 1 },
];

function withBoss(groups, bossType) {
  const seq = weave(groups);
  seq.splice(Math.floor(seq.length / 2), 0, bossType);
  return seq;
}

const LUNG_WAVES = [
  Array(8).fill('bacteria'),
  weave([['bacteria', 8], ['virus', 4]]),
  weave([['bacteria', 4], ['virus', 8]]),
  weave([['bacteria', 6], ['armored', 4], ['virus', 2]]),
  weave([['bacteria', 6], ['virus', 10]]),
  weave([['bacteria', 4], ['virus', 4], ['mutation', 2]]),
  weave([['virus', 10], ['armored', 4]]),
  weave([['armored', 4], ['virus', 8], ['mutation', 2]]),
  weave([['virus', 10], ['mutation', 4], ['bacteria', 4]]),
  withBoss([['virus', 6]], 'shadow'),
];
const LUNG_GAPS = [1.5, 0.74, 0.7, 0.82, 0.58, 0.9, 0.55, 0.58, 0.5, 0.78];
const LUNG_EXPECT = [
  { bacteria: 8 },
  { bacteria: 8, virus: 4 },
  { bacteria: 4, virus: 8 },
  { bacteria: 6, armored: 4, virus: 2 },
  { bacteria: 6, virus: 10 },
  { bacteria: 4, virus: 4, mutation: 2 },
  { virus: 10, armored: 4 },
  { armored: 4, virus: 8, mutation: 2 },
  { virus: 10, mutation: 4, bacteria: 4 },
  { virus: 6, shadow: 1 },
];

const LYMPH_WAVES = [
  weave([['bacteria', 6], ['armored', 2]]),
  weave([['bacteria', 6], ['virus', 4], ['armored', 2]]),
  weave([['bacteria', 4], ['virus', 6], ['armored', 2]]),
  weave([['armored', 6], ['virus', 4], ['bacteria', 4]]),
  weave([['virus', 6], ['armored', 6]]),
  weave([['mutation', 3], ['armored', 4], ['virus', 4]]),
  weave([['virus', 8], ['armored', 6]]),
  weave([['armored', 6], ['virus', 6], ['mutation', 3]]),
  weave([['virus', 8], ['mutation', 4], ['armored', 6]]),
  withBoss([['armored', 3], ['virus', 3]], 'colossus'),
];
const LYMPH_GAPS = [1.4, 0.8, 0.72, 0.74, 0.64, 0.88, 0.58, 0.6, 0.52, 0.8];
const LYMPH_EXPECT = [
  { bacteria: 6, armored: 2 },
  { bacteria: 6, virus: 4, armored: 2 },
  { bacteria: 4, virus: 6, armored: 2 },
  { armored: 6, virus: 4, bacteria: 4 },
  { virus: 6, armored: 6 },
  { mutation: 3, armored: 4, virus: 4 },
  { virus: 8, armored: 6 },
  { armored: 6, virus: 6, mutation: 3 },
  { virus: 8, mutation: 4, armored: 6 },
  { armored: 3, virus: 3, colossus: 1 },
];

function assertWaveList(seq, expect, label) {
  seq.forEach((wave, i) => {
    const got = {};
    wave.forEach((type) => { got[type] = (got[type] || 0) + 1; });
    const exp = expect[i];
    const keys = new Set([...Object.keys(got), ...Object.keys(exp)]);
    for (const key of keys) {
      if (got[key] !== exp[key]) throw new Error(label + ' Welle ' + (i + 1) + ' ' + key + ' ' + got[key] + '!=' + exp[key]);
    }
  });
}

function assertWaves() {
  assertWaveList(WAVE_SEQ, WAVE_EXPECT, 'Blutbahn');
  assertWaveList(LUNG_WAVES, LUNG_EXPECT, 'Lunge');
  assertWaveList(LYMPH_WAVES, LYMPH_EXPECT, 'Lymph');
}

const BLOOD_ANCHORS = [
  { x: 30, y: 450 },
  { x: 250, y: 270 },
  { x: 500, y: 650 },
  { x: 780, y: 730 },
  { x: 1060, y: 320 },
  { x: 1300, y: 250 },
  { x: 1510, y: 470 },
];

const LUNG_ANCHORS = [
  { x: 40, y: 230 }, { x: 260, y: 170 }, { x: 520, y: 200 }, { x: 700, y: 340 },
  { x: 480, y: 400 }, { x: 220, y: 340 }, { x: 140, y: 480 }, { x: 280, y: 640 },
  { x: 540, y: 700 }, { x: 800, y: 640 }, { x: 980, y: 500 }, { x: 820, y: 400 },
  { x: 1040, y: 320 }, { x: 1280, y: 400 }, { x: 1510, y: 510 },
];
const LUNG_SLOT_SPEC = [
  [0.04, 1], [0.10, 1], [0.16, 1], [0.23, -1], [0.30, 1], [0.37, -1], [0.44, -1],
  [0.51, -1], [0.58, 1], [0.65, -1], [0.72, 1], [0.79, -1], [0.855, -1], [0.91, -1], [0.96, 1],
];

const VESSEL_BLOOD = {
  glow: 'rgba(201, 74, 106, 0.45)', from: '#7E1F42', to: '#A62C52',
  rim: 'rgba(255, 214, 214, 0.22)', mouth: '#C94A6A', outer: 128, inner: 102,
};
const VESSEL_LUNG = {
  glow: 'rgba(46, 143, 163, 0.45)', from: '#4E6E8E', to: '#2E8FA3',
  rim: 'rgba(44, 230, 197, 0.35)', mouth: '#2E8FA3', outer: 108, inner: 86,
};
const VESSEL_LYMPH = {
  glow: 'rgba(255, 209, 102, 0.28)', from: '#3A2158', to: '#5A3A86',
  rim: 'rgba(255, 209, 102, 0.45)', mouth: '#E2B84A', outer: 118, inner: 92,
};

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('view');
const ctx = canvas.getContext('2d');

let paths = [];
let slots = [];
const images = {};
let audioCtx = null;
let master = null;
let tipOwner = null;
let tipEl = null;
let tipX = 0;
let tipY = 0;
let lastHitAt = 0;

const game = {
  state: 'menu',
  lexiconOpen: false,
  lexReturn: null,
  soundOn: true,
  levelId: 'blood',
  lane: 0,
};

function buildPath(anchors) {
  const raw = [];
  const seg = 28;
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const p0 = anchors[Math.max(0, i - 1)];
    const p1 = anchors[i];
    const p2 = anchors[i + 1];
    const p3 = anchors[Math.min(anchors.length - 1, i + 2)];
    for (let s = 0; s < seg; s += 1) {
      const t = s / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      raw.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  raw.push({ x: anchors[anchors.length - 1].x, y: anchors[anchors.length - 1].y });
  let len = 0;
  raw[0].dist = 0;
  for (let i = 1; i < raw.length; i += 1) {
    len += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    raw[i].dist = len;
  }
  return { samples: raw, length: len, drawUntil: null, joinDist: len };
}

function measurePath(samples) {
  let len = 0;
  samples[0].dist = 0;
  for (let i = 1; i < samples.length; i += 1) {
    len += Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
    samples[i].dist = len;
  }
  return { samples, length: len, drawUntil: null, joinDist: len };
}

function pointAt(dist, pathIndex) {
  const track = paths[pathIndex || 0];
  const s = track.samples;
  if (dist <= 0) return normalAt(s[0], s[0], s[1]);
  if (dist >= track.length) return normalAt(s[s.length - 1], s[s.length - 2], s[s.length - 1]);
  let lo = 1;
  let hi = s.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (s[mid].dist < dist) lo = mid + 1;
    else hi = mid;
  }
  const a = s[lo - 1];
  const b = s[lo];
  const span = (b.dist - a.dist) || 1;
  const t = (dist - a.dist) / span;
  return normalAt({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, a, b);
}

function normalAt(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const n = Math.hypot(dx, dy) || 1;
  return { x: point.x, y: point.y, nx: -dy / n, ny: dx / n };
}

function offsetSlot(pathIndex, distOnPath, sign, offset) {
  const p = pointAt(distOnPath, pathIndex);
  let x = p.x + p.nx * offset * sign;
  let y = p.y + p.ny * offset * sign;
  for (let g = 0; g < 16 && (x < 52 || x > 1475 || y < 136 || y > 852); g += 1) {
    x -= p.nx * sign * 8;
    y -= p.ny * sign * 8;
  }
  return { x, y, dist: distOnPath };
}

function buildBloodSlots() {
  const out = [];
  const length = paths[0].length;
  const a = length * 0.07;
  const b = length * 0.9;
  for (let i = 0; i < 14; i += 1) {
    const distOnPath = a + (b - a) * ((i + 0.5) / 14);
    const sign = i % 2 === 0 ? 1 : -1;
    out.push(offsetSlot(0, distOnPath, sign, 86));
  }
  return out;
}

function buildLungSlots() {
  return LUNG_SLOT_SPEC.map(([t, sign]) => offsetSlot(0, paths[0].length * t, sign, 76));
}

function buildLymphPaths() {
  const headA = [
    { x: 40, y: 200 }, { x: 220, y: 160 }, { x: 460, y: 250 }, { x: 700, y: 200 }, { x: 960, y: 400 },
  ];
  const headB = [
    { x: 40, y: 720 }, { x: 240, y: 800 }, { x: 500, y: 700 }, { x: 740, y: 760 }, { x: 960, y: 400 },
  ];
  const tail = [{ x: 1160, y: 360 }, { x: 1340, y: 450 }, { x: 1510, y: 500 }];
  const pathA = buildPath(headA.concat(tail));
  const pathBfull = buildPath(headB.concat(tail));
  const join = { x: 960, y: 400 };
  let ia = 0;
  let best = Infinity;
  pathA.samples.forEach((sample, index) => {
    const dd = (sample.x - join.x) ** 2 + (sample.y - join.y) ** 2;
    if (dd < best) { best = dd; ia = index; }
  });
  const jx = pathA.samples[ia].x;
  const jy = pathA.samples[ia].y;
  let ib = 0;
  best = Infinity;
  pathBfull.samples.forEach((sample, index) => {
    const dd = (sample.x - jx) ** 2 + (sample.y - jy) ** 2;
    if (dd < best) { best = dd; ib = index; }
  });
  const copy = (sample) => ({ x: sample.x, y: sample.y });
  const merged = pathBfull.samples.slice(0, ib).map(copy).concat(pathA.samples.slice(ia).map(copy));
  const pathB = measurePath(merged);
  pathB.drawUntil = pathB.samples[ib].dist;
  pathB.joinDist = pathB.drawUntil;
  pathA.joinDist = pathA.samples[ia].dist;
  return [pathA, pathB];
}

function pushSlotRange(out, pathIndex, d0, d1, count, offset, sign0) {
  for (let i = 0; i < count; i += 1) {
    const distOnPath = d0 + (d1 - d0) * ((i + 0.5) / count);
    const sign = i % 2 === 0 ? sign0 : -sign0;
    out.push(offsetSlot(pathIndex, distOnPath, sign, offset));
  }
}

function buildLymphSlots() {
  const out = [];
  const joinA = paths[0].joinDist;
  const joinB = paths[1].joinDist;
  pushSlotRange(out, 0, 80, joinA - 40, 6, 80, 1);
  pushSlotRange(out, 1, 80, joinB - 30, 5, 80, -1);
  pushSlotRange(out, 0, joinA + 40, paths[0].length * 0.92, 5, 78, 1);
  return out;
}

const LEVELS = [
  {
    id: 'blood', name: 'Blutbahn', diff: 'Leicht – klassisch', bossHint: 'Mega-Mutation',
    startAtp: 220, hpScale: 1, waves: WAVE_SEQ, gaps: WAVE_GAPS, decor: 'rbc', bg: 'bg',
    wash: 'rgba(61, 16, 39, 0.3)', fallback: ['#571936', '#3D1027'], vessel: VESSEL_BLOOD,
    makePaths() { return [buildPath(BLOOD_ANCHORS)]; },
    makeSlots: buildBloodSlots,
  },
  {
    id: 'lung', name: 'Lungenbläschen', diff: 'Mittel', bossHint: 'Schatten-Virus',
    startAtp: 240, hpScale: 1.1, waves: LUNG_WAVES, gaps: LUNG_GAPS, decor: 'o2', bg: 'bgLung',
    wash: 'rgba(92, 42, 58, 0.34)', fallback: ['#E7B7AE', '#6EBAD0'], vessel: VESSEL_LUNG,
    makePaths() { return [buildPath(LUNG_ANCHORS)]; },
    makeSlots: buildLungSlots,
  },
  {
    id: 'lymph', name: 'Lymphknoten', diff: 'Herausforderung', bossHint: 'Superkeim-Koloss',
    startAtp: 270, hpScale: 1.2, waves: LYMPH_WAVES, gaps: LYMPH_GAPS, decor: 'gold', bg: 'bgLymph',
    wash: 'rgba(16, 8, 32, 0.34)', fallback: ['#2A1848', '#120A22'], vessel: VESSEL_LYMPH,
    makePaths: buildLymphPaths,
    makeSlots: buildLymphSlots,
  },
];

function applyLevel(id) {
  const level = LEVELS.find((entry) => entry.id === id) || LEVELS[0];
  game.level = level;
  game.levelId = level.id;
  paths = level.makePaths();
  slots = level.makeSlots().map((slot, index) => ({
    i: index, x: slot.x, y: slot.y, dist: slot.dist, tower: null,
  }));
}

function resetRun() {
  game.time = 0;
  game.played = 0;
  game.atp = game.level ? game.level.startAtp : 220;
  game.lane = 0;
  game.hp = 20;
  game.wave = 1;
  game.killed = 0;
  game.speed = 1;
  game.fever = 0;
  game.intermission = 0;
  game.waveActive = false;
  game.queue = [];
  game.gap = 1;
  game.spawnLeft = 0;
  game.enemies = [];
  game.projectiles = [];
  game.particles = [];
  game.floats = [];
  game.effects = [];
  game.selected = -1;
  game.hover = -1;
  game.pop = null;
  game.preview = null;
  game.aiming = null;
  game.vaxOpen = false;
  game.vaxUsed = false;
  game.vaccineUnlocked = false;
  game.shifted = false;
  game.seen = {};
  game.knowledge = {
    bacteria: { decoded: false, progress: 0, vaccinated: false },
    virus: { decoded: false, progress: 0, vaccinated: false },
    mutation: { decoded: false, progress: 0, vaccinated: false },
  };
  game.cd = { fever: 0, anti: 0 };
  game.shake = 0;
  game.flash = 0;
  game.banner = null;
  game.heartT = 0.8;
  game.scanSfx = 0;
  game.uid = 1;
  game.readOnly = false;
  for (const slot of slots) slot.tower = null;
  const box = $('toasts');
  if (box) box.replaceChildren();
}

function armWave(n) {
  const level = game.level;
  game.wave = n;
  game.waveActive = true;
  game.intermission = 0;
  game.queue = level.waves[n - 1].slice();
  game.gap = level.gaps[n - 1];
  game.spawnLeft = 0.45;
  game.lane = 0;
  game.banner = { text: 'Welle ' + n, life: 1.5 };
}

function startRun(id) {
  const levelId = typeof id === 'string' ? id : (game.levelId || 'blood');
  game.lexiconOpen = false;
  game.lexReturn = null;
  game.vaxOpen = false;
  applyLevel(levelId);
  resetRun();
  game.state = 'playing';
  armWave(1);
  showToast('start');
  ensureAudio();
}

function clears() {
  try {
    const raw = JSON.parse(localStorage.getItem('immu-td-clears') || '[]');
    return Array.isArray(raw) ? raw.filter((id) => typeof id === 'string') : [];
  } catch (err) {
    return [];
  }
}

function paintClears() {
  const got = new Set(clears());
  document.querySelectorAll('.level-card').forEach((btn) => {
    const mark = btn.querySelector('.clear');
    if (mark) mark.hidden = !got.has(btn.dataset.level);
  });
}

function rememberClear(id) {
  const got = clears();
  if (!got.includes(id)) got.push(id);
  try { localStorage.setItem('immu-td-clears', JSON.stringify(got)); } catch (err) { /* privater Modus */ }
  paintClears();
}

function goMenu() {
  game.lexiconOpen = false;
  game.lexReturn = null;
  game.vaxOpen = false;
  game.pop = null;
  game.aiming = null;
  game.state = 'menu';
  resetRun();
}

function formatTime(t) {
  const s = Math.max(0, Math.floor(t));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function endGame(win) {
  if (game.state === 'victory' || game.state === 'gameover') return;
  game.state = win ? 'victory' : 'gameover';
  game.pop = null;
  game.aiming = null;
  game.vaxOpen = false;
  game.waveActive = false;
  const decoded = FAMS.filter((fam) => game.knowledge[fam].decoded).length;
  const idx = LEVELS.findIndex((entry) => entry.id === game.levelId);
  const next = win ? LEVELS[idx + 1] : null;
  $('end-title').textContent = win ? 'Geschafft!' : 'Das Herz ist überrannt';
  $('end-sub').textContent = win
    ? (next
      ? game.level.name + ' ist gehalten. Das Herz schlägt ruhig weiter.'
      : 'Alle Körperregionen sind gehalten. Das Herz schlägt ruhig weiter.')
    : 'Zu viele Erreger haben das Herz erreicht. Versuch es noch einmal.';
  $('end-next').hidden = !next;
  if (win) rememberClear(game.levelId);
  const rows = [
    ['Erreger gestoppt', String(game.killed)],
    ['Erreger entschlüsselt', decoded + ' / 3'],
    ['Übrige Herz-HP', Math.max(0, game.hp) + ' / 20'],
    ['Spielzeit', formatTime(game.played)],
  ];
  $('end-stats').replaceChildren();
  for (const [label, value] of rows) {
    const li = document.createElement('li');
    const a = document.createElement('span');
    const b = document.createElement('span');
    a.textContent = label;
    b.textContent = value;
    li.append(a, b);
    $('end-stats').append(li);
  }
  if (win) sfxChord();
}

function showToast(id) {
  if (!TIPS[id] || game.seen[id]) return;
  game.seen[id] = true;
  const el = document.createElement('div');
  el.className = 'toast';
  const p = document.createElement('p');
  p.textContent = TIPS[id].text;
  const actions = document.createElement('div');
  actions.className = 'toast-actions';
  const more = document.createElement('button');
  more.type = 'button';
  more.textContent = 'Mehr lesen';
  more.addEventListener('click', () => {
    el.remove();
    openLexicon(TIPS[id].entry);
  });
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'x';
  close.textContent = '✕';
  close.addEventListener('click', () => el.remove());
  actions.append(more, close);
  el.append(p, actions);
  $('toasts').append(el);
  setTimeout(() => el.remove(), 6000);
}

function openLexicon(entry) {
  if (!game.lexiconOpen) {
    if (game.state === 'menu') game.lexReturn = 'menu';
    else if (game.state === 'paused') game.lexReturn = 'paused';
    else if (game.state === 'playing') {
      game.lexReturn = 'playing';
      game.state = 'paused';
      game.aiming = null;
      game.pop = null;
    } else return;
    game.lexiconOpen = true;
  }
  if (tipOwner === 'canvas') { tipOwner = null; hideTip(); }
  document.querySelectorAll('.lex-card').forEach((card) => {
    card.classList.toggle('hi', card.dataset.id === entry);
  });
  if (entry) {
    const card = document.querySelector('.lex-card[data-id="' + entry + '"]');
    if (card) card.scrollIntoView({ block: 'nearest' });
  }
}

function closeLexicon() {
  if (!game.lexiconOpen) return;
  game.lexiconOpen = false;
  const back = game.lexReturn;
  game.lexReturn = null;
  if (back === 'playing') game.state = 'playing';
}

function pauseGame() {
  if (game.state !== 'playing') return;
  game.state = 'paused';
  game.aiming = null;
  game.pop = null;
  game.shake = 0;
}

function togglePause() {
  if (game.lexiconOpen || game.vaxOpen) return;
  if (game.state === 'playing') pauseGame();
  else if (game.state === 'paused') game.state = 'playing';
}

function ensureAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || audioCtx === false) return;
  try {
    if (!audioCtx) {
      audioCtx = new AC();
      master = audioCtx.createGain();
      master.gain.value = game.soundOn ? 0.22 : 0;
      master.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (err) {
    audioCtx = false;
  }
}

function setSound(on) {
  game.soundOn = on;
  if (master) master.gain.value = on ? 0.22 : 0;
}

function tone(freq, dur, type, vol, slide) {
  if (!game.soundOn || !audioCtx || !master) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function sfxPlop() { tone(540, 0.08, 'sine', 0.07, 780); }
function sfxHit() {
  if (!audioCtx || audioCtx.currentTime - lastHitAt < 0.045) return;
  lastHitAt = audioCtx.currentTime;
  tone(280, 0.04, 'triangle', 0.035);
}
function sfxScan() { tone(880, 0.07, 'sine', 0.03, 1240); }
function sfxChord() {
  tone(523, 0.18, 'sine', 0.05);
  tone(659, 0.22, 'sine', 0.045);
  tone(784, 0.26, 'sine', 0.04);
}
function sfxHeart() {
  tone(74, 0.12, 'sine', 0.07);
  setTimeout(() => tone(58, 0.14, 'sine', 0.05), 130);
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function hiddenEnemy(e) { return e.camo > 0 && game.fever <= 0; }

function canHit(tower, e) {
  if (!e || e.dead || e.hp <= 0) return false;
  if (e.forceCamo > 0 && game.fever <= 0) return tower.type === 'tkill';
  if (!hiddenEnemy(e)) return true;
  if (tower.type === 'tkill' || tower.type === 'dendritic') return true;
  if (tower.type === 'bcell' && game.knowledge.virus.decoded) return true;
  return false;
}

function pathProgress(enemy) {
  const track = paths[enemy.pathIndex] || paths[0];
  return enemy.dist / (track.length || 1);
}

function towerRange(tower) {
  const spec = TOWERS[tower.type];
  if (tower.level === 2 && spec.range2) return spec.range2;
  return spec.range;
}

function scanRange(tower) {
  const spec = TOWERS[tower.type];
  return tower.level === 2 ? spec.scan2 : spec.scan;
}

function neighborBuff(index) {
  for (const j of [index - 1, index + 1]) {
    const slot = slots[j];
    if (slot && slot.tower && slot.tower.type === 'dendritic' && slot.tower.level === 2) return true;
  }
  return false;
}

function targetsInRange(slot, tower, range, limit) {
  const list = game.enemies.filter((e) => canHit(tower, e) && dist(slot, e) <= range);
  list.sort((a, b) => pathProgress(b) - pathProgress(a));
  return list.slice(0, limit);
}

function applySlow(e, amount, dur) {
  e.slow = Math.min(0.65, Math.max(e.slow, amount));
  e.slowT = Math.max(e.slowT, dur);
}

function spawnFloat(x, y, text, color) {
  const pad = Math.max(84, Math.min(240, String(text).length * 8));
  game.floats.push({
    x: Math.max(pad, Math.min(W - pad, x)),
    y: Math.max(128, Math.min(H - 36, y)),
    text, color, life: 0.85, vy: -36,
  });
  if (game.floats.length > 48) game.floats.shift();
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const s = 28 + Math.random() * 90;
    game.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 16,
      life: 0.35 + Math.random() * 0.3,
      color,
      r: 2 + Math.random() * 2.5,
    });
  }
  if (game.particles.length > 200) game.particles.splice(0, game.particles.length - 200);
}

function killEnemy(e) {
  if (!e || e.dead || e.leaked) return;
  e.dead = true;
  e.hp = 0;
  game.killed += 1;
  game.atp += e.reward;
  spawnFloat(e.x + 16, e.y - 6, '+' + e.reward, '#FFD166');
  burst(e.x, e.y, e.boss ? '#FFD166' : '#FFF8EE', e.boss ? 20 : 8);
  sfxPlop();
}

function antigenShift() {
  const know = game.knowledge.mutation;
  if (!know.vaccinated) {
    know.decoded = false;
    know.progress = 0;
  }
  game.flash = 0.55;
  game.effects.push({ kind: 'bolt', life: 0.5, max: 0.5, bolts: [makeBolt(), makeBolt()] });
  showToast('shift');
  game.banner = { text: know.vaccinated ? 'Gedächtnis hält!' : 'Neu scannen!', life: 2.1 };
}

function makeBolt() {
  const pts = [{ x: 760 + Math.random() * 160, y: 70 }];
  for (let i = 0; i < 7; i += 1) {
    const prev = pts[pts.length - 1];
    pts.push({ x: prev.x + (Math.random() - 0.5) * 180, y: prev.y + 55 + Math.random() * 40 });
  }
  return pts;
}

function damageEnemy(e, raw, opt) {
  if (!e || e.dead || e.hp <= 0) return;
  opt = opt || {};
  const known = !!game.knowledge[e.family].decoded;
  let dmg = raw;
  if (opt.adaptive) dmg *= known ? 2.5 : 0.6;
  if (e.markT > 0) dmg *= 1 + e.markBonus;
  if (opt.vsMut && e.family === 'mutation') dmg *= 1.4;
  if (opt.crit) dmg *= 2;
  if (!Number.isFinite(dmg) || dmg < 0) dmg = 0;
  const hp0 = e.hp;
  const ar0 = e.armor;
  if (e.biofilm && e.armor > 0 && (e.markT > 0 || (opt.mark && known))) {
    e.armor = Math.max(0, e.armor - dmg * 2);
  }
  if (e.armor > 0 && opt.shred) {
    e.armor = Math.max(0, e.armor - dmg * 3);
    if (e.armor === 0) e.hp -= dmg;
  } else if (e.armor > 0 && opt.pierce) {
    const direct = dmg * opt.pierce;
    const rest = dmg - direct;
    e.hp -= direct;
    const soak = Math.min(e.armor, rest);
    e.armor -= soak;
    e.hp -= rest - soak;
  } else if (e.armor > 0) {
    const soak = Math.min(e.armor, dmg);
    e.armor -= soak;
    e.hp -= dmg - soak;
  } else {
    e.hp -= dmg;
  }
  const dealt = Math.max(0, Math.round(hp0 - e.hp));
  if (dealt > 0) spawnFloat(e.x, e.y - e.r, (opt.crit ? 'Krit ' : '') + dealt, opt.crit ? '#FFD166' : '#FFF8EE');
  else if (ar0 > e.armor) spawnFloat(e.x, e.y - e.r, 'Panzer', '#B8FFF0');
  e.flash = 0.12;
  if (opt.mark && known) {
    e.markT = 2.6;
    e.markBonus = opt.markBonus || 0.35;
    applySlow(e, opt.slow || 0.18, 2.6);
  }
  if (opt.devour && e.family === 'bacteria' && !e.boss && e.hp > 0 && e.hp <= e.maxHp * 0.25) {
    e.hp = 0;
    game.atp += 5;
    spawnFloat(e.x, e.y - e.r - 18, '+5 ATP', '#FFD166');
  }
  if (e.phases && e.hp > 0) {
    for (let i = 0; i < e.phases.length; i += 1) {
      if (!e.phaseDone[i] && e.hp <= e.maxHp * e.phases[i]) {
        e.phaseDone[i] = true;
        e.forceCamo = Math.max(e.forceCamo, 4);
        spawnMinis(e);
        spawnFloat(e.x, e.y - e.r - 12, 'Wirtszelle!', '#B8F4FF');
      }
    }
  }
  if (e.shiftAt && !e.shiftDone && e.hp > 0 && e.hp <= e.maxHp * e.shiftAt) {
    e.shiftDone = true;
    game.shifted = true;
    antigenShift();
  }
  if (e.hp <= 0) killEnemy(e);
}

function enemyById(id) {
  return game.enemies.find((e) => e.id === id && e.hp > 0 && !e.dead) || null;
}

function makeEnemy(type, pathIndex, distOnPath) {
  const spec = ENEMIES[type];
  const scale = game.level ? game.level.hpScale : 1;
  const hp = spec.hp * scale;
  const track = paths[pathIndex] || paths[0];
  const at = Math.max(0, Math.min(distOnPath || 0, track.length));
  const p = pointAt(at, pathIndex);
  return {
    id: game.uid++,
    type,
    family: spec.family,
    hp,
    maxHp: hp,
    armor: spec.armor || 0,
    maxArmor: spec.armor || 0,
    speed: spec.speed,
    leak: spec.leak,
    reward: spec.atp,
    r: spec.r,
    sprite: spec.sprite,
    boss: !!spec.boss,
    bossName: spec.bossName || '',
    pathIndex,
    dist: at,
    x: p.x,
    y: p.y,
    camoType: !!spec.camo,
    camo: 0,
    camoCd: 0.35 + Math.random() * 1.55,
    forceCamo: 0,
    phases: spec.phases ? spec.phases.slice() : null,
    phaseDone: spec.phases ? spec.phases.map(() => false) : null,
    shiftAt: spec.shiftAt || 0,
    shiftDone: false,
    biofilm: !!spec.biofilm,
    resistAnti: !!spec.resistAnti,
    markT: 0,
    markBonus: 0,
    slow: 0,
    slowT: 0,
    flash: 0,
    dead: false,
    leaked: false,
  };
}

function spawnEnemy(type) {
  const spec = ENEMIES[type];
  const pathIndex = paths.length > 1 ? (game.lane % paths.length) : 0;
  if (paths.length > 1) game.lane += 1;
  const enemy = makeEnemy(type, pathIndex, 0);
  game.enemies.push(enemy);
  if (spec.family === 'virus' && !spec.boss) showToast('virus');
  if (type === 'mutation') showToast('mutation');
  if (spec.tip) showToast(spec.tip);
}

function spawnMinis(boss) {
  [30, 66].forEach((back) => {
    game.enemies.push(makeEnemy('minivirus', boss.pathIndex, Math.max(0, boss.dist - back)));
  });
  showToast('virus');
}

function fireOptions(tower) {
  if (tower.type === 'bcell') {
    const mem = tower.level === 2;
    return {
      adaptive: true,
      shred: true,
      mark: true,
      markBonus: mem ? 0.5 : 0.35,
      slow: mem ? 0.3 : 0.18,
      source: tower.type,
    };
  }
  if (tower.type === 'tkill') {
    return {
      adaptive: true,
      pierce: 0.55,
      vsMut: tower.level === 2,
      crit: tower.level === 2 && Math.random() < 0.25,
      source: tower.type,
    };
  }
  return { source: tower.type };
}

function spawnShot(slot, enemy, spec, opt) {
  game.projectiles.push({
    x: slot.x,
    y: slot.y - 6,
    tx: enemy.x,
    ty: enemy.y,
    target: enemy.id,
    speed: spec.shotSpeed,
    dmg: spec.dmg,
    kind: spec.shot,
    opt,
    alive: true,
  });
}

function updateTowers(dt) {
  for (const slot of slots) {
    const tower = slot.tower;
    if (!tower) continue;
    if (tower.born > 0) tower.born = Math.max(0, tower.born - dt);
    const spec = TOWERS[tower.type];
    const range = towerRange(tower);
    let mul = game.fever > 0 ? 1.25 : 1;
    if (neighborBuff(slot.i)) mul *= 1.15;
    if (tower.type === 'neutrophil' && tower.level === 2) {
      tower.net -= dt;
      if (tower.net <= 0) {
        const netTarget = targetsInRange(slot, tower, range, 1)[0];
        if (netTarget) {
          tower.net = 5;
          game.effects.push({ kind: 'net', x: netTarget.x, y: netTarget.y, r: 78, life: 1.55, max: 1.55 });
        } else tower.net = 0;
      }
    }
    tower.cd -= dt * mul;
    if (tower.cd > 0) continue;
    const interval = tower.level === 2 && spec.interval2 ? spec.interval2 : spec.interval;
    if (tower.type === 'macrophage') {
      const list = targetsInRange(slot, tower, range, 4);
      if (!list.length) { tower.cd = 0; continue; }
      tower.cd = interval;
      for (const enemy of list) {
        damageEnemy(enemy, spec.dmg, { devour: tower.level === 2, source: 'macrophage' });
        burst(enemy.x, enemy.y, spec.color, 4);
      }
      sfxHit();
      continue;
    }
    const count = tower.type === 'bcell' && tower.level === 2 ? 2 : 1;
    const list = targetsInRange(slot, tower, range, count);
    if (!list.length) { tower.cd = 0; continue; }
    tower.cd = interval;
    for (let i = 0; i < count; i += 1) {
      const enemy = list[Math.min(i, list.length - 1)];
      const opt = fireOptions(tower);
      if (i === 1 && tower.type === 'bcell') opt.crit = false;
      spawnShot(slot, enemy, spec, opt);
    }
  }
}

function updateProjectiles(dt) {
  for (const shot of game.projectiles) {
    if (!shot.alive) continue;
    const tgt = enemyById(shot.target);
    if (tgt) { shot.tx = tgt.x; shot.ty = tgt.y; }
    const dx = shot.tx - shot.x;
    const dy = shot.ty - shot.y;
    const d = Math.hypot(dx, dy);
    if (!Number.isFinite(d) || d < 12) {
      shot.alive = false;
      const hit = tgt || game.enemies.find((e) => canHit({ type: shot.opt.source || 'neutrophil' }, e) && dist(e, shot) < 42);
      if (hit) damageEnemy(hit, shot.dmg, shot.opt);
      sfxHit();
      continue;
    }
    const step = shot.speed * dt;
    shot.x += dx / d * Math.min(step, d);
    shot.y += dy / d * Math.min(step, d);
  }
  game.projectiles = game.projectiles.filter((shot) => shot.alive);
}

function updateEnemies(dt) {
  for (const effect of game.effects) {
    if (effect.kind !== 'net') continue;
    for (const enemy of game.enemies) {
      if (!enemy.dead && dist(enemy, effect) <= effect.r) applySlow(enemy, 0.45, 0.28);
    }
  }
  for (const enemy of game.enemies) {
    if (enemy.dead) continue;
    if (enemy.flash > 0) enemy.flash = Math.max(0, enemy.flash - dt);
    if (enemy.markT > 0) enemy.markT = Math.max(0, enemy.markT - dt);
    if (enemy.slowT > 0) {
      enemy.slowT -= dt;
      if (enemy.slowT <= 0) { enemy.slowT = 0; enemy.slow = 0; }
    }
    if (enemy.forceCamo > 0) {
      if (game.fever > 0) enemy.forceCamo = 0;
      else enemy.forceCamo -= dt;
    }
    if (enemy.camoType) {
      if (game.fever > 0) enemy.camo = 0;
      else if (enemy.camo > 0) enemy.camo -= dt;
      else {
        enemy.camoCd -= dt;
        // Kurze, wiederkehrende Tarnung: ein Neutrophiler verfehlt oft, die T-Killerzelle nicht.
        if (enemy.camoCd <= 0) { enemy.camo = 2.05; enemy.camoCd = 2.2; }
      }
    }
    let slow = enemy.slowT > 0 ? enemy.slow : 0;
    if (game.fever > 0) slow = Math.min(0.65, slow + 0.4);
    else slow = Math.min(0.65, slow);
    const track = paths[enemy.pathIndex] || paths[0];
    enemy.dist += enemy.speed * (1 - slow) * dt;
    const p = pointAt(Math.min(enemy.dist, track.length), enemy.pathIndex);
    enemy.x = p.x;
    enemy.y = p.y;
    if (enemy.dist >= track.length) {
      enemy.dead = true;
      enemy.leaked = true;
      hurtHeart(enemy.leak);
    }
  }
}

function hurtHeart(n) {
  if (game.state !== 'playing') return;
  game.hp -= n;
  game.shake = 0.42;
  tone(150, 0.09, 'sine', 0.06, 80);
  if (game.hp <= 0) {
    game.hp = 0;
    endGame(false);
  }
}

function badgePoint(fam) {
  const el = $('badge-' + fam);
  const rect = el.getBoundingClientRect();
  return clientToLogical(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function updateScans(dt) {
  let any = false;
  for (const fam of FAMS) {
    const know = game.knowledge[fam];
    if (know.decoded) continue;
    let power = 0;
    for (const slot of slots) {
      const tower = slot.tower;
      if (!tower || tower.type !== 'dendritic') continue;
      const range = scanRange(tower);
      const hit = game.enemies.some((e) => !e.dead && e.hp > 0 && e.family === fam && dist(slot, e) <= range);
      if (hit) power += tower.level === 2 ? 2 : 1;
    }
    if (power <= 0) continue;
    any = true;
    power = Math.min(2.5, power);
    know.progress += dt * power / 3.6;
    if (Math.random() < dt * 2.4) {
      const pool = game.enemies.filter((e) => !e.dead && e.hp > 0 && e.family === fam);
      if (pool.length) {
        const enemy = pool[Math.floor(Math.random() * pool.length)];
        const target = badgePoint(fam);
        game.effects.push({
          kind: 'orb', sx: enemy.x, sy: enemy.y, tx: target.x, ty: target.y,
          life: 0.8, max: 0.8,
        });
      }
    }
    if (know.progress >= 1) {
      know.decoded = true;
      know.progress = 1;
      game.banner = { text: 'Antigen entschlüsselt!', life: 2.1 };
      burst(800, 150, '#FFD166', 18);
      sfxChord();
    }
  }
  if (any) {
    game.scanSfx -= dt;
    if (game.scanSfx <= 0) { game.scanSfx = 0.9; sfxScan(); }
  }
}

function update(dt, realDt) {
  game.time += dt;
  game.played += realDt;
  game.atp += 4 * dt;
  if (game.fever > 0) game.fever = Math.max(0, game.fever - dt);
  game.cd.fever = Math.max(0, game.cd.fever - dt);
  game.cd.anti = Math.max(0, game.cd.anti - dt);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.flash > 0) game.flash = Math.max(0, game.flash - dt);
  if (game.banner) {
    game.banner.life -= dt;
    if (game.banner.life <= 0) game.banner = null;
  }
  if (game.hp <= 6 && game.hp > 0 && game.state === 'playing') {
    game.heartT -= dt;
    if (game.heartT <= 0) { game.heartT = 1.05; sfxHeart(); }
  }
  if (game.intermission > 0) {
    game.intermission -= dt;
    if (game.intermission <= 0) {
      game.intermission = 0;
      armWave(game.wave + 1);
    }
  } else if (game.waveActive) {
    game.spawnLeft -= dt;
    if (game.queue.length && game.spawnLeft <= 0) {
      spawnEnemy(game.queue.shift());
      game.spawnLeft = game.gap;
    }
  }
  updateEnemies(dt);
  if (game.state !== 'playing') {
    game.enemies = game.enemies.filter((e) => !e.dead);
    return;
  }
  updateTowers(dt);
  updateProjectiles(dt);
  updateScans(dt);
  for (const effect of game.effects) effect.life -= dt;
  game.effects = game.effects.filter((effect) => effect.life > 0);
  for (const particle of game.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 40 * dt;
    particle.life -= dt;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
  for (const flo of game.floats) {
    flo.y += flo.vy * dt;
    flo.life -= dt;
  }
  game.floats = game.floats.filter((flo) => flo.life > 0);
  game.enemies = game.enemies.filter((e) => !e.dead);
  if (game.waveActive && game.queue.length === 0 && game.enemies.length === 0 && game.state === 'playing') {
    game.waveActive = false;
    if (game.wave >= 10) endGame(true);
    else {
      game.intermission = 14;
      game.vaccineUnlocked = true;
      game.banner = { text: 'Welle geschafft', life: 1.6 };
      sfxChord();
    }
  }
}

function resizeCanvas() {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const bw = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const bh = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}

function tracePath(track, until) {
  const s = track.samples;
  ctx.beginPath();
  ctx.moveTo(s[0].x, s[0].y);
  for (let i = 1; i < s.length; i += 1) {
    if (until != null && s[i].dist > until) {
      const prev = s[i - 1];
      const span = (s[i].dist - prev.dist) || 1;
      const t = Math.max(0, Math.min(1, (until - prev.dist) / span));
      ctx.lineTo(prev.x + (s[i].x - prev.x) * t, prev.y + (s[i].y - prev.y) * t);
      break;
    }
    ctx.lineTo(s[i].x, s[i].y);
  }
}

function drawBackground() {
  const level = game.level;
  const bg = images[level.bg];
  if (bg && bg.ok) ctx.drawImage(bg.bitmap || bg, 0, 0, W, H);
  else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, level.fallback[0]);
    g.addColorStop(1, level.fallback[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = level.wash;
  ctx.fillRect(0, 0, W, H);
}

function drawVessel() {
  const beat = 1 + Math.sin(game.time * 3.1) * 0.028;
  const vessel = game.level.vessel;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = vessel.glow;
  ctx.lineWidth = vessel.outer * beat;
  paths.forEach((track) => { tracePath(track, track.drawUntil); ctx.stroke(); });
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, vessel.from);
  grad.addColorStop(1, vessel.to);
  ctx.strokeStyle = grad;
  ctx.lineWidth = vessel.inner * beat;
  paths.forEach((track) => { tracePath(track, track.drawUntil); ctx.stroke(); });
  ctx.strokeStyle = vessel.rim;
  ctx.lineWidth = 22;
  paths.forEach((track) => { tracePath(track, track.drawUntil); ctx.stroke(); });
  ctx.restore();
  drawEntrances();
}

function drawEntrances() {
  const vessel = game.level.vessel;
  paths.forEach((track, index) => {
    const a = pointAt(0, index);
    const b = pointAt(36, index);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.fillStyle = vessel.mouth;
    ctx.beginPath();
    if (paths.length === 1) ctx.ellipse(a.x - 8, a.y, 28, 40, 0.6, 0, Math.PI * 2);
    else ctx.ellipse(a.x, a.y, 26, 38, ang, 0, Math.PI * 2);
    ctx.fill();
    if (paths.length < 2) return;
    ctx.save();
    ctx.translate(a.x + Math.cos(ang) * 48, a.y + Math.sin(ang) * 48);
    ctx.rotate(ang);
    ctx.fillStyle = '#FFF8EE';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, -11);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function drawRBCs() {
  const length = paths[0].length;
  for (let i = 0; i < 18; i += 1) {
    const speed = i % 2 ? 26 : 42;
    const d = (i * 137 + game.time * speed) % length;
    const p = pointAt(d, 0);
    const n = pointAt(d + 4, 0);
    const ox = n.nx * Math.sin(i * 1.7) * 16;
    const oy = n.ny * Math.sin(i * 1.7) * 16;
    ctx.save();
    ctx.translate(p.x + ox, p.y + oy);
    ctx.rotate(Math.atan2(n.y - p.y, n.x - p.x));
    ctx.fillStyle = i % 3 === 0 ? '#C4314A' : '#E2536A';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 20, 40, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 238, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-4, -3, 4, 2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawO2() {
  for (let i = 0; i < 18; i += 1) {
    const rise = (game.time * (16 + (i % 5) * 5) + i * 90) % (H + 50);
    const x = (80 + i * 86 + Math.sin(game.time * 0.55 + i) * 28) % W;
    const y = H - rise;
    const r = 7 + (i % 4) * 3.2;
    ctx.strokeStyle = 'rgba(186, 236, 255, 0.62)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 248, 238, 0.38)';
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGold() {
  paths.forEach((track, index) => {
    const limit = track.drawUntil == null ? track.length : track.drawUntil;
    const count = index === 0 ? 14 : 8;
    for (let i = 0; i < count; i += 1) {
      const d = (i * (limit / count) + game.time * 26) % limit;
      const p = pointAt(d, index);
      ctx.fillStyle = i % 2 ? 'rgba(255, 209, 102, 0.82)' : 'rgba(255, 236, 186, 0.55)';
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(game.time + i) * 6, p.y, 2.4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawDecor() {
  if (game.level.decor === 'o2') drawO2();
  else if (game.level.decor === 'gold') drawGold();
  else drawRBCs();
}

function drawSprite(name, x, y, size) {
  const img = images[name];
  if (!img || !img.ok) return false;
  const bmp = img.bitmap || img;
  if (img.cutout === false) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, size * 0.46, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(bmp, x - size / 2, y - size / 2, size, size);
    ctx.restore();
  } else {
    ctx.drawImage(bmp, x - size / 2, y - size / 2, size, size);
  }
  return true;
}

function fallbackCell(type, r) {
  const spec = TOWERS[type];
  ctx.fillStyle = spec ? spec.color : '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3D1027';
  ctx.beginPath();
  ctx.arc(-6, -2, 2.2, 0, Math.PI * 2);
  ctx.arc(6, -2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  if (type === 'dendritic') {
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i += 1) {
      const a = i / 6 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
      ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
      ctx.stroke();
    }
  }
  if (type === 'bcell') {
    ctx.strokeStyle = '#FFF8EE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -2);
    ctx.lineTo(-6, -10);
    ctx.moveTo(0, -2);
    ctx.lineTo(6, -10);
    ctx.stroke();
  }
}

function fallbackEnemy(enemy) {
  if (enemy.type === 'shadow' || enemy.sprite === 'bossLung') {
    ctx.fillStyle = '#4A2784';
    ctx.beginPath();
    ctx.arc(0, 0, enemy.r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3DE0FF';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i += 1) {
      const a = i / 10 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * enemy.r * 0.55, Math.sin(a) * enemy.r * 0.55);
      ctx.lineTo(Math.cos(a) * enemy.r, Math.sin(a) * enemy.r);
      ctx.stroke();
    }
    return;
  }
  if (enemy.type === 'colossus' || enemy.sprite === 'bossLymph') {
    ctx.fillStyle = '#1B4A34';
    ctx.beginPath();
    ctx.ellipse(0, 4, enemy.r * 0.82, enemy.r * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E2B84A';
    ctx.lineWidth = 5;
    ctx.stroke();
    return;
  }
  if (enemy.family === 'virus') ctx.fillStyle = '#9D7BFF';
  else if (enemy.family === 'mutation') ctx.fillStyle = '#FF6B6B';
  else ctx.fillStyle = '#7DDEC8';
  ctx.beginPath();
  if (enemy.type === 'bacteria' || enemy.type === 'armored') ctx.ellipse(0, 0, enemy.r, enemy.r * 0.72, 0, 0, Math.PI * 2);
  else ctx.arc(0, 0, enemy.r * 0.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawSlotsAndTowers() {
  for (const slot of slots) {
    const bob = Math.sin(game.time * 2.1 + slot.i) * 2;
    if (!slot.tower) {
      ctx.save();
      ctx.translate(slot.x, slot.y);
      ctx.strokeStyle = game.hover === slot.i ? '#FFF8EE' : 'rgba(255,248,238,0.72)';
      ctx.lineWidth = game.hover === slot.i ? 3 : 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    const tower = slot.tower;
    const spec = TOWERS[tower.type];
    const pop = tower.born > 0 ? 0.82 + (0.25 - Math.min(tower.born, 0.25)) * 0.7 : 1;
    ctx.save();
    ctx.translate(slot.x, slot.y + bob);
    ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(30, 6, 16, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 24, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,238,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (!drawSprite(spec.file, 0, 0, 74)) fallbackCell(tower.type, 20);
    if (tower.level === 2) {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(18, -18, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (neighborBuff(slot.i)) {
      ctx.strokeStyle = 'rgba(44, 230, 197, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawEnemies() {
  const marked = [];
  for (const enemy of game.enemies) {
    if (enemy.markT > 0) marked.push(enemy);
    const bob = Math.sin(game.time * 4 + enemy.id) * 2;
    ctx.save();
    ctx.translate(enemy.x, enemy.y + bob);
    ctx.fillStyle = 'rgba(30, 6, 16, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, enemy.r * 0.75, enemy.r * 0.7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (enemy.forceCamo > 0 && game.fever <= 0) {
      ctx.fillStyle = 'rgba(255, 214, 214, 0.4)';
      ctx.strokeStyle = 'rgba(255, 248, 238, 0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (enemy.camo > 0 && game.fever <= 0) {
      ctx.fillStyle = 'rgba(255, 236, 170, 0.42)';
      ctx.strokeStyle = 'rgba(255, 214, 120, 0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (enemy.armor > 0) {
      ctx.strokeStyle = 'rgba(190, 255, 230, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(enemy.x, enemy.y, enemy.r + 8, enemy.r * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const size = enemy.r * 2.5;
    if (!drawSprite(enemy.sprite, enemy.x, enemy.y + bob, size)) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y + bob);
      fallbackEnemy(enemy);
      ctx.restore();
    }
    if (enemy.flash > 0) {
      ctx.fillStyle = 'rgba(255,248,238,' + Math.min(0.65, enemy.flash * 4) + ')';
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    if (enemy.hp < enemy.maxHp || enemy.armor < enemy.maxArmor) {
      const w = enemy.boss ? 70 : 36;
      const x = enemy.x - w / 2;
      const y = enemy.y - enemy.r - 16;
      ctx.fillStyle = 'rgba(20,4,10,0.45)';
      roundRect(x, y, w, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      roundRect(x, y, w * Math.max(0, Math.min(1, enemy.hp / enemy.maxHp)), 5, 2);
      ctx.fill();
      if (enemy.maxArmor > 0) {
        ctx.fillStyle = 'rgba(190,255,230,0.9)';
        roundRect(x, y - 4, w * Math.max(0, enemy.armor / enemy.maxArmor), 3, 2);
        ctx.fill();
      }
    }
  }
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < marked.length; i += 1) {
    ctx.beginPath();
    ctx.arc(marked[i].x, marked[i].y, marked[i].r + 8, 0, Math.PI * 2);
    ctx.stroke();
    for (let j = i + 1; j < marked.length; j += 1) {
      if (dist(marked[i], marked[j]) < 90) {
        ctx.beginPath();
        ctx.moveTo(marked[i].x, marked[i].y);
        ctx.lineTo(marked[j].x, marked[j].y);
        ctx.stroke();
      }
    }
  }
}

function drawY(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#FFF8EE';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(0, 0);
  ctx.lineTo(-5, -9);
  ctx.moveTo(0, 0);
  ctx.lineTo(5, -9);
  ctx.stroke();
  ctx.fillStyle = '#56CCF2';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawProjectiles() {
  for (const shot of game.projectiles) {
    const ang = Math.atan2(shot.ty - shot.y, shot.tx - shot.x);
    if (shot.kind === 'y') drawY(shot.x, shot.y, ang);
    else if (shot.kind === 'needle') {
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(ang);
      ctx.fillStyle = '#EBD9FF';
      roundRect(-12, -2.2, 24, 4.4, 2);
      ctx.fill();
      ctx.restore();
    } else if (shot.kind === 'spark') {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#EAF7FF';
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#56CCF2';
      ctx.beginPath();
      ctx.arc(shot.x - 1, shot.y - 1, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawEffects() {
  for (const effect of game.effects) {
    if (effect.kind === 'net') {
      const alpha = Math.max(0.15, effect.life / effect.max);
      ctx.save();
      ctx.translate(effect.x, effect.y);
      ctx.strokeStyle = 'rgba(255,248,238,' + alpha + ')';
      ctx.lineWidth = 1.4;
      for (let i = 1; i <= 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, effect.r * i / 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = i * Math.PI / 3;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * effect.r, Math.sin(a) * effect.r);
      }
      ctx.stroke();
      ctx.restore();
    } else if (effect.kind === 'anti') {
      const t = 1 - effect.life / effect.max;
      ctx.strokeStyle = 'rgba(44, 230, 197,' + (1 - t) + ')';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 16 + t * 150, 0, Math.PI * 2);
      ctx.stroke();
    } else if (effect.kind === 'orb') {
      const t = 1 - effect.life / effect.max;
      const x = effect.sx + (effect.tx - effect.sx) * t;
      const y = effect.sy + (effect.ty - effect.sy) * t;
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (effect.kind === 'bolt') {
      ctx.strokeStyle = 'rgba(255, 244, 200,' + (effect.life / effect.max) + ')';
      ctx.lineWidth = 3;
      for (const bolt of effect.bolts) {
        ctx.beginPath();
        ctx.moveTo(bolt[0].x, bolt[0].y);
        for (const p of bolt) ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
  }
}

function drawBeams() {
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -game.time * 36;
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.lineCap = 'round';
  for (const slot of slots) {
    const tower = slot.tower;
    if (!tower || tower.type !== 'dendritic') continue;
    const range = scanRange(tower);
    for (const fam of FAMS) {
      if (game.knowledge[fam].decoded) continue;
      let best = null;
      let bestD = range;
      for (const enemy of game.enemies) {
        if (enemy.dead || enemy.family !== fam) continue;
        const d = dist(slot, enemy);
        if (d <= bestD) { bestD = d; best = enemy; }
      }
      if (!best) continue;
      ctx.beginPath();
      ctx.moveTo(slot.x, slot.y);
      ctx.lineTo(best.x, best.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function strokeRange(x, y, radius, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.restore();
}

function drawRanges() {
  if (game.hover >= 0 && slots[game.hover] && slots[game.hover].tower) {
    const slot = slots[game.hover];
    strokeRange(slot.x, slot.y, towerRange(slot.tower), 'rgba(255,248,238,0.4)');
    if (slot.tower.type === 'dendritic') strokeRange(slot.x, slot.y, scanRange(slot.tower), 'rgba(255,209,102,0.45)');
  }
  if (game.pop === 'tower' && game.selected >= 0 && slots[game.selected].tower) {
    const slot = slots[game.selected];
    strokeRange(slot.x, slot.y, towerRange(slot.tower), 'rgba(44,230,197,0.7)');
  }
  if (game.pop === 'build' && game.preview && game.selected >= 0) {
    const spec = TOWERS[game.preview];
    strokeRange(slots[game.selected].x, slots[game.selected].y, spec.range, 'rgba(255,209,102,0.75)');
    if (spec.scan) strokeRange(slots[game.selected].x, slots[game.selected].y, spec.scan, 'rgba(255,209,102,0.4)');
  }
}

function drawHeart() {
  const track = paths[0];
  const end = pointAt(track.length, 0);
  const prev = pointAt(track.length - 36, 0);
  const dx = end.x - prev.x;
  const dy = end.y - prev.y;
  const n = Math.hypot(dx, dy) || 1;
  const x = end.x + dx / n * 18;
  const y = end.y + dy / n * 6;
  const pulse = 1 + Math.sin(game.time * 3.1) * 0.045 + (game.hp <= 6 ? Math.max(0, Math.sin(game.time * 8)) * 0.05 : 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(30,6,16,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 58, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!drawSprite('heart', 0, 0, 118)) {
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.bezierCurveTo(-55, -8, -28, -48, 0, -18);
    ctx.bezierCurveTo(28, -48, 55, -8, 0, 30);
    ctx.fill();
  }
  drawEkg();
  ctx.restore();
}

function drawEkg() {
  ctx.save();
  ctx.translate(-48, 64);
  ctx.strokeStyle = game.hp <= 6 ? '#FF8A8A' : 'rgba(255,248,238,0.9)';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  const phase = (game.time * 0.85) % 1;
  for (let i = 0; i <= 28; i += 1) {
    const u = i / 28;
    const p = (u + phase) % 1;
    let y = 0;
    if (p > 0.12 && p < 0.18) y = -4;
    else if (p >= 0.18 && p < 0.24) y = -4 + ((p - 0.18) / 0.06) * -14;
    else if (p >= 0.24 && p < 0.32) y = -18 + ((p - 0.24) / 0.08) * 28;
    else if (p >= 0.32 && p < 0.4) y = 10 - ((p - 0.32) / 0.08) * 10;
    ctx.lineTo(u * 96, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawOverlayFx() {
  if (game.fever > 0) {
    const alpha = 0.16 + Math.sin(game.time * 6) * 0.04;
    const g = ctx.createRadialGradient(800, 450, 220, 800, 450, 980);
    g.addColorStop(0, 'rgba(255,150,40,0)');
    g.addColorStop(1, 'rgba(255,120,30,' + alpha + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (game.hp <= 6 && game.hp > 0) {
    ctx.fillStyle = 'rgba(255, 60, 70, 0.08)';
    ctx.fillRect(0, 0, W, H);
  }
  if (game.flash > 0) {
    ctx.fillStyle = 'rgba(255, 236, 180,' + (game.flash * 0.55) + ')';
    ctx.fillRect(0, 0, W, H);
  }
  for (const particle of game.particles) {
    ctx.globalAlpha = Math.max(0, particle.life * 2);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'center';
  ctx.font = '700 18px Segoe UI, Nunito, sans-serif';
  for (const flo of game.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, flo.life * 1.4));
    ctx.fillStyle = flo.color;
    ctx.fillText(flo.text, flo.x, flo.y);
  }
  ctx.globalAlpha = 1;
  if (game.banner) {
    ctx.font = '800 42px Segoe UI, Nunito, sans-serif';
    ctx.fillStyle = '#FFF8EE';
    ctx.strokeStyle = 'rgba(61,16,39,0.45)';
    ctx.lineWidth = 6;
    ctx.strokeText(game.banner.text, 800, 150);
    ctx.fillText(game.banner.text, 800, 150);
  }
}

function roundRect(x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (w <= 0 || h <= 0) return;
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function render() {
  resizeCanvas();
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (game.shake > 0) {
    const m = game.shake * 12;
    ctx.translate(Math.sin(game.time * 42) * m, Math.cos(game.time * 37) * m);
  }
  drawBackground();
  drawVessel();
  drawDecor();
  drawEnemies();
  drawSlotsAndTowers();
  drawProjectiles();
  drawEffects();
  drawBeams();
  drawRanges();
  drawHeart();
  drawOverlayFx();
  ctx.restore();
}

function clientToLogical(cx, cy) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (cx - rect.left) / rect.width * W,
    y: (cy - rect.top) / rect.height * H,
  };
}

function logicalToStage(x, y) {
  const rect = canvas.getBoundingClientRect();
  const host = stage.getBoundingClientRect();
  return {
    x: rect.left - host.left + (x / W) * rect.width,
    y: rect.top - host.top + (y / H) * rect.height,
  };
}

function slotAt(x, y) {
  let best = -1;
  let bd = 38 * 38;
  for (const slot of slots) {
    const d = (slot.x - x) ** 2 + (slot.y - y) ** 2;
    if (d <= bd) { bd = d; best = slot.i; }
  }
  return best;
}

function nearestPath(x, y) {
  let best = paths[0].samples[0];
  let bd = Infinity;
  for (const track of paths) {
    for (let i = 0; i < track.samples.length; i += 2) {
      const s = track.samples[i];
      const d = (s.x - x) ** 2 + (s.y - y) ** 2;
      if (d < bd) { bd = d; best = s; }
    }
  }
  return { x: best.x, y: best.y, d: Math.sqrt(bd) };
}

function showTip(text, x, y) {
  tipX = x;
  tipY = y;
  const tip = $('tooltip');
  tip.hidden = false;
  tip.textContent = text;
  let left = x + 16;
  let top = y + 16;
  if (left + 300 > window.innerWidth) left = Math.max(8, x - 300);
  if (top + 90 > window.innerHeight) top = Math.max(8, y - 80);
  tip.style.left = left + 'px';
  tip.style.top = top + 'px';
}

function hideTip() { $('tooltip').hidden = true; }

function slotTip(slot) {
  if (!slot.tower) return 'Gewebe-Slot. Klicke, um eine Immunzelle zu bauen.';
  const spec = TOWERS[slot.tower.type];
  const level = slot.tower.level === 1 ? 'Stufe 1, ein Upgrade möglich.' : 'Stufe 2, voll entwickelt.';
  return spec.name + '. ' + level + ' ' + spec.blurb;
}

function placePop(el, x, y) {
  el.hidden = false;
  const pt = logicalToStage(x, y);
  const w = el.offsetWidth || 280;
  const h = el.offsetHeight || 180;
  let left = pt.x - w / 2;
  let top = pt.y + 36;
  if (top + h > stage.clientHeight - 8) top = pt.y - h - 42;
  left = Math.max(8, Math.min(stage.clientWidth - w - 8, left));
  top = Math.max(78, Math.min(stage.clientHeight - h - 8, top));
  el.style.left = left + 'px';
  el.style.top = top + 'px';
}

function openBuild(index) {
  game.selected = index;
  game.pop = 'build';
  game.readOnly = false;
  placePop($('build-pop'), slots[index].x, slots[index].y);
  $('tower-pop').hidden = true;
}

function openTower(index, readOnly) {
  const slot = slots[index];
  if (!slot || !slot.tower) return;
  game.selected = index;
  game.pop = 'tower';
  game.readOnly = !!readOnly;
  const tower = slot.tower;
  const spec = TOWERS[tower.type];
  const root = $('tower-pop');
  root.replaceChildren();
  const head = document.createElement('div');
  head.className = 'row';
  const img = document.createElement('img');
  img.alt = '';
  img.src = 'assets/cell_' + spec.file + '.png';
  const text = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = spec.name + ' · Stufe ' + tower.level;
  const info = document.createElement('p');
  info.textContent = tower.level === 1 ? spec.upText : 'Voll entwickelt.';
  text.append(strong, info);
  head.append(img, text);
  const actions = document.createElement('div');
  actions.className = 'actions';
  if (tower.level === 1) {
    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'up';
    up.dataset.cost = String(spec.upCost);
    up.textContent = spec.upName + ' · ' + spec.upCost + ' ATP';
    up.addEventListener('click', upgrade);
    actions.append(up);
  }
  const sell = document.createElement('button');
  sell.type = 'button';
  sell.className = 'sell';
  sell.textContent = 'Entfernen · ' + Math.floor(tower.spent * 0.7) + ' ATP zurück';
  sell.addEventListener('click', sellTower);
  actions.append(sell);
  root.append(head, actions);
  $('build-pop').hidden = true;
  placePop(root, slot.x, slot.y);
}

function buy(type) {
  if (game.state !== 'playing' || game.selected < 0) return;
  const slot = slots[game.selected];
  const spec = TOWERS[type];
  if (!slot || slot.tower || game.atp < spec.cost) return;
  game.atp -= spec.cost;
  slot.tower = {
    type,
    level: 1,
    cd: 0.2 + Math.random() * 0.25,
    net: 4,
    spent: spec.cost,
    born: 0.25,
  };
  sfxPlop();
  game.pop = null;
  game.preview = null;
}

function upgrade() {
  if (game.state !== 'playing' || game.readOnly || game.selected < 0) return;
  const slot = slots[game.selected];
  if (!slot || !slot.tower || slot.tower.level !== 1) return;
  const spec = TOWERS[slot.tower.type];
  if (game.atp < spec.upCost) return;
  game.atp -= spec.upCost;
  slot.tower.level = 2;
  slot.tower.spent += spec.upCost;
  sfxChord();
  openTower(game.selected, false);
}

function sellTower() {
  if (game.state !== 'playing' || game.readOnly || game.selected < 0) return;
  const slot = slots[game.selected];
  if (!slot || !slot.tower) return;
  game.atp += Math.floor(slot.tower.spent * 0.7);
  slot.tower = null;
  game.pop = null;
  sfxPlop();
}

function castFever() {
  if (game.state !== 'playing' || game.vaxOpen) return;
  if (game.cd.fever > 0) return;
  if (game.atp < 40) { spawnFloat(800, 180, 'Zu wenig ATP', '#FFD166'); return; }
  game.atp -= 40;
  game.cd.fever = 25;
  game.fever = 6;
  sfxChord();
}

function largestCluster() {
  const germs = game.enemies.filter((e) => e.family === 'bacteria' && e.hp > 0 && !e.dead);
  if (!germs.length) return null;
  let best = germs[0];
  let bestN = -1;
  for (const germ of germs) {
    const n = germs.filter((other) => dist(other, germ) < 130).length;
    if (n > bestN) { bestN = n; best = germ; }
  }
  return best;
}

function castAntiAt(x, y) {
  if (game.state !== 'playing' || game.cd.anti > 0 || game.atp < 50) return;
  game.atp -= 50;
  game.cd.anti = 30;
  game.aiming = null;
  game.effects.push({ kind: 'anti', x, y, life: 0.7, max: 0.7 });
  let virus = false;
  for (const enemy of game.enemies) {
    if (enemy.dead || dist(enemy, { x, y }) > 145) continue;
    if (enemy.resistAnti) {
      spawnFloat(enemy.x, enemy.y - enemy.r - 8, 'Antibiotika-Resistent!', '#FFD166');
    } else if (enemy.family === 'bacteria') damageEnemy(enemy, 110, { source: 'anti' });
    else {
      spawnFloat(enemy.x, enemy.y - enemy.r - 8, 'Keine Wirkung!', '#7EE6FF');
      if (enemy.family === 'virus') virus = true;
    }
  }
  if (virus) showToast('anti');
  sfxPlop();
}

function castAnti() {
  if (game.state !== 'playing' || game.vaxOpen) return;
  if (game.cd.anti > 0) return;
  if (game.atp < 50) { spawnFloat(800, 180, 'Zu wenig ATP', '#FFD166'); return; }
  if (game.aiming === 'anti') {
    const cluster = largestCluster();
    if (!cluster) { spawnFloat(800, 180, 'Keine Bakterien in der Bahn', '#7EE6FF'); return; }
    castAntiAt(cluster.x, cluster.y);
    return;
  }
  game.aiming = 'anti';
  game.pop = null;
}

function aimCast(p) {
  const near = nearestPath(p.x, p.y);
  if (near.d > 210) {
    spawnFloat(p.x, p.y, 'Zu weit von der Bahn', '#FFF8EE');
    return;
  }
  castAntiAt(near.x, near.y);
}

function openVax() {
  if (game.state !== 'playing' || game.vaxOpen) return;
  if (!game.vaccineUnlocked) { spawnFloat(800, 180, 'Ab Welle 2', '#FFD166'); return; }
  if (game.vaxUsed) return;
  game.vaxOpen = true;
  game.aiming = null;
  game.pop = null;
  for (const fam of FAMS) {
    const btn = document.querySelector('#vax-pop button[data-fam="' + fam + '"]');
    if (btn) btn.disabled = !!game.knowledge[fam].decoded;
  }
}

function chooseVax(fam) {
  if (!game.vaxOpen || game.vaxUsed || game.knowledge[fam].decoded) return;
  game.vaxUsed = true;
  game.vaxOpen = false;
  const know = game.knowledge[fam];
  know.decoded = true;
  know.progress = 1;
  know.vaccinated = true;
  game.banner = { text: 'Impfschutz aktiv!', life: 1.8 };
  sfxChord();
}

function onEsc() {
  if (game.aiming) { game.aiming = null; return; }
  if (game.vaxOpen) { game.vaxOpen = false; return; }
  if (game.lexiconOpen) { closeLexicon(); return; }
  if (game.pop) { game.pop = null; game.preview = null; return; }
  if (game.state === 'paused') game.state = 'playing';
}

function syncUI() {
  if ((game.lexiconOpen || game.pop || game.vaxOpen) && tipOwner === 'canvas') {
    tipOwner = null;
    hideTip();
  }
  const inGame = game.state === 'playing' || game.state === 'paused';
  $('menu').hidden = game.state !== 'menu';
  $('hud').hidden = !inGame;
  $('abilities').hidden = !inGame;
  $('dim').hidden = !(game.state === 'paused' && !game.lexiconOpen);
  $('pause-card').hidden = $('dim').hidden;
  $('lexicon').hidden = !game.lexiconOpen;
  $('vax-pop').hidden = !game.vaxOpen;
  $('end').hidden = !(game.state === 'victory' || game.state === 'gameover');
  $('btn-next').hidden = !(game.intermission > 0 && inGame);
  $('aim-hint').hidden = game.aiming !== 'anti';
  $('build-pop').hidden = game.pop !== 'build';
  $('tower-pop').hidden = game.pop !== 'tower';
  if (!inGame) return;
  $('hud-wave').textContent = game.wave + '/10';
  $('hud-hp').textContent = Math.max(0, Math.ceil(game.hp)) + '/20';
  $('hud-atp').textContent = String(Math.floor(game.atp));
  $('stat-hp').classList.toggle('low', game.hp <= 6);
  $('btn-speed').textContent = game.speed === 2 ? '2×' : '1×';
  $('btn-pause').textContent = game.state === 'paused' ? '▶️ Weiter' : '⏸️ Pause';
  const soundLabel = game.soundOn ? '🔊' : '🔇';
  $('btn-sound').textContent = soundLabel;
  $('pa-sound').textContent = game.soundOn ? '🔊 Sound aus' : '🔇 Sound an';
  for (const fam of FAMS) {
    const know = game.knowledge[fam];
    const el = $('badge-' + fam);
    el.classList.toggle('known', know.decoded);
    el.style.setProperty('--p', know.decoded ? '1' : String(Math.max(0, Math.min(1, know.progress))));
    el.querySelector('.q').textContent = know.decoded ? '✓' : '?';
    const extra = know.vaccinated ? ' Durch Impfung gemerkt.' : '';
    el.dataset.tip = know.decoded
      ? FAM_NAME[fam] + ' entschlüsselt. B- und T-Zellen verursachen 250 % Schaden.' + extra
      : FAM_NAME[fam] + ' noch unbekannt (' + Math.round(know.progress * 100) + ' %). Dendritische Zellen scannen sie. B- und T-Zellen wirken nur mit 60 %.';
  }
  const boss = game.enemies.find((e) => e.boss && e.hp > 0);
  $('bossbar').hidden = !boss;
  if (boss) {
    $('boss-name').textContent = boss.bossName || 'Boss';
    $('boss-fill').style.transform = 'scaleX(' + Math.max(0, boss.hp / boss.maxHp) + ')';
  }
  $('ab-fever').disabled = game.state !== 'playing' || game.atp < 40 || game.cd.fever > 0;
  $('ab-anti').disabled = game.state !== 'playing' || game.atp < 50 || game.cd.anti > 0;
  $('ab-anti').classList.toggle('armed', game.aiming === 'anti');
  $('ab-vax').disabled = game.state !== 'playing' || !game.vaccineUnlocked || game.vaxUsed;
  $('fever-meta').textContent = game.fever > 0 ? game.fever.toFixed(1) + ' s' : (game.cd.fever > 0 ? Math.ceil(game.cd.fever) + ' s' : '40 ⚡');
  $('anti-meta').textContent = game.aiming === 'anti' ? 'Ziel…' : (game.cd.anti > 0 ? Math.ceil(game.cd.anti) + ' s' : '50 ⚡');
  $('vax-meta').textContent = game.vaxUsed ? 'verbraucht' : (game.vaccineUnlocked ? 'gratis' : 'ab Welle 2');
  $('ab-fever').style.setProperty('--cd', String(game.cd.fever / 25));
  $('ab-anti').style.setProperty('--cd', String(game.cd.anti / 30));
  $('ab-vax').style.setProperty('--cd', game.vaxUsed ? '1' : '0');
  if (game.intermission > 0) {
    $('btn-next').textContent = 'Nächste Welle +20 ⚡ · ' + Math.ceil(game.intermission) + 's';
    $('btn-next').disabled = game.state !== 'playing';
  }
  document.querySelectorAll('#build-pop .bcard').forEach((btn) => {
    btn.disabled = game.state !== 'playing' || game.atp < TOWERS[btn.dataset.type].cost;
  });
  const up = document.querySelector('#tower-pop .up');
  if (up) up.disabled = game.readOnly || game.state !== 'playing' || game.atp < Number(up.dataset.cost);
  const sell = document.querySelector('#tower-pop .sell');
  if (sell) sell.disabled = game.readOnly || game.state !== 'playing';
  if (tipOwner === 'dom' && tipEl) showTip(tipEl.dataset.tip || '', tipX, tipY);
}

function buildLexicon() {
  const grid = $('lex-grid');
  for (const [id, title, sprite, body, tip] of LEX) {
    const card = document.createElement('article');
    card.className = 'lex-card';
    card.dataset.id = id;
    const img = document.createElement('img');
    img.alt = '';
    img.src = spriteFile(sprite);
    const text = document.createElement('div');
    const h = document.createElement('h3');
    h.textContent = title;
    const p = document.createElement('p');
    p.textContent = body;
    const t = document.createElement('p');
    t.className = 'tip';
    t.textContent = 'Spiel: ' + tip;
    text.append(h, p, t);
    card.append(img, text);
    grid.append(card);
  }
}

function buildBuildPop() {
  const root = $('build-pop');
  for (const type of ['neutrophil', 'macrophage', 'dendritic', 'bcell', 'tkill']) {
    const spec = TOWERS[type];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bcard';
    btn.dataset.type = type;
    const img = document.createElement('img');
    img.alt = '';
    img.src = 'assets/cell_' + spec.file + '.png';
    const strong = document.createElement('strong');
    strong.textContent = spec.name;
    const em = document.createElement('em');
    em.textContent = spec.cost + ' ATP';
    const span = document.createElement('span');
    span.textContent = spec.blurb;
    btn.append(img, strong, em, span);
    btn.addEventListener('mouseenter', () => { game.preview = type; });
    btn.addEventListener('mouseleave', () => { if (game.preview === type) game.preview = null; });
    btn.addEventListener('click', () => buy(type));
    root.append(btn);
  }
}

function bindTips(root) {
  root.querySelectorAll('[data-tip]').forEach((el) => {
    el.addEventListener('mouseenter', (event) => {
      tipOwner = 'dom';
      tipEl = el;
      showTip(el.dataset.tip, event.clientX, event.clientY);
    });
    el.addEventListener('mousemove', (event) => {
      if (tipOwner === 'dom' && tipEl === el) showTip(el.dataset.tip, event.clientX, event.clientY);
    });
    el.addEventListener('mouseleave', () => {
      if (tipEl === el) { tipOwner = null; tipEl = null; hideTip(); }
    });
  });
}

function spriteFile(sprite) {
  if (sprite === 'bossLung') return 'assets/boss_lung.png';
  if (sprite === 'bossLymph') return 'assets/boss_lymph.png';
  if (sprite === 'bacteria' || sprite === 'virus' || sprite === 'mutation' || sprite === 'boss') {
    return 'assets/enemy_' + sprite + '.png';
  }
  return 'assets/cell_' + sprite + '.png';
}

function loadImages() {
  const files = {
    bg: 'assets/bg_tissue.png',
    bgLung: 'assets/bg_lung.png',
    bgLymph: 'assets/bg_lymph.png',
    heart: 'assets/icon_heart_goal.png',
    neutrophil: 'assets/cell_neutrophil.png',
    macrophage: 'assets/cell_macrophage.png',
    dendritic: 'assets/cell_dendritic.png',
    bcell: 'assets/cell_bcell.png',
    tkill: 'assets/cell_tkill.png',
    bacteria: 'assets/enemy_bacteria.png',
    virus: 'assets/enemy_virus.png',
    mutation: 'assets/enemy_mutation.png',
    boss: 'assets/enemy_boss.png',
    bossLung: 'assets/boss_lung.png',
    bossLymph: 'assets/boss_lymph.png',
  };
  for (const [name, src] of Object.entries(files)) {
    const img = new Image();
    img.onload = () => prepareSprite(name, img);
    img.onerror = () => { img.ok = false; };
    img.src = src;
    images[name] = img;
  }
}

function prepareSprite(name, img) {
  img.ok = true;
  img.cutout = true;
  img.bitmap = img;
  if (String(name).indexOf('bg') === 0) return;
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, c.width, c.height);
    const d = data.data;
    const w = c.width;
    const h = c.height;
    const corners = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]];
    let alpha = 0;
    for (const [x, y] of corners) alpha += d[(y * w + x) * 4 + 3];
    if (alpha < 48) return;
    let kr = 0; let kg = 0; let kb = 0;
    for (const [x, y] of corners) {
      const i = (y * w + x) * 4;
      kr += d[i]; kg += d[i + 1]; kb += d[i + 2];
    }
    kr /= 4; kg /= 4; kb /= 4;
    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
      if (dist < 36) d[i + 3] = 0;
      else if (dist < 62) d[i + 3] = Math.round((dist - 36) / 26 * d[i + 3]);
    }
    g.putImageData(data, 0, 0);
    img.bitmap = c;
  } catch (err) {
    img.cutout = false;
  }
}

function fitStage() {
  const w = stage.clientWidth || window.innerWidth || 1280;
  document.documentElement.style.fontSize = Math.max(14, w / 80) + 'px';
}

function onKey(event) {
  if (event.repeat) return;
  const key = event.key;
  const low = key.toLowerCase();
  if (key === ' ') event.preventDefault();
  if (key === 'Escape') { event.preventDefault(); onEsc(); return; }
  if (game.state === 'menu') {
    if (low === 'l') { event.preventDefault(); openLexicon(null); }
    return;
  }
  if (game.state === 'victory' || game.state === 'gameover') return;
  if (low === 'l') {
    if (game.vaxOpen) return;
    event.preventDefault();
    if (game.lexiconOpen) closeLexicon();
    else openLexicon(null);
    return;
  }
  if (game.lexiconOpen || game.vaxOpen) return;
  if (key === ' ' || low === 'p') { event.preventDefault(); togglePause(); return; }
  if (low === 'f') { event.preventDefault(); game.speed = game.speed === 1 ? 2 : 1; return; }
  if (low === 'm') { event.preventDefault(); ensureAudio(); setSound(!game.soundOn); return; }
  if (game.state !== 'playing') return;
  if (key === '1') castFever();
  if (key === '2') castAnti();
  if (key === '3') openVax();
}

let lastTs = performance.now();
function frame(now) {
  if (document.hidden) {
    lastTs = now;
    requestAnimationFrame(frame);
    return;
  }
  let raw = (now - lastTs) / 1000;
  lastTs = now;
  if (!Number.isFinite(raw) || raw < 0) raw = 0;
  raw = Math.min(0.05, raw);
  const simulating = game.state === 'playing' && !game.vaxOpen;
  if (simulating) update(raw * (game.speed || 1), raw);
  if (game.state !== 'menu') render();
  syncUI();
  requestAnimationFrame(frame);
}

function boot() {
  assertWaves();
  applyLevel('blood');
  buildLexicon();
  buildBuildPop();
  loadImages();
  resetRun();
  paintClears();
  fitStage();
  bindTips(document);
  document.querySelectorAll('.level-card').forEach((btn) => {
    btn.addEventListener('click', () => startRun(btn.dataset.level));
  });
  $('btn-menu-lex').addEventListener('click', () => openLexicon(null));
  $('btn-lex').addEventListener('click', () => openLexicon(null));
  $('lex-close').addEventListener('click', closeLexicon);
  $('btn-pause').addEventListener('click', togglePause);
  $('pa-resume').addEventListener('click', () => { if (game.state === 'paused') game.state = 'playing'; });
  $('pa-lex').addEventListener('click', () => openLexicon(null));
  $('pa-restart').addEventListener('click', startRun);
  $('pa-menu').addEventListener('click', goMenu);
  $('end-again').addEventListener('click', startRun);
  $('end-next').addEventListener('click', () => {
    const idx = LEVELS.findIndex((entry) => entry.id === game.levelId);
    const next = LEVELS[idx + 1];
    if (next) startRun(next.id);
  });
  $('end-menu').addEventListener('click', goMenu);
  $('btn-speed').addEventListener('click', () => { game.speed = game.speed === 1 ? 2 : 1; });
  const soundToggle = () => { ensureAudio(); setSound(!game.soundOn); };
  $('btn-sound').addEventListener('click', soundToggle);
  $('pa-sound').addEventListener('click', soundToggle);
  $('ab-fever').addEventListener('click', castFever);
  $('ab-anti').addEventListener('click', castAnti);
  $('ab-vax').addEventListener('click', openVax);
  $('btn-next').addEventListener('click', () => {
    if (game.state !== 'playing' || game.intermission <= 0) return;
    game.atp += 20;
    sfxPlop();
    armWave(game.wave + 1);
  });
  $('vax-cancel').addEventListener('click', () => { game.vaxOpen = false; });
  document.querySelectorAll('#vax-pop button[data-fam]').forEach((btn) => {
    btn.addEventListener('click', () => chooseVax(btn.dataset.fam));
  });
  for (const fam of FAMS) {
    $('badge-' + fam).addEventListener('click', () => openLexicon(fam === 'bacteria' ? 'bacteria' : fam === 'virus' ? 'virus' : 'mutation'));
  }
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'playing' && !game.lexiconOpen && !game.vaxOpen) pauseGame();
  });
  window.addEventListener('resize', () => { fitStage(); });
  if (window.ResizeObserver) new ResizeObserver(() => fitStage()).observe(stage);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('mousemove', (event) => {
    const p = clientToLogical(event.clientX, event.clientY);
    if (game.state === 'menu') return;
    game.hover = slotAt(p.x, p.y);
    if (tipOwner === 'dom') return;
    if (game.lexiconOpen || game.vaxOpen || game.pop) {
      if (tipOwner === 'canvas') { tipOwner = null; hideTip(); }
      return;
    }
    if (game.aiming === 'anti') {
      tipOwner = 'canvas';
      showTip('Klicke in die Bahn. Taste 2 nochmal: größtes Bakterien-Cluster.', event.clientX, event.clientY);
      return;
    }
    if (game.hover >= 0) {
      tipOwner = 'canvas';
      showTip(slotTip(slots[game.hover]), event.clientX, event.clientY);
    } else if (tipOwner === 'canvas') {
      tipOwner = null;
      hideTip();
    }
  });
  canvas.addEventListener('mouseleave', () => {
    game.hover = -1;
    if (tipOwner === 'canvas') { tipOwner = null; hideTip(); }
  });
  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const p = clientToLogical(event.clientX, event.clientY);
    if (game.aiming === 'anti' && game.state === 'playing') { aimCast(p); return; }
    if (game.vaxOpen || game.lexiconOpen) return;
    const idx = slotAt(p.x, p.y);
    if (game.state === 'paused') {
      if (idx >= 0 && slots[idx].tower) openTower(idx, true);
      else game.pop = null;
      return;
    }
    if (game.state !== 'playing') return;
    if (idx < 0) { game.pop = null; game.preview = null; return; }
    if (slots[idx].tower) openTower(idx, false);
    else openBuild(idx);
  });
  requestAnimationFrame(frame);
}

boot();
