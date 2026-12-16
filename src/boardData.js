// Board geometry (1600x960 logical canvas), official map config, and custom map builder.

export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 960;
export const TOTAL_NUMBERED_TILES = 120;
export const FINISH_INDEX = 121;

export const TILE_TYPES = {
  START: 'start',
  FINISH: 'finish',
  NORMAL: 'normal',
  GREEN: 'green',   // Jump forward
  RED: 'red',       // Jump backward (dragons & monsters)
  CYAN: 'cyan',     // 2x turn: roll dice again immediately
  BLACK: 'black',   // White digits, skip next turn
};

export const MAP_THEMES = {
  meadow: { id: 'meadow', label: 'Королевский луг', roadBorder: '#6b4423', roadFill: '#f3ddb0' },
  volcano: { id: 'volcano', label: 'Огненные скалы', roadBorder: '#451a03', roadFill: '#d6b48a' },
  frost: { id: 'frost', label: 'Ледяная долина', roadBorder: '#1e3a5f', roadFill: '#dbeafe' },
  forest: { id: 'forest', label: 'Эльфийский лес', roadBorder: '#1b4332', roadFill: '#d8f3dc' },
};

export const CREATURE_CATALOG = {
  dragon: { id: 'dragon', label: 'Огненный Дракон', kind: 'red' },
  wyvern: { id: 'wyvern', label: 'Ледяная Виверна', kind: 'red' },
  hydra: { id: 'hydra', label: 'Трёхглавая Гидра', kind: 'red' },
  griffin: { id: 'griffin', label: 'Грифон', kind: 'green' },
  unicorn: { id: 'unicorn', label: 'Единорог', kind: 'green' },
  elf: { id: 'elf', label: 'Эльфийский портал', kind: 'green' },
  phoenix: { id: 'phoenix', label: 'Феникс', kind: 'green' },
  fairy: { id: 'fairy', label: 'Фея Времени', kind: 'cyan' },
  spider: { id: 'spider', label: 'Теневой Паук', kind: 'black' },
  gargoyle: { id: 'gargoyle', label: 'Каменная Горгулья', kind: 'black' },
};

export const OFFICIAL_SPECIAL_TILES = {
  11: {
    type: TILE_TYPES.GREEN,
    delta: 6,
    target: 17,
    title: 'Попутный ветер Грифона',
    description: 'Дружелюбный грифон переносит вас на 6 ходов вперёд (+6).',
    creature: 'griffin',
    creatureOffset: { dx: -104, dy: 28 },
    arrowDir: 'right',
    arrowCtrl: { x: 1545, y: 835 },
  },
  30: {
    type: TILE_TYPES.GREEN,
    delta: 4,
    target: 34,
    title: 'Тропа Единорога',
    description: 'Серебряный единорог ускоряет путь на 4 хода вперёд (+4).',
    creature: 'unicorn',
    creatureOffset: { dx: 112, dy: -45 },
    arrowDir: 'left',
  },
  72: {
    type: TILE_TYPES.GREEN,
    delta: 8,
    target: 80,
    title: 'Эльфийский портал',
    description: 'Магия лесных эльфов переносит вас на 8 ходов вперёд (+8).',
    creature: 'elf',
    creatureOffset: { dx: 132, dy: 18 },
    arrowDir: 'right',
    arrowCtrl: { x: 780, y: 310 },
  },
  88: {
    type: TILE_TYPES.GREEN,
    delta: 4,
    target: 92,
    title: 'Крылья Феникса',
    description: 'Огненный феникс возносит героя на 4 хода вперёд (+4).',
    creature: 'phoenix',
    creatureOffset: { dx: -105, dy: -8 },
    arrowDir: 'right',
  },

  27: {
    type: TILE_TYPES.RED,
    delta: -4,
    target: 23,
    title: 'Дыхание Ледяной Виверны',
    description: 'Виверна сдувает героя ледяным вихрем на 4 хода назад (-4).',
    creature: 'wyvern',
    creatureOffset: { dx: 115, dy: -8, aimDx: 18, aimDy: 0 },
    arrowDir: 'left',
  },
  53: {
    type: TILE_TYPES.RED,
    delta: -5,
    target: 48,
    title: 'Засада Трёхглавой Гидры',
    description: 'Свирепая гидра отбрасывает путника на 5 ходов назад (-5).',
    creature: 'hydra',
    creatureOffset: { dx: -132, dy: -10 },
    arrowDir: 'right',
  },
  114: {
    type: TILE_TYPES.RED,
    delta: -7,
    target: 107,
    title: 'Пламя Древнего Дракона',
    description: 'Огненный дракон преграждает путь к замку и отбрасывает на 7 ходов назад (-7)!',
    creature: 'dragon',
    creatureOffset: { dx: 118, dy: 8, aimDx: 18, aimDy: 0 },
    arrowDir: 'left',
    arrowCtrl: { x: 48, y: 660 },
  },

  61: {
    type: TILE_TYPES.CYAN,
    delta: 0,
    extraTurn: true,
    title: 'Часы Феи Времени (2× Ход)',
    description: 'Голубая клетка времени! Вы получаете 2× ход — бросайте кубики ещё раз!',
    creature: 'fairy',
    creatureOffset: { dx: 0, dy: -68 },
  },

  46: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Паутина Теневого Паука',
    description: 'Чёрная клетка ловушки: гигантский паук опутывает вас — пропуск следующего хода.',
    creature: 'spider',
    creatureOffset: { dx: 115, dy: 0 },
  },
  83: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Взгляд Каменной Горгульи',
    description: 'Чёрная клетка проклятия: магия горгульи сковывает героя — пропуск следующего хода.',
    creature: 'gargoyle',
    creatureOffset: { dx: 0, dy: 72 },
  },
};

