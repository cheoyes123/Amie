import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Sparkles, X } from 'lucide-react';
import { AMBIENT_TRACKS, PASTEL_COLORS } from '../constants/theme';
import {
  formatDurationLabel,
  formatMinutesToTime,
  toDateKey,
} from '../utils/dateUtils';
import { exportReceiptAsPng } from '../utils/receiptCanvas';

const POETIC_QUOTES = [
  '서두르지 않아도, 나만의 리듬으로 채운 하루는 충분히 빛납니다.',
  '오늘 쌓아올린 작은 몰입의 조각들이 내일의 큰 확신이 될 거예요.',
  '에너지가 흐르는 방향에 귀 기울인 오늘, 스스로에게 다정한 마침표를 찍어요.',
  '완벽한 속도보다 나다운 밀도로 채워낸 소중한 시간의 기록입니다.',
];

function SawtoothEdge({ position = 'top' }) {
  // Crisp vector sawtooth thermal paper edge with zero subpixel seams
  const count = 30;
  const w = 360;
  const h = 10;
  const step = w / count;
  let d = '';

  if (position === 'top') {
    d = `M 0 ${h} `;
    for (let i = 0; i < count; i++) {
      d += `L ${i * step + step / 2} 0 L ${(i + 1) * step} ${h} `;
    }
    d += 'Z';
  } else {
    d = `M 0 0 `;
    for (let i = 0; i < count; i++) {
      d += `L ${i * step + step / 2} ${h} L ${(i + 1) * step} 0 `;
    }
    d += 'Z';
  }

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="w-full h-[10px] block"
      aria-hidden="true"
    >
      <path d={d} fill="#FFFDF8" />
    </svg>
  );
}

