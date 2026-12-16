// Hand-crafted animated Canvas2D medieval-fantasy creatures placed beside special tiles.

const CREATURE_DRAWERS = {
  dragon: (ctx, x, y, tile, t, off) => {
    const targetX = tile.x + (off?.aimDx ?? (off ? -off.dx * 0.8 : -22));
    const targetY = tile.y + (off?.aimDy ?? 0);
    drawFireDragon(ctx, x, y, targetX, targetY, t);
  },
  wyvern: (ctx, x, y, tile, t, off) => {
    const targetX = tile.x + (off?.aimDx ?? 18);
    const targetY = tile.y + (off?.aimDy ?? 0);
    drawFrostWyvern(ctx, x, y, targetX, targetY, t);
  },
  hydra: (ctx, x, y, _tile, t) => drawHydra(ctx, x, y, t),
  fairy: (ctx, x, y, _tile, t) => drawTimeFairy(ctx, x, y, t),
  spider: (ctx, x, y, _tile, t) => drawShadowSpider(ctx, x, y, t),
  gargoyle: (ctx, x, y, _tile, t) => drawGargoyle(ctx, x, y, t),
  griffin: (ctx, x, y, tile, t) => drawGriffin(ctx, x, y, t, tile.delta || 3),
  unicorn: (ctx, x, y, tile, t) => drawUnicorn(ctx, x, y, t, tile.delta || 4),
  elf: (ctx, x, y, tile, t) => drawElfPortal(ctx, x, y, t, tile.delta || 2),
  phoenix: (ctx, x, y, tile, t) => drawPhoenix(ctx, x, y, t, tile.delta || 4),
};

export function drawAllCreatures(ctx, tiles, timeSec, creaturePulse = null) {
  const nowMs = performance.now();
  tiles.forEach((tile) => {
    if (!tile.creature || !CREATURE_DRAWERS[tile.creature]) return;

    let cx = tile.x;
    let cy = tile.y;
    const off = tile.creatureOffset;
    if (off) {
      cx += off.dx;
      cy += off.dy;
    } else {
      // Custom map smart offset: place creature opposite the jump arrow side
      const side = tile.arrowDir === 'left' ? 1 : -1;
      cx += side * 96;
      cy -= 6;
      // Keep creature cleanly inside visible canvas bounds
      cx = Math.max(95, Math.min(1505, cx));
      cy = Math.max(95, Math.min(865, cy));
    }

    let pulseScale = 1;
    if (creaturePulse && creaturePulse.tileIndex === tile.index) {
      const elapsed = nowMs - creaturePulse.startedAt;
      const dur = creaturePulse.durationMs || 2000;
      if (elapsed >= 0 && elapsed <= dur) {
        const progress = elapsed / dur;
        // Two smooth grow-and-shrink cycles over 2 seconds
        pulseScale = 1 + 0.24 * Math.abs(Math.sin(progress * Math.PI * 2));
      }
    }

    if (pulseScale !== 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulseScale, pulseScale);
      ctx.translate(-cx, -cy);
      CREATURE_DRAWERS[tile.creature](ctx, cx, cy, tile, timeSec, off);
      ctx.restore();
    } else {
      CREATURE_DRAWERS[tile.creature](ctx, cx, cy, tile, timeSec, off);
    }
  });

  // Ambient central compass & distant flying silhouettes
  drawAmbientValleyDragons(ctx, timeSec);
}