// Keep legacy export name for compatibility
export const SPECIAL_TILES = OFFICIAL_SPECIAL_TILES;

export const OFFICIAL_MAP_CONFIG = {
  id: 'official',
  name: 'Хроники Дракона',
  isOfficial: true,
  theme: 'meadow',
  totalTiles: TOTAL_NUMBERED_TILES,
  specialTiles: OFFICIAL_SPECIAL_TILES,
};

export const WINTER_PASTURE_SPECIAL_TILES = {
  11: {
    type: TILE_TYPES.GREEN,
    delta: 6,
    target: 17,
    title: 'Снежный Единорог',
    description: 'Зимний единорог несёт вас через сугробы на 6 ходов вперёд (+6).',
    creature: 'unicorn',
    creatureOffset: { dx: 0, dy: -66 },
    arrowDir: 'down',
  },
  28: {
    type: TILE_TYPES.RED,
    delta: -4,
    target: 24,
    title: 'Метель Ледяной Виверны',
    description: 'Виверна сбивает путника ледяным порывом на 4 хода назад (-4).',
    creature: 'wyvern',
    creatureOffset: { dx: 0, dy: 72, aimDx: 0, aimDy: -18 },
    arrowDir: 'up',
  },
  39: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Ледяная паутина',
    description: 'Чёрная клетка ловушки: теневой паук замораживает шаг — пропуск хода.',
    creature: 'spider',
    creatureOffset: { dx: -102, dy: 0 },
  },
  49: {
    type: TILE_TYPES.GREEN,
    delta: 6,
    target: 55,
    title: 'Крылья Северного Грифона',
    description: 'Северный грифон переносит героя на 6 ходов вперёд (+6).',
    creature: 'griffin',
    creatureOffset: { dx: 0, dy: -64 },
    arrowDir: 'down',
  },
  59: {
    type: TILE_TYPES.CYAN,
    delta: 0,
    extraTurn: true,
    title: 'Зимняя Фея Времени (2× Ход)',
    description: 'Голубая клетка: получите повторный бросок кубиков!',
    creature: 'fairy',
    creatureOffset: { dx: -94, dy: 0 },
  },
  70: {
    type: TILE_TYPES.RED,
    delta: -6,
    target: 64,
    title: 'Ледяная Гидра',
    description: 'Снежная гидра отбрасывает на 6 ходов назад (-6).',
    creature: 'hydra',
    creatureOffset: { dx: 0, dy: 72 },
    arrowDir: 'up',
  },
  79: {
    type: TILE_TYPES.GREEN,
    delta: 5,
    target: 84,
    title: 'Морозный портал',
    description: 'Древний портал переносит на 5 ходов вперёд (+5).',
    creature: 'elf',
    creatureOffset: { dx: 92, dy: -56 },
    arrowDir: 'down',
  },
  88: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Ледяная Горгулья',
    description: 'Чёрная клетка: горгулья сковывает путника — пропуск следующего хода.',
    creature: 'gargoyle',
    creatureOffset: { dx: 0, dy: -68 },
  },
  96: {
    type: TILE_TYPES.RED,
    delta: -7,
    target: 89,
    title: 'Огонь на Зимнем пастбище',
    description: 'Дракон охраняет зимний замок и отбрасывает на 7 ходов назад (-7)!',
    creature: 'dragon',
    creatureOffset: { dx: 0, dy: -74, aimDx: 0, aimDy: 18 },
    arrowDir: 'down',
  },
};

