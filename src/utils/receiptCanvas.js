import { PASTEL_COLORS } from '../constants/theme';
import { formatDurationLabel, formatMinutesToTime } from './dateUtils';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTruncatedText(ctx, text, x, y, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, y);
    return;
  }
  let clipped = text;
  while (clipped.length > 0 && ctx.measureText(clipped + '…').width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  ctx.fillText(clipped + '…', x, y);
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawMiniatureRoomArtwork(
  ctx,
  rx,
  ry,
  rw,
  rh,
  completedCount,
  isAllClear,
  rugColorKey,
  secondaryColorKey
) {
  const rugPalette = PASTEL_COLORS[rugColorKey] || PASTEL_COLORS.blue;
  const accentPalette =
    PASTEL_COLORS[secondaryColorKey] || PASTEL_COLORS.peach;
  const has1 = completedCount >= 1;
  const has2 = completedCount >= 2;
  const has3 = completedCount >= 3;
  const hasAll = isAllClear && completedCount > 0;

  ctx.save();
  roundRect(ctx, rx, ry, rw, rh, 8);
  ctx.clip();

  const sx = rw / 320;
  const sy = rh / 240;
  ctx.translate(rx, ry);
  ctx.scale(sx, sy);

  // Walls
  ctx.fillStyle = has3 ? '#ECE6DF' : '#FAF6EE';
  ctx.fillRect(0, 0, 320, 164);

  ctx.fillStyle = has3 ? '#E2DBD2' : '#F3EDE1';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 18);
  ctx.lineTo(26, 164);
  ctx.lineTo(0, 180);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = has3 ? '#D6CDC1' : '#EAE0D0';
  ctx.fillRect(26, 156, 294, 8);

  // Oak floor
  ctx.fillStyle = has3 ? '#D4BA98' : '#E9D3B4';
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.lineTo(26, 164);
  ctx.lineTo(320, 164);
  ctx.lineTo(320, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = has3 ? '#C2A580' : '#D9BE99';
  ctx.lineWidth = 1;
  [184, 204, 224].forEach((py) => {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(320, py);
    ctx.stroke();
  });

  // Window frame
  roundRect(ctx, 39, 29, 116, 92, 6);
  ctx.fillStyle = '#D6B48C';
  ctx.fill();
  ctx.strokeStyle = '#6B5344';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Sky
  ctx.save();
  roundRect(ctx, 44, 34, 106, 82, 4);
  ctx.clip();
  const skyGrad = ctx.createLinearGradient(0, 34, 0, 116);
  if (has3) {
    skyGrad.addColorStop(0, '#312E81');
    skyGrad.addColorStop(0.55, '#7E22CE');
    skyGrad.addColorStop(1, '#F9A8D4');
  } else {
    skyGrad.addColorStop(0, '#BAE6FD');
    skyGrad.addColorStop(0.65, '#E0F2FE');
    skyGrad.addColorStop(1, '#FEF9C3');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(44, 34, 106, 82);

  if (has3) {
    // Crescent moon & stars
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(127, 50, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#581C87';
    ctx.beginPath();
    ctx.arc(130, 47, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FEF9C3';
    [
      [62, 47, 1.5],
      [86, 56, 1.3],
      [104, 44, 1.6],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (hasAll) {
      ctx.strokeStyle = '#FEF9C3';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(114, 46);
      ctx.lineTo(132, 34);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(70, 58, 8, 0, Math.PI * 2);
    ctx.arc(78, 56, 9, 0, Math.PI * 2);
    ctx.arc(85, 59, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Window mullions & sill
  ctx.strokeStyle = '#6B5344';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(97, 34);
  ctx.lineTo(97, 116);
  ctx.moveTo(44, 75);
  ctx.lineTo(150, 75);
  ctx.stroke();

  roundRect(ctx, 35, 119, 124, 6, 2);
  ctx.fillStyle = '#E5C9A3';
  ctx.fill();
  ctx.stroke();

  // Fairy lights when all clear
  if (hasAll) {
    ctx.strokeStyle = '#57534E';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(30, 18);
    ctx.quadraticCurveTo(100, 34, 165, 20);
    ctx.quadraticCurveTo(235, 34, 306, 16);
    ctx.stroke();

    [52, 84, 118, 152, 188, 224, 260, 292].forEach((bx) => {
      const by = 24;
      const g = ctx.createRadialGradient(bx, by + 4, 1, bx, by + 4, 9);
      g.addColorStop(0, 'rgba(254,240,138,0.9)');
      g.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by + 4, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(bx, by + 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Lamp warm glow
  if (has2) {
    const lg = ctx.createRadialGradient(250, 104, 4, 250, 104, has3 ? 72 : 54);
    lg.addColorStop(0, 'rgba(254,240,138,0.82)');
    lg.addColorStop(0.55, 'rgba(253,230,138,0.32)');
    lg.addColorStop(1, 'rgba(253,230,138,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(250, 104, has3 ? 72 : 54, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chair & Desk
  roundRect(ctx, 166, 108, 30, 22, 8);
  ctx.fillStyle = accentPalette.bg;
  ctx.fill();
  ctx.strokeStyle = '#5C4B3E';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = '#6B5344';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(160, 134);
  ctx.lineTo(156, 176);
  ctx.moveTo(274, 134);
  ctx.lineTo(278, 176);
  ctx.stroke();

  roundRect(ctx, 150, 124, 136, 11, 4);
  ctx.fillStyle = '#DFBE97';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Stage 1+: Pastel Rug & Plants
  if (has1) {
    ctx.fillStyle = rugPalette.bg;
    ctx.strokeStyle = rugPalette.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(116, 202, 62, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Monstera pot
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(44, 135, 11, 0, Math.PI * 2);
    ctx.arc(54, 131, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDBA74';
    ctx.strokeStyle = '#6B5344';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(35, 148);
    ctx.lineTo(59, 148);
    ctx.lineTo(55, 172);
    ctx.lineTo(39, 172);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cactus
    roundRect(ctx, 284, 144, 13, 26, 6.5);
    ctx.fillStyle = '#86EFAC';
    ctx.fill();
    ctx.fillStyle = '#E9D5FF';
    ctx.beginPath();
    ctx.moveTo(280, 168);
    ctx.lineTo(301, 168);
    ctx.lineTo(298, 186);
    ctx.lineTo(283, 186);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stage 2+: Mug, Laptop & Lamp
  if (has2) {
    roundRect(ctx, 167, 113, 12, 11, 2.5);
    ctx.fillStyle = '#FFEDD5';
    ctx.fill();
    ctx.strokeStyle = '#6B5344';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#52525B';
    ctx.fillRect(195, 100, 30, 21);
    ctx.strokeRect(195, 100, 30, 21);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(198, 103, 24, 14);

    // Lamp
    ctx.strokeStyle = '#52525B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256, 122);
    ctx.lineTo(261, 103);
    ctx.lineTo(249, 95);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#854D0E';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(238, 104);
    ctx.lineTo(256, 104);
    ctx.lineTo(252, 90);
    ctx.lineTo(242, 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Stage 3+: Sleeping Loaf Cat on Rug
  if (has3) {
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 96, 180, 42, 26, 12);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(104, 189, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // Frame border
  roundRect(ctx, rx, ry, rw, rh, 8);
  ctx.strokeStyle = '#E7E2D8';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export async function exportReceiptAsPng({
  dateDisplay,
  timeDisplay,
  todayKey,
  completedEvents,
  carriedEvents,
  completedCount,
  isAllClear,
  rugColor,
  secondaryColor,
  totalMinutes,
  highPercent,
  lightPercent,
  stampBadge,
  soundtrackCredit,
  quote,
  spectrumSegments,
}) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 440;
  const cardX = 20;
  const cardW = width - cardX * 2;
  const innerW = cardW - 44;
  const innerX = cardX + 22;

  const artBoxW = innerW - 14;
  const artBoxH = Math.round(artBoxW * 0.75);

  const completedRows = Math.max(1, completedEvents.length);
  const carriedRows = carriedEvents.length;
  const carriedSectionH = carriedRows > 0 ? 44 + carriedRows * 28 : 0;
  const cardBodyH = 440 + artBoxH + completedRows * 30 + carriedSectionH;
  const toothH = 10;
  const height = 24 + toothH + cardBodyH + toothH + 24;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const fontSans = `'Inter', 'Pretendard Variable', Pretendard, -apple-system, sans-serif`;
  const fontMono = `'JetBrains Mono', ui-monospace, monospace`;

  ctx.fillStyle = '#F2EFE9';
  ctx.fillRect(0, 0, width, height);

  const topY = 24;
  const bodyTop = topY + toothH;
  const bodyBottom = bodyTop + cardBodyH;

  ctx.save();
  ctx.shadowColor = 'rgba(28, 25, 23, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  ctx.beginPath();
  const toothW = 12;
  const numTeeth = Math.floor(cardW / toothW);
  const actualToothW = cardW / numTeeth;

  ctx.moveTo(cardX, bodyTop);
  for (let i = 0; i < numTeeth; i++) {
    const x1 = cardX + i * actualToothW + actualToothW / 2;
    const x2 = cardX + (i + 1) * actualToothW;
    ctx.lineTo(x1, topY);
    ctx.lineTo(x2, bodyTop);
  }
  ctx.lineTo(cardX + cardW, bodyBottom);
  for (let i = numTeeth - 1; i >= 0; i--) {
    const x1 = cardX + i * actualToothW + actualToothW / 2;
    const x2 = cardX + i * actualToothW;
    ctx.lineTo(x1, bodyBottom + toothH);
    ctx.lineTo(x2, bodyBottom);
  }
  ctx.closePath();
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.restore();

  // Thermal grain
  ctx.save();
  ctx.fillStyle = 'rgba(28, 25, 23, 0.025)';
  for (let gx = cardX + 6; gx < cardX + cardW - 4; gx += 12) {
    for (let gy = bodyTop + 6; gy < bodyBottom - 4; gy += 12) {
      ctx.fillRect(gx, gy, 1, 1);
    }
  }
  ctx.restore();

  // Header
  let y = bodyTop + 26;
  ctx.fillStyle = '#78716C';
  ctx.font = `600 9.5px ${fontMono}`;
  ctx.textAlign = 'left';
  ctx.fillText('AMIE FLOW · TIME RECEIPT', innerX, y);

  ctx.textAlign = 'right';
  ctx.fillText(`${dateDisplay} · ${timeDisplay}`, innerX + innerW, y);
  ctx.textAlign = 'left';

  y += 22;
  ctx.fillStyle = '#171717';
  ctx.font = `700 20px ${fontSans}`;
  ctx.fillText('오늘의 시간 영수증', innerX, y);

  // Framed Lo-fi Room Snapshot
  y += 14;
  roundRect(ctx, innerX, y, innerW, artBoxH + 22, 12);
  ctx.fillStyle = '#F8F5EE';
  ctx.fill();
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = '#D6D3CD';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  drawMiniatureRoomArtwork(
    ctx,
    innerX + 7,
    y + 7,
    artBoxW,
    artBoxH,
    completedCount,
    isAllClear,
    rugColor,
    secondaryColor
  );

  // Stamp badge under artwork
  ctx.save();
  ctx.font = `700 8.5px ${fontMono}`;
  const badgeW = Math.min(innerW - 20, ctx.measureText(stampBadge).width + 20);
  const badgeX = cardX + cardW / 2 - badgeW / 2;
  const badgeY = y + artBoxH + 11;
  roundRect(ctx, badgeX, badgeY, badgeW, 18, 9);
  ctx.fillStyle = isAllClear ? '#D97706' : '#1C1917';
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampBadge, cardX + cardW / 2, badgeY + 9.5);
  ctx.restore();

  y += artBoxH + 34;

  const drawDash = (dy) => {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#D6D3CD';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerX, dy);
    ctx.lineTo(innerX + innerW, dy);
    ctx.stroke();
    ctx.restore();
  };

  drawDash(y);

  y += 18;
  ctx.fillStyle = '#78716C';
  ctx.font = `600 9.5px ${fontMono}`;
  ctx.fillText('COMPLETED BLOCKS', innerX, y);
  ctx.textAlign = 'right';
  ctx.fillText('ENERGY / TIME', innerX + innerW, y);
  ctx.textAlign = 'left';

  y += 12;
  if (completedEvents.length === 0) {
    y += 14;
    ctx.fillStyle = '#A8A29E';
    ctx.font = `400 11.5px ${fontSans}`;
    ctx.fillText('아직 완료된 일정이 없습니다.', innerX, y);
    y += 12;
  } else {
    completedEvents.forEach((ev) => {
      y += 22;
      const palette = PASTEL_COLORS[ev.color] || PASTEL_COLORS.blue;
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(innerX + 4, y - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1C1917';
      ctx.font = `500 12px ${fontSans}`;
      drawTruncatedText(ctx, ev.title, innerX + 14, y, innerW - 108);

      const energyIcon = ev.energyLevel === 'high' ? '⚡' : '🌿';
      const durText = `${energyIcon} ${formatDurationLabel(ev.duration)}`;
      ctx.fillStyle = '#44403C';
      ctx.font = `600 11px ${fontMono}`;
      ctx.textAlign = 'right';
      ctx.fillText(durText, innerX + innerW, y);
      ctx.textAlign = 'left';

      y += 8;
    });
  }

  if (carriedEvents.length > 0) {
    y += 12;
    drawDash(y);
    y += 18;
    ctx.fillStyle = '#A8A29E';
    ctx.font = `600 9.5px ${fontMono}`;
    ctx.fillText('CARRIED OVER (이월)', innerX, y);
    y += 8;

    carriedEvents.forEach((ev) => {
      y += 20;
      ctx.fillStyle = '#A8A29E';
      ctx.font = `500 10px ${fontMono}`;
      ctx.fillText('[이월]', innerX, y);

      ctx.fillStyle = '#78716C';
      ctx.font = `400 11.5px ${fontSans}`;
      drawTruncatedText(ctx, ev.title, innerX + 42, y, innerW - 110);

      ctx.fillStyle = '#A8A29E';
      ctx.font = `500 10.5px ${fontMono}`;
      ctx.textAlign = 'right';
      ctx.fillText(
        `${formatMinutesToTime(ev.startMinutes)} · ${formatDurationLabel(ev.duration)}`,
        innerX + innerW,
        y
      );
      ctx.textAlign = 'left';
      y += 6;
    });
  }

  y += 14;
  drawDash(y);

  y += 22;
  ctx.fillStyle = '#171717';
  ctx.font = `700 11px ${fontMono}`;
  ctx.fillText('TOTAL FOCUS TIME', innerX, y);
  ctx.font = `700 15px ${fontMono}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    totalMinutes > 0 ? formatDurationLabel(totalMinutes) : '0분',
    innerX + innerW,
    y
  );
  ctx.textAlign = 'left';

  y += 22;
  ctx.fillStyle = '#57534E';
  ctx.font = `500 10.5px ${fontMono}`;
  ctx.fillText('ENERGY BALANCE', innerX, y);
  ctx.textAlign = 'right';
  ctx.fillText(`⚡${highPercent}% vs 🌿${lightPercent}%`, innerX + innerW, y);
  ctx.textAlign = 'left';

  y += 8;
  roundRect(ctx, innerX, y, innerW, 5, 2.5);
  ctx.fillStyle = '#E7E5E4';
  ctx.fill();
  if (highPercent > 0) {
    roundRect(ctx, innerX, y, (innerW * highPercent) / 100, 5, 2.5);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
  }

  y += 22;
  ctx.fillStyle = '#57534E';
  ctx.font = `500 10.5px ${fontMono}`;
  ctx.fillText('AMBIENT CREDIT', innerX, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1C1917';
  drawTruncatedText(ctx, `♪ ${soundtrackCredit}`, innerX + innerW, y, innerW - 105);
  ctx.textAlign = 'left';

  y += 16;
  drawDash(y);

  y += 14;
  roundRect(ctx, innerX, y, innerW, 52, 10);
  ctx.fillStyle = '#F6F3EC';
  ctx.fill();
  ctx.strokeStyle = '#EAE5DC';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#44403C';
  ctx.font = `500 11.5px ${fontSans}`;
  const quoteLines = wrapLines(ctx, `“${quote}”`, innerW - 24);
  quoteLines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, innerX + 12, y + 22 + idx * 17);
  });

  y += 70;
  ctx.fillStyle = '#78716C';
  ctx.font = `600 9px ${fontMono}`;
  ctx.fillText('COLOR SPECTRUM BARCODE', innerX, y);

  y += 8;
  const barcodeW = innerW;
  const barcodeH = 38;
  let bx = innerX;

  spectrumSegments.forEach((seg) => {
    const segW = Math.max(4, (seg.ratio / 100) * barcodeW);
    let sx = bx;
    let toggle = true;
    while (sx < bx + segW - 1) {
      const stripeW = toggle
        ? Math.min(4.5, bx + segW - sx)
        : Math.min(2, bx + segW - sx);
      ctx.fillStyle = toggle ? seg.accent : seg.soft;
      ctx.fillRect(sx, y, stripeW, barcodeH);
      sx += stripeW + 1.4;
      toggle = !toggle;
    }
    bx += segW;
  });

  y += barcodeH + 16;
  ctx.fillStyle = '#A8A29E';
  ctx.font = `500 9px ${fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `AMIE-FLOW · ${todayKey.replace(/-/g, '')} · ${totalMinutes}MIN`,
    cardX + cardW / 2,
    y
  );

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `amie-time-receipt-${todayKey}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
