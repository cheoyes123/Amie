import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { PASTEL_COLORS } from '../constants/theme';
import { formatDurationLabel, toDateKey } from '../utils/dateUtils';

const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// Compute deterministic organic star sky coordinates for days 1..daysInMonth
function getStarCoordinate(day, daysInMonth) {
  const progress = (day - 1) / Math.max(1, daysInMonth - 1);
  const x = 62 + progress * 876;
  // Gentle multi-harmonic wave so consecutive days form graceful constellations
  const y =
    102 +
    Math.sin(day * 0.85) * 34 +
    Math.cos(day * 0.42) * 18 -
    (day % 3 === 0 ? 10 : 0);
  return {
    x: Math.round(x * 10) / 10,
    y: Math.max(38, Math.min(168, Math.round(y * 10) / 10)),
  };
}

export default function MonthlyTerrariumView({
  events,
  viewMode,
  onChangeViewMode,
  onOpenReceiptForDate,
  onResetDemo,
}) {
  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [hoveredDayKey, setHoveredDayKey] = useState(null);

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const todayKey = toDateKey(new Date());
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  // Check if the day immediately before the 1st of this month (e.g. Nov 30) was 100% completed
  const prevMonthLastDate = new Date(year, month, 0);
  const prevMonthLastKey = toDateKey(prevMonthLastDate);

  const { dayDataList, calendarGridCells, summary, streakLines, prevDayLinked } =
    useMemo(() => {
      const monthEvents = events.filter((ev) => ev.date.startsWith(monthPrefix));
      const eventsByDay = new Map();
      for (const ev of monthEvents) {
        if (!eventsByDay.has(ev.date)) eventsByDay.set(ev.date, []);
        eventsByDay.get(ev.date).push(ev);
      }

      // Check previous month's last day completion for cross-month streak linking on Day 1
      const prevLastEvents = events.filter((ev) => ev.date === prevMonthLastKey);
      const prevLastAllClear =
        prevLastEvents.length > 0 &&
        prevLastEvents.every((ev) => ev.completed);

      const days = [];
      let totalStars = 0;
      let currentStreak = 0;
      let longestStreak = 0;
      let totalCompletedMinutes = 0;
      const categoryMinutes = {};

      for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(year, month, day);
        const dateKey = toDateKey(dateObj);
        const weekday = KOREAN_WEEKDAYS[dateObj.getDay()];
        const dayEvents = (eventsByDay.get(dateKey) || []).sort(
          (a, b) => a.startMinutes - b.startMinutes
        );
        const completedEvents = dayEvents.filter((ev) => ev.completed);
        const totalCount = dayEvents.length;
        const completedCount = completedEvents.length;
        const isAllClear = totalCount > 0 && completedCount === totalCount;
        const isPartial = completedCount > 0 && !isAllClear;
        const rate =
          totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        const dayMinutes = completedEvents.reduce(
          (acc, ev) => acc + ev.duration,
          0
        );

        if (isAllClear) {
          totalStars += 1;
          currentStreak += 1;
          if (currentStreak > longestStreak) longestStreak = currentStreak;
        } else {
          currentStreak = 0;
        }

        totalCompletedMinutes += dayMinutes;

        completedEvents.forEach((ev) => {
          const cat = ev.category || '일반';
          if (!categoryMinutes[cat]) {
            categoryMinutes[cat] = {
              category: cat,
              minutes: 0,
              color: ev.color || 'blue',
            };
          }
          categoryMinutes[cat].minutes += ev.duration;
        });

        const coords = getStarCoordinate(day, daysInMonth);
        const primaryPalette =
          PASTEL_COLORS[completedEvents[0]?.color || dayEvents[0]?.color || 'lemon'] ||
          PASTEL_COLORS.lemon;

        days.push({
          day,
          dateKey,
          weekday,
          isToday: dateKey === todayKey,
          dayEvents,
          completedEvents,
          totalCount,
          completedCount,
          isAllClear,
          isPartial,
          rate,
          dayMinutes,
          coords,
          primaryAccent: primaryPalette.accent,
        });
      }

      // Build streak connection lines between consecutive 100% days
      const lines = [];
      for (let i = 1; i < days.length; i++) {
        if (days[i - 1].isAllClear && days[i].isAllClear) {
          lines.push({
            id: `line-${days[i - 1].day}-${days[i].day}`,
            x1: days[i - 1].coords.x,
            y1: days[i - 1].coords.y,
            x2: days[i].coords.x,
            y2: days[i].coords.y,
          });
        }
      }

      const prevLinked = Boolean(prevLastAllClear && days[0]?.isAllClear);

      // Build Sun-Sat calendar grid cells (leading blanks + 1..daysInMonth + trailing blanks)
      const grid = [];
      for (let i = 0; i < firstWeekday; i++) {
        grid.push({ type: 'empty', id: `lead-${i}` });
      }
      days.forEach((d) => {
        grid.push({ type: 'day', id: d.dateKey, ...d });
      });
      while (grid.length % 7 !== 0) {
        grid.push({ type: 'empty', id: `trail-${grid.length}` });
      }

      // Color spectrum segments
      const categories = Object.values(categoryMinutes).sort(
        (a, b) => b.minutes - a.minutes
      );
      const spectrumSegments =
        totalCompletedMinutes > 0
          ? categories.map((c) => {
              const p = PASTEL_COLORS[c.color] || PASTEL_COLORS.blue;
              return {
                category: c.category,
                minutes: c.minutes,
                pct: Math.round((c.minutes / totalCompletedMinutes) * 100),
                accent: p.accent,
                soft: p.border,
              };
            })
          : [];

      return {
        dayDataList: days,
        calendarGridCells: grid,
        streakLines: lines,
        prevDayLinked: prevLinked,
        summary: {
          totalStars,
          longestStreak,
          totalCompletedMinutes,
          totalHours: (totalCompletedMinutes / 60).toFixed(1),
          spectrumSegments,
        },
      };
    }, [
      events,
      monthPrefix,
      daysInMonth,
      year,
      month,
      todayKey,
      firstWeekday,
      prevMonthLastKey,
    ]);

  const hoveredDay = hoveredDayKey
    ? dayDataList.find((d) => d.dateKey === hoveredDayKey)
    : null;

  const handleShiftMonth = (delta) => {
    setMonthCursor(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
  };

  const handleGoCurrentMonth = () => {
    const d = new Date();
    setMonthCursor(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <div className="flex-1 h-full bg-[#FAFAFA] flex flex-col overflow-hidden select-none">
      {/* Top Unified Header */}
      <header className="h-[60px] shrink-0 px-6 bg-white border-b border-[#EAEAEA] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#171717] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-[17px] font-semibold tracking-tight text-[#171717] tabular-nums">
            {year}년 {month + 1}월
          </h2>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => handleShiftMonth(-1)}
              className="w-7 h-7 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 flex items-center justify-center text-[#52525B] spring-transition cursor-pointer"
              title="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleGoCurrentMonth}
              className="h-7 px-2.5 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 text-[12px] font-medium text-[#171717] spring-transition cursor-pointer"
            >
              이번 달
            </button>
            <button
              type="button"
              onClick={() => handleShiftMonth(1)}
              className="w-7 h-7 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 flex items-center justify-center text-[#52525B] spring-transition cursor-pointer"
              title="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Segmented Control: 일간 | 주간 | 월간 */}
          <div className="p-0.5 rounded-lg bg-[#F4F4F5] border border-[#EAEAEA] flex items-center">
            <button
              type="button"
              onClick={() => onChangeViewMode('day')}
              className={`h-7 px-3 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
                viewMode === 'day'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#71717A] hover:text-[#171717]'
              }`}
            >
              일간
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('week')}
              className={`h-7 px-3 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#71717A] hover:text-[#171717]'
              }`}
            >
              주간
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('month')}
              className={`h-7 px-3 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#71717A] hover:text-[#171717]'
              }`}
            >
              월간
            </button>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            title="샘플 데이터 초기화"
            className="w-8 h-8 rounded-lg border border-transparent hover:border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#A1A1AA] hover:text-[#52525B] flex items-center justify-center spring-transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Scrollable 2-Tier Canvas */}
      <div className="flex-1 overflow-y-auto minimal-scroll px-6 py-5">
        <div className="max-w-[1160px] mx-auto space-y-5">
          {/* [2] Top Art Banner: Terrarium & Night Sky Constellation Map */}
          <section className="rounded-3xl border border-[#EAEAEA] overflow-hidden relative shadow-[0_18px_45px_rgba(15,23,42,0.16)] bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#312E81]">
            {/* Top-Left HUD Summary Badges + Monthly Color Spectrum Barcode */}
            <div className="absolute top-4 left-5 z-20 flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/18 text-white flex items-center gap-1.5 text-[12px] font-semibold tabular-nums shadow-xs">
                <Star className="w-3.5 h-3.5 text-[#FEF08A] fill-[#FEF08A]" />
                <span>{summary.totalStars} Stars</span>
              </div>

              <div className="px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/18 text-white flex items-center gap-1.5 text-[12px] font-semibold tabular-nums shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                <span>{summary.longestStreak}-Day Streak ✨</span>
              </div>

              <div className="px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/18 text-white/90 hidden sm:flex items-center gap-2 text-[11px] font-medium">
                <span className="tabular-nums">{summary.totalHours}h 집중</span>
                {summary.spectrumSegments.length > 0 && (
                  <div className="w-24 h-2.5 rounded-full overflow-hidden flex gap-[1px] bg-white/10 p-[1px]">
                    {summary.spectrumSegments.map((seg) => (
                      <div
                        key={seg.category}
                        style={{
                          width: `${(seg.minutes / summary.totalCompletedMinutes) * 100}%`,
                          backgroundColor: seg.accent,
                        }}
                        title={`#${seg.category} ${seg.pct}%`}
                        className="h-full rounded-full"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Top-Right Hover Inspector Pill */}
            <div className="absolute top-4 right-5 z-20">
              {hoveredDay ? (
                <div className="px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-[11.5px] flex items-center gap-2 animate-pop-in tabular-nums">
                  <span className="font-semibold text-[#FEF08A]">
                    {month + 1}/{hoveredDay.day} ({hoveredDay.weekday})
                  </span>
                  <span>
                    {hoveredDay.completedCount}/{hoveredDay.totalCount} 완료 (
                    {hoveredDay.rate}%)
                  </span>
                  {hoveredDay.dayMinutes > 0 && (
                    <span className="text-white/75">
                      · {formatDurationLabel(hoveredDay.dayMinutes)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/80 text-[11px]">
                  별을 클릭하면 그날의 타임 영수증이 열려요
                </div>
              )}
            </div>

            {/* Constellation & Terrarium SVG Artwork */}
            <svg
              viewBox="0 0 1000 280"
              className="w-full h-[240px] sm:h-[268px] block"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="constSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F172A" />
                  <stop offset="52%" stopColor="#1E1B4B" />
                  <stop offset="85%" stopColor="#3B256B" />
                  <stop offset="100%" stopColor="#581C87" stopOpacity="0.6" />
                </linearGradient>

                <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.78" />
                  <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="terraGlow" cx="50%" cy="55%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="glassTint" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              <rect width="1000" height="280" fill="url(#constSky)" />

              {/* Background ambient dust stars */}
              {[
                [42, 65, 1.1],
                [135, 38, 1.2],
                [255, 140, 1],
                [380, 42, 1.1],
                [495, 152, 1.2],
                [610, 36, 1],
                [740, 148, 1.1],
                [885, 58, 1.3],
                [958, 128, 1.1],
              ].map(([cx, cy, r], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="#E0E7FF"
                  opacity="0.4"
                />
              ))}

              {/* Crescent Moon on Right Horizon Sky */}
              <g opacity="0.92">
                <path
                  d="M916 56 A19 19 0 1 0 940 83 A15 15 0 1 1 916 56 Z"
                  fill="#FEF08A"
                />
              </g>

              {/* Cross-month yesterday anchor line (if 1st of month is 100% and prev month's last day was 100%) */}
              {prevDayLinked && dayDataList[0] && (
                <g>
                  <line
                    x1={16}
                    y1={dayDataList[0].coords.y + 8}
                    x2={dayDataList[0].coords.x}
                    y2={dayDataList[0].coords.y}
                    stroke="#FEF08A"
                    strokeWidth="4.5"
                    strokeOpacity="0.22"
                    strokeLinecap="round"
                  />
                  <line
                    x1={16}
                    y1={dayDataList[0].coords.y + 8}
                    x2={dayDataList[0].coords.x}
                    y2={dayDataList[0].coords.y}
                    stroke="#FEF9C3"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    strokeOpacity="0.85"
                    strokeLinecap="round"
                  />
                  <circle cx={16} cy={dayDataList[0].coords.y + 8} r="3" fill="#FEF08A" opacity="0.7" />
                </g>
              )}

              {/* Consecutive Streak Constellation Lines */}
              {streakLines.map((ln) => (
                <g key={ln.id}>
                  {/* Outer warm glow */}
                  <line
                    x1={ln.x1}
                    y1={ln.y1}
                    x2={ln.x2}
                    y2={ln.y2}
                    stroke="#FEF08A"
                    strokeWidth="5.5"
                    strokeOpacity="0.24"
                    strokeLinecap="round"
                  />
                  {/* Crisp inner starlight beam */}
                  <line
                    x1={ln.x1}
                    y1={ln.y1}
                    x2={ln.x2}
                    y2={ln.y2}
                    stroke="#FEF9C3"
                    strokeWidth="1.7"
                    strokeOpacity="0.9"
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Pastel Rolling Hills & Botanical Silhouette Horizon */}
              <path
                d="M0 240 Q180 198 370 228 T740 218 T1000 232 L1000 280 L0 280 Z"
                fill="#2E1065"
                opacity="0.72"
              />
              <path
                d="M0 250 Q140 222 300 246 T640 236 T1000 248 L1000 280 L0 280 Z"
                fill="#A7F3D0"
                opacity="0.22"
              />
              <path
                d="M0 260 Q210 238 440 258 T860 245 T1000 258 L1000 280 L0 280 Z"
                fill="#DCFCE7"
                opacity="0.26"
              />

              {/* Left Botanical Monstera & Wildflowers */}
              <g opacity="0.9">
                <path
                  d="M68 265 C55 240 62 216 76 218 C82 230 78 250 70 265 Z"
                  fill="#86EFAC"
                  opacity="0.75"
                />
                <path
                  d="M72 265 C76 236 96 220 106 230 C104 245 88 258 72 265 Z"
                  fill="#4ADE80"
                  opacity="0.7"
                />
                <circle cx="132" cy="248" r="3" fill="#FFEDD5" />
                <circle cx="145" cy="254" r="2.5" fill="#F3E8FF" />
                <line x1="132" y1="251" x2="132" y2="266" stroke="#86EFAC" strokeWidth="1.2" />
                <line x1="145" y1="256.5" x2="145" y2="268" stroke="#86EFAC" strokeWidth="1.2" />
              </g>

              {/* Cute Glass Terrarium Jar Garden on Right-Center Hill */}
              <g transform="translate(760, 178)">
                <circle cx="52" cy="54" r="48" fill="url(#terraGlow)" />

                {/* Terrarium glass body */}
                <path
                  d="M22 34 C14 48 12 72 18 84 C23 92 81 92 86 84 C92 72 90 48 82 34 L72 20 L32 20 Z"
                  fill="url(#glassTint)"
                  stroke="#E0F2FE"
                  strokeOpacity="0.6"
                  strokeWidth="1.6"
                />

                {/* Layered pastel soil, pebbles & moss */}
                <path
                  d="M19 78 Q52 72 85 78 C84 87 76 89 52 89 C28 89 20 87 19 78 Z"
                  fill="#D6B48C"
                  opacity="0.9"
                />
                <path
                  d="M20 74 Q52 67 84 74 Q66 79 52 76 Q36 79 20 74 Z"
                  fill="#86EFAC"
                />

                {/* Mini succulent & fern inside glass jar */}
                <rect
                  x="36"
                  y="52"
                  width="10"
                  height="22"
                  rx="5"
                  fill="#4ADE80"
                  stroke="#166534"
                  strokeWidth="1"
                />
                <circle cx="41" cy="50" r="2.5" fill="#FDA4AF" />

                <path
                  d="M58 73 C54 57 60 44 68 46 C72 55 66 66 58 73 Z"
                  fill="#BBF7D0"
                  stroke="#166534"
                  strokeWidth="0.9"
                />
                <path
                  d="M56 73 C48 61 48 48 56 48 C60 56 59 66 56 73 Z"
                  fill="#86EFAC"
                  stroke="#166534"
                  strokeWidth="0.9"
                />

                {/* Tiny glowing fireflies inside terrarium */}
                <circle cx="32" cy="44" r="1.6" fill="#FEF08A" className="animate-star-twinkle" />
                <circle cx="69" cy="39" r="1.4" fill="#FEF9C3" className="animate-star-twinkle-delay" />

                {/* Cork stopper lid */}
                <rect
                  x="34"
                  y="12"
                  width="36"
                  height="9"
                  rx="3"
                  fill="#DFBE97"
                  stroke="#78350F"
                  strokeWidth="1.2"
                />
                {/* Glass highlight reflection */}
                <path
                  d="M28 36 C23 48 22 62 24 70"
                  stroke="#FFFFFF"
                  strokeOpacity="0.55"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>

              {/* Month Date Star Nodes (1..daysInMonth) */}
              {dayDataList.map((d) => {
                const { x, y } = d.coords;
                const isClickable = d.totalCount > 0 || d.isToday;
                const isHov = hoveredDayKey === d.dateKey;

                return (
                  <g
                    key={d.dateKey}
                    onMouseEnter={() => setHoveredDayKey(d.dateKey)}
                    onMouseLeave={() => setHoveredDayKey(null)}
                    onClick={() => {
                      if (isClickable) onOpenReceiptForDate(d.dateKey);
                    }}
                    className={isClickable ? 'cursor-pointer' : 'cursor-default'}
                  >
                    {/* Invisible generous hover hit area */}
                    <circle cx={x} cy={y} r="14" fill="transparent" />

                    {/* Today pulsing halo */}
                    {d.isToday && (
                      <circle
                        cx={x}
                        cy={y}
                        r="13"
                        fill="none"
                        stroke="#FF5A5F"
                        strokeWidth="1.4"
                        strokeDasharray="3 2"
                        opacity="0.85"
                      />
                    )}

                    {d.isAllClear ? (
                      /* 100% All-Clear: Glowing Golden/Pastel Star */
                      <g
                        transform={`translate(${x}, ${y}) scale(${
                          isHov ? 1.28 : 1
                        })`}
                        style={{ transition: 'transform 200ms ease' }}
                      >
                        <circle cx="0" cy="0" r="15" fill="url(#starHalo)" />
                        <path
                          d="M0 -8.5 L2.2 -2.2 L8.5 0 L2.2 2.2 L0 8.5 L-2.2 2.2 L-8.5 0 L-2.2 -2.2 Z"
                          fill="#FEF08A"
                          stroke="#FACC15"
                          strokeWidth="0.9"
                        />
                        <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" />
                      </g>
                    ) : d.isPartial ? (
                      /* 1-99% Partial: Soft Pastel Starlight Dot */
                      <g
                        transform={`translate(${x}, ${y}) scale(${
                          isHov ? 1.3 : 1
                        })`}
                        style={{ transition: 'transform 200ms ease' }}
                      >
                        <circle
                          cx="0"
                          cy="0"
                          r="7"
                          fill={d.primaryAccent}
                          opacity="0.25"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="3.4"
                          fill={d.primaryAccent}
                          stroke="#FFFFFF"
                          strokeWidth="0.8"
                        />
                      </g>
                    ) : (
                      /* Unstarted Day: Subtle Guide Dot */
                      <circle
                        cx={x}
                        cy={y}
                        r={d.isToday ? 3.2 : 1.7}
                        fill={d.isToday ? '#FF5A5F' : '#C7D2FE'}
                        opacity={d.isToday ? 0.95 : 0.32}
                      />
                    )}

                    {/* Subtle Day Label for Today or Hovered Star */}
                    {(d.isToday || isHov) && (
                      <text
                        x={x}
                        y={y + 18}
                        textAnchor="middle"
                        fill={d.isToday ? '#FDA4AF' : '#FEF9C3'}
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {d.isToday ? `TODAY ${d.day}` : `${d.day}일`}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </section>

          {/* [3] Bottom Area: Clean Monthly Schedule Calendar Grid (Sun-Sat) */}
          <section className="rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)] overflow-hidden">
            {/* Sun-Sat Weekday Header */}
            <div className="grid grid-cols-7 border-b border-[#EAEAEA] bg-[#FAFAFA]">
              {KOREAN_WEEKDAYS.map((wd, idx) => (
                <div
                  key={wd}
                  className={`py-2.5 text-center text-[11.5px] font-semibold border-r border-[#F0F0F0] last:border-r-0 ${
                    idx === 0
                      ? 'text-[#EF4444]/80'
                      : idx === 6
                      ? 'text-[#3B82F6]/80'
                      : 'text-[#71717A]'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Monthly Cells Grid */}
            <div className="grid grid-cols-7">
              {calendarGridCells.map((cell, idx) => {
                if (cell.type === 'empty') {
                  return (
                    <div
                      key={cell.id}
                      className="min-h-[112px] bg-[#FAFAFA]/55 border-r border-b border-[#F1F1F1] last:border-r-0"
                    />
                  );
                }

                const hasRecords = cell.totalCount > 0;
                const visibleEvents = cell.dayEvents.slice(0, 3);
                const overflowCount = Math.max(0, cell.dayEvents.length - 3);
                const colIdx = idx % 7;

                return (
                  <div
                    key={cell.id}
                    onClick={() => {
                      if (hasRecords || cell.isToday) {
                        onOpenReceiptForDate(cell.dateKey);
                      }
                    }}
                    className={`min-h-[114px] p-2 border-r border-b border-[#EFEFEF] flex flex-col justify-between spring-transition ${
                      colIdx === 6 ? 'border-r-0' : ''
                    } ${
                      hasRecords || cell.isToday
                        ? 'cursor-pointer hover:bg-[#FAFAFA]'
                        : 'bg-white'
                    } ${
                      cell.isToday
                        ? 'ring-2 ring-inset ring-[#FF5A5F]/85 bg-[#FFFDFD]'
                        : ''
                    }`}
                  >
                    {/* Cell Top Row: Date Number + Completion Star / Dot */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1">
                        <span
                          className={`tabular-nums text-[12px] font-semibold leading-none ${
                            cell.isToday
                              ? 'px-1.5 py-0.5 rounded-md bg-[#FF5A5F] text-white'
                              : colIdx === 0
                              ? 'text-[#EF4444]/85'
                              : colIdx === 6
                              ? 'text-[#3B82F6]/85'
                              : 'text-[#171717]'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {cell.isToday && (
                          <span className="text-[9.5px] font-bold text-[#FF5A5F] tracking-tight">
                            TODAY
                          </span>
                        )}
                      </div>

                      {cell.isAllClear ? (
                        <span
                          title="100% 올클리어"
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FEF9C3] border border-[#FEF08A]"
                        >
                          <Star className="w-2.5 h-2.5 text-[#CA8A04] fill-[#FACC15]" />
                        </span>
                      ) : cell.isPartial ? (
                        <span
                          title={`일부 완료 (${cell.rate}%)`}
                          style={{ backgroundColor: cell.primaryAccent }}
                          className="w-2 h-2 rounded-full"
                        />
                      ) : null}
                    </div>

                    {/* Mini Pastel Event Pills (max 3) */}
                    <div className="flex-1 space-y-1">
                      {visibleEvents.map((ev) => {
                        const palette =
                          PASTEL_COLORS[ev.color] || PASTEL_COLORS.blue;
                        return (
                          <div
                            key={ev.id}
                            style={{
                              backgroundColor: palette.bg,
                              borderColor: palette.border,
                              color: palette.text,
                            }}
                            className={`rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium flex items-center gap-1 truncate ${
                              ev.completed ? 'opacity-85' : ''
                            }`}
                          >
                            {ev.completed && (
                              <Check className="w-2.5 h-2.5 shrink-0 stroke-[2.8]" />
                            )}
                            <span
                              className={`truncate ${
                                ev.completed ? 'line-through opacity-80' : ''
                              }`}
                            >
                              {ev.title}
                            </span>
                          </div>
                        );
                      })}

                      {overflowCount > 0 && (
                        <p className="tabular-nums text-[10px] font-medium text-[#8E8E93] pl-1">
                          +{overflowCount}개 더보기
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