export const WINTER_PASTURE_MAP_CONFIG = {
  id: 'winter_pasture',
  name: 'Зимнее пастбище',
  isOfficial: true,
  theme: 'frost',
  totalTiles: 100,
  specialTiles: WINTER_PASTURE_SPECIAL_TILES,
};

export const OFFICIAL_MAPS = {
  official: OFFICIAL_MAP_CONFIG,
  winter_pasture: WINTER_PASTURE_MAP_CONFIG,
};

export const EDITOR_PRESETS = {
  u_loop: {
    label: 'Большая петля (классика)',
    waypoints: [
      { x: 1420, y: 190 },
      { x: 1320, y: 420 },
      { x: 1220, y: 680 },
      { x: 960, y: 805 },
      { x: 640, y: 805 },
      { x: 370, y: 680 },
      { x: 260, y: 420 },
      { x: 175, y: 190 },
    ],
  },
  snake: {
    label: 'Королевская змейка',
    waypoints: [
      { x: 1430, y: 185 },
      { x: 1430, y: 760 },
      { x: 1120, y: 760 },
      { x: 1120, y: 215 },
      { x: 800, y: 215 },
      { x: 800, y: 760 },
      { x: 480, y: 760 },
      { x: 480, y: 215 },
      { x: 170, y: 215 },
      { x: 170, y: 740 },
      { x: 170, y: 185 },
    ],
  },
  spiral: {
    label: 'Спираль к замку',
    waypoints: [
      { x: 1440, y: 190 },
      { x: 1440, y: 810 },
      { x: 160, y: 810 },
      { x: 160, y: 190 },
      { x: 1210, y: 190 },
      { x: 1210, y: 640 },
      { x: 390, y: 640 },
      { x: 390, y: 340 },
      { x: 960, y: 340 },
      { x: 800, y: 490 },
    ],
  },
};

function buildOfficialCenterlinePoints() {
  const cols = [1450, 1210, 970, 630, 390, 150];
  const topY = 240;
  const botY = 735;
  const startY = 195;
  const finishY = 195;

  const pts = [];
  const pushPoint = (x, y) => {
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(x - prev.x, y - prev.y) > 0.5) {
      pts.push({ x, y });
    }
  };

  const stepsStraight = 40;
  for (let i = 0; i <= stepsStraight; i++) {
    const t = i / stepsStraight;
    const y = startY + (botY - startY) * t;
    const wave = Math.sin(t * Math.PI) * 14;
    pushPoint(cols[0] + wave, y);
  }

  for (let c = 0; c < cols.length - 1; c++) {
    const x1 = cols[c];
    const x2 = cols[c + 1];
    const cx = (x1 + x2) / 2;
    const rx = (x1 - x2) / 2;
    const goingDown = c % 2 === 0;

    if (goingDown) {
      const ry = Math.min(115, rx * 0.85);
      const arcSteps = 44;
      for (let i = 1; i <= arcSteps; i++) {
        const a = (i / arcSteps) * Math.PI;
        pushPoint(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry);
      }
      const targetTop = c + 1 === cols.length - 1 ? finishY : topY;
      for (let i = 1; i <= stepsStraight; i++) {
        const t = i / stepsStraight;
        const y = botY + (targetTop - botY) * t;
        const wave = Math.sin(t * Math.PI) * (c + 1 === 5 ? -14 : 12);
        pushPoint(x2 + wave, y);
      }
    } else {
      const ry = Math.min(110, rx * 0.82);
      const arcSteps = 44;
      for (let i = 1; i <= arcSteps; i++) {
        const a = -(i / arcSteps) * Math.PI;
        pushPoint(cx + Math.cos(a) * rx, topY + Math.sin(a) * ry);
      }
      for (let i = 1; i <= stepsStraight; i++) {
        const t = i / stepsStraight;
        const y = topY + (botY - topY) * t;
        const wave = Math.sin(t * Math.PI) * -12;
        pushPoint(x2 + wave, y);
      }
    }
  }

  return pts;
}

function buildWinterCenterlinePoints() {
  const rows = [165, 325, 485, 645, 805];
  const leftX = 180;
  const rightX = 1420;
  const pts = [];

  for (let r = 0; r < rows.length; r++) {
    const y = rows[r];
    const goingRight = r % 2 === 0;
    const xStart = goingRight ? leftX : rightX;
    const xEnd = goingRight ? rightX : leftX;
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = xStart + (xEnd - xStart) * t;
      const wave = Math.sin(t * Math.PI) * (goingRight ? -10 : 10);
      pts.push({ x, y: y + wave });
    }
    if (r < rows.length - 1) {
      const nextY = rows[r + 1];
      const cy = (y + nextY) / 2;
      const ry = (nextY - y) / 2;
      const rx = 85;
      const arcSteps = 26;
      for (let i = 1; i < arcSteps; i++) {
        const a = (i / arcSteps) * Math.PI;
        if (goingRight) {
          pts.push({ x: rightX + Math.sin(a) * rx, y: cy - Math.cos(a) * ry });
        } else {
          pts.push({ x: leftX - Math.sin(a) * rx, y: cy - Math.cos(a) * ry });
        }
      }
    }
  }
  return pts;
}

