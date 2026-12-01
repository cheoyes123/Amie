import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { PASTEL_COLORS } from '../constants/theme';
import { formatDurationLabel, toDateKey } from '../utils/dateUtils';
import LofiRoomSvg from './LofiRoomSvg';

const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function MonthlyApartmentView({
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
  const todayKey = toDateKey(new Date());

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  // Compute per-day stats & monthly aggregate dashboard metrics
  const { dayCells, stats } = useMemo(() => {
    const monthEvents = events.filter((ev) => ev.date.startsWith(monthPrefix));
    const eventsByDay = new Map();

    for (const ev of monthEvents) {
      if (!eventsByDay.has(ev.date)) eventsByDay.set(ev.date, []);
      eventsByDay.get(ev.date).push(ev);
    }

    const cells = [];
    let roomsLit = 0;
    let partialRooms = 0;
    let totalCompletedMinutes = 0;
    const categoryMinutes = {};
    const weekdayTotals = Array.from({ length: 7 }, () => ({
      sumRate: 0,
      days: 0,
    }));

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dateKey = toDateKey(dateObj);
      const weekdayIdx = dateObj.getDay();
      const dayEvents = (eventsByDay.get(dateKey) || []).sort(
        (a, b) => a.startMinutes - b.startMinutes
      );
      const completedEvents = dayEvents.filter((ev) => ev.completed);
      const totalCount = dayEvents.length;
      const completedCount = completedEvents.length;
      const isAllClear = totalCount > 0 && completedCount === totalCount;
      const rate =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
      const dayMinutes = completedEvents.reduce(
        (acc, ev) => acc + ev.duration,
        0
      );

      if (isAllClear) roomsLit += 1;
      else if (completedCount > 0) partialRooms += 1;

      totalCompletedMinutes += dayMinutes;

      if (totalCount > 0) {
        weekdayTotals[weekdayIdx].sumRate += rate;
        weekdayTotals[weekdayIdx].days += 1;
      }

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

      const primaryEvent = completedEvents[0] || dayEvents[0] || null;

      cells.push({
        day,
        dateKey,
        weekday: KOREAN_WEEKDAYS[weekdayIdx],
        isToday: dateKey === todayKey,
        dayEvents,
        completedEvents,
        totalCount,
        completedCount,
        isAllClear,
        rate,
        dayMinutes,
        rugColor: completedEvents[0]?.color || 'blue',
        secondaryColor:
          completedEvents[1]?.color || completedEvents[0]?.color || 'peach',
        primaryTitle: primaryEvent?.title || '',
      });
    }

    // Monthly Color Aura segments
    const categories = Object.values(categoryMinutes).sort(
      (a, b) => b.minutes - a.minutes
    );
    const auraSegments =
      totalCompletedMinutes > 0
        ? categories.map((c) => {
            const p = PASTEL_COLORS[c.color] || PASTEL_COLORS.blue;
            return {
              category: c.category,
              minutes: c.minutes,
              pct: Math.round((c.minutes / totalCompletedMinutes) * 100),
              accent: p.accent,
              bg: p.bg,
              text: p.text,
            };
          })
        : [];

    // Best weekday
    let bestDayIdx = -1;
    let bestAvg = -1;
    weekdayTotals.forEach((wt, idx) => {
      if (wt.days > 0) {
        const avg = wt.sumRate / wt.days;
        if (avg > bestAvg) {
          bestAvg = avg;
          bestDayIdx = idx;
        }
      }
    });

    const totalHours = (totalCompletedMinutes / 60).toFixed(1);

    return {
      dayCells: cells,
      stats: {
        roomsLit,
        partialRooms,
        daysInMonth,
        totalCompletedMinutes,
        totalHours,
        auraSegments,
        bestDayLabel:
          bestDayIdx >= 0 ? `${KOREAN_WEEKDAYS[bestDayIdx]}요일` : '—',
        bestDayAvg: bestDayIdx >= 0 ? Math.round(bestAvg) : 0,
      },
    };
  }, [events, monthPrefix, daysInMonth, year, month, todayKey]);

  const handleShiftMonth = (delta) => {
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const handleGoCurrentMonth = () => {
    const d = new Date();
    setMonthCursor(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <div className="flex-1 h-full bg-[#FAFAFA] flex flex-col overflow-hidden select-none">
      {/* Unified Top Header */}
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
          {/* View Switcher: 일간 | 주간 | 월간 아카이브 */}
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
              월간 아카이브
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

      {/* Scrollable Main Gallery Canvas */}
      <div className="flex-1 overflow-y-auto minimal-scroll px-6 py-5">
        <div className="max-w-[1140px] mx-auto space-y-5">
          {/* [2] Monthly Rhythm Summary Dashboard Banner (3 Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Card 1: Rooms Lit */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#52525B] flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-[#F59E0B]" />
                  불을 밝힌 방 (Rooms Lit)
                </span>
                <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#FEF9C3] text-[#854D0E] border border-[#FEF08A]">
                  100% 완등
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="tabular-nums text-[24px] font-bold tracking-tight text-[#171717]">
                  {stats.roomsLit}
                </span>
                <span className="tabular-nums text-[13px] font-medium text-[#71717A]">
                  / {stats.daysInMonth} Rooms Lit ✨
                </span>
              </div>
              <p className="text-[11px] text-[#8E8E93] mt-1 tabular-nums">
                은은하게 불이 켜진 진행 방 {stats.partialRooms}곳 포함
              </p>
            </div>

            {/* Card 2: Monthly Color Aura */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#52525B] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
                  이달의 컬러 스펙트럼 오라
                </span>
                <span className="text-[10.5px] font-mono text-[#A1A1AA]">
                  COLOR AURA
                </span>
              </div>

              <div className="my-2.5">
                <div className="h-3.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden flex gap-0.5 p-0.5">
                  {stats.auraSegments.length === 0 ? (
                    <div className="h-full w-full rounded-full bg-[#E4E4E7]" />
                  ) : (
                    stats.auraSegments.map((seg) => (
                      <div
                        key={seg.category}
                        style={{
                          width: `${(seg.minutes / stats.totalCompletedMinutes) * 100}%`,
                          backgroundColor: seg.accent,
                        }}
                        title={`#${seg.category} (${seg.pct}%)`}
                        className="h-full rounded-full spring-transition"
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {stats.auraSegments.length === 0 ? (
                  <span className="text-[11px] text-[#A1A1AA]">
                    완료된 일정이 기록되면 이달의 컬러가 채워집니다
                  </span>
                ) : (
                  stats.auraSegments.slice(0, 4).map((seg) => (
                    <span
                      key={seg.category}
                      className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#52525B] tabular-nums"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: seg.accent }}
                      />
                      #{seg.category} {seg.pct}%
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Card 3: Total Focus Hours & Best Day */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#52525B] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                  누적 집중 시간 &amp; 베스트 데이
                </span>
                <Trophy className="w-3.5 h-3.5 text-[#FACC15]" />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <div>
                  <span className="tabular-nums text-[24px] font-bold tracking-tight text-[#171717]">
                    {stats.totalHours}
                  </span>
                  <span className="text-[13px] font-medium text-[#71717A] ml-1">
                    hrs
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10.5px] text-[#8E8E93] block">
                    베스트 요일
                  </span>
                  <span className="tabular-nums text-[12.5px] font-semibold text-[#171717]">
                    {stats.bestDayLabel}
                    {stats.bestDayAvg > 0 ? ` · ${stats.bestDayAvg}%` : ''}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#8E8E93] mt-1">
                창문을 클릭하면 그날의 타임 영수증을 다시 볼 수 있어요
              </p>
            </div>
          </div>

          {/* [3] Monthly Cozy Pastel Apartment Building under Twilight Sky */}
          <section className="rounded-3xl border border-[#EAEAEA] bg-gradient-to-b from-[#1E1B4B] via-[#312E81] to-[#4338CA] p-5 sm:p-7 pb-0 relative overflow-hidden shadow-[0_20px_50px_rgba(30,27,75,0.18)]">
            {/* Twinkling Night Sky Stars & Crescent Moon */}
            <div className="absolute inset-0 pointer-events-none">
              <svg
                className="w-full h-56 opacity-90"
                viewBox="0 0 1000 220"
                preserveAspectRatio="none"
              >
                {/* Crescent Moon */}
                <path
                  d="M895 44 A22 22 0 1 0 920 75 A17 17 0 1 1 895 44 Z"
                  fill="#FEF08A"
                />
                {/* Soft clouds */}
                <path
                  d="M82 68 C82 58 96 54 104 58 C110 48 128 48 134 58 C144 58 148 66 146 72 L86 72 Z"
                  fill="#4C1D95"
                  opacity="0.45"
                />
                <path
                  d="M720 52 C720 44 732 40 738 44 C744 36 758 36 764 44 C772 44 775 50 773 56 L724 56 Z"
                  fill="#4C1D95"
                  opacity="0.4"
                />
                {/* Stars */}
                {[
                  [60, 32, 2],
                  [145, 25, 1.5],
                  [235, 48, 2.2],
                  [320, 22, 1.4],
                  [410, 42, 1.8],
                  [520, 28, 2],
                  [615, 50, 1.5],
                  [690, 24, 2.1],
                  [805, 42, 1.6],
                  [955, 28, 2],
                  [45, 95, 1.4],
                  [945, 102, 1.5],
                ].map(([cx, cy, r], i) => (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={i % 2 === 0 ? '#FEF9C3' : '#FFFFFF'}
                    className={
                      i % 2 === 0
                        ? 'animate-star-twinkle'
                        : 'animate-star-twinkle-delay'
                    }
                  />
                ))}
              </svg>
            </div>

            {/* Apartment Building Structure */}
            <div className="relative z-10 max-w-[960px] mx-auto mt-6">
              {/* Rooftop Detail Layer: Chimney + Rooftop Garden + Greenhouse */}
              <div className="flex items-end justify-between px-8 sm:px-14 -mb-1 relative">
                {/* Left Chimney with gentle puff */}
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-white/30 blur-[1px] -mb-1 animate-steam" />
                  <div className="w-5 h-5 rounded-full bg-white/20 blur-[1px] mb-1 animate-steam" />
                  <div className="w-10 h-11 bg-[#E7B59A] border-2 border-[#6B5344] rounded-t-md shadow-xs relative">
                    <div className="absolute -top-1.5 -inset-x-1 h-2.5 bg-[#D49A7C] border-2 border-[#6B5344] rounded-sm" />
                  </div>
                </div>

                {/* Center Rooftop Garden & Mini Greenhouse */}
                <div className="flex items-end gap-4 pb-1">
                  {/* Potted plants */}
                  <div className="flex items-end gap-1.5">
                    <div className="flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full bg-[#86EFAC] border border-[#3F6212]" />
                      <div className="w-4 h-3 bg-[#FED7AA] border border-[#6B5344] rounded-b-sm" />
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-4 h-6 rounded-full bg-[#4ADE80] border border-[#3F6212]" />
                      <div className="w-4 h-3 bg-[#E9D5FF] border border-[#6B5344] rounded-b-sm" />
                    </div>
                  </div>

                  {/* Mini Rooftop Greenhouse / Signboard */}
                  <div className="px-4 py-1.5 rounded-t-xl bg-[#FFFDF8] border-2 border-b-0 border-[#6B5344] shadow-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#FACC15] shadow-[0_0_8px_#FACC15]" />
                    <span className="font-receipt text-[10.5px] font-bold tracking-[0.14em] text-[#44403C]">
                      AMIE VILLA · {month + 1}F
                    </span>
                  </div>

                  {/* Right Rooftop Bench & Bush */}
                  <div className="hidden sm:flex items-end gap-1.5">
                    <div className="w-8 h-3.5 rounded-t-sm bg-[#DFBE97] border border-[#6B5344]" />
                    <div className="w-6 h-5 rounded-t-full bg-[#86EFAC] border border-[#3F6212]" />
                  </div>
                </div>

                {/* Right Rooftop Lantern */}
                <div className="w-6 h-8 flex flex-col items-center justify-end">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#FEF08A] border border-[#854D0E] shadow-[0_0_12px_#FEF08A]" />
                  <div className="w-1.5 h-3 bg-[#57534E]" />
                </div>
              </div>

              {/* Pastel Terracotta Pitched Roof & Eaves */}
              <div className="h-7 rounded-t-2xl bg-gradient-to-b from-[#FED7AA] to-[#FDBA74] border-2 border-[#6B5344] shadow-md relative flex items-center justify-around px-6">
                {/* Hanging eaves fairy lights */}
                {Array.from({ length: 14 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-2 h-2 rounded-full bg-[#FEF9C3] shadow-[0_0_8px_#FEF08A] translate-y-3.5"
                  />
                ))}
              </div>

              {/* Building Facade Body (6-column Window Grid) */}
              <div className="bg-[#FAF4E8] border-x-2 border-[#6B5344] px-4 sm:px-7 pt-6 pb-7">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-4 gap-y-6">
                  {dayCells.map((cell) => {
                    const hasRecords = cell.totalCount > 0;
                    const isHovered = hoveredDayKey === cell.dateKey;

                    return (
                      <div
                        key={cell.dateKey}
                        onMouseEnter={() => setHoveredDayKey(cell.dateKey)}
                        onMouseLeave={() => setHoveredDayKey(null)}
                        className="relative flex flex-col items-center"
                      >
                        {/* Hover Tooltip for windows with records */}
                        {isHovered && hasRecords && (
                          <div className="absolute -top-20 left-1/2 -translate-x-1/2 z-40 w-[195px] rounded-xl bg-[#171717] text-white p-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.3)] pointer-events-none animate-pop-in">
                            <div className="flex items-center justify-between text-[10.5px] text-white/70 tabular-nums">
                              <span>
                                {month + 1}월 {cell.day}일 ({cell.weekday})
                              </span>
                              <span className="font-semibold text-[#FEF08A]">
                                {cell.rate}% ({cell.completedCount}/{cell.totalCount})
                              </span>
                            </div>
                            <p className="text-[11.5px] font-semibold truncate mt-1">
                              {cell.primaryTitle}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[10px] text-white/75">
                              <span className="tabular-nums">
                                집중 {formatDurationLabel(cell.dayMinutes)}
                              </span>
                              <span className="text-[#FED7AA]">
                                영수증 열기 →
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Window Frame */}
                        <button
                          type="button"
                          onClick={() => {
                            if (hasRecords || cell.isToday) {
                              onOpenReceiptForDate(cell.dateKey);
                            }
                          }}
                          disabled={!hasRecords && !cell.isToday}
                          className={`group w-full aspect-[4/3] rounded-t-xl rounded-b-sm border-2 overflow-hidden relative spring-transition ${
                            hasRecords || cell.isToday
                              ? 'cursor-pointer hover:scale-[1.07] hover:z-20'
                              : 'cursor-default'
                          } ${
                            cell.isAllClear
                              ? 'border-[#F59E0B] bg-[#FAF6EE] shadow-[0_0_20px_rgba(254,240,138,0.75)]'
                              : cell.completedCount > 0
                              ? 'border-[#D9A78A] bg-[#FAF6EE] shadow-[0_0_12px_rgba(255,237,213,0.45)]'
                              : 'border-[#6B5344] bg-[#2D294E]'
                          }`}
                        >
                          {cell.completedCount > 0 ? (
                            /* Lit Window with Miniature Room Thumbnail */
                            <>
                              <LofiRoomSvg
                                completedCount={cell.completedCount}
                                isAllClear={cell.isAllClear}
                                rugColor={cell.rugColor}
                                secondaryColor={cell.secondaryColor}
                                animate={false}
                                className="w-full h-full object-cover"
                              />
                              {/* Window cross-bar overlay (very delicate) */}
                              <div className="absolute inset-0 pointer-events-none border-b border-black/5">
                                <div className="absolute inset-y-0 left-1/2 w-[1px] bg-[#6B5344]/15" />
                              </div>
                              {/* 100% Star Badge */}
                              {cell.isAllClear && (
                                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FACC15] text-[#713F12] flex items-center justify-center shadow-xs">
                                  <Sparkles className="w-2.5 h-2.5" />
                                </span>
                              )}
                            </>
                          ) : (
                            /* Quiet Dark Window with Soft Pastel Curtains */
                            <div className="w-full h-full relative bg-gradient-to-b from-[#252242] to-[#342F59] flex items-center justify-center">
                              {/* Left & Right Pastel Curtains */}
                              <div
                                className="absolute left-0 top-0 bottom-0 w-[34%] bg-[#DDD6FE]/45 border-r border-[#C4B5FD]/30"
                                style={{
                                  borderBottomRightRadius: '14px',
                                }}
                              />
                              <div
                                className="absolute right-0 top-0 bottom-0 w-[34%] bg-[#DDD6FE]/45 border-l border-[#C4B5FD]/30"
                                style={{
                                  borderBottomLeftRadius: '14px',
                                }}
                              />
                              {/* Subtle window panes */}
                              <div className="w-[1px] h-full bg-[#1E1B4B]/40" />
                              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#1E1B4B]/40" />
                            </div>
                          )}
                        </button>

                        {/* Window Sill & Date Label */}
                        <div className="w-[106%] h-2.5 rounded-sm bg-[#DFBE97] border border-[#6B5344] shadow-2xs" />

                        <div className="mt-1 flex items-center gap-1">
                          <span
                            className={`tabular-nums text-[10.5px] font-semibold ${
                              cell.isToday
                                ? 'text-[#FF5A5F]'
                                : cell.completedCount > 0
                                ? 'text-[#44403C]'
                                : 'text-[#A8A29E]'
                            }`}
                          >
                            {cell.day}일
                          </span>
                          <span className="text-[9.5px] text-[#A8A29E]">
                            ({cell.weekday})
                          </span>
                        </div>

                        {/* TODAY Flag Badge */}
                        {cell.isToday && (
                          <span className="mt-0.5 px-2 py-0.2 rounded-full bg-[#FF5A5F] text-white font-receipt text-[8.5px] font-bold tracking-wider shadow-xs">
                            TODAY
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ground Floor Lobby Entrance & Cozy Village Sidewalk */}
              <div className="bg-[#EFE5D5] border-x-2 border-t-2 border-[#6B5344] px-8 py-3 flex items-end justify-between">
                {/* Left Mailbox + Bushes */}
                <div className="flex items-end gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-5 rounded-t-full bg-[#BAE6FD] border-2 border-[#6B5344] flex items-center justify-center">
                      <div className="w-3.5 h-0.5 bg-[#0284C7]" />
                    </div>
                    <div className="w-1.5 h-4 bg-[#6B5344]" />
                  </div>
                  <div className="hidden sm:flex items-end gap-1">
                    <div className="w-7 h-5 rounded-t-full bg-[#86EFAC] border border-[#3F6212]" />
                    <div className="w-5 h-4 rounded-t-full bg-[#BBF7D0] border border-[#3F6212]" />
                  </div>
                </div>

                {/* Center Arched Apartment Door */}
                <div className="flex items-end gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FEF08A] border border-[#854D0E] shadow-[0_0_8px_#FEF08A] mb-3" />
                  <div className="w-14 h-12 rounded-t-full bg-[#DFBE97] border-2 border-b-0 border-[#6B5344] flex items-center justify-center relative">
                    <div className="w-6 h-5 rounded-t-full bg-[#FEF9C3]/75 border border-[#6B5344] -mt-2" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#6B5344] absolute right-2.5 top-6" />
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FEF08A] border border-[#854D0E] shadow-[0_0_8px_#FEF08A] mb-3" />
                </div>

                {/* Right Streetlamp */}
                <div className="flex items-end gap-2">
                  <div className="hidden sm:block w-6 h-4 rounded-t-full bg-[#86EFAC] border border-[#3F6212]" />
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full bg-[#FEF08A] border border-[#854D0E] shadow-[0_0_14px_#FEF08A]" />
                    <div className="w-1.5 h-8 bg-[#57534E]" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
