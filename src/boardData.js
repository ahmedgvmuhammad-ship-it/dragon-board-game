// Board geometry (1600x960 logical canvas) and medieval-fantasy tile definitions.
// Path runs from START (top-right, index 0) through 120 numbered tiles (1..120)
// to FINISH (top-left, index 121) = 121 moves (>= 120 moves).

export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 960;
export const TOTAL_NUMBERED_TILES = 120;
export const FINISH_INDEX = 121; // 0 = START, 1..120 = numbered, 121 = FINISH

export const TILE_TYPES = {
  START: 'start',
  FINISH: 'finish',
  NORMAL: 'normal',
  GREEN: 'green',   // +2 to +4 spaces forward
  RED: 'red',       // -3 to -5 spaces backward (dragons & monsters)
  CYAN: 'cyan',     // 2x turn: roll dice again immediately
  BLACK: 'black',   // White numbers, skip next turn
};

// Special tile rules:
// - 4 green tiles (+4..+8 forward)
// - 3 red tiles (-4..-7 backward, guarded by dragons / fierce beasts)
// - 1 cyan tile (2x roll again)
// - 2 black tiles (white digits, skip next turn)
export const SPECIAL_TILES = {
  11: {
    type: TILE_TYPES.GREEN,
    delta: 6,
    target: 17,
    title: 'Попутный ветер Грифона',
    description: 'Дружелюбный грифон переносит вас на 6 ходов вперёд (+6).',
    creature: 'griffin',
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
    arrowDir: 'left',
  },
  72: {
    type: TILE_TYPES.GREEN,
    delta: 8,
    target: 80,
    title: 'Эльфийский портал',
    description: 'Магия лесных эльфов переносит вас на 8 ходов вперёд (+8).',
    creature: 'elf',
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
    arrowDir: 'right',
  },

  27: {
    type: TILE_TYPES.RED,
    delta: -4,
    target: 23,
    title: 'Дыхание Ледяной Виверны',
    description: 'Виверна сдувает героя ледяным вихрем на 4 хода назад (-4).',
    creature: 'wyvern',
    arrowDir: 'left',
  },
  53: {
    type: TILE_TYPES.RED,
    delta: -5,
    target: 48,
    title: 'Засада Трёхглавой Гидры',
    description: 'Свирепая гидра отбрасывает путника на 5 ходов назад (-5).',
    creature: 'hydra',
    arrowDir: 'right',
  },
  114: {
    type: TILE_TYPES.RED,
    delta: -7,
    target: 107,
    title: 'Пламя Древнего Дракона',
    description: 'Огненный дракон преграждает путь к замку и отбрасывает на 7 ходов назад (-7)!',
    creature: 'dragon',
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
  },

  46: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Паутина Теневого Паука',
    description: 'Чёрная клетка ловушки: гигантский паук опутывает вас — пропуск следующего хода.',
    creature: 'spider',
  },
  83: {
    type: TILE_TYPES.BLACK,
    delta: 0,
    skipTurn: true,
    title: 'Взгляд Каменной Горгульи',
    description: 'Чёрная клетка проклятия: магия горгульи сковывает героя — пропуск следующего хода.',
    creature: 'gargoyle',
  },
};

/**
 * Build a smooth 6-column serpentine path starting at top-right (START)
 * and ending at top-left (FINISH), sampled at equal arc-length intervals.
 */
function buildCenterlinePoints() {
  // Columns from right (col 0) to left (col 5), framed inside the ornate border.
  // Wider gap between col 2 (970) and col 3 (630) creates the central Dragon Valley.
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

  // Start straight vertical segment in col 0 from startY down to botY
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
    const rx = (x1 - x2) / 2; // positive since x1 > x2
    const goingDown = c % 2 === 0; // col 0 went down, so turn at bottom

    if (goingDown) {
      // Semicircle at bottom: angle 0 -> PI (clockwise downward bulge)
      const ry = Math.min(115, rx * 0.85);
      const arcSteps = 44;
      for (let i = 1; i <= arcSteps; i++) {
        const a = (i / arcSteps) * Math.PI;
        pushPoint(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry);
      }
      // Go UP along col c+1
      const targetTop = c + 1 === cols.length - 1 ? finishY : topY;
      for (let i = 1; i <= stepsStraight; i++) {
        const t = i / stepsStraight;
        const y = botY + (targetTop - botY) * t;
        const wave = Math.sin(t * Math.PI) * (c + 1 === 5 ? -14 : 12);
        pushPoint(x2 + wave, y);
      }
    } else {
      // Semicircle at top: angle 0 -> -PI (upward bulge)
      const ry = Math.min(110, rx * 0.82);
      const arcSteps = 44;
      for (let i = 1; i <= arcSteps; i++) {
        const a = -(i / arcSteps) * Math.PI;
        pushPoint(cx + Math.cos(a) * rx, topY + Math.sin(a) * ry);
      }
      // Go DOWN along col c+1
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

function sampleEquidistant(polyline, count) {
  const cumLen = [0];
  for (let i = 1; i < polyline.length; i++) {
    const d = Math.hypot(
      polyline[i].x - polyline[i - 1].x,
      polyline[i].y - polyline[i - 1].y
    );
    cumLen.push(cumLen[i - 1] + d);
  }
  const totalLen = cumLen[cumLen.length - 1];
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

export function generateBoardTiles() {
  const centerline = buildCenterlinePoints();
  const points = sampleEquidistant(centerline, FINISH_INDEX + 1);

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
    if (index === FINISH_INDEX) {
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

    const special = SPECIAL_TILES[index];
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

// Decorative ambient creatures & medieval landmarks (besides the special tile guardians)
export const SCENIC_ELEMENTS = [
  { kind: 'castle', x: 130, y: 74, scale: 1.0 },
  { kind: 'village_gate', x: 1470, y: 72, scale: 1.0 },
  { kind: 'forest_trees', x: 800, y: 120, scale: 1.0 },
  { kind: 'dragon_nest', x: 800, y: 470, scale: 1.0 },
  { kind: 'owl', x: 1345, y: 310, scale: 0.9 },
  { kind: 'wizard_tower', x: 255, y: 470, scale: 0.95 },
];