/**
 * Smooth a polyline of control waypoints using Catmull-Rom spline interpolation.
 */
function buildSplineFromWaypoints(waypoints) {
  if (!waypoints || waypoints.length < 2) return waypoints || [];
  if (waypoints.length === 2) return waypoints;

  const pts = [];
  const substeps = 20;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const p0 = waypoints[Math.max(0, i - 1)];
    const p1 = waypoints[i];
    const p2 = waypoints[i + 1];
    const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)];

    for (let s = 0; s < substeps; s++) {
      const t = s / substeps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      pts.push({
        x: Math.max(75, Math.min(BOARD_WIDTH - 75, x)),
        y: Math.max(95, Math.min(BOARD_HEIGHT - 85, y)),
      });
    }
  }
  pts.push({ ...waypoints[waypoints.length - 1] });
  return pts;
}

function sampleEquidistant(polyline, count) {
  if (!polyline || polyline.length < 2) return [];
  const cumLen = [0];
  for (let i = 1; i < polyline.length; i++) {
    const d = Math.hypot(
      polyline[i].x - polyline[i - 1].x,
      polyline[i].y - polyline[i - 1].y
    );
    cumLen.push(cumLen[i - 1] + d);
  }
  const totalLen = cumLen[cumLen.length - 1] || 1;
  const result = [];
  let seg = 0;

  for (let k = 0; k < count; k++) {
    const target = (k / (count - 1)) * totalLen;
    while (seg < cumLen.length - 2 && cumLen[seg + 1] < target) {
      seg++;
    }
    const segLen = cumLen[seg + 1] - cumLen[seg] || 1;
    const ratio = (target - cumLen[seg]) / segLen;
    const p1 = polyline[seg];
    const p2 = polyline[seg + 1];
    result.push({
      x: p1.x + (p2.x - p1.x) * ratio,
      y: p1.y + (p2.y - p1.y) * ratio,
    });
  }
  return result;
}

export function getFinishIndex(mapConfig = OFFICIAL_MAP_CONFIG) {
  return (mapConfig?.totalTiles || TOTAL_NUMBERED_TILES) + 1;
}

export function normalizeSpecialTile(index, raw, totalTiles) {
  if (!raw || !raw.type || raw.type === TILE_TYPES.NORMAL) return null;

  if (raw.type === TILE_TYPES.GREEN) {
    const maxDelta = Math.max(1, totalTiles - index);
    const delta = Math.max(1, Math.min(maxDelta, Math.abs(Number(raw.delta) || 3)));
    const target = index + delta;
    const creature = CREATURE_CATALOG[raw.creature]?.kind === 'green' ? raw.creature : 'griffin';
    return {
      type: TILE_TYPES.GREEN,
      delta,
      target,
      title: raw.title || `${CREATURE_CATALOG[creature].label} (+${delta})`,
      description: raw.description || `Переносит на ${delta} ход(ов) вперёд (+${delta}).`,
      creature,
      creatureOffset: raw.creatureOffset || null,
      arrowDir: raw.arrowDir || 'right',
      arrowCtrl: raw.arrowCtrl || null,
    };
  }

  if (raw.type === TILE_TYPES.RED) {
    const maxBack = Math.max(1, index - 1);
    const mag = Math.max(1, Math.min(maxBack, Math.abs(Number(raw.delta) || 4)));
    const delta = -mag;
    const target = index + delta;
    const creature = CREATURE_CATALOG[raw.creature]?.kind === 'red' ? raw.creature : 'dragon';
    return {
      type: TILE_TYPES.RED,
      delta,
      target,
      title: raw.title || `${CREATURE_CATALOG[creature].label} (${delta})`,
      description: raw.description || `Отбрасывает на ${mag} ход(ов) назад (${delta}).`,
      creature,
      creatureOffset: raw.creatureOffset || null,
      arrowDir: raw.arrowDir || 'left',
      arrowCtrl: raw.arrowCtrl || null,
    };
  }

  if (raw.type === TILE_TYPES.CYAN) {
    return {
      type: TILE_TYPES.CYAN,
      delta: 0,
      extraTurn: true,
      title: raw.title || 'Часы Феи Времени (2× Ход)',
      description: raw.description || 'Голубая клетка времени! Повторный бросок кубиков.',
      creature: 'fairy',
      creatureOffset: raw.creatureOffset || null,
    };
  }

  if (raw.type === TILE_TYPES.BLACK) {
    const creature = raw.creature === 'gargoyle' ? 'gargoyle' : 'spider';
    return {
      type: TILE_TYPES.BLACK,
      delta: 0,
      skipTurn: true,
      title: raw.title || `${CREATURE_CATALOG[creature].label} (Пропуск хода)`,
      description: raw.description || 'Чёрная клетка ловушки: пропуск следующего хода.',
      creature,
      creatureOffset: raw.creatureOffset || null,
    };
  }

  return null;
}

