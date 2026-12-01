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

export async function exportReceiptAsPng({
  dateDisplay,
  timeDisplay,
  todayKey,
  completedEvents,
  carriedEvents,
  totalMinutes,
  highPercent,
  lightPercent,
  auraColors,
  vibeBadge,
  soundtrackCredit,
  quote,
  spectrumSegments,
}) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 440;
  const padX = 26;
  const cardX = 20;
  const cardW = width - cardX * 2;
  const innerW = cardW - 44;
  const innerX = cardX + 22;

  const completedRows = Math.max(1, completedEvents.length);
  const carriedRows = carriedEvents.length;
  const carriedSectionH = carriedRows > 0 ? 44 + carriedRows * 28 : 0;
  const cardBodyH = 445 + completedRows * 30 + carriedSectionH;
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

  // Outer warm gallery backdrop
  ctx.fillStyle = '#F2EFE9';
  ctx.fillRect(0, 0, width, height);

  const topY = 24;
  const bodyTop = topY + toothH;
  const bodyBottom = bodyTop + cardBodyH;

  // Paper drop shadow + sawtooth silhouette
  ctx.save();
  ctx.shadowColor = 'rgba(28, 25, 23, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  ctx.beginPath();
  const toothW = 12;
  const numTeeth = Math.floor(cardW / toothW);
  const actualToothW = cardW / numTeeth;

  // Top sawtooth
  ctx.moveTo(cardX, bodyTop);
  for (let i = 0; i < numTeeth; i++) {
    const x1 = cardX + i * actualToothW + actualToothW / 2;
    const x2 = cardX + (i + 1) * actualToothW;
    ctx.lineTo(x1, topY);
    ctx.lineTo(x2, bodyTop);
  }
  ctx.lineTo(cardX + cardW, bodyBottom);
  // Bottom sawtooth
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

  // Subtle thermal paper grain dots
  ctx.save();
  ctx.fillStyle = 'rgba(28, 25, 23, 0.025)';
  for (let gx = cardX + 6; gx < cardX + cardW - 4; gx += 12) {
    for (let gy = bodyTop + 6; gy < bodyBottom - 4; gy += 12) {
      ctx.fillRect(gx, gy, 1, 1);
    }
  }
  ctx.restore();

  // Top-right Aura Gradient Stamp
  const auraCenterX = cardX + cardW - 56;
  const auraCenterY = bodyTop + 56;
  const auraR = 32;

  ctx.save();
  const grad = ctx.createRadialGradient(
    auraCenterX - 8,
    auraCenterY - 8,
    4,
    auraCenterX,
    auraCenterY,
    auraR + 4
  );
  grad.addColorStop(0, auraColors[0]);
  grad.addColorStop(0.65, auraColors[1]);
  grad.addColorStop(1, 'rgba(255, 253, 248, 0.1)');
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(auraCenterX, auraCenterY, auraR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Dashed stamp ring
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = '#57534E';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(auraCenterX, auraCenterY, auraR - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Vibe Badge pill overlapping lower half of stamp
  ctx.save();
  ctx.font = `700 8.5px ${fontMono}`;
  const badgeText = vibeBadge;
  const badgeW = ctx.measureText(badgeText).width + 14;
  const badgeX = auraCenterX - badgeW / 2;
  const badgeY = auraCenterY + 14;
  roundRect(ctx, badgeX, badgeY, badgeW, 18, 9);
  ctx.fillStyle = '#1C1917';
  ctx.fill();
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, auraCenterX, badgeY + 9.5);
  ctx.restore();

  // Header text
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
  ctx.font = `500 10.5px ${fontMono}`;
  ctx.fillText(`${dateDisplay}  ${timeDisplay}   #AF-${todayKey.replace(/-/g, '')}`, innerX, y);

  // Dashed divider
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

  y += 18;
  drawDash(y);

  // Table header
  y += 18;
  ctx.fillStyle = '#78716C';
  ctx.font = `600 9.5px ${fontMono}`;
  ctx.fillText('COMPLETED BLOCK', innerX, y);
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

  // Carried over section
  if (carriedEvents.length > 0) {
    y += 12;
    drawDash(y);
    y += 18;
    ctx.fillStyle = '#A8A29E';
    ctx.font = `600 9.5px ${fontMono}`;
    ctx.fillText('CARRIED OVER (이월 예정)', innerX, y);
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

  // TOTAL section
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
  ctx.fillText(`⚡${highPercent}%  /  🌿${lightPercent}%`, innerX + innerW, y);
  ctx.textAlign = 'left';

  // Energy balance bar
  y += 8;
  roundRect(ctx, innerX, y, innerW, 5, 2.5);
  ctx.fillStyle = '#E7E5E4';
  ctx.fill();
  if (highPercent > 0) {
    roundRect(ctx, innerX, y, (innerW * highPercent) / 100, 5, 2.5);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
  }

  y += 22;
  ctx.fillStyle = '#57534E';
  ctx.font = `500 10.5px ${fontMono}`;
  ctx.fillText('SOUNDTRACK', innerX, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1C1917';
  drawTruncatedText(ctx, soundtrackCredit, innerX + innerW, y, innerW - 95);
  ctx.textAlign = 'left';

  y += 16;
  drawDash(y);

  // Quote box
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

  // Color Spectrum Barcode (proportional widths!)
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
    // Draw crisp barcode stripes inside each proportional segment
    let sx = bx;
    let toggle = true;
    while (sx < bx + segW - 1) {
      const stripeW = toggle ? Math.min(4.5, bx + segW - sx) : Math.min(2, bx + segW - sx);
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

  // Trigger download
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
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