export default function TimeReceiptModal({ events, ambientStats, onClose }) {
  const todayKey = toDateKey(new Date());
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isSavingPng, setIsSavingPng] = useState(false);

  const summary = useMemo(() => {
    const todayEvents = events
      .filter((ev) => ev.date === todayKey)
      .sort((a, b) => a.startMinutes - b.startMinutes);

    const completedEvents = todayEvents.filter((ev) => ev.completed);
    const carriedEvents = todayEvents.filter((ev) => !ev.completed);

    const totalMinutes = completedEvents.reduce((acc, ev) => acc + ev.duration, 0);

    // Energy balance based on completed minutes
    let highMinutes = 0;
    let lightMinutes = 0;
    completedEvents.forEach((ev) => {
      if (ev.energyLevel === 'high') {
        highMinutes += ev.duration;
      } else {
        lightMinutes += ev.duration;
      }
    });

    const highPercent =
      totalMinutes > 0 ? Math.round((highMinutes / totalMinutes) * 100) : 0;
    const lightPercent = totalMinutes > 0 ? 100 - highPercent : 0;

    // Vibe Classification Badge
    let vibeBadge = 'BALANCED FLOW';
    if (totalMinutes === 0) {
      vibeBadge = 'QUIET CANVAS';
    } else if (highPercent >= 62) {
      vibeBadge = 'DEEP CREATOR';
    } else if (lightPercent >= 62) {
      vibeBadge = 'GENTLE RECHARGE';
    }

    // Group by category + color for proportional spectrum barcode & Aura stamp
    const categoryMap = {};
    const colorWeights = {};
    const sourceForColors =
      completedEvents.length > 0 ? completedEvents : todayEvents;

    sourceForColors.forEach((ev) => {
      const col = ev.color || 'blue';
      colorWeights[col] = (colorWeights[col] || 0) + ev.duration;
    });

    completedEvents.forEach((ev) => {
      const cat = ev.category || '일반';
      if (!categoryMap[cat]) {
        categoryMap[cat] = {
          category: cat,
          minutes: 0,
          color: ev.color || 'blue',
        };
      }
      categoryMap[cat].minutes += ev.duration;
    });

    const categories = Object.values(categoryMap).sort(
      (a, b) => b.minutes - a.minutes
    );

    const topColors = Object.entries(colorWeights)
      .sort((a, b) => b[1] - a[1])
      .map(([c]) => PASTEL_COLORS[c]?.accent || '#FB923C');

    const auraColors = [
      topColors[0] || PASTEL_COLORS.peach.accent,
      topColors[1] || PASTEL_COLORS.lavender.accent,
    ];

    // Spectrum segments strictly proportional to completed duration
    const spectrumSegments =
      categories.length > 0 && totalMinutes > 0
        ? categories.map((cat) => {
            const p = PASTEL_COLORS[cat.color] || PASTEL_COLORS.blue;
            return {
              category: cat.category,
              ratio: (cat.minutes / totalMinutes) * 100,
              accent: p.accent,
              soft: p.border,
              bg: p.bg,
            };
          })
        : [
            {
              category: '대기',
              ratio: 50,
              accent: '#D6D3CD',
              soft: '#E7E5E4',
              bg: '#F5F5F4',
            },
            {
              category: '여유',
              ratio: 50,
              accent: '#A7F3D0',
              soft: '#D1FAE5',
              bg: '#ECFDF5',
            },
          ];

    return {
      todayEvents,
      completedEvents,
      carriedEvents,
      totalMinutes,
      highPercent,
      lightPercent,
      vibeBadge,
      auraColors,
      categories,
      spectrumSegments,
    };
  }, [events, todayKey]);

  // Determine most-played ambient soundtrack credit
  const soundtrackCredit = useMemo(() => {
    const map = ambientStats?.secondsByTrack || {};
    let bestId = null;
    let bestSec = 0;
    for (const [id, sec] of Object.entries(map)) {
      if (sec > bestSec) {
        bestSec = sec;
        bestId = id;
      }
    }
    const chosenId = bestId || ambientStats?.lastTrackId || AMBIENT_TRACKS[0].id;
    const track =
      AMBIENT_TRACKS.find((t) => t.id === chosenId) || AMBIENT_TRACKS[0];

    if (bestSec >= 60) {
      return `${track.title} · ${Math.round(bestSec / 60)}m`;
    }
    if (bestSec > 0) {
      return `${track.title} · ${bestSec}s`;
    }
    return `${track.title} · Ready`;
  }, [ambientStats]);

  const now = new Date();
  const dateDisplay = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}.${String(now.getDate()).padStart(2, '0')}`;
  const timeDisplay = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
  const activeQuote = POETIC_QUOTES[quoteIdx % POETIC_QUOTES.length];

  const handleCopyReceipt = async () => {
    const lines = [
      `[AMIE FLOW · DAILY TIME RECEIPT]`,
      `DATE: ${dateDisplay} ${timeDisplay} | VIBE: ${summary.vibeBadge}`,
      `TOTAL FOCUS: ${formatDurationLabel(summary.totalMinutes)} (${summary.completedEvents.length} completed, ${summary.carriedEvents.length} carried)`,
      `ENERGY BALANCE: ⚡${summary.highPercent}% / 🌿${summary.lightPercent}%`,
      `SOUNDTRACK: ${soundtrackCredit}`,
      `---`,
      ...summary.completedEvents.map(
        (ev) =>
          `✓ ${ev.title} (${ev.energyLevel === 'high' ? '⚡' : '🌿'}) · ${formatDurationLabel(ev.duration)}`
      ),
      ...(summary.carriedEvents.length > 0
        ? [
            `---`,
            ...summary.carriedEvents.map(
              (ev) => `[이월] ${ev.title} · ${formatDurationLabel(ev.duration)}`
            ),
          ]
        : []),
      `---`,
      `"${activeQuote}"`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSavePng = async () => {
    setIsSavingPng(true);
    try {
      await exportReceiptAsPng({
        dateDisplay,
        timeDisplay,
        todayKey,
        completedEvents: summary.completedEvents,
        carriedEvents: summary.carriedEvents,
        totalMinutes: summary.totalMinutes,
        highPercent: summary.highPercent,
        lightPercent: summary.lightPercent,
        auraColors: summary.auraColors,
        vibeBadge: summary.vibeBadge,
        soundtrackCredit,
        quote: activeQuote,
        spectrumSegments: summary.spectrumSegments,
      });
    } finally {
      setIsSavingPng(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/38 backdrop-blur-[4px] flex flex-col items-center justify-center p-4 overflow-y-auto"
    >
      {/* Receipt Card Container with Top-Down Thermal Print Animation */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[404px] flex flex-col items-center"
      >
        {/* Thermal Printer Slot Accent */}
        <div className="w-[92%] h-1.5 rounded-full bg-black/35 blur-[1px] -mb-0.5 z-0" />

        <div className="w-full animate-receipt-print drop-shadow-[0_24px_54px_rgba(0,0,0,0.28)]">
          {/* Top Serrated Sawtooth Edge */}
          <SawtoothEdge position="top" />

          {/* Receipt Paper Body */}
          <div className="thermal-paper px-6 pt-3 pb-5 border-x border-[#EFECE5] text-[#1C1917] max-h-[73vh] overflow-y-auto minimal-scroll relative">
            {/* Top-Right Aura Gradient Stamp & Vibe Badge */}
            <div className="float-right ml-3 mb-2 flex flex-col items-center relative">
              <div
                style={{
                  background: `radial-gradient(circle at 32% 30%, ${summary.auraColors[0]}, ${summary.auraColors[1]} 68%, rgba(255,253,248,0.2) 100%)`,
                }}
                className="w-16 h-16 rounded-full flex items-center justify-center relative shadow-inner"
              >
                <div className="w-[54px] h-[54px] rounded-full border border-dashed border-[#44403C]/45 flex items-center justify-center">
                  <span className="font-receipt text-[8px] font-bold tracking-[0.14em] text-[#1C1917]/75">
                    AURA
                  </span>
                </div>
              </div>
              <span className="-mt-2.5 z-10 font-receipt text-[9px] font-bold tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#FFFDF8] shadow-xs whitespace-nowrap">
                {summary.vibeBadge}
              </span>
            </div>

            {/* Header */}
            <div className="pr-2">
              <p className="font-receipt text-[9.5px] font-semibold tracking-[0.2em] text-[#78716C] uppercase">
                AMIE FLOW · TIME RECEIPT
              </p>
              <h2 className="text-[19px] font-bold tracking-tight text-[#171717] mt-1">
                오늘의 시간 영수증
              </h2>
              <p className="font-receipt text-[10.5px] text-[#78716C] mt-1.5">
                {dateDisplay} · {timeDisplay}
              </p>
              <p className="font-receipt text-[10px] text-[#A8A29E] mt-0.5">
                SERIAL #AF-{todayKey.replace(/-/g, '')}
              </p>
            </div>

            <div className="clear-both my-3.5 border-t border-dashed border-[#D6D3CD]" />

            {/* Itemized Settlement Table: Completed */}
            <div>
              <div className="flex items-center justify-between font-receipt text-[9.5px] font-semibold tracking-wider text-[#78716C] mb-2">
                <span>COMPLETED BLOCKS</span>
                <span>ENERGY / TIME</span>
              </div>

              {summary.completedEvents.length === 0 ? (
                <p className="text-[11.5px] text-[#A8A29E] py-3 text-center">
                  오늘 완료 표시된 일정이 아직 없어요.
                </p>
              ) : (
                <div className="space-y-2">
                  {summary.completedEvents.map((ev) => {
                    const palette =
                      PASTEL_COLORS[ev.color] || PASTEL_COLORS.blue;
                    const energyIcon = ev.energyLevel === 'high' ? '⚡' : '🌿';
                    return (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 text-[12px]"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: palette.accent }}
                          />
                          <span className="font-medium text-[#1C1917] truncate">
                            {ev.title}
                          </span>
                        </div>
                        <span className="font-receipt text-[11px] font-semibold text-[#44403C] shrink-0 whitespace-nowrap">
                          {energyIcon} {formatDurationLabel(ev.duration)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Carried Over Incomplete Events */}
            {summary.carriedEvents.length > 0 && (
              <>
                <div className="my-3 border-t border-dashed border-[#E7E5E4]" />
                <div>
                  <div className="flex items-center justify-between font-receipt text-[9.5px] font-semibold tracking-wider text-[#A8A29E] mb-1.5">
                    <span>CARRIED OVER (이월)</span>
                    <span>SCHEDULED</span>
                  </div>
                  <div className="space-y-1.5">
                    {summary.carriedEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 text-[11.5px] text-[#78716C]"
                      >
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <span className="font-receipt text-[9.5px] px-1 py-0.2 rounded bg-[#F2EFE9] text-[#78716C] shrink-0">
                            이월
                          </span>
                          <span className="truncate">{ev.title}</span>
                        </div>
                        <span className="font-receipt text-[10.5px] text-[#A8A29E] shrink-0">
                          {formatMinutesToTime(ev.startMinutes)} ·{' '}
                          {formatDurationLabel(ev.duration)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="my-3.5 border-t border-dashed border-[#D6D3CD]" />

            {/* TOTAL Section + Energy Balance + Soundtrack Credit */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="font-receipt text-[11px] font-bold tracking-wider text-[#171717]">
                  TOTAL FOCUS TIME
                </span>
                <span className="font-receipt text-[17px] font-bold text-[#171717]">
                  {summary.totalMinutes > 0
                    ? formatDurationLabel(summary.totalMinutes)
                    : '0분'}
                </span>
              </div>

              {/* Energy Balance */}
              <div>
                <div className="flex items-center justify-between font-receipt text-[10.5px] text-[#57534E] mb-1">
                  <span>ENERGY BALANCE</span>
                  <span>
                    ⚡{summary.highPercent}% vs 🌿{summary.lightPercent}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E7E5E4] overflow-hidden flex">
                  {summary.highPercent > 0 && (
                    <div
                      style={{ width: `${summary.highPercent}%` }}
                      className="h-full bg-[#F59E0B]"
                    />
                  )}
                  {summary.lightPercent > 0 && (
                    <div
                      style={{ width: `${summary.lightPercent}%` }}
                      className="h-full bg-[#34D399]"
                    />
                  )}
                </div>
              </div>

              {/* Soundtrack Credit */}
              <div className="flex items-center justify-between font-receipt text-[10.5px] pt-0.5">
                <span className="text-[#57534E]">SOUNDTRACK</span>
                <span className="font-semibold text-[#1C1917] truncate max-w-[205px]">
                  ♪ {soundtrackCredit}
                </span>
              </div>
            </div>

            <div className="my-3.5 border-t border-dashed border-[#D6D3CD]" />

            {/* Emotional Reflection Quote */}
            <div className="rounded-xl bg-[#F6F3EC] border border-[#EAE5DC] p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#78716C]">
                  <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                  오늘의 감성 한 줄
                </span>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => i + 1)}
                  title="다른 문장 보기"
                  className="p-1 rounded-md text-[#A8A29E] hover:text-[#171717] hover:bg-white spring-transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[12px] text-[#292524] leading-relaxed font-medium">
                “{activeQuote}”
              </p>
            </div>

            {/* Proportional Color Spectrum Barcode */}
            <div className="mt-4 pt-1">
              <div className="flex items-center justify-between font-receipt text-[9px] font-semibold tracking-wider text-[#78716C] mb-1.5">
                <span>COLOR SPECTRUM BARCODE</span>
                <span>PROPORTIONAL RATIO</span>
              </div>

              <div className="h-10 w-full flex items-stretch overflow-hidden rounded-sm">
                {summary.spectrumSegments.map((seg, idx) => (
                  <div
                    key={`${seg.category}-${idx}`}
                    style={{ width: `${seg.ratio}%` }}
                    title={`#${seg.category} (${Math.round(seg.ratio)}%)`}
                    className="h-full flex items-stretch gap-[1.5px] pr-[2px] last:pr-0"
                  >
                    {/* Proportional internal barcode density lines */}
                    <div
                      className="flex-[2.2] h-full"
                      style={{ backgroundColor: seg.accent }}
                    />
                    <div
                      className="flex-[1] h-full"
                      style={{ backgroundColor: seg.soft }}
                    />
                    <div
                      className="flex-[2.8] h-full"
                      style={{ backgroundColor: seg.accent }}
                    />
                    <div
                      className="flex-[0.8] h-full"
                      style={{ backgroundColor: seg.soft }}
                    />
                  </div>
                ))}
              </div>

              {/* Category Legend */}
              {summary.categories.length > 0 && (
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {summary.categories.map((cat) => {
                    const palette =
                      PASTEL_COLORS[cat.color] || PASTEL_COLORS.blue;
                    const pct = Math.round(
                      (cat.minutes / summary.totalMinutes) * 100
                    );
                    return (
                      <span
                        key={cat.category}
                        className="font-receipt inline-flex items-center gap-1 text-[9.5px] text-[#57534E]"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: palette.accent }}
                        />
                        #{cat.category} {pct}%
                      </span>
                    );
                  })}
                </div>
              )}

              <p className="mt-2 text-center font-receipt text-[9px] tracking-[0.22em] text-[#A8A29E]">
                AMIE-FLOW · {todayKey.replace(/-/g, '')} ·{' '}
                {summary.totalMinutes}MIN
              </p>
            </div>
          </div>

          {/* Bottom Serrated Sawtooth Edge */}
          <SawtoothEdge position="bottom" />
        </div>

        {/* Outside Modal Actions: Save PNG + Copy + Close */}
        <div className="mt-4 w-full flex items-center gap-2 animate-pop-in">
          <button
            type="button"
            onClick={handleSavePng}
            disabled={isSavingPng}
            className="flex-1 h-10 rounded-xl bg-white hover:bg-[#FAF7F0] active:scale-[0.98] text-[#171717] text-[12.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(0,0,0,0.22)] spring-transition cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4 text-[#171717]" />
            {isSavingPng ? '이미지 생성 중...' : '이미지로 소장하기 (Save PNG)'}
          </button>

          <button
            type="button"
            onClick={handleCopyReceipt}
            title="텍스트 복사"
            className="h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[12px] font-medium flex items-center gap-1.5 border border-white/20 spring-transition cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#6EE7B7]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            title="닫기"
            className="h-10 w-10 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center border border-white/20 spring-transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