export function buildMapTiles(mapConfig = OFFICIAL_MAP_CONFIG) {
  const isOfficial = Boolean(mapConfig?.isOfficial || OFFICIAL_MAPS[mapConfig?.id]);
  const resolvedCfg =
    mapConfig?.id && OFFICIAL_MAPS[mapConfig.id] ? OFFICIAL_MAPS[mapConfig.id] : mapConfig;
  const totalTiles = isOfficial
    ? resolvedCfg?.totalTiles || TOTAL_NUMBERED_TILES
    : Math.max(20, Math.min(200, Number(resolvedCfg?.totalTiles) || 80));
  const finishIndex = totalTiles + 1;

  let centerline;
  if (resolvedCfg?.id === 'winter_pasture') {
    centerline = buildWinterCenterlinePoints();
  } else if (isOfficial) {
    centerline = buildOfficialCenterlinePoints();
  } else {
    centerline = buildSplineFromWaypoints(
      resolvedCfg?.waypoints || EDITOR_PRESETS.u_loop.waypoints
    );
  }

  const points = sampleEquidistant(centerline, finishIndex + 1);
  const specialMap = resolvedCfg?.specialTiles || {};

  return points.map((pt, index) => {
    if (index === 0) {
      return {
        index,
        x: pt.x,
        y: pt.y,
        type: TILE_TYPES.START,
        label: 'START',
        title: 'Врата Королевства (Старт)',
        description: 'Начало великого похода. Бросьте кубики, чтобы отправиться в путь!',
      };
    }
    if (index === finishIndex) {
      return {
        index,
        x: pt.x,
        y: pt.y,
        type: TILE_TYPES.FINISH,
        label: 'FINISH',
        title: 'Королевский Замок (Финиш)',
        description: 'Доберитесь сюда первым, чтобы завоевать корону победителя!',
      };
    }

    const rawSpecial = specialMap[index] || specialMap[String(index)];
    const special = isOfficial
      ? rawSpecial
      : normalizeSpecialTile(index, rawSpecial, totalTiles);

    if (special) {
      return {
        index,
        x: pt.x,
        y: pt.y,
        label: String(index),
        ...special,
      };
    }

    return {
      index,
      x: pt.x,
      y: pt.y,
      type: TILE_TYPES.NORMAL,
      label: String(index),
      title: `Ход ${index}`,
      description: 'Обычная каменная тропа королевства.',
    };
  });
}

export function generateBoardTiles() {
  return buildMapTiles(OFFICIAL_MAP_CONFIG);
}

/**
 * Strip heavy/redundant fields before saving or sending a custom map over the network.
 */
export function serializeMapConfig(mapConfig) {
  const totalTiles = Math.max(20, Math.min(200, Number(mapConfig.totalTiles) || 80));
  const cleanSpecials = {};
  Object.entries(mapConfig.specialTiles || {}).forEach(([k, v]) => {
    const idx = Number(k);
    if (!Number.isInteger(idx) || idx < 1 || idx > totalTiles) return;
    const norm = normalizeSpecialTile(idx, v, totalTiles);
    if (!norm) return;
    cleanSpecials[String(idx)] = {
      type: norm.type,
      delta: norm.delta,
      target: norm.target,
      creature: norm.creature,
      arrowDir: norm.arrowDir,
    };
  });

  return {
    version: 1,
    id: mapConfig.id || `map_${Date.now()}`,
    name: String(mapConfig.name || 'Моя карта').trim().slice(0, 32) || 'Моя карта',
    theme: MAP_THEMES[mapConfig.theme] ? mapConfig.theme : 'meadow',
    totalTiles,
    waypoints: (mapConfig.waypoints || []).map((p) => ({
      x: Math.round(p.x),
      y: Math.round(p.y),
    })),
    specialTiles: cleanSpecials,
  };
}