function drawShadowEllipse(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFireDragon(ctx, x, y, targetX, targetY, t) {
  const bob = Math.sin(t * 2.4) * 3;
  ctx.save();
  drawShadowEllipse(ctx, x, y + 46, 56, 13);

  ctx.translate(x, y + bob);

  // Flame breath from mouth toward target
  const mouthX = -50;
  const mouthY = -18;
  const dx = targetX - x - mouthX;
  const dy = targetY - (y + bob) - mouthY;
  for (let i = 0; i < 6; i++) {
    const p = ((t * 2.6 + i * 0.17) % 1);
    const fx = mouthX + dx * p;
    const fy = mouthY + dy * p + Math.sin(t * 14 + i) * 5 * p;
    const rad = 11 * (1 - p * 0.45);
    const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, rad);
    grad.addColorStop(0, 'rgba(255, 250, 160, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 130, 20, 0.85)');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fx, fy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tail curving right
  ctx.strokeStyle = '#1b4332';
  ctx.lineWidth = 3;
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(28, 22);
  ctx.quadraticCurveTo(64, 30, 72, -6);
  ctx.quadraticCurveTo(56, 12, 28, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back wing
  const flap = Math.sin(t * 3.1) * 5;
  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.quadraticCurveTo(26, -68 + flap, 64, -46 + flap);
  ctx.quadraticCurveTo(42, -16, 18, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.ellipse(6, 14, 34, 24, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly scales
  ctx.fillStyle = '#d8b468';
  ctx.beginPath();
  ctx.ellipse(-2, 18, 22, 14, -0.2, 0, Math.PI);
  ctx.fill();

  // Spikes along spine
  ctx.fillStyle = '#95d5b2';
  for (let s = 0; s < 4; s++) {
    const sx = 6 + s * 11;
    const sy = -8 + s * 6;
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy + 4);
    ctx.lineTo(sx + 4, sy - 11);
    ctx.lineTo(sx + 8, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Neck & Head facing left
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.quadraticCurveTo(-30, -14, -28, -26);
  ctx.lineTo(-48, -28);
  ctx.quadraticCurveTo(-60, -22, -46, -12);
  ctx.lineTo(-24, -8);
  ctx.quadraticCurveTo(-18, 14, -4, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horns
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(-28, -27);
  ctx.lineTo(-14, -44);
  ctx.lineTo(-21, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing dragon eye
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-36, -22, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(-37, -24, 1.5, 4);

  // Legs
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(-14, 28, 10, 16);
  ctx.strokeRect(-14, 28, 10, 16);
  ctx.fillRect(14, 28, 10, 16);
  ctx.strokeRect(14, 28, 10, 16);

  // Label badge
  drawCreatureTag(ctx, 8, 58, 'Огненный Дракон', '#991b1b');
  ctx.restore();
}

function drawFrostWyvern(ctx, x, y, targetX, targetY, t) {
  const bob = Math.cos(t * 2.7) * 3.5;
  ctx.save();
  drawShadowEllipse(ctx, x, y + 42, 42, 10);
  ctx.translate(x, y + bob);

  // Icy breath toward tile 26
  const dx = targetX - x + 36;
  const dy = targetY - (y + bob) + 12;
  for (let i = 0; i < 5; i++) {
    const p = (t * 2.2 + i * 0.2) % 1;
    const fx = -36 + dx * p;
    const fy = -12 + dy * p + Math.sin(t * 10 + i) * 4 * p;
    ctx.fillStyle = `rgba(125, 211, 252, ${0.85 * (1 - p * 0.5)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 7 * (1 - p * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#164e63';
  ctx.lineWidth = 2.4;

  // Wings
  const flap = Math.sin(t * 4) * 6;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(22, -52 + flap, 52, -32 + flap);
  ctx.quadraticCurveTo(34, -8, 12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body & neck
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.ellipse(4, 12, 26, 17, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(-26, -18);
  ctx.lineTo(-42, -14);
  ctx.lineTo(-24, -4);
  ctx.lineTo(-8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ice crest
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(-25, -18);
  ctx.lineTo(-14, -32);
  ctx.lineTo(-18, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-30, -14, 2.6, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, 4, 48, 'Ледяная Виверна', '#991b1b');
  ctx.restore();
}

function drawHydra(ctx, x, y, t) {
  ctx.save();
  drawShadowEllipse(ctx, x, y + 48, 52, 12);
  ctx.translate(x, y);
  ctx.strokeStyle = '#3f1d2b';
  ctx.lineWidth = 2.4;

  // Coiled serpent body
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(0, 24, 38, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Three undulating necks + heads facing right toward tile 54
  const heads = [
    { nx: 26, ny: -34, phase: 0 },
    { nx: 42, ny: -10, phase: 2.1 },
    { nx: 18, ny: 8, phase: 4.2 },
  ];
  heads.forEach((h) => {
    const sway = Math.sin(t * 2.8 + h.phase) * 5;
    ctx.strokeStyle = '#3f1d2b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.quadraticCurveTo(h.nx * 0.4, h.ny - 12 + sway, h.nx, h.ny + sway);
    ctx.stroke();

    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Head
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3f1d2b';
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(h.nx + 9, h.ny + sway, 12, 7.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(h.nx + 13, h.ny - 2 + sway, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  drawCreatureTag(ctx, 4, 58, 'Трёхглавая Гидра', '#991b1b');
  ctx.restore();
}

function drawGriffin(ctx, x, y, t, delta = 6) {
  const bob = Math.sin(t * 2.5) * 3;
  ctx.save();
  drawShadowEllipse(ctx, x, y + 36, 36, 9);
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.2;

  // Golden wings
  const flap = Math.sin(t * 4.5) * 6;
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.quadraticCurveTo(-30, -44 + flap, -48, -24 + flap);
  ctx.quadraticCurveTo(-28, -4, -10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lion body
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.ellipse(-4, 10, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eagle head facing right toward tile 11
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(16, -6, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(26, -8);
  ctx.lineTo(36, -4);
  ctx.lineTo(25, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(20, -8, 2, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, -2, 40, `Грифон (+${delta})`, '#15803d');
  ctx.restore();
}

function drawUnicorn(ctx, x, y, t, delta = 4) {
  const bob = Math.sin(t * 2.2 + 1) * 3;
  ctx.save();
  drawShadowEllipse(ctx, x, y + 36, 36, 9);
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.2;

  // Body
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(-6, 10, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neck & Head
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(18, -16);
  ctx.lineTo(32, -10);
  ctx.lineTo(28, -2);
  ctx.lineTo(14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden spiral horn
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(22, -16);
  ctx.lineTo(35, -34);
  ctx.lineTo(27, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mane
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.ellipse(10, -8, 6, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.arc(23, -10, 2, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, 0, 40, `Единорог (+${delta})`, '#15803d');
  ctx.restore();
}

function drawElfPortal(ctx, x, y, t, delta = 8) {
  ctx.save();
  ctx.translate(x, y);
  // Glowing emerald archway portal
  const pulse = 1 + Math.sin(t * 3.5) * 0.08;
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 32 * pulse);
  grad.addColorStop(0, '#bbf7d0');
  grad.addColorStop(0.5, '#22c55e');
  grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 4, 20, Math.PI, 0);
  ctx.lineTo(20, 22);
  ctx.lineTo(-20, 22);
  ctx.closePath();
  ctx.stroke();

  // Little floating forest wisp
  const wx = Math.cos(t * 2.5) * 14;
  const wy = Math.sin(t * 3.3) * 10;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(wx, wy, 4, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, 0, 40, `Эльфийский портал (+${delta})`, '#15803d');
  ctx.restore();
}

function drawPhoenix(ctx, x, y, t, delta = 4) {
  const bob = Math.sin(t * 3.1) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  // Wings of fire
  const flap = Math.sin(t * 5) * 7;
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-30, -36 + flap, -46, -12 + flap);
  ctx.quadraticCurveTo(-22, 6, 0, 12);
  ctx.quadraticCurveTo(22, 6, 46, -12 + flap);
  ctx.quadraticCurveTo(30, -36 + flap, 0, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(0, 2, 11, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, -14, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCreatureTag(ctx, 0, 38, `Феникс (+${delta})`, '#15803d');
  ctx.restore();
}

function drawTimeFairy(ctx, x, y, t) {
  const bob = Math.sin(t * 3.2) * 4.5;
  ctx.save();
  ctx.translate(x, y + bob);

  // Cyan aura
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Butterfly wings
  const wing = Math.sin(t * 10) * 3;
  ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-14, -4 + wing * 0.4, 14, 9, -0.4, 0, Math.PI * 2);
  ctx.ellipse(14, -4 + wing * 0.4, 14, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fairy silhouette + hourglass
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-9, 16);
  ctx.lineTo(9, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, -10, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCreatureTag(ctx, 0, 34, 'Фея Времени (2× ХОД)', '#0369a1');
  ctx.restore();
}

function drawShadowSpider(ctx, x, y, t) {
  const bob = Math.sin(t * 2.2) * 2.5;
  ctx.save();
  ctx.translate(x, y + bob);

  // Subtle web lines
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
  ctx.lineWidth = 1.3;
  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * 42, Math.sin(ang) * 32);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Spider legs
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  for (let side of [-1, 1]) {
    for (let l = -1; l <= 1.5; l += 0.8) {
      const wiggle = Math.sin(t * 6 + l * 2) * 2;
      ctx.beginPath();
      ctx.moveTo(side * 8, l * 5);
      ctx.lineTo(side * 24, l * 10 - 6 + wiggle);
      ctx.lineTo(side * 30, l * 14 + 6 + wiggle);
      ctx.stroke();
    }
  }

  // Body
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -12, 8, 0, Math.PI * 2);
  ctx.fill();

  // Glowing red spider eyes
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-3, -15, 2, 0, Math.PI * 2);
  ctx.arc(3, -15, 2, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, 0, 42, 'Паук (Пропуск хода)', '#0f172a');
  ctx.restore();
}

function drawGargoyle(ctx, x, y, t) {
  ctx.save();
  drawShadowEllipse(ctx, x, y + 32, 30, 8);
  ctx.translate(x, y);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;

  // Stone wings
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-34, -26);
  ctx.lineTo(-28, 6);
  ctx.lineTo(4, 6);
  ctx.lineTo(28, 6);
  ctx.lineTo(34, -26);
  ctx.lineTo(4, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body & horned head
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(0, 8, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(-14, -30);
  ctx.lineTo(-2, -21);
  ctx.moveTo(6, -20);
  ctx.lineTo(14, -30);
  ctx.lineTo(2, -21);
  ctx.fill();
  ctx.stroke();

  // Glowing amber eyes
  const glow = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(251, 191, 36, ${glow})`;
  ctx.beginPath();
  ctx.arc(-4, -13, 2.2, 0, Math.PI * 2);
  ctx.arc(4, -13, 2.2, 0, Math.PI * 2);
  ctx.fill();

  drawCreatureTag(ctx, 0, 42, 'Горгулья (Пропуск хода)', '#0f172a');
  ctx.restore();
}

function drawAmbientValleyDragons(ctx, t) {
  // Subtle medieval crest banner in the center Dragon Valley (between cols 2 and 3)
  ctx.save();
  const cx = 800;
  const cy = 480;

  // Faint ancient compass rose etched on the meadow map
  ctx.strokeStyle = 'rgba(101, 74, 42, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 62, cy + Math.sin(ang) * 62);
    ctx.stroke();
  }

  // Two tiny distant flying silhouettes across the upper sky
  for (let d = 0; d < 2; d++) {
    const bx = ((t * 28 + d * 680) % 1660) - 30;
    const by = 68 + d * 24 + Math.sin(t * 2 + d) * 8;
    const wing = Math.sin(t * 8 + d) * 6;
    ctx.strokeStyle = 'rgba(55, 42, 28, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by - wing);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 12, by - wing);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCreatureTag(ctx, x, y, text, bgColor) {
  ctx.save();
  ctx.font = '700 11.5px "Segoe UI", system-ui, sans-serif';
  const paddingX = 8;
  const w = ctx.measureText(text).width + paddingX * 2;
  const h = 20;

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.85)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fefce8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
