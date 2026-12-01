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

function drawBuddyStamp(ctx, cx, cy, stage, primaryKey, secondaryKey, isAllClear) {
  const primary = PASTEL_COLORS[primaryKey] || PASTEL_COLORS.blue;
  const secondary = PASTEL_COLORS[secondaryKey] || PASTEL_COLORS.peach;
  const r = 34;

  ctx.save();
  // Stamp circular seal
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = isAllClear ? 'rgba(254, 249, 195, 0.55)' : '#F8F6F0';
  ctx.fill();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = isAllClear ? '#D97706' : 'rgba(120, 113, 108, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.setLineDash([]);

  // Mini Buddy character inside stamp
  ctx.translate(cx, cy + 3);
  const ink = '#3F3F46';

  if (stage === 0) {
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = '#A1A1AA';
    ctx.lineWidth = 1.5;
    roundRect(ctx, -18, -10, 36, 20, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Ears for stage 2 & 3
    if (stage >= 2) {
      ctx.fillStyle = primary.bg;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-13, -7);
      ctx.lineTo(-16, -20);
      ctx.lineTo(-6, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(13, -7);
      ctx.lineTo(16, -20);
      ctx.lineTo(6, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = primary.bg;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    roundRect(ctx, -18, -12, 36, 22, 11);
    ctx.fill();
    ctx.stroke();

    // Scarf for stage 2 & 3
    if (stage >= 2) {
      ctx.fillStyle = secondary.accent;
      roundRect(ctx, -13, 4, 26, 4.5, 2);
      ctx.fill();
    }

    // Crown for stage 3
    if (stage === 3) {
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7, -12);
      ctx.lineTo(-5, -20);
      ctx.lineTo(-2, -16);
      ctx.lineTo(0, -22);
      ctx.lineTo(2, -16);
      ctx.lineTo(5, -20);
      ctx.lineTo(7, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Eyes & blush
    ctx.fillStyle = '#1F2937';
    if (stage === 3) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-6, -2, 2.5, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, -2, 2.5, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-6, -2, 2.1, 0, Math.PI * 2);
      ctx.arc(6, -2, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(253, 164, 175, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-10.5, 1.5, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5, 1.5, 2.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export async function exportReceiptAsPng({
  dateDisplay,
  timeDisplay,
  todayKey,
  completedEvents,
  carriedEvents,
  totalMinutes,
  highPercent,
  lightPercent,
  buddyStage,
  buddyPrimaryColor,
  buddySecondaryColor,
  completionRate,
  vibeBadge,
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

  const completedRows = Math.max(1, completedEvents.length);
  const carriedRows = carriedEvents.length;
  const carriedSectionH = carriedRows > 0 ? 44 + carriedRows * 28 : 0;
  const cardBodyH = 455 + completedRows * 30 + carriedSectionH;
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

  const isAllClear = completionRate === 100 && completedEvents.length > 0;
  const stampX = cardX + cardW - 60;
  const stampY = bodyTop + 50;
  drawBuddyStamp(
    ctx,
    stampX,
    stampY,
    buddyStage,
    buddyPrimaryColor,
    buddySecondaryColor,
    isAllClear
  );

  // Badge pill under stamp
  ctx.save();
  ctx.font = `700 8px ${fontMono}`;
  const badgeW = Math.min(132, ctx.measureText(vibeBadge).width + 14);
  const badgeX = stampX - badgeW / 2;
  const badgeY = stampY + 24;
  roundRect(ctx, badgeX, badgeY, badgeW, 17, 8.5);
  ctx.fillStyle = isAllClear ? '#D97706' : '#1C1917';
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTruncatedText(ctx, vibeBadge, stampX, badgeY + 9, badgeW - 8);
  ctx.restore();

  // Header
  let y = bodyTop + 26;
  ctx.fillStyle = '#78716C';
  ctx.font = `600 9.5px ${fontMono}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('AMIE FLOW · DAILY TIME RECEIPT', innerX, y);

  y += 24;
  ctx.fillStyle = '#171717';
  ctx.font = `700 20px ${fontSans}`;
  ctx.fillText('오늘의 시간 영수증', innerX, y);

  y += 20;
  ctx.fillStyle = '#78716C';
  ctx.font = `500 10px ${fontMono}`;
  ctx.fillText(`${dateDisplay} · ${timeDisplay}`, innerX, y);

  y += 15;
  ctx.fillStyle = '#A8A29E';
  ctx.font = `500 9.5px ${fontMono}`;
  ctx.fillText(`BUDDY LV.${buddyStage} · ${completionRate}% CLEAR`, innerX, y);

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

  y += 16;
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
