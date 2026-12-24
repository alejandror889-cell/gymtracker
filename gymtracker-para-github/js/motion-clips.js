/* Motor offline de miniclips biomecánicos (Canvas HiDPI 2D, 0 CDN, 0 videos pesados).
   Incluye cinemática inversa de 2 huesos (IK) para que pies y manos se mantengan anclados,
   equipamiento de gimnasio, iluminación muscular y flechas direccionales de movimiento. */
(function () {
  window.GT = window.GT || {};

  const W = 320;
  const H = 210;
  const FLOOR = 178;

  const activePlayers = new Map();

  // ---- Utilidades matemáticas ----
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function ease(t) {
    const x = clamp(t, 0, 1);
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  }
  // Ciclo suave 0 -> 1 -> 0 con pausas opcionales
  function cycle(p, downEnd, holdEnd, upEnd) {
    const d = downEnd === undefined ? 0.45 : downEnd;
    const h = holdEnd === undefined ? 0.55 : holdEnd;
    const u = upEnd === undefined ? 0.95 : upEnd;
    if (p < d) return ease(p / d);
    if (p < h) return 1;
    if (p < u) return 1 - ease((p - h) / (u - h));
    return 0;
  }
  // Cinemática inversa de 2 huesos: devuelve la articulación intermedia (codo/rodilla)
  function solveIK(ax, ay, bx, by, L1, L2, bendSign) {
    const dx = bx - ax;
    const dy = by - ay;
    const dRaw = Math.hypot(dx, dy);
    const maxD = Math.max(0.001, L1 + L2 - 0.05);
    const minD = Math.max(0.001, Math.abs(L1 - L2) + 0.05);
    const d = clamp(dRaw, minD, maxD);
    const angle = Math.atan2(dy, dx);
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const alpha = Math.acos(cosA);
    const jointAngle = angle + bendSign * alpha;
    return { x: ax + Math.cos(jointAngle) * L1, y: ay + Math.sin(jointAngle) * L1 };
  }
  function pt(x, y) {
    return { x: x, y: y };
  }
  function polar(origin, len, angleDeg) {
    const r = (angleDeg * Math.PI) / 180;
    return { x: origin.x + Math.cos(r) * len, y: origin.y + Math.sin(r) * len };
  }

  // ---- Primitivas de dibujo ----
  function drawStage(ctx) {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 10, W * 0.5, H * 0.5, W * 0.78);
    bg.addColorStop(0, '#132440');
    bg.addColorStop(0.65, '#0b1629');
    bg.addColorStop(1, '#070f1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Rejilla sutil técnica
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 32; x < W; x += 32) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FLOOR);
    }
    for (let y = 34; y < FLOOR; y += 34) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Piso / mat
    const floorGrad = ctx.createLinearGradient(0, FLOOR, 0, H);
    floorGrad.addColorStop(0, '#1e293b');
    floorGrad.addColorStop(1, '#0b1322');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, FLOOR, W, H - FLOOR);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR);
    ctx.lineTo(W, FLOOR);
    ctx.stroke();
  }

  function drawMat(ctx, x, w) {
    ctx.fillStyle = '#0f3d38';
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, FLOOR - 4, w, 5, 2) : ctx.rect(x, FLOOR - 4, w, 5);
    ctx.fill();
    ctx.stroke();
  }

  function drawBench(ctx, x, y, w, angleDeg) {
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 10, y + 6, 7, FLOOR - (y + 6));
    ctx.fillRect(x + w - 17, y + 6, 7, FLOOR - (y + 6));
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 4, FLOOR - 5, 19, 5);
    ctx.fillRect(x + w - 23, FLOOR - 5, 19, 5);
    if (angleDeg) {
      ctx.translate(x + w * 0.42, y + 3);
      ctx.rotate((angleDeg * Math.PI) / 180);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-w * 0.5, -5, w * 0.55, 10);
      ctx.strokeRect(-w * 0.5, -5, w * 0.55, 10);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, y, w, 10);
      ctx.strokeRect(x, y, w, 10);
    }
    ctx.restore();
  }

  function drawWall(ctx, x) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, 24, 16, FLOOR - 24);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + (x < W / 2 ? 16 : 0), 24);
    ctx.lineTo(x + (x < W / 2 ? 16 : 0), FLOOR);
    ctx.stroke();
  }

  function drawPullupBar(ctx, x1, x2, y) {
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, FLOOR);
    ctx.lineTo(x1, y);
    ctx.moveTo(x2, FLOOR);
    ctx.lineTo(x2, y);
    ctx.stroke();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1 - 8, y);
    ctx.lineTo(x2 + 8, y);
    ctx.stroke();
  }

  function drawPulley(ctx, px, py, cableToX, cableToY, isHigh) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 8, 22, 16, FLOOR - 22);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px - 5, isHigh ? 38 : 112, 10, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(px + 9, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px + 9, py);
    ctx.lineTo(cableToX, cableToY);
    ctx.stroke();
  }

  function drawPlateSide(ctx, x, y, r, color) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = color || '#f59e0b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDumbbell(ctx, x, y, r, color) {
    const rad = r || 5.5;
    ctx.fillStyle = color || '#94a3b8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(x, y, rad * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawKettlebell(ctx, x, y, rotDeg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((rotDeg || 0) * Math.PI) / 180);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -5, 5.5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 4, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBand(ctx, x1, y1, x2, y2, color) {
    ctx.strokeStyle = color || '#38bdf8';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color || '#34d399';
    ctx.fillStyle = color || '#34d399';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.5) * 7, y2 - Math.sin(ang - 0.5) * 7);
    ctx.lineTo(x2 - Math.cos(ang + 0.5) * 7, y2 - Math.sin(ang + 0.5) * 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawLimb(ctx, a, b, width, color, glowColor) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (glowColor) {
      ctx.strokeStyle = glowColor;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = width + 11;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = width + 3.2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawGlowDot(ctx, p, r, color) {
    if (!color) return;
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(16,185,129,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHead(ctx, shoulder, angleRad, facing, r) {
    const rad = r || 10.5;
    const hx = shoulder.x + Math.cos(angleRad) * (rad + 5);
    const hy = shoulder.y + Math.sin(angleRad) * (rad + 5);
    ctx.save();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(hx, hy, rad + 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(hx, hy, rad, 0, Math.PI * 2);
    ctx.fill();
    // Visera / dirección facial para que siempre se entienda hacia dónde mira
    if (facing !== 0) {
      const f = facing > 0 ? 1 : -1;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(hx + f * 4.5, hy - 1.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(hx - 3.5, hy - 1.2, 1.5, 0, Math.PI * 2);
      ctx.arc(hx + 3.5, hy - 1.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return pt(hx, hy);
  }

  function drawJoint(ctx, p, r, color) {
    ctx.fillStyle = color || '#0f172a';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r || 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShoe(ctx, ankle, facing, angleDeg) {
    const f = facing >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(ankle.x, ankle.y);
    if (angleDeg) ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-f * 4, -2);
    ctx.lineTo(f * 13, 0);
    ctx.lineTo(f * 13, 5);
    ctx.lineTo(-f * 5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSideFigure(ctx, opts) {
    const nearCol = '#f1f5f9';
    const farCol = '#94a3b8';
    const hip = opts.hip;
    const sh = opts.shoulder;
    const facing = opts.facing === undefined ? 1 : opts.facing;

    // Pierna lejana
    if (opts.backLeg) {
      drawLimb(ctx, hip, opts.backLeg.knee, 9.5, farCol, opts.glowLegBack);
      drawLimb(ctx, opts.backLeg.knee, opts.backLeg.ankle, 7.8, farCol, opts.glowCalfBack);
      drawShoe(ctx, opts.backLeg.ankle, facing, opts.backLeg.shoeAngle);
    }
    // Brazo lejano
    if (opts.backArm) {
      drawLimb(ctx, sh, opts.backArm.elbow, 6.8, farCol, opts.glowArmBack);
      drawLimb(ctx, opts.backArm.elbow, opts.backArm.hand, 5.8, farCol, opts.glowForearmBack);
    }
    // Torso
    drawLimb(ctx, hip, sh, 13, '#e2e8f0', opts.glowTorso);
    drawGlowDot(ctx, hip, opts.glowHip ? 18 : 0, opts.glowHip);
    // Cabeza
    const torsoAng = Math.atan2(sh.y - hip.y, sh.x - hip.x);
    drawHead(ctx, sh, opts.headAngle !== undefined ? opts.headAngle : torsoAng, facing);
    // Pierna cercana
    if (opts.frontLeg) {
      drawLimb(ctx, hip, opts.frontLeg.knee, 10, nearCol, opts.glowLeg);
      drawLimb(ctx, opts.frontLeg.knee, opts.frontLeg.ankle, 8.2, nearCol, opts.glowCalf);
      drawShoe(ctx, opts.frontLeg.ankle, facing, opts.frontLeg.shoeAngle);
      drawJoint(ctx, opts.frontLeg.knee, 2.8, '#0f172a');
    }
    // Brazo cercano
    if (opts.frontArm) {
      drawLimb(ctx, sh, opts.frontArm.elbow, 7.2, nearCol, opts.glowArm);
      drawLimb(ctx, opts.frontArm.elbow, opts.frontArm.hand, 6.2, nearCol, opts.glowForearm);
      drawJoint(ctx, opts.frontArm.elbow, 2.4, '#0f172a');
    }
    drawJoint(ctx, hip, 3.0, '#0f172a');
    drawJoint(ctx, sh, 3.0, '#0f172a');
  }

  function drawHud(ctx, phaseText, muscleText, progress01) {
    // Badge de fase (arriba izquierda)
    ctx.save();
    ctx.font = '800 10px system-ui, -apple-system, sans-serif';
    const pw = Math.min(185, ctx.measureText(phaseText).width + 18);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(10, 9, pw, 22, 11) : ctx.rect(10, 9, pw, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.fillText(phaseText, 19, 23.5);

    // Badge de zona muscular (arriba derecha)
    if (muscleText) {
      const mw = Math.min(130, ctx.measureText(muscleText).width + 14);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(W - mw - 10, 9, mw, 22, 11) : ctx.rect(W - mw - 10, 9, mw, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'right';
      ctx.fillText(muscleText, W - 17, 23.5);
    }

    // Barra de progreso del ciclo
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.fillRect(10, H - 8, W - 20, 4);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(10, H - 8, (W - 20) * clamp(progress01, 0, 1), 4);
    ctx.restore();
  }

  // ---- Biblioteca de coreografías biomecánicas ----
  function renderFrame(ctx, animId, p) {
    drawStage(ctx);
    let phase = 'Movimiento controlado';
    let muscle = 'Técnica';

    const L_THIGH = 36;
    const L_SHIN = 35;
    const L_TORSO = 44;
    const L_UA = 25;
    const L_FA = 24;

    if (animId === 'squat_barbell') {
      const k = cycle(p, 0.45, 0.55, 0.92);
      phase = p < 0.45 ? 'Bajada controlada 2s' : p < 0.55 ? 'Pausa firme abajo' : 'Subida empujando suelo';
      muscle = 'Cuádriceps / Glúteo';
      const ankle = pt(154, FLOOR - 6);
      const hip = pt(lerp(150, 118, k), lerp(103, 140, k));
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, L_THIGH, L_SHIN, -1);
      const sh = pt(hip.x + lerp(4, 24, k), hip.y - lerp(44, 38, k));
      const bar = pt(sh.x - 1, sh.y - 4);
      const elbow = pt(bar.x - 6, bar.y + 18);
      const headAng = Math.atan2(sh.y - hip.y, sh.x - hip.x);
      drawPlateSide(ctx, bar.x - 2, bar.y + 3, 12, '#f59e0b');
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: headAng,
        backLeg: { knee: pt(knee.x + 6, knee.y), ankle: pt(ankle.x + 7, ankle.y) },
        frontLeg: { knee, ankle },
        frontArm: { elbow, hand: bar },
        glowLeg: '#34d399', glowHip: k > 0.35 ? '#fbbf24' : null
      });
      drawArrow(ctx, 206, 62 + k * 28, 206, 62 + (p < 0.5 ? 40 : 0), '#34d399');
    } else if (animId === 'bulgarian_split') {
      const k = cycle(p, 0.45, 0.55, 0.92);
      phase = p < 0.5 ? 'Baja rodilla trasera' : 'Sube con pie delantero';
      muscle = 'Unilateral / Pelvis';
      drawBench(ctx, 64, 142, 46);
      const frontAnkle = pt(186, FLOOR - 6);
      const backFoot = pt(96, 139);
      const hip = pt(lerp(168, 156, k), lerp(104, 136, k));
      const fKnee = solveIK(hip.x, hip.y, frontAnkle.x, frontAnkle.y, 35, 34, -1);
      const bKnee = solveIK(hip.x, hip.y, backFoot.x, backFoot.y, 36, 36, 1);
      const sh = pt(hip.x + lerp(6, 14, k), hip.y - 43);
      const hand = pt(sh.x + 4, sh.y + 38);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: bKnee, ankle: backFoot, shoeAngle: -20 },
        frontLeg: { knee: fKnee, ankle: frontAnkle },
        frontArm: { elbow: pt(sh.x + 2, sh.y + 20), hand },
        glowLeg: '#34d399', glowHip: '#38bdf8'
      });
      drawDumbbell(ctx, hand.x, hand.y + 2, 6, '#fbbf24');
      drawArrow(ctx, 218, 94, 218, 134, p < 0.5 ? '#34d399' : '#fbbf24');
    } else if (animId === 'leg_press') {
      const k = cycle(p, 0.45, 0.55, 0.92);
      phase = p < 0.5 ? 'Bajada (lumbar fija)' : 'Empuja sin trabar';
      muscle = 'Cuádriceps';
      // Respaldo inclinado y riel
      drawLimb(ctx, pt(72, 102), pt(124, 154), 11, '#334155');
      drawLimb(ctx, pt(132, 146), pt(246, 56), 5, '#475569');
      const hip = pt(120, 146);
      const sh = pt(82, 110);
      const plateX = lerp(224, 184, k);
      const plateY = lerp(84, 114, k);
      const ankle = pt(plateX - 8, plateY + 12);
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, 44, 42, -1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -2.2,
        frontLeg: { knee, ankle, shoeAngle: -40 },
        frontArm: { elbow: pt(106, 135), hand: pt(124, 150) },
        glowLeg: '#34d399'
      });
      // Plataforma
      ctx.save();
      ctx.translate(plateX, plateY);
      ctx.rotate(-0.68);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.fillRect(-6, -24, 12, 48);
      ctx.strokeRect(-6, -24, 12, 48);
      ctx.restore();
      drawArrow(ctx, 210, 62, 182, 84, '#34d399');
    } else if (animId === 'leg_extension') {
      const k = cycle(p, 0.35, 0.58, 0.94);
      phase = p < 0.35 ? 'Extiende arriba' : p < 0.58 ? 'Pausa 1s cuádriceps' : 'Bajada controlada';
      muscle = 'Cuádriceps';
      drawBench(ctx, 90, 130, 62);
      drawLimb(ctx, pt(94, 78), pt(94, 132), 10, '#334155');
      const hip = pt(108, 124);
      const sh = pt(102, 82);
      const knee = pt(150, 124);
      const shinAng = lerp(88, 2, k);
      const ankle = polar(knee, 36, shinAng);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle, shoeAngle: shinAng - 88 },
        frontArm: { elbow: pt(112, 108), hand: pt(126, 129) },
        glowLeg: k > 0.25 ? '#34d399' : '#10b981'
      });
      drawDumbbell(ctx, ankle.x + 5, ankle.y, 7, '#f59e0b');
      drawArrow(ctx, 166, 152, 198, 126, '#34d399');
    } else if (animId === 'hamstring_curl') {
      const k = cycle(p, 0.38, 0.54, 0.94);
      phase = p < 0.4 ? 'Flexiona hacia glúteo' : 'Excéntrica lenta 2–3s';
      muscle = 'Isquiotibiales';
      drawBench(ctx, 84, 122, 122);
      const sh = pt(110, 114);
      const hip = pt(158, 114);
      const knee = pt(198, 116);
      const shinAng = lerp(-5, -118, k);
      const ankle = polar(knee, 36, shinAng);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: -1, headAngle: -2.9,
        frontLeg: { knee, ankle, shoeAngle: shinAng },
        frontArm: { elbow: pt(98, 128), hand: pt(90, 140) },
        glowCalf: '#fbbf24', glowLeg: '#fbbf24'
      });
      drawDumbbell(ctx, ankle.x, ankle.y - 6, 6.5, '#f59e0b');
      drawArrow(ctx, 232, 102, 198, 72, '#fbbf24');
    } else if (animId === 'rdl_barbell') {
      const k = cycle(p, 0.46, 0.56, 0.92);
      phase = p < 0.5 ? 'Cadera atrás (espalda recta)' : 'Sube apretando glúteos';
      muscle = 'Isquios / Glúteo';
      const ankle = pt(164, FLOOR - 6);
      const hip = pt(lerp(160, 120, k), lerp(104, 112, k));
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, L_THIGH, L_SHIN, -1);
      const sh = pt(hip.x + lerp(4, 42, k), hip.y - lerp(46, 18, k));
      const hand = pt(lerp(168, 166, k), lerp(112, 148, k));
      const elbow = pt((sh.x + hand.x) * 0.5 - 2, (sh.y + hand.y) * 0.5);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow, hand },
        glowLeg: '#fbbf24', glowHip: '#fbbf24'
      });
      drawPlateSide(ctx, hand.x, hand.y + 4, 13, '#f59e0b');
      drawArrow(ctx, 136, 98, 102, 106, '#fbbf24');
    } else if (animId === 'hip_thrust') {
      const k = cycle(p, 0.36, 0.58, 0.92);
      phase = p < 0.4 ? 'Empuja con talones' : p < 0.6 ? 'Pausa 1s glúteo firme' : 'Baja controlado';
      muscle = 'Glúteos';
      drawBench(ctx, 64, 130, 52);
      const ankle = pt(210, FLOOR - 6);
      const sh = pt(106, 124);
      const hip = pt(154, lerp(158, 122, k));
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, 42, 38, -1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -2.4,
        frontLeg: { knee, ankle },
        frontArm: { elbow: pt(124, 130), hand: pt(hip.x, hip.y - 6) },
        glowHip: '#34d399', glowLeg: '#fbbf24'
      });
      drawPlateSide(ctx, hip.x, hip.y - 9, 10, '#f59e0b');
      drawArrow(ctx, 174, 154, 174, 114, '#34d399');
    } else if (animId === 'calf_raise_stand') {
      const k = cycle(p, 0.35, 0.58, 0.9);
      phase = p < 0.4 ? 'Sube talón alto' : p < 0.6 ? 'Pausa arriba' : 'Estira abajo 1s';
      muscle = 'Gemelos';
      ctx.fillStyle = '#334155';
      ctx.fillRect(126, FLOOR - 14, 48, 14);
      const toeY = FLOOR - 14;
      const lift = lerp(-5, 13, k);
      const ankle = pt(156, toeY - 6 - lift);
      const knee = pt(158, ankle.y - 36);
      const hip = pt(156, knee.y - 36);
      const sh = pt(159, hip.y - 44);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle, shoeAngle: lerp(-20, 32, k) },
        frontArm: { elbow: pt(sh.x + 2, sh.y + 22), hand: pt(sh.x + 4, sh.y + 42) },
        glowCalf: '#34d399'
      });
      drawArrow(ctx, 200, 146, 200, 122, '#34d399');
    } else if (animId === 'calf_raise_seated') {
      const k = cycle(p, 0.36, 0.56, 0.9);
      phase = p < 0.5 ? 'Pausa estirando abajo' : 'Empuja sobre puntas';
      muscle = 'Sóleo / Aquiles';
      drawBench(ctx, 88, 128, 56);
      ctx.fillStyle = '#334155';
      ctx.fillRect(160, FLOOR - 10, 34, 10);
      const lift = lerp(-4, 11, k);
      const hip = pt(116, 122);
      const sh = pt(118, 80);
      const knee = pt(156, 120 - lift * 0.65);
      const ankle = pt(168, FLOOR - 16 - lift);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle, shoeAngle: lerp(-18, 28, k) },
        frontArm: { elbow: pt(132, 102), hand: pt(156, 110 - lift * 0.65) },
        glowCalf: '#fbbf24'
      });
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(knee.x - 10, knee.y - 12, 20, 9);
      drawArrow(ctx, 204, 152, 204, 130, '#fbbf24');
    } else if (animId === 'tibialis_raise') {
      const k = cycle(p, 0.38, 0.58, 0.92);
      phase = p < 0.5 ? 'Levanta puntas de pie' : 'Baja sin golpear';
      muscle = 'Tibial anterior';
      drawWall(ctx, 108);
      const ankle = pt(178, FLOOR - 6);
      const hip = pt(134, 108);
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, 40, 38, -1);
      const sh = pt(132, 66);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle, shoeAngle: lerp(0, -34, k) },
        frontArm: { elbow: pt(138, 92), hand: pt(142, 112) },
        glowCalf: '#38bdf8'
      });
      drawArrow(ctx, 208, 170, 204, 146, '#38bdf8');
    } else if (animId === 'sissy_squat_assisted') {
      const k = cycle(p, 0.45, 0.55, 0.92);
      phase = p < 0.5 ? 'Rodillas adelante / torso recto' : 'Empuja con cuádriceps';
      muscle = 'Cuádriceps / Rodilla';
      // Poste de apoyo
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(212, FLOOR);
      ctx.lineTo(212, 48);
      ctx.stroke();
      const ankle = pt(146, FLOOR - 6);
      const knee = pt(lerp(148, 174, k), lerp(136, 142, k));
      const hip = pt(lerp(144, 140, k), lerp(98, 114, k));
      const sh = pt(lerp(144, 116, k), lerp(56, 80, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle, shoeAngle: lerp(0, 26, k) },
        frontArm: { elbow: pt(176, 94), hand: pt(212, 92) },
        glowLeg: '#34d399'
      });
    } else if (animId === 'lunge_controlled') {
      const k = cycle(p, 0.45, 0.55, 0.92);
      phase = p < 0.5 ? 'Baja controlado (90°/90°)' : 'Sube con pie delantero';
      muscle = 'Cuádriceps / Glúteo';
      const fAnk = pt(194, FLOOR - 6);
      const bAnk = pt(122, FLOOR - 6);
      const hip = pt(156, lerp(104, 134, k));
      const fKnee = solveIK(hip.x, hip.y, fAnk.x, fAnk.y, 38, 36, -1);
      const bKnee = solveIK(hip.x, hip.y, bAnk.x, bAnk.y, 36, 36, 1);
      const sh = pt(hip.x + 6, hip.y - 43);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: bKnee, ankle: bAnk, shoeAngle: 20 },
        frontLeg: { knee: fKnee, ankle: fAnk },
        frontArm: { elbow: pt(sh.x + 2, sh.y + 20), hand: pt(sh.x + 4, sh.y + 38) },
        glowLeg: '#34d399'
      });
      drawDumbbell(ctx, sh.x + 4, sh.y + 40, 5.5, '#fbbf24');
    } else if (animId === 'pullup_strict' || animId === 'dead_hang' || animId === 'scapular_depression') {
      drawPullupBar(ctx, 98, 222, 42);
      const k = animId === 'dead_hang' ? cycle(p, 0.5, 0.5, 1.0) * 0.08 : cycle(p, 0.4, 0.54, 0.92);
      let shY;
      if (animId === 'pullup_strict') {
        phase = p < 0.42 ? 'Tira codos hacia abajo' : p < 0.55 ? 'Mentón sobre barra' : 'Bajada estricta';
        muscle = 'Dorsales / Bíceps';
        shY = lerp(92, 54, k);
      } else if (animId === 'scapular_depression') {
        phase = p < 0.45 ? 'Baja hombros (codos rectos)' : 'Suelta suave';
        muscle = 'Escápulas';
        shY = lerp(96, 82, k);
      } else {
        phase = 'Cuelgue firme • Respira';
        muscle = 'Agarre / Columna';
        shY = 96;
      }
      const lHand = pt(132, 42);
      const rHand = pt(188, 42);
      const shMid = pt(160, shY);
      const hipY = shY + 42;
      const hipL = pt(151, hipY);
      const hipR = pt(169, hipY);
      const lSh = pt(142, shY);
      const rSh = pt(178, shY);
      const lEl = animId === 'pullup_strict' ? solveIK(lSh.x, lSh.y, lHand.x, lHand.y, 26, 26, -1) : pt((lSh.x + lHand.x) / 2, (lSh.y + lHand.y) / 2);
      const rEl = animId === 'pullup_strict' ? solveIK(rSh.x, rSh.y, rHand.x, rHand.y, 26, 26, 1) : pt((rSh.x + rHand.x) / 2, (rSh.y + rHand.y) / 2);
      // Espalda/torso vista frontal
      drawLimb(ctx, lSh, lEl, 7.2, '#e2e8f0', animId === 'pullup_strict' ? '#38bdf8' : null);
      drawLimb(ctx, lEl, lHand, 6.4, '#f1f5f9', animId === 'dead_hang' ? '#c4b5fd' : null);
      drawLimb(ctx, rSh, rEl, 7.2, '#e2e8f0', animId === 'pullup_strict' ? '#38bdf8' : null);
      drawLimb(ctx, rEl, rHand, 6.4, '#f1f5f9', animId === 'dead_hang' ? '#c4b5fd' : null);
      drawLimb(ctx, pt(160, hipY), shMid, 24, '#cbd5e1', animId === 'pullup_strict' ? '#38bdf8' : animId === 'scapular_depression' ? '#38bdf8' : '#10b981');
      drawHead(ctx, pt(160, shY - 2), -Math.PI / 2, 0, 10);
      drawLimb(ctx, hipL, pt(153, hipY + 34), 9, '#e2e8f0');
      drawLimb(ctx, pt(153, hipY + 34), pt(155, hipY + 62), 7.5, '#e2e8f0');
      drawLimb(ctx, hipR, pt(167, hipY + 34), 9, '#e2e8f0');
      drawLimb(ctx, pt(167, hipY + 34), pt(165, hipY + 62), 7.5, '#e2e8f0');
      if (animId === 'pullup_strict') drawArrow(ctx, 224, 108, 224, 58, '#34d399');
      if (animId === 'scapular_depression') drawArrow(ctx, 220, 74, 220, 102, '#38bdf8');
      if (animId === 'dead_hang') drawArrow(ctx, 220, 120, 220, 152, '#c4b5fd');
    } else if (animId === 'incline_db_press') {
      const k = cycle(p, 0.42, 0.54, 0.92);
      phase = p < 0.48 ? 'Bajada controlada 2s' : 'Empuje recto arriba';
      muscle = 'Pectoral superior';
      drawBench(ctx, 104, 134, 88, -32);
      const hip = pt(152, 138);
      const sh = pt(118, 106);
      const hand = pt(lerp(122, 136, k), lerp(52, 92, k));
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, 1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -2.25,
        frontLeg: { knee: pt(192, 140), ankle: pt(204, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowTorso: '#34d399'
      });
      drawDumbbell(ctx, hand.x, hand.y, 6.5, '#f59e0b');
      drawArrow(ctx, 160, p < 0.48 ? 50 : 88, 160, p < 0.48 ? 88 : 50, '#34d399');
    } else if (animId === 'chest_press_machine') {
      const k = cycle(p, 0.38, 0.52, 0.92);
      phase = p < 0.4 ? 'Empuje sin carga lumbar' : 'Vuelve controlado';
      muscle = 'Pectoral / Tríceps';
      drawBench(ctx, 90, 132, 48);
      drawLimb(ctx, pt(92, 74), pt(92, 136), 10, '#334155');
      const hip = pt(112, 126);
      const sh = pt(106, 84);
      const hand = pt(lerp(122, 174, k), 90);
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, 1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(146, 130), ankle: pt(156, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowTorso: '#34d399'
      });
      drawDumbbell(ctx, hand.x + 2, hand.y, 5.5, '#f59e0b');
      drawArrow(ctx, 132, 68, 178, 68, '#34d399');
    } else if (animId === 'one_arm_db_row' || animId === 'gorilla_row') {
      const k = cycle(p, 0.38, 0.54, 0.92);
      phase = p < 0.52 ? 'Tira codo a la cadera' : 'Baja estirando dorsal';
      muscle = 'Dorsal / Espalda';
      if (animId === 'one_arm_db_row') drawBench(ctx, 118, 132, 82);
      const hip = pt(118, 110);
      const sh = pt(168, 102);
      const hand = pt(lerp(174, 152, k), lerp(152, 112, k));
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, -1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(134, 140), ankle: pt(124, FLOOR - 6) },
        backLeg: { knee: pt(150, 136), ankle: pt(162, FLOOR - 6) },
        backArm: animId === 'one_arm_db_row' ? { elbow: pt(180, 118), hand: pt(188, 132) } : undefined,
        frontArm: { elbow, hand },
        glowTorso: '#38bdf8'
      });
      if (animId === 'gorilla_row') drawKettlebell(ctx, hand.x, hand.y + 5, 0);
      else drawDumbbell(ctx, hand.x, hand.y + 3, 6.5, '#f59e0b');
      drawArrow(ctx, 206, 146, 192, 106, '#38bdf8');
    } else if (animId === 'chest_supported_row') {
      const k = cycle(p, 0.38, 0.54, 0.92);
      phase = p < 0.45 ? 'Junta omóplatos atrás' : 'Regresa controlado';
      muscle = 'Espalda media';
      // Almohadilla inclinada
      drawLimb(ctx, pt(178, 92), pt(148, 148), 11, '#334155');
      const hip = pt(142, 132);
      const sh = pt(170, 98);
      const hand = pt(lerp(202, 162, k), lerp(136, 114, k));
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, -1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(164, 152), ankle: pt(140, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowTorso: '#38bdf8'
      });
      drawDumbbell(ctx, hand.x, hand.y, 6, '#f59e0b');
      drawArrow(ctx, 212, 128, 178, 108, '#38bdf8');
    } else if (animId === 'seated_cable_row') {
      const k = cycle(p, 0.38, 0.54, 0.92);
      phase = p < 0.42 ? 'Tira al abdomen' : 'Espalda siempre erguida';
      muscle = 'Espalda media';
      const hand = pt(lerp(186, 138, k), 116);
      drawPulley(ctx, 246, 118, hand.x, hand.y, false);
      drawBench(ctx, 84, 134, 68);
      const hip = pt(118, 128);
      const sh = pt(116, 86);
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, 1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(160, 124), ankle: pt(198, 132) },
        frontArm: { elbow, hand },
        glowTorso: '#38bdf8'
      });
      drawArrow(ctx, 184, 96, 142, 96, '#38bdf8');
    } else if (animId === 'lat_pulldown' || animId === 'band_pulldown_seated') {
      const k = cycle(p, 0.4, 0.54, 0.92);
      phase = p < 0.45 ? 'Codos abajo al pecho' : 'Sube controlando';
      muscle = 'Dorsales';
      const barY = lerp(52, 98, k);
      drawBench(ctx, 132, 140, 56);
      ctx.strokeStyle = animId === 'band_pulldown_seated' ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(160, 26);
      ctx.lineTo(animId === 'band_pulldown_seated' ? 120 : 160, barY);
      if (animId === 'band_pulldown_seated') {
        ctx.moveTo(160, 26);
        ctx.lineTo(200, barY);
      }
      ctx.stroke();
      const lHand = pt(120, barY);
      const rHand = pt(200, barY);
      const lSh = pt(142, 98);
      const rSh = pt(178, 98);
      const lEl = solveIK(lSh.x, lSh.y, lHand.x, lHand.y, 25, 25, -1);
      const rEl = solveIK(rSh.x, rSh.y, rHand.x, rHand.y, 25, 25, 1);
      drawLimb(ctx, pt(160, 138), pt(160, 96), 24, '#cbd5e1', '#38bdf8');
      drawHead(ctx, pt(160, 94), -Math.PI / 2, 0, 10);
      drawLimb(ctx, lSh, lEl, 7.2, '#f1f5f9');
      drawLimb(ctx, lEl, lHand, 6.2, '#f1f5f9');
      drawLimb(ctx, rSh, rEl, 7.2, '#f1f5f9');
      drawLimb(ctx, rEl, rHand, 6.2, '#f1f5f9');
      if (animId === 'lat_pulldown') {
        drawLimb(ctx, lHand, rHand, 4.5, '#94a3b8');
      }
      drawLimb(ctx, pt(148, 140), pt(142, FLOOR - 6), 8.5, '#e2e8f0');
      drawLimb(ctx, pt(172, 140), pt(178, FLOOR - 6), 8.5, '#e2e8f0');
      drawArrow(ctx, 224, 58, 224, 100, '#38bdf8');
    } else if (animId === 'dips_parallel') {
      const k = cycle(p, 0.42, 0.54, 0.92);
      phase = p < 0.45 ? 'Bajada controlada ~90°' : 'Empuje arriba';
      muscle = 'Pecho / Tríceps';
      drawLimb(ctx, pt(132, 108), pt(198, 108), 5.5, '#64748b');
      drawLimb(ctx, pt(138, 108), pt(138, FLOOR), 5, '#475569');
      drawLimb(ctx, pt(192, 108), pt(192, FLOOR), 5, '#475569');
      const hand = pt(160, 108);
      const sh = pt(162 + k * 8, lerp(64, 92, k));
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, -1);
      const hip = pt(sh.x - lerp(6, 14, k), sh.y + 42);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(hip.x + 8, hip.y + 28), ankle: pt(hip.x - 10, hip.y + 46) },
        frontArm: { elbow, hand },
        glowArm: '#34d399', glowTorso: '#fbbf24'
      });
      drawArrow(ctx, 214, 66, 214, 98, '#34d399');
    } else if (animId === 'ez_bar_curl' || animId === 'hammer_curl') {
      const k = cycle(p, 0.38, 0.52, 0.92);
      phase = p < 0.4 ? 'Sube sin mover el codo' : 'Bajada lenta 2s';
      muscle = animId === 'hammer_curl' ? 'Bíceps / Braquiorradial' : 'Bíceps';
      const ankle = pt(154, FLOOR - 6);
      const knee = pt(156, 136);
      const hip = pt(154, 100);
      const sh = pt(154, 58);
      const elbow = pt(158, 86);
      const hand = polar(elbow, 26, lerp(85, -55, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow, hand },
        glowArm: '#34d399', glowForearm: animId === 'hammer_curl' ? '#c4b5fd' : null
      });
      drawDumbbell(ctx, hand.x, hand.y, 6, '#f59e0b');
      drawArrow(ctx, 198, 106, 190, 66, '#34d399');
    } else if (animId === 'bayesian_curl') {
      const k = cycle(p, 0.4, 0.54, 0.92);
      phase = p < 0.45 ? 'Codo atrás del torso' : 'Estira controlado';
      muscle = 'Bíceps';
      const elbow = pt(144, 94);
      const hand = polar(elbow, 26, lerp(92, -32, k));
      drawPulley(ctx, 64, 148, hand.x, hand.y, false);
      const hip = pt(158, 102);
      const sh = pt(158, 60);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: pt(144, 138), ankle: pt(132, FLOOR - 6) },
        frontLeg: { knee: pt(174, 138), ankle: pt(180, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowArm: '#38bdf8'
      });
      drawArrow(ctx, 184, 114, 182, 74, '#38bdf8');
    } else if (animId === 'incline_db_curl') {
      const k = cycle(p, 0.4, 0.54, 0.92);
      phase = p < 0.45 ? 'Sube sin adelantar hombro' : 'Baja a estiramiento';
      muscle = 'Bíceps';
      drawBench(ctx, 106, 136, 76, -42);
      const hip = pt(152, 138);
      const sh = pt(124, 102);
      const elbow = pt(126, 130);
      const hand = polar(elbow, 25, lerp(92, -35, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -2.15,
        frontLeg: { knee: pt(192, 138), ankle: pt(204, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowArm: '#34d399'
      });
      drawDumbbell(ctx, hand.x, hand.y, 5.5, '#f59e0b');
    } else if (animId === 'tricep_rope_pushdown') {
      const k = cycle(p, 0.36, 0.54, 0.92);
      phase = p < 0.4 ? 'Extiende abajo firme' : 'Regresa codos fijos';
      muscle = 'Tríceps';
      const elbow = pt(152, 92);
      const hand = polar(elbow, 26, lerp(-18, 86, k));
      drawPulley(ctx, 214, 42, hand.x, hand.y, true);
      const hip = pt(142, 104);
      const sh = pt(146, 62);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(146, 138), ankle: pt(144, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowArm: '#fbbf24'
      });
      drawArrow(ctx, 190, 82, 190, 120, '#fbbf24');
    } else if (animId === 'french_press_cable') {
      const k = cycle(p, 0.4, 0.54, 0.92);
      phase = p < 0.45 ? 'Extiende tras nuca' : 'Codos fijos arriba';
      muscle = 'Tríceps';
      const sh = pt(150, 74);
      const elbow = pt(156, 48);
      const hand = polar(elbow, 24, lerp(-160, -78, k));
      drawPulley(ctx, 84, 146, hand.x, hand.y, false);
      drawSideFigure(ctx, {
        hip: pt(146, 114), shoulder: sh, facing: 1,
        frontLeg: { knee: pt(158, 146), ankle: pt(156, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowArm: '#fbbf24'
      });
      drawArrow(ctx, 134, 42, 166, 26, '#fbbf24');
    } else if (animId === 'face_pull') {
      const k = cycle(p, 0.38, 0.56, 0.92);
      phase = p < 0.45 ? 'Separa hacia sienes' : 'Pausa y rotación externa';
      muscle = 'Hombro posterior';
      const hand = pt(lerp(186, 134, k), lerp(64, 58, k));
      drawPulley(ctx, 238, 60, hand.x, hand.y, true);
      const sh = pt(136, 72);
      const hip = pt(138, 112);
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 26, 26, 1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(146, 144), ankle: pt(142, FLOOR - 6) },
        frontArm: { elbow, hand },
        glowArm: '#38bdf8', glowTorso: '#38bdf8'
      });
      drawArrow(ctx, 186, 46, 138, 46, '#38bdf8');
    } else if (animId === 'band_pull_apart') {
      const k = cycle(p, 0.38, 0.56, 0.92);
      phase = p < 0.45 ? 'Abre banda al pecho' : 'Regresa con tensión';
      muscle = 'Espalda alta';
      const lHand = pt(lerp(144, 102, k), 92);
      const rHand = pt(lerp(176, 218, k), 92);
      drawLimb(ctx, pt(160, 134), pt(160, 88), 24, '#cbd5e1', '#38bdf8');
      drawHead(ctx, pt(160, 84), -Math.PI / 2, 0, 10);
      drawLimb(ctx, pt(142, 92), lHand, 7, '#f1f5f9');
      drawLimb(ctx, pt(178, 92), rHand, 7, '#f1f5f9');
      drawBand(ctx, lHand.x, lHand.y, rHand.x, rHand.y, '#38bdf8');
      drawLimb(ctx, pt(150, 134), pt(146, FLOOR - 6), 8.5, '#e2e8f0');
      drawLimb(ctx, pt(170, 134), pt(174, FLOOR - 6), 8.5, '#e2e8f0');
      drawArrow(ctx, 118, 72, 92, 72, '#38bdf8');
      drawArrow(ctx, 202, 72, 228, 72, '#38bdf8');
    } else if (animId === 'lateral_raise' || animId === 'lateral_raise_seated') {
      const k = cycle(p, 0.4, 0.54, 0.92);
      phase = p < 0.45 ? 'Sube hasta paralelo' : 'Baja despacio 2s';
      muscle = 'Deltoide lateral';
      const seated = animId === 'lateral_raise_seated';
      if (seated) drawBench(ctx, 132, 136, 56);
      const shY = seated ? 92 : 76;
      const hipY = seated ? 132 : 114;
      const lSh = pt(142, shY);
      const rSh = pt(178, shY);
      const angL = lerp(96, 174, k);
      const angR = lerp(84, 6, k);
      const lHand = polar(lSh, 42, angL);
      const rHand = polar(rSh, 42, angR);
      drawLimb(ctx, pt(160, hipY), pt(160, shY - 2), 24, '#cbd5e1', '#fbbf24');
      drawHead(ctx, pt(160, shY - 4), -Math.PI / 2, 0, 10);
      drawLimb(ctx, lSh, lHand, 6.8, '#f1f5f9', '#fbbf24');
      drawLimb(ctx, rSh, rHand, 6.8, '#f1f5f9', '#fbbf24');
      drawDumbbell(ctx, lHand.x, lHand.y, 5.5, '#f59e0b');
      drawDumbbell(ctx, rHand.x, rHand.y, 5.5, '#f59e0b');
      if (seated) {
        drawLimb(ctx, pt(148, 134), pt(142, FLOOR - 6), 8.5, '#e2e8f0');
        drawLimb(ctx, pt(172, 134), pt(178, FLOOR - 6), 8.5, '#e2e8f0');
      } else {
        drawLimb(ctx, pt(150, 114), pt(146, FLOOR - 6), 9, '#e2e8f0');
        drawLimb(ctx, pt(170, 114), pt(174, FLOOR - 6), 9, '#e2e8f0');
      }
      drawArrow(ctx, 214, shY + 26, 232, shY - 4, '#fbbf24');
    } else if (animId === 'seated_shoulder_press') {
      const k = cycle(p, 0.38, 0.54, 0.92);
      phase = p < 0.45 ? 'Empuje sobre hombros' : 'Abdomen firme al bajar';
      muscle = 'Hombros / Tríceps';
      drawBench(ctx, 132, 138, 56);
      const lSh = pt(142, 92);
      const rSh = pt(178, 92);
      const lHand = pt(lerp(122, 138, k), lerp(82, 42, k));
      const rHand = pt(lerp(198, 182, k), lerp(82, 42, k));
      const lEl = solveIK(lSh.x, lSh.y, lHand.x, lHand.y, 24, 24, -1);
      const rEl = solveIK(rSh.x, rSh.y, rHand.x, rHand.y, 24, 24, 1);
      drawLimb(ctx, pt(160, 134), pt(160, 90), 24, '#cbd5e1', '#fbbf24');
      drawHead(ctx, pt(160, 88), -Math.PI / 2, 0, 10);
      drawLimb(ctx, lSh, lEl, 7, '#f1f5f9');
      drawLimb(ctx, lEl, lHand, 6, '#f1f5f9');
      drawLimb(ctx, rSh, rEl, 7, '#f1f5f9');
      drawLimb(ctx, rEl, rHand, 6, '#f1f5f9');
      drawDumbbell(ctx, lHand.x, lHand.y, 6, '#f59e0b');
      drawDumbbell(ctx, rHand.x, rHand.y, 6, '#f59e0b');
      drawLimb(ctx, pt(148, 136), pt(142, FLOOR - 6), 8.5, '#e2e8f0');
      drawLimb(ctx, pt(172, 136), pt(178, FLOOR - 6), 8.5, '#e2e8f0');
    } else if (animId === 'wrist_curl' || animId === 'reverse_wrist_curl') {
      const k = cycle(p, 0.4, 0.56, 0.92);
      const rev = animId === 'reverse_wrist_curl';
      phase = rev ? 'Eleva dorso • Baja 2s' : 'Flexiona muñeca • Baja 2s';
      muscle = rev ? 'Extensores antebrazo' : 'Flexores antebrazo';
      // Banco vista de cerca + antebrazo apoyado
      ctx.fillStyle = '#334155';
      ctx.fillRect(68, 128, 118, 14);
      ctx.fillRect(86, 142, 10, FLOOR - 142);
      drawLimb(ctx, pt(88, 118), pt(186, 118), 16, '#e2e8f0', '#c4b5fd');
      const wrist = pt(188, 118);
      const handAng = rev ? lerp(32, -32, k) : lerp(28, -30, k);
      const handTip = polar(wrist, 28, handAng);
      drawLimb(ctx, wrist, handTip, 10, '#f1f5f9');
      drawDumbbell(ctx, handTip.x + 2, handTip.y, 9, '#f59e0b');
      drawArrow(ctx, 232, 136, 224, 96, '#c4b5fd');
    } else if (animId === 'finger_extension_band') {
      const k = cycle(p, 0.42, 0.58, 0.92);
      phase = p < 0.5 ? 'Abre dedos lento' : 'Cierra con control';
      muscle = 'Extensores dedos';
      const spread = lerp(6, 30, k);
      const palm = pt(160, 128);
      const tips = [-1.4, -0.7, 0, 0.7, 1.4].map((idx) => pt(160 + idx * spread, 78 + Math.abs(idx) * 10));
      tips.forEach((tip) => {
        drawLimb(ctx, palm, tip, 7, '#f1f5f9', '#c4b5fd');
      });
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(palm.x, palm.y, 18, 0, Math.PI * 2);
      ctx.fill();
      // Banda elástica rodeando los dedos
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(160, 96, 16 + spread * 1.15, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      drawArrow(ctx, 112, 92, 86, 92, '#c4b5fd');
      drawArrow(ctx, 208, 92, 234, 92, '#c4b5fd');
    } else if (animId === 'pinch_grip') {
      const sway = Math.sin(p * Math.PI * 2) * 1.2;
      phase = 'Pinza firme con dedos';
      muscle = 'Agarre / Antebrazo';
      drawLimb(ctx, pt(160, 114), pt(160, 74), 24, '#cbd5e1');
      drawHead(ctx, pt(160, 70), -Math.PI / 2, 0, 10);
      drawLimb(ctx, pt(142, 76), pt(132, 128 + sway), 7, '#f1f5f9', '#c4b5fd');
      drawLimb(ctx, pt(178, 76), pt(186, 126), 7, '#f1f5f9');
      drawLimb(ctx, pt(150, 114), pt(146, FLOOR - 6), 9, '#e2e8f0');
      drawLimb(ctx, pt(170, 114), pt(174, FLOOR - 6), 9, '#e2e8f0');
      // Disco vertical en pinza (mano izquierda vista frontal)
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(126, 128 + sway, 10, 32);
      ctx.strokeRect(126, 128 + sway, 10, 32);
      drawArrow(ctx, 104, 152, 104, 126, '#c4b5fd');
    } else if (animId === 'farmers_walk') {
      const step = Math.sin(p * Math.PI * 2);
      phase = 'Pasos cortos • Pelvis firme';
      muscle = 'Agarre / Trapecio / Core';
      const hip = pt(160, 102 + Math.abs(step) * 2);
      const sh = pt(161, 58 + Math.abs(step) * 2);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: pt(160 - step * 10, 138), ankle: pt(160 - step * 20, FLOOR - 6) },
        frontLeg: { knee: pt(160 + step * 10, 138), ankle: pt(160 + step * 20, FLOOR - 6) },
        frontArm: { elbow: pt(162, 84), hand: pt(162, 114) },
        glowForearm: '#c4b5fd', glowTorso: '#34d399'
      });
      drawDumbbell(ctx, 162, 118, 7, '#f59e0b');
      drawArrow(ctx, 110, 166, 210, 166, '#34d399');
    } else if (animId === 'kb_swing') {
      const k = cycle(p, 0.35, 0.5, 0.88);
      phase = p < 0.48 ? 'Bisagra explosiva cadera' : 'Vuelve controlado';
      muscle = 'Cadera / Glúteo / Isquios';
      const ankle = pt(150, FLOOR - 6);
      const hip = pt(lerp(116, 150, k), lerp(110, 102, k));
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, 36, 36, -1);
      const sh = pt(hip.x + lerp(36, 4, k), hip.y - lerp(24, 44, k));
      const armAng = lerp(112, 0, k);
      const hand = polar(sh, 44, armAng);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow: pt((sh.x + hand.x) * 0.5, (sh.y + hand.y) * 0.5), hand },
        glowHip: '#fb923c', glowLeg: '#fbbf24'
      });
      drawKettlebell(ctx, hand.x + 2, hand.y + 4, armAng - 90);
      drawArrow(ctx, 180, 126, 224, 86, '#fb923c');
    } else if (animId === 'kb_thruster') {
      const k = p < 0.4 ? ease(p / 0.4) : p < 0.72 ? 1 - ease((p - 0.4) / 0.32) : ease((p - 0.72) / 0.28);
      const isPress = p >= 0.48 && p < 0.86;
      const pressAmt = p < 0.45 ? 0 : p < 0.72 ? ease((p - 0.45) / 0.27) : 1 - ease((p - 0.72) / 0.28);
      const sq = p < 0.4 ? ease(p / 0.4) : p < 0.72 ? 1 - ease((p - 0.4) / 0.32) : 0;
      phase = isPress ? 'Empuje explosivo arriba' : 'Sentadilla en rack';
      muscle = 'Pierna / Hombro / Core';
      const ankle = pt(156, FLOOR - 6);
      const hip = pt(lerp(152, 124, sq), lerp(103, 138, sq));
      const knee = solveIK(hip.x, hip.y, ankle.x, ankle.y, 35, 34, -1);
      const sh = pt(hip.x + lerp(4, 18, sq), hip.y - 42);
      const hand = pt(lerp(sh.x + 12, sh.x + 2, pressAmt), lerp(sh.y + 2, sh.y - 42, pressAmt));
      const elbow = solveIK(sh.x, sh.y, hand.x, hand.y, 24, 24, 1);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow, hand },
        glowLeg: sq > 0.2 ? '#34d399' : null,
        glowArm: pressAmt > 0.2 ? '#fb923c' : null
      });
      drawKettlebell(ctx, hand.x, hand.y - 2, 0);
    } else if (animId === 'suitcase_deadlift') {
      const k = cycle(p, 0.42, 0.54, 0.92);
      phase = p < 0.5 ? 'Baja con hombros nivelados' : 'Sube sin inclinarte';
      muscle = 'Core lateral / Agarre';
      const hipY = lerp(112, 130, k);
      const shY = lerp(70, 88, k);
      drawLimb(ctx, pt(160, hipY), pt(160, shY), 24, '#cbd5e1', '#34d399');
      drawHead(ctx, pt(160, shY - 4), -Math.PI / 2, 0, 10);
      drawLimb(ctx, pt(142, shY + 2), pt(132, shY + 48), 7, '#f1f5f9', '#c4b5fd');
      drawLimb(ctx, pt(178, shY + 2), pt(186, shY + 42), 7, '#f1f5f9');
      drawLimb(ctx, pt(148, hipY), pt(146, FLOOR - 6), 9, '#e2e8f0');
      drawLimb(ctx, pt(172, hipY), pt(174, FLOOR - 6), 9, '#e2e8f0');
      drawKettlebell(ctx, 130, shY + 54, 0);
      drawArrow(ctx, 198, 72, 198, 96, '#34d399');
    } else if (animId === 'plank_kb_pullthrough') {
      const slide = Math.sin(p * Math.PI * 2);
      phase = 'Arrastra KB • Cadera quieta';
      muscle = 'Core anti-rotación';
      drawMat(ctx, 64, 192);
      const ankle = pt(82, FLOOR - 10);
      const hip = pt(138, 128);
      const sh = pt(204, 126);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -0.1,
        frontLeg: { knee: pt(110, 128), ankle, shoeAngle: 70 },
        frontArm: { elbow: pt(206, 150), hand: pt(206, FLOOR - 6) },
        glowTorso: '#fb923c'
      });
      drawKettlebell(ctx, 192 + slide * 28, FLOOR - 12, 0);
      drawArrow(ctx, 162, 166, 224, 166, '#fb923c');
    } else if (animId === 'plate_core_rotation') {
      const rot = Math.sin(p * Math.PI * 2);
      phase = 'Pivota pie • Gira desde cadera';
      muscle = 'Oblicuos / Core';
      const shOff = rot * 24;
      drawLimb(ctx, pt(160, 114), pt(160, 74), 24, '#cbd5e1', '#fb923c');
      drawHead(ctx, pt(160, 70), -Math.PI / 2, rot > 0.2 ? 1 : rot < -0.2 ? -1 : 0, 10);
      drawLimb(ctx, pt(142, 78), pt(160 + shOff, 92), 7, '#f1f5f9');
      drawLimb(ctx, pt(178, 78), pt(160 + shOff, 92), 7, '#f1f5f9');
      drawPlateSide(ctx, 160 + shOff, 92, 11, '#f59e0b');
      drawLimb(ctx, pt(148, 114), pt(134, FLOOR - 6), 9, '#e2e8f0');
      drawLimb(ctx, pt(172, 114), pt(186, FLOOR - 6), 9, '#e2e8f0');
      drawArrow(ctx, 126, 62, 194, 62, '#fb923c');
    } else if (animId === 'cable_crunch') {
      const k = cycle(p, 0.42, 0.56, 0.92);
      phase = p < 0.5 ? 'Enrolla costillas a pelvis' : 'Cadera fija arriba';
      muscle = 'Abdomen';
      drawMat(ctx, 104, 86);
      const knee = pt(142, FLOOR - 10);
      const hip = pt(136, 122);
      const sh = pt(lerp(154, 174, k), lerp(82, 118, k));
      drawPulley(ctx, 224, 38, sh.x + 12, sh.y + 4, true);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle: pt(106, FLOOR - 10), shoeAngle: 20 },
        frontArm: { elbow: pt(sh.x + 14, sh.y + 14), hand: pt(sh.x + 10, sh.y + 2) },
        glowTorso: '#34d399'
      });
      drawArrow(ctx, 188, 92, 192, 130, '#34d399');
    } else if (animId === 'explosive_situp') {
      const k = cycle(p, 0.3, 0.46, 0.9);
      phase = p < 0.4 ? 'Subida rápida con brazos' : 'Toca rodillas y repite';
      muscle = 'Abdomen explosivo';
      drawMat(ctx, 64, 192);
      const hip = pt(156, FLOOR - 10);
      const sh = polar(hip, 44, lerp(-170, -68, k));
      const knee = pt(192, 136);
      const ankle = pt(218, FLOOR - 10);
      const hand = pt(lerp(sh.x + 18, knee.x + 6, k), lerp(sh.y - 6, knee.y + 4, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow: pt((sh.x + hand.x) * 0.5, (sh.y + hand.y) * 0.5), hand },
        glowTorso: '#34d399'
      });
      drawArrow(ctx, 130, 128, 174, 108, '#34d399');
    } else if (animId === 'hanging_leg_raise') {
      const k = cycle(p, 0.4, 0.56, 0.92);
      phase = p < 0.45 ? 'Eleva sin balanceo' : 'Baja despacio';
      muscle = 'Abdomen bajo / Agarre';
      drawPullupBar(ctx, 118, 202, 34);
      const hand = pt(154, 34);
      const sh = pt(154, 72);
      const hip = pt(154, 114);
      const legAng = lerp(88, 10, k);
      const knee = polar(hip, 34, legAng);
      const ankle = polar(knee, 30, lerp(legAng, 8, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee, ankle },
        frontArm: { elbow: pt(154, 52), hand },
        glowTorso: '#34d399', glowHip: '#34d399'
      });
      drawArrow(ctx, 198, 152, 204, 106, '#34d399');
    } else if (animId === 'plank_weighted') {
      const breath = Math.sin(p * Math.PI * 2) * 1.2;
      phase = 'Línea recta • Core firme';
      muscle = 'Core / Estabilidad';
      drawMat(ctx, 64, 192);
      const ankle = pt(82, FLOOR - 10);
      const hip = pt(142, 138 + breath);
      const sh = pt(204, 134 + breath);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: -0.05,
        frontLeg: { knee: pt(112, 136 + breath), ankle, shoeAngle: 75 },
        frontArm: { elbow: pt(204, FLOOR - 8), hand: pt(226, FLOOR - 8) },
        glowTorso: '#34d399'
      });
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(156, 122 + breath, 30, 8);
    } else if (animId === 'hip_90_90') {
      const k = Math.sin(p * Math.PI * 2);
      phase = 'Gira rodillas suave lado a lado';
      muscle = 'Movilidad cadera';
      drawMat(ctx, 74, 172);
      const lKnee = pt(124 + k * 24, 140 - Math.abs(k) * 12);
      const rKnee = pt(196 + k * 24, 140 - Math.abs(k) * 12);
      drawLimb(ctx, pt(160, 148), pt(160, 104), 22, '#cbd5e1', '#38bdf8');
      drawHead(ctx, pt(160, 100), -Math.PI / 2, 0, 10);
      drawLimb(ctx, pt(148, 148), lKnee, 9, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, lKnee, pt(lKnee.x - 16, FLOOR - 10), 7.5, '#e2e8f0');
      drawLimb(ctx, pt(172, 148), rKnee, 9, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, rKnee, pt(rKnee.x + 16, FLOOR - 10), 7.5, '#e2e8f0');
      drawArrow(ctx, 118, 116, 202, 116, '#38bdf8');
    } else if (animId === 'hip_flexor_lunge' || animId === 'couch_stretch') {
      const k = cycle(p, 0.45, 0.65, 0.95);
      phase = animId === 'couch_stretch' ? 'Shin atrás • Pelvis neutra' : 'Avanza suave • No arquees';
      muscle = 'Flexores / Psoas';
      drawMat(ctx, 64, 188);
      if (animId === 'couch_stretch') drawWall(ctx, 64);
      const bKnee = pt(120 + k * 4, FLOOR - 8);
      const bAnk = animId === 'couch_stretch' ? pt(82, 128) : pt(84, FLOOR - 8);
      const hip = pt(132 + k * 14, 130);
      const sh = pt(hip.x - 2, 86);
      const fAnk = pt(194, FLOOR - 6);
      const fKnee = pt(186 + k * 8, 132);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: bKnee, ankle: bAnk },
        frontLeg: { knee: fKnee, ankle: fAnk },
        frontArm: { elbow: pt(sh.x + 12, sh.y + 22), hand: pt(fKnee.x, fKnee.y - 6) },
        glowHip: '#38bdf8'
      });
      drawArrow(ctx, 150, 96, 174, 96, '#38bdf8');
    } else if (animId === 'band_lateral_walk' || animId === 'hip_raise_band') {
      const k = cycle(p, 0.4, 0.56, 0.92);
      phase = animId === 'band_lateral_walk' ? 'Paso lateral (banda tensa)' : 'Eleva pierna sin inclinar';
      muscle = 'Glúteo medio';
      const lFootX = animId === 'band_lateral_walk' ? 146 : 148;
      const rFootX = animId === 'band_lateral_walk' ? lerp(176, 208, k) : lerp(176, 212, k);
      const rFootY = animId === 'band_lateral_walk' ? FLOOR - 6 - Math.sin(k * Math.PI) * 6 : lerp(FLOOR - 6, 138, k);
      drawLimb(ctx, pt(160, 114), pt(160, 74), 22, '#cbd5e1');
      drawHead(ctx, pt(160, 70), -Math.PI / 2, 0, 10);
      const lKnee = pt(lFootX - 2, 144);
      const rKnee = pt((170 + rFootX) * 0.5, (114 + rFootY) * 0.5);
      drawLimb(ctx, pt(150, 114), lKnee, 9, '#f1f5f9');
      drawLimb(ctx, lKnee, pt(lFootX, FLOOR - 6), 8, '#f1f5f9');
      drawLimb(ctx, pt(170, 114), rKnee, 9, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, rKnee, pt(rFootX, rFootY), 8, '#f1f5f9', '#38bdf8');
      drawBand(ctx, lKnee.x, lKnee.y, rKnee.x, rKnee.y, '#38bdf8');
      drawArrow(ctx, 198, 136, 228, 136, '#38bdf8');
    } else if (animId === 'hip_flexion_supine_band') {
      const k = cycle(p, 0.4, 0.56, 0.92);
      phase = p < 0.5 ? 'Acerca rodilla al pecho' : 'Controla el regreso';
      muscle = 'Flexores cadera';
      drawMat(ctx, 64, 198);
      const sh = pt(98, FLOOR - 12);
      const hip = pt(146, FLOOR - 12);
      const bAnk = pt(222, FLOOR - 10);
      const fKnee = pt(lerp(184, 152, k), lerp(142, 116, k));
      const fAnk = pt(lerp(220, 186, k), lerp(FLOOR - 14, 128, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: -1, headAngle: -3.0,
        backLeg: { knee: pt(186, FLOOR - 16), ankle: bAnk },
        frontLeg: { knee: fKnee, ankle: fAnk },
        glowHip: '#38bdf8'
      });
      drawBand(ctx, bAnk.x, bAnk.y, fAnk.x, fAnk.y, '#38bdf8');
    } else if (animId === 'butterfly_stretch') {
      const k = cycle(p, 0.48, 0.65, 0.95);
      phase = 'Espalda larga • Rodillas bajan suave';
      muscle = 'Aductores / Cadera';
      drawMat(ctx, 84, 152);
      const drop = lerp(136, 160, k);
      drawLimb(ctx, pt(160, 148), pt(160, 100), 22, '#cbd5e1', '#38bdf8');
      drawHead(ctx, pt(160, 96), -Math.PI / 2, 0, 10);
      drawLimb(ctx, pt(148, 148), pt(116, drop), 9, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, pt(116, drop), pt(156, FLOOR - 10), 7.5, '#e2e8f0');
      drawLimb(ctx, pt(172, 148), pt(204, drop), 9, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, pt(204, drop), pt(164, FLOOR - 10), 7.5, '#e2e8f0');
      drawArrow(ctx, 100, 128, 100, 158, '#38bdf8');
      drawArrow(ctx, 220, 128, 220, 158, '#38bdf8');
    } else if (animId === 'cat_camel') {
      const k = Math.sin(p * Math.PI * 2);
      phase = k > 0 ? 'Redondea suave (Exhala)' : 'Arquea suave (Inhala)';
      muscle = 'Columna lumbar/torácica';
      drawMat(ctx, 74, 174);
      const hip = pt(124, 128);
      const sh = pt(190, 128);
      const midY = 128 - k * 14;
      ctx.save();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.quadraticCurveTo(157, midY, sh.x, sh.y);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.restore();
      drawLimb(ctx, hip, pt(124, FLOOR - 8), 8.5, '#e2e8f0');
      drawLimb(ctx, sh, pt(190, FLOOR - 8), 7, '#e2e8f0');
      drawHead(ctx, pt(198, 124 + k * 5), -0.1, 1, 9.5);
      drawArrow(ctx, 157, 100, 157, k > 0 ? 82 : 118, '#38bdf8');
    } else if (animId === 'knee_to_chest') {
      const k = cycle(p, 0.45, 0.65, 0.95);
      phase = 'Acerca rodillas suave • Respira';
      muscle = 'Descompresión lumbar';
      drawMat(ctx, 64, 198);
      const sh = pt(102, FLOOR - 12);
      const hip = pt(154, FLOOR - 12);
      const knee = pt(lerp(174, 146, k), lerp(136, 124, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: -1, headAngle: -3.0,
        frontLeg: { knee, ankle: pt(lerp(196, 174, k), lerp(FLOOR - 14, 138, k)) },
        frontArm: { elbow: pt(122, 138), hand: knee },
        glowHip: '#38bdf8'
      });
    } else if (animId === 'legs_up_wall') {
      const b = Math.sin(p * Math.PI * 2) * 1.5;
      phase = 'Relaja • Retorno venoso';
      muscle = 'Piernas / Lumbar';
      drawMat(ctx, 74, 168);
      drawWall(ctx, 232);
      const sh = pt(178, FLOOR - 12);
      const hip = pt(222, FLOOR - 12);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1, headAngle: 3.1,
        frontLeg: { knee: pt(224, 122), ankle: pt(224, 72 + b), shoeAngle: -90 },
        frontArm: { elbow: pt(164, FLOOR - 10), hand: pt(148, FLOOR - 10) },
        glowCalf: '#38bdf8', glowLeg: '#38bdf8'
      });
      drawArrow(ctx, 206, 76, 206, 122, '#38bdf8');
    } else if (animId === 'foam_roller_calf') {
      const roll = Math.sin(p * Math.PI * 2) * 18;
      phase = 'Rueda despacio por gemelo';
      muscle = 'Gemelos / Fascia';
      drawMat(ctx, 56, 208);
      const rx = 182 + roll;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rx, FLOOR - 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const hip = pt(126 + roll * 0.4, FLOOR - 20);
      const sh = pt(104 + roll * 0.4, FLOOR - 54);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(166 + roll * 0.5, FLOOR - 22), ankle: pt(208 + roll * 0.5, FLOOR - 24) },
        frontArm: { elbow: pt(98 + roll * 0.4, FLOOR - 30), hand: pt(92 + roll * 0.4, FLOOR - 8) },
        glowCalf: '#38bdf8'
      });
    } else if (animId === 'stretch_quad_stand') {
      const b = Math.sin(p * Math.PI * 2) * 1.5;
      phase = 'Talón al glúteo • Rodillas juntas';
      muscle = 'Cuádriceps';
      drawSideFigure(ctx, {
        hip: pt(156, 102), shoulder: pt(156, 58), facing: 1,
        backLeg: { knee: pt(156, 138), ankle: pt(156, FLOOR - 6) },
        frontLeg: { knee: pt(158, 136), ankle: pt(136, 114 + b), shoeAngle: -50 },
        frontArm: { elbow: pt(146, 86), hand: pt(136, 114 + b) },
        glowLeg: '#38bdf8'
      });
    } else if (animId === 'stretch_hamstring') {
      const k = cycle(p, 0.45, 0.65, 0.95);
      phase = 'Inclina desde cadera (espalda larga)';
      muscle = 'Isquiotibiales';
      drawMat(ctx, 74, 176);
      const hip = pt(124, FLOOR - 12);
      const sh = pt(lerp(126, 152, k), lerp(116, 126, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(168, FLOOR - 12), ankle: pt(210, FLOOR - 12), shoeAngle: -75 },
        frontArm: { elbow: pt((sh.x + 190) * 0.5, (sh.y + 150) * 0.5), hand: pt(lerp(168, 204, k), lerp(148, 156, k)) },
        glowLeg: '#38bdf8'
      });
    } else if (animId === 'stretch_glute') {
      const k = cycle(p, 0.45, 0.65, 0.95);
      phase = 'Figura 4 • Respira lento';
      muscle = 'Glúteos / Piriforme';
      drawMat(ctx, 64, 198);
      const sh = pt(96, FLOOR - 12);
      const hip = pt(150, FLOOR - 12);
      const knee = pt(lerp(178, 156, k), lerp(136, 124, k));
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: -1, headAngle: -3.0,
        frontLeg: { knee, ankle: pt(lerp(198, 178, k), lerp(146, 134, k)) },
        frontArm: { elbow: pt(126, 146), hand: pt(152, 138) },
        glowHip: '#38bdf8'
      });
    } else if (animId === 'fascial_stretch') {
      const k = cycle(p, 0.45, 0.65, 0.95);
      phase = 'Estira gemelo, sóleo y fascia';
      muscle = 'Fascia / Gemelos';
      drawWall(ctx, 214);
      const hip = pt(146 + k * 6, 108);
      const sh = pt(168 + k * 6, 68);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: pt(126, 144), ankle: pt(106, FLOOR - 6) },
        frontLeg: { knee: pt(178, 140), ankle: pt(186, FLOOR - 6), shoeAngle: -16 },
        frontArm: { elbow: pt(190, 82), hand: pt(214, 78) },
        glowCalf: '#38bdf8'
      });
    } else if (animId === 'static_bench_lift') {
      const k = cycle(p, 0.35, 0.65, 0.95);
      phase = 'Tensión isométrica • Espalda neutra';
      muscle = 'Estabilidad escapular';
      drawBench(ctx, 168, 142, 72);
      const hip = pt(126, 114);
      const sh = pt(162, 100);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        frontLeg: { knee: pt(140, 142), ankle: pt(132, FLOOR - 6) },
        frontArm: { elbow: pt(168, 122), hand: pt(172, 142) },
        glowTorso: k > 0.25 ? '#38bdf8' : null
      });
      drawArrow(ctx, 206, 136, 206, 110, '#38bdf8');
    } else if (animId === 'alternating_pole_rotation') {
      const rot = Math.sin(p * Math.PI * 2);
      phase = 'Rotación suave alterna';
      muscle = 'Manguito rotador';
      drawLimb(ctx, pt(160, 120), pt(160, 78), 22, '#cbd5e1', '#38bdf8');
      drawHead(ctx, pt(160, 74), -Math.PI / 2, 0, 10);
      const lY = 86 + rot * 22;
      const rY = 86 - rot * 22;
      drawLimb(ctx, pt(142, 82), pt(122, 86), 6.5, '#f1f5f9');
      drawLimb(ctx, pt(122, 86), pt(116, lY), 5.8, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, pt(178, 82), pt(198, 86), 6.5, '#f1f5f9');
      drawLimb(ctx, pt(198, 86), pt(204, rY), 5.8, '#f1f5f9', '#38bdf8');
      drawLimb(ctx, pt(150, 120), pt(148, FLOOR - 6), 8.5, '#e2e8f0');
      drawLimb(ctx, pt(170, 120), pt(172, FLOOR - 6), 8.5, '#e2e8f0');
    } else if (animId === 'treadmill_incline_stair') {
      const stage = p < 0.35 ? 0 : p < 0.7 ? 1 : 2;
      const inc = stage === 1 ? -14 : -3;
      const spd = stage === 2 ? 2.5 : stage === 1 ? 1.4 : 1.0;
      const step = Math.sin(p * Math.PI * 2 * spd);
      phase = stage === 0 ? 'Rápida (5m)' : stage === 1 ? 'Inclinación máx SIN agarrarte' : 'Trote constante (10m)';
      muscle = 'Cardio Escalera';
      ctx.save();
      ctx.translate(160, FLOOR - 18);
      ctx.rotate((inc * Math.PI) / 180);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-72, 0, 144, 11);
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.strokeRect(-72, 0, 144, 11);
      ctx.restore();
      drawLimb(ctx, pt(222, FLOOR - 18), pt(214, 96), 5, '#475569');
      const hip = pt(156, 102 - Math.abs(step) * (stage === 2 ? 7 : 2));
      const sh = pt(hip.x + (stage === 1 ? 10 : 6), hip.y - 42);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: pt(hip.x - step * 12, hip.y + 28), ankle: pt(hip.x - step * 24, FLOOR - 26) },
        frontLeg: { knee: pt(hip.x + step * 12, hip.y + 28), ankle: pt(hip.x + step * 24, FLOOR - 26) },
        frontArm: { elbow: pt(sh.x - step * 10, sh.y + 22), hand: pt(sh.x + 8 - step * 14, sh.y + 20) },
        glowLeg: '#fb923c'
      });
    } else if (animId === 'zone2_jog_walk' || animId === 'tempo_run' || animId === 'interval_sprint_400' || animId === 'running_skipping') {
      const fast = animId === 'interval_sprint_400';
      const skip = animId === 'running_skipping';
      const tempo = animId === 'tempo_run';
      const freq = fast ? 3 : tempo ? 2 : 1;
      const step = Math.sin(p * Math.PI * 2 * freq);
      phase = fast ? 'Sprint controlado 400m/200m' : tempo ? 'Ritmo sostenido' : skip ? 'Skipping / Taloneo' : 'Ritmo conversacional';
      muscle = fast ? 'VO2 Máx' : tempo ? 'Umbral' : 'Zona 2';
      // Líneas de velocidad
      const offset = (p * 180) % 40;
      ctx.strokeStyle = 'rgba(251,146,60,0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const lx = (W - ((i * 72 + offset * 2) % (W + 40)));
        ctx.beginPath();
        ctx.moveTo(lx, FLOOR - 2);
        ctx.lineTo(lx - (fast ? 24 : 12), FLOOR - 2);
        ctx.stroke();
      }
      const bounce = Math.abs(step) * (fast ? 10 : skip ? 9 : 4);
      const lean = fast ? 14 : tempo ? 9 : 4;
      const stride = fast ? 30 : tempo ? 22 : skip ? 16 : 16;
      const hip = pt(156, 104 - bounce);
      const sh = pt(hip.x + lean, hip.y - 42);
      const fKnee = skip ? pt(hip.x + Math.max(0, step) * 26, hip.y + (step > 0 ? -4 : 32)) : pt(hip.x + step * stride * 0.65, hip.y + 28);
      const bKnee = skip ? pt(hip.x + Math.max(0, -step) * 26, hip.y + (step < 0 ? -4 : 32)) : pt(hip.x - step * stride * 0.65, hip.y + 28);
      drawSideFigure(ctx, {
        hip, shoulder: sh, facing: 1,
        backLeg: { knee: bKnee, ankle: pt(hip.x - step * stride, FLOOR - 6 - Math.max(0, -step) * 14) },
        frontLeg: { knee: fKnee, ankle: pt(hip.x + step * stride, FLOOR - 6 - Math.max(0, step) * (skip ? 26 : 14)) },
        frontArm: { elbow: pt(sh.x - step * 14, sh.y + 20), hand: pt(sh.x + 12 - step * 16, sh.y + (fast ? 6 : 18)) },
        glowLeg: '#fb923c'
      });
    } else if (animId === 'recovery_breath_cycle') {
      const inhale = p < 0.45 ? ease(p / 0.45) : 1 - ease((p - 0.45) / 0.55);
      phase = p < 0.45 ? 'Inhala nasal lento (4s)' : 'Exhala largo y suelta (5s)';
      muscle = 'Recuperación';
      const r = 28 + inhale * 30;
      const g = ctx.createRadialGradient(160, 108, 6, 160, 108, r + 16);
      g.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
      g.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(160, 108, r + 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(160, 108, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p < 0.45 ? 'INHALA' : 'EXHALA', 160, 112);
    } else {
      // Fallback limpio (por seguridad, aunque todos los 72 IDs están mapeados)
      const k = cycle(p, 0.45, 0.55, 0.92);
      drawSideFigure(ctx, {
        hip: pt(156, 104 + k * 8), shoulder: pt(156, 62 + k * 8), facing: 1,
        frontLeg: { knee: pt(156, 140), ankle: pt(156, FLOOR - 6) },
        frontArm: { elbow: pt(156, 90), hand: pt(156, 116) },
        glowTorso: '#34d399'
      });
    }

    drawHud(ctx, phase, muscle, p);
  }

  function configureCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 320));
    const cssH = Math.round((cssW * H) / W);
    const needResize = canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr);
    if (needResize) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    return ctx;
  }

  function renderStaticFrame(canvas, animId, progress01) {
    if (!canvas) return;
    const ctx = configureCanvas(canvas);
    renderFrame(ctx, animId, clamp(progress01 === undefined ? 0.35 : progress01, 0, 1));
  }

  function destroyPlayer(canvas) {
    const entry = activePlayers.get(canvas);
    if (!entry) return;
    entry.alive = false;
    if (entry.rafId !== null) {
      cancelAnimationFrame(entry.rafId);
      entry.rafId = null;
    }
    activePlayers.delete(canvas);
  }

  function cleanupDetached() {
    Array.from(activePlayers.keys()).forEach((canvas) => {
      if (!canvas.isConnected) {
        destroyPlayer(canvas);
      }
    });
  }

  function stopAll() {
    Array.from(activePlayers.keys()).forEach((canvas) => destroyPlayer(canvas));
  }

  function createPlayer(canvas, animId, options) {
    if (!canvas) return null;
    destroyPlayer(canvas);

    const state = {
      animId: animId,
      playing: options && options.playing === false ? false : true,
      speed: options && typeof options.speed === 'number' ? options.speed : 1,
      progress: 0,
      lastTs: null,
      alive: true,
      rafId: null,
      cycleMs: 2800
    };

    function draw() {
      const ctx = configureCanvas(canvas);
      renderFrame(ctx, state.animId, state.progress);
    }

    function step(ts) {
      if (!state.alive || !canvas.isConnected) {
        destroyPlayer(canvas);
        return;
      }
      if (state.lastTs === null) state.lastTs = ts;
      const dt = Math.min(80, Math.max(0, ts - state.lastTs));
      state.lastTs = ts;

      if (state.playing) {
        state.progress = (state.progress + (dt * state.speed) / state.cycleMs) % 1;
      }
      draw();
      state.rafId = requestAnimationFrame(step);
    }

    activePlayers.set(canvas, state);
    draw();
    state.rafId = requestAnimationFrame(step);

    return {
      setAnim: function (nextId) {
        state.animId = nextId;
        state.progress = 0;
        draw();
      },
      setPlaying: function (playing) {
        state.playing = Boolean(playing);
        state.lastTs = null;
        draw();
      },
      setSpeed: function (spd) {
        state.speed = Number(spd) || 1;
      },
      restart: function () {
        state.progress = 0;
        state.lastTs = null;
        draw();
      },
      getState: function () {
        return { animId: state.animId, playing: state.playing, speed: state.speed, progress: state.progress };
      },
      destroy: function () {
        destroyPlayer(canvas);
      }
    };
  }

  // Lista de IDs implementados explícitamente (útil para auditoría automatizada)
  const SUPPORTED_ANIMS = [
    'hip_90_90', 'hip_flexor_lunge', 'band_lateral_walk', 'sissy_squat_assisted',
    'lunge_controlled', 'squat_barbell', 'bulgarian_split', 'leg_press',
    'leg_extension', 'calf_raise_stand', 'tibialis_raise', 'cable_crunch',
    'explosive_situp', 'stretch_quad_stand', 'stretch_glute', 'scapular_depression',
    'band_pull_apart', 'bayesian_curl', 'pullup_strict', 'incline_db_press',
    'one_arm_db_row', 'dips_parallel', 'ez_bar_curl', 'tricep_rope_pushdown',
    'wrist_curl', 'reverse_wrist_curl', 'dead_hang', 'treadmill_incline_stair',
    'kb_swing', 'kb_thruster', 'gorilla_row', 'suitcase_deadlift',
    'plank_kb_pullthrough', 'plate_core_rotation', 'face_pull', 'lateral_raise',
    'pinch_grip', 'zone2_jog_walk', 'couch_stretch', 'cat_camel',
    'recovery_breath_cycle', 'rdl_barbell', 'hip_thrust', 'hamstring_curl',
    'calf_raise_seated', 'hanging_leg_raise', 'plank_weighted', 'farmers_walk',
    'stretch_hamstring', 'lat_pulldown', 'chest_supported_row', 'seated_shoulder_press',
    'hammer_curl', 'incline_db_curl', 'french_press_cable', 'finger_extension_band',
    'knee_to_chest', 'chest_press_machine', 'seated_cable_row', 'legs_up_wall',
    'foam_roller_calf', 'lateral_raise_seated', 'band_pulldown_seated', 'static_bench_lift',
    'alternating_pole_rotation', 'hip_raise_band', 'hip_flexion_supine_band',
    'butterfly_stretch', 'running_skipping', 'interval_sprint_400', 'tempo_run',
    'fascial_stretch'
  ];

  window.GT.CLIPS = {
    W,
    H,
    SUPPORTED_ANIMS,
    createPlayer,
    renderStaticFrame,
    destroyPlayer,
    cleanupDetached,
    stopAll
  };
})();
