import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  RotateCcw,
  Plus,
  FastForward,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  END_HOUR,
  ENERGY_LEVELS,
  ENERGY_ZONES,
  HOUR_HEIGHT,
  PASTEL_COLORS,
  SNAP_MINUTES,
  START_HOUR,
} from '../constants/theme';
import {
  addDays,
  formatDayHeader,
  formatDurationLabel,
  formatMinutesToTime,
  formatYearMonth,
  getWeekDates,
  isLowEnergyOverlap,
  snapMinutes,
  toDateKey,
} from '../utils/dateUtils';
import EventPopover from './EventPopover';
import SmartCommandBar from './SmartCommandBar';

const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, i) => START_HOUR + i
);

function layoutDayEvents(dayEvents) {
  const sorted = [...dayEvents].sort(
    (a, b) => a.startMinutes - b.startMinutes || b.duration - a.duration
  );
  const clusters = [];
  let currentCluster = [];
  let clusterEnd = -1;

  for (const evt of sorted) {
    const evtEnd = evt.startMinutes + evt.duration;
    if (currentCluster.length === 0 || evt.startMinutes < clusterEnd) {
      currentCluster.push(evt);
      clusterEnd = Math.max(clusterEnd, evtEnd);
    } else {
      clusters.push(currentCluster);
      currentCluster = [evt];
      clusterEnd = evtEnd;
    }
  }
  if (currentCluster.length > 0) clusters.push(currentCluster);

  const positioned = [];
  for (const cluster of clusters) {
    const columns = [];
    for (const evt of cluster) {
      let placedCol = -1;
      for (let c = 0; c < columns.length; c++) {
        const lastInCol = columns[c][columns[c].length - 1];
        if (lastInCol.startMinutes + lastInCol.duration <= evt.startMinutes) {
          placedCol = c;
          break;
        }
      }
      if (placedCol === -1) {
        placedCol = columns.length;
        columns.push([]);
      }
      columns[placedCol].push(evt);
      positioned.push({ evt, col: placedCol, totalCols: 0 });
    }
    const totalCols = columns.length;
    for (const item of positioned.slice(-cluster.length)) {
      item.totalCols = totalCols;
    }
  }
  return positioned;
}

export default function CalendarGrid({
  events,
  viewMode,
  onChangeViewMode,
  draggingTodo,
  selectedEventId,
  nudgedEventId,
  onDismissNudge,
  onSelectEventForFocus,
  onDropTodoAsEvent,
  onUpdateEvent,
  onDeleteEvent,
  onQuickCreateEvent,
  onCreateFromNLP,
  onRippleShift,
  onResetDemo,
}) {
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [now, setNow] = useState(() => new Date());
  const [dropPreview, setDropPreview] = useState(null);
  const [interaction, setInteraction] = useState(null);
  const [popoverState, setPopoverState] = useState(null);

  const scrollContainerRef = useRef(null);
  const columnRefs = useRef({});
  const interactionRef = useRef(null);
  interactionRef.current = interaction;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 16;
    }
  }, []);

  const visibleDates = useMemo(() => {
    if (viewMode === 'day') {
      const d = new Date(anchorDate);
      d.setHours(0, 0, 0, 0);
      return [d];
    }
    return getWeekDates(anchorDate);
  }, [anchorDate, viewMode]);

  const todayKey = toDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine =
    nowMinutes >= START_HOUR * 60 && nowMinutes <= END_HOUR * 60;
  const nowTopPx = ((nowMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT;

  useEffect(() => {
    const handleMouseMove = (e) => {
      const curr = interactionRef.current;
      if (!curr) return;

      const deltaY = e.clientY - curr.startY;
      const deltaX = e.clientX - curr.startX;
      const movedEnough =
        curr.hasMoved || Math.abs(deltaY) > 4 || Math.abs(deltaX) > 4;

      if (curr.type === 'move') {
        const deltaMins = snapMinutes((deltaY / HOUR_HEIGHT) * 60);
        const minStart = START_HOUR * 60;
        const maxStart = END_HOUR * 60 - curr.origDuration;
        const nextStart = Math.max(
          minStart,
          Math.min(maxStart, curr.origStartMinutes + deltaMins)
        );

        let nextDate = curr.currentDate;
        for (const [dateKey, el] of Object.entries(columnRefs.current)) {
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (e.clientX >= rect.left && e.clientX <= rect.right) {
            nextDate = dateKey;
            break;
          }
        }

        setInteraction((prev) =>
          prev
            ? {
                ...prev,
                hasMoved: movedEnough,
                currentStartMinutes: nextStart,
                currentDate: nextDate,
              }
            : null
        );
      } else if (curr.type === 'resize') {
        const deltaMins = snapMinutes((deltaY / HOUR_HEIGHT) * 60);
        const maxDuration = END_HOUR * 60 - curr.origStartMinutes;
        const nextDuration = Math.max(
          SNAP_MINUTES,
          Math.min(maxDuration, curr.origDuration + deltaMins)
        );
        setInteraction((prev) =>
          prev
            ? {
                ...prev,
                hasMoved: movedEnough,
                currentDuration: nextDuration,
              }
            : null
        );
      }
    };

    const handleMouseUp = () => {
      const curr = interactionRef.current;
      if (!curr) return;

      if (curr.type === 'move') {
        if (curr.hasMoved) {
          onUpdateEvent(
            curr.eventId,
            {
              startMinutes: curr.currentStartMinutes,
              date: curr.currentDate,
            },
            { checkNudge: true }
          );
        } else {
          setPopoverState({
            eventId: curr.eventId,
            rect: curr.blockRect,
          });
          onSelectEventForFocus(curr.eventId);
        }
      } else if (curr.type === 'resize') {
        if (curr.hasMoved) {
          onUpdateEvent(
            curr.eventId,
            {
              duration: curr.currentDuration,
            },
            { checkNudge: true }
          );
        }
      }

      setInteraction(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [onUpdateEvent, onSelectEventForFocus]);

  const computeMinutesFromPointer = (clientY, colEl, duration) => {
    const rect = colEl.getBoundingClientRect();
    const offsetY = Math.max(0, clientY - rect.top);
    const rawMinutes = START_HOUR * 60 + (offsetY / HOUR_HEIGHT) * 60;
    const snapped = snapMinutes(rawMinutes);
    return Math.max(
      START_HOUR * 60,
      Math.min(END_HOUR * 60 - duration, snapped)
    );
  };

  const handleColumnDragOver = (e, dateKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const colEl = columnRefs.current[dateKey];
    if (!colEl) return;

    const dur = draggingTodo?.duration || 15;
    const startMinutes = computeMinutesFromPointer(e.clientY, colEl, dur);
    setDropPreview({
      dateKey,
      startMinutes,
      duration: dur,
      title: draggingTodo?.title || '새 타임블록',
      color: draggingTodo?.color || 'blue',
      energyLevel: draggingTodo?.energyLevel || 'light',
    });
  };

  const handleColumnDrop = (e, dateKey) => {
    e.preventDefault();
    const colEl = columnRefs.current[dateKey];
    setDropPreview(null);
    if (!colEl) return;

    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const payload = JSON.parse(raw);
      if (payload.type === 'todo' && payload.todo) {
        const dropDuration = payload.todo.duration || 15;
        const startMinutes = computeMinutesFromPointer(
          e.clientY,
          colEl,
          dropDuration
        );
        onDropTodoAsEvent(payload.todo, dateKey, startMinutes);
      }
    } catch {
      // ignore invalid drop
    }
  };

  const handleNavigate = (direction) => {
    const step = viewMode === 'week' ? 7 : 1;
    setAnchorDate((prev) => addDays(prev, direction * step));
  };

  const handleGoToday = () => {
    setAnchorDate(new Date());
  };

  const activePopoverEvent = popoverState
    ? events.find((ev) => ev.id === popoverState.eventId)
    : null;

  const gridHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  return (
    <main className="flex-1 min-w-0 h-full bg-[#FAFAFA] flex flex-col select-none">
      {/* Calendar Header */}
      <header className="h-[60px] shrink-0 px-6 bg-white border-b border-[#EAEAEA] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[17px] font-semibold tracking-tight text-[#171717] tabular-nums whitespace-nowrap">
            {formatYearMonth(anchorDate)}
          </h2>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              className="w-7 h-7 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 flex items-center justify-center text-[#52525B] spring-transition cursor-pointer"
              title="이전"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleGoToday}
              className="h-7 px-2.5 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 text-[12px] font-medium text-[#171717] spring-transition cursor-pointer"
            >
              오늘
            </button>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              className="w-7 h-7 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 flex items-center justify-center text-[#52525B] spring-transition cursor-pointer"
              title="다음"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Feature 2: Ripple Shift Button */}
          <button
            type="button"
            onClick={() => onRippleShift(nowMinutes)}
            title="현재 시각 이후 오늘의 모든 일정을 충돌 없이 +30분 뒤로 밉니다"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#FED7AA] bg-[#FFEDD5]/75 hover:bg-[#FFEDD5] active:scale-[0.97] text-[12px] font-medium text-[#7C2D12] spring-transition cursor-pointer whitespace-nowrap"
          >
            <FastForward className="w-3.5 h-3.5 text-[#EA580C]" />
            <span>도미노 일정 밀기 (+30m Shift)</span>
          </button>

          {/* Quick add event */}
          <button
            type="button"
            onClick={() => {
              const targetDate = toDateKey(anchorDate);
              const created = onQuickCreateEvent(targetDate, 15 * 60);
              if (created) {
                onSelectEventForFocus(created.id);
              }
            }}
            className="hidden xl:inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-[0.97] text-[12px] font-medium text-[#27272A] spring-transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#71717A]" />
            새 일정
          </button>

          {/* View Mode Segmented Control: 일간 | 주간 | 월간 아카이브 */}
          <div className="p-0.5 rounded-lg bg-[#F4F4F5] border border-[#EAEAEA] flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onChangeViewMode('day')}
              className={`h-7 px-2.5 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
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
              className={`h-7 px-2.5 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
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
              className={`h-7 px-2.5 rounded-md text-[12px] font-medium spring-transition cursor-pointer ${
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
            className="w-8 h-8 rounded-lg border border-transparent hover:border-[#EAEAEA] hover:bg-[#F5F5F5] text-[#A1A1AA] hover:text-[#52525B] flex items-center justify-center spring-transition cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Feature 3: Natural Language Smart Command Bar */}
      <SmartCommandBar
        onCreateFromNLP={(parsed) => {
          onCreateFromNLP(parsed);
          // Switch anchor date if user typed "내일" in Day view so they see it immediately
          if (viewMode === 'day') {
            const [y, m, d] = parsed.date.split('-').map(Number);
            setAnchorDate(new Date(y, m - 1, d));
          }
        }}
      />

      {/* Day Column Headers */}
      <div className="shrink-0 bg-white border-b border-[#EAEAEA] flex">
        <div className="w-[64px] shrink-0 border-r border-[#F2F2F2] flex items-center justify-center">
          <CalendarIcon className="w-3.5 h-3.5 text-[#A1A1AA]" />
        </div>
        <div
          className="flex-1 grid"
          style={{
            gridTemplateColumns: `repeat(${visibleDates.length}, minmax(0, 1fr))`,
          }}
        >
          {visibleDates.map((dateObj) => {
            const { weekday, dayNumber, key } = formatDayHeader(dateObj);
            const isToday = key === todayKey;
            return (
              <div
                key={key}
                className={`py-2 px-2 flex items-center justify-center gap-1.5 border-r border-[#F2F2F2] last:border-r-0 ${
                  isToday ? 'bg-[#FFFDFD]' : ''
                }`}
              >
                <span
                  className={`text-[11.5px] font-medium ${
                    isToday ? 'text-[#FF5A5F]' : 'text-[#8E8E93]'
                  }`}
                >
                  {weekday}
                </span>
                <span
                  className={`tabular-nums w-6 h-6 rounded-full text-[12.5px] font-semibold flex items-center justify-center spring-transition ${
                    isToday
                      ? 'bg-[#FF5A5F] text-white shadow-[0_2px_8px_rgba(255,90,95,0.32)]'
                      : 'text-[#171717]'
                  }`}
                >
                  {dayNumber}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Time Grid */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto minimal-scroll relative bg-[#FAFAFA]"
      >
        <div className="flex relative" style={{ height: `${gridHeight + 28}px` }}>
          {/* Time Labels Gutter */}
          <div className="w-[64px] shrink-0 bg-white border-r border-[#EAEAEA] relative">
            {HOURS.map((hour, idx) => (
              <div
                key={hour}
                style={{ top: `${idx * HOUR_HEIGHT}px` }}
                className="absolute right-2.5 -translate-y-1/2 text-[11px] font-medium text-[#9CA3AF] tabular-nums"
              >
                {`${String(hour).padStart(2, '0')}:00`}
              </div>
            ))}

            {showNowLine && (
              <div
                style={{ top: `${nowTopPx}px` }}
                className="absolute right-1.5 -translate-y-1/2 z-20 px-1.5 py-0.5 rounded-md bg-[#FF5A5F] text-white text-[10px] font-semibold tabular-nums shadow-xs"
              >
                {formatMinutesToTime(nowMinutes)}
              </div>
            )}
          </div>

          {/* Grid Body with Energy-Flow Background + Columns */}
          <div className="flex-1 relative">
            {/* Feature 1: Energy-Flow Circadian Background Bands */}
            <div className="absolute inset-0 pointer-events-none z-0">
              {ENERGY_ZONES.map((zone) => {
                const topPx =
                  ((zone.startMinutes - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                const heightPx =
                  ((zone.endMinutes - zone.startMinutes) / 60) * HOUR_HEIGHT;
                return (
                  <div
                    key={zone.id}
                    style={{
                      top: `${topPx}px`,
                      height: `${heightPx}px`,
                      background: zone.gradient,
                    }}
                    className="absolute inset-x-0 border-y border-black/[0.025]"
                  >
                    <span
                      style={{
                        backgroundColor: zone.pillBg,
                        color: zone.pillText,
                      }}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full m-1.5 backdrop-blur-xs shadow-2xs opacity-85"
                    >
                      {zone.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Day Columns */}
            <div
              className="grid relative z-10"
              style={{
                gridTemplateColumns: `repeat(${visibleDates.length}, minmax(0, 1fr))`,
              }}
            >
              {visibleDates.map((dateObj) => {
                const dateKey = toDateKey(dateObj);
                const isToday = dateKey === todayKey;

                const dayEvents = events
                  .filter((ev) => {
                    if (
                      interaction?.type === 'move' &&
                      interaction.eventId === ev.id
                    ) {
                      return interaction.currentDate === dateKey;
                    }
                    return ev.date === dateKey;
                  })
                  .map((ev) => {
                    if (interaction?.eventId === ev.id) {
                      if (interaction.type === 'move') {
                        return {
                          ...ev,
                          startMinutes: interaction.currentStartMinutes,
                          date: interaction.currentDate,
                        };
                      }
                      if (interaction.type === 'resize') {
                        return {
                          ...ev,
                          duration: interaction.currentDuration,
                        };
                      }
                    }
                    return ev;
                  });

                const positioned = layoutDayEvents(dayEvents);

                return (
                  <div
                    key={dateKey}
                    ref={(el) => {
                      columnRefs.current[dateKey] = el;
                    }}
                    onDragOver={(e) => handleColumnDragOver(e, dateKey)}
                    onDragLeave={() => {
                      setDropPreview((prev) =>
                        prev?.dateKey === dateKey ? null : prev
                      );
                    }}
                    onDrop={(e) => handleColumnDrop(e, dateKey)}
                    onDoubleClick={(e) => {
                      const colEl = columnRefs.current[dateKey];
                      if (!colEl) return;
                      const startMinutes = computeMinutesFromPointer(
                        e.clientY,
                        colEl,
                        45
                      );
                      const created = onQuickCreateEvent(dateKey, startMinutes);
                      if (created) {
                        onSelectEventForFocus(created.id);
                      }
                    }}
                    style={{ height: `${gridHeight}px` }}
                    className={`relative border-r border-[#EAEAEA]/85 last:border-r-0 ${
                      isToday ? 'bg-white/25' : ''
                    }`}
                  >
                    {/* Hour & 30-min grid lines */}
                    {HOURS.slice(0, -1).map((hour, idx) => (
                      <div
                        key={hour}
                        style={{
                          top: `${idx * HOUR_HEIGHT}px`,
                          height: `${HOUR_HEIGHT}px`,
                        }}
                        className="absolute inset-x-0 border-t border-[#EAEAEA]/85 pointer-events-none"
                      >
                        <div
                          style={{ top: `${HOUR_HEIGHT / 2}px` }}
                          className="absolute inset-x-0 border-t border-dashed border-[#E5E7EB]/70"
                        />
                      </div>
                    ))}
                    <div
                      style={{ top: `${gridHeight}px` }}
                      className="absolute inset-x-0 border-t border-[#EAEAEA] pointer-events-none"
                    />

                    {/* Current Time Indicator */}
                    {showNowLine && isToday && (
                      <div
                        style={{ top: `${nowTopPx}px` }}
                        className="absolute inset-x-0 z-20 pointer-events-none flex items-center"
                      >
                        <div className="w-2.5 h-2.5 -ml-[5px] rounded-full bg-[#FF5A5F] ring-2 ring-white shadow-xs" />
                        <div className="flex-1 h-[1.5px] bg-[#FF5A5F]" />
                      </div>
                    )}

                    {/* Drop Preview Ghost for To-do Dragging */}
                    {dropPreview && dropPreview.dateKey === dateKey && (
                      <div
                        style={{
                          top: `${
                            ((dropPreview.startMinutes - START_HOUR * 60) /
                              60) *
                            HOUR_HEIGHT
                          }px`,
                          height: `${
                            (dropPreview.duration / 60) * HOUR_HEIGHT
                          }px`,
                          backgroundColor:
                            PASTEL_COLORS[dropPreview.color]?.bg || '#EFF6FF',
                          borderColor:
                            dropPreview.energyLevel === 'high' &&
                            isLowEnergyOverlap(
                              dropPreview.startMinutes,
                              dropPreview.duration
                            )
                              ? '#F59E0B'
                              : PASTEL_COLORS[dropPreview.color]?.accent ||
                                '#60A5FA',
                        }}
                        className="absolute inset-x-1.5 z-30 rounded-xl border-2 border-dashed px-2.5 py-1.5 pointer-events-none opacity-95 shadow-sm animate-pop-in"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums text-[#171717]">
                          <span>
                            {formatMinutesToTime(dropPreview.startMinutes)} –{' '}
                            {formatMinutesToTime(
                              dropPreview.startMinutes + dropPreview.duration
                            )}
                          </span>
                          {dropPreview.energyLevel === 'high' &&
                            isLowEnergyOverlap(
                              dropPreview.startMinutes,
                              dropPreview.duration
                            ) && (
                              <span className="text-[10px] text-[#B45309]">
                                ⚡ 저에너지 구간
                              </span>
                            )}
                        </div>
                        <div className="text-[12px] font-medium text-[#27272A] truncate">
                          {dropPreview.title}
                        </div>
                      </div>
                    )}

                    {/* Event Blocks */}
                    {positioned.map(({ evt, col, totalCols }) => {
                      const palette =
                        PASTEL_COLORS[evt.color] || PASTEL_COLORS.blue;
                      const energy =
                        ENERGY_LEVELS[evt.energyLevel] || ENERGY_LEVELS.light;
                      const topPx =
                        ((evt.startMinutes - START_HOUR * 60) / 60) *
                        HOUR_HEIGHT;
                      const heightPx = Math.max(
                        26,
                        (evt.duration / 60) * HOUR_HEIGHT - 2
                      );
                      const isInteracting = interaction?.eventId === evt.id;
                      const isSelected = selectedEventId === evt.id;
                      const isNudged = nudgedEventId === evt.id;

                      const widthPercent = 100 / totalCols;
                      const leftPercent = col * widthPercent;

                      return (
                        <React.Fragment key={evt.id}>
                          {/* Energy Mismatch Floating Tooltip Nudge */}
                          {isNudged && (
                            <div
                              style={{
                                top: `${Math.max(4, topPx - 36)}px`,
                                left: `calc(${leftPercent}% + 4px)`,
                              }}
                              className="absolute z-40 max-w-[230px] rounded-xl bg-[#171717] text-white text-[11px] font-medium px-2.5 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.22)] flex items-center gap-1.5 animate-pop-in"
                            >
                              <AlertCircle className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                              <span className="leading-snug">
                                휴식 시간대에 고집중 작업이 배치되었어요
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDismissNudge();
                                }}
                                className="text-white/60 hover:text-white ml-0.5 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          <div
                            onMouseDown={(e) => {
                              if (e.button !== 0) return;
                              e.stopPropagation();
                              const rect =
                                e.currentTarget.getBoundingClientRect();
                              setInteraction({
                                type: 'move',
                                eventId: evt.id,
                                startX: e.clientX,
                                startY: e.clientY,
                                origStartMinutes: evt.startMinutes,
                                origDuration: evt.duration,
                                currentStartMinutes: evt.startMinutes,
                                currentDate: evt.date,
                                hasMoved: false,
                                blockRect: rect,
                              });
                            }}
                            style={{
                              top: `${topPx + 1}px`,
                              height: `${heightPx}px`,
                              left: `calc(${leftPercent}% + 4px)`,
                              width: `calc(${widthPercent}% - 8px)`,
                              backgroundColor: palette.bg,
                              borderColor: isNudged
                                ? '#F59E0B'
                                : isSelected
                                ? palette.accent
                                : palette.border,
                            }}
                            className={`group absolute z-10 rounded-xl border px-2.5 py-1.5 cursor-grab active:cursor-grabbing overflow-hidden ${
                              isNudged ? 'animate-nudge-glow z-30' : ''
                            } ${
                              isInteracting
                                ? 'z-30 shadow-[0_12px_28px_rgba(0,0,0,0.12)] scale-[1.01] opacity-95'
                                : 'spring-transition hover:shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                            } ${isSelected ? 'ring-1 ring-offset-1' : ''} ${
                              evt.completed ? 'opacity-70' : ''
                            }`}
                          >
                            {/* Left accent bar */}
                            <div
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
                              style={{ backgroundColor: palette.accent }}
                            />

                            {/* Quick Completion Toggle Button */}
                            <button
                              type="button"
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateEvent(evt.id, {
                                  completed: !evt.completed,
                                });
                              }}
                              title={evt.completed ? '완료 취소' : '완료로 표시'}
                              className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full border flex items-center justify-center spring-transition cursor-pointer z-20 ${
                                evt.completed
                                  ? 'bg-[#171717] border-[#171717] text-white opacity-100'
                                  : 'bg-white/90 border-[#D4D4D8] text-transparent opacity-70 group-hover:opacity-100 hover:border-[#171717]'
                              }`}
                            >
                              <Check className="w-2.5 h-2.5 stroke-[2.8]" />
                            </button>

                            <div className="pl-1.5 pr-4 h-full flex flex-col justify-between pointer-events-none">
                              <div>
                                <div className="flex items-center justify-between gap-1.5">
                                  <p
                                    style={{ color: palette.text }}
                                    className={`text-[12px] font-semibold leading-tight truncate ${
                                      evt.completed ? 'line-through' : ''
                                    }`}
                                  >
                                    {evt.title}
                                  </p>
                                  {heightPx < 38 && (
                                    <span
                                      style={{ color: palette.subtext }}
                                      className="tabular-nums text-[10px] font-medium shrink-0"
                                    >
                                      {formatMinutesToTime(evt.startMinutes)} ·{' '}
                                      {formatDurationLabel(evt.duration)}
                                    </span>
                                  )}
                                </div>
                                {heightPx >= 38 && (
                                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                    <p
                                      style={{ color: palette.subtext }}
                                      className="tabular-nums text-[10.5px] font-medium"
                                    >
                                      {formatMinutesToTime(evt.startMinutes)} –{' '}
                                      {formatMinutesToTime(
                                        evt.startMinutes + evt.duration
                                      )}
                                      <span className="opacity-75 ml-1">
                                        · {formatDurationLabel(evt.duration)}
                                      </span>
                                    </p>
                                  </div>
                                )}
                              </div>

                              {heightPx >= 64 && (
                                <div className="flex items-center gap-1.5 mt-auto pb-0.5">
                                  <span className="text-[9.5px] font-medium px-1.5 py-0.2 rounded-md bg-white/65 text-[#3F3F46]">
                                    {energy.badge}
                                  </span>
                                  {evt.category && (
                                    <span
                                      style={{ color: palette.subtext }}
                                      className="text-[10px] font-medium opacity-80 truncate"
                                    >
                                      #{evt.category}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Bottom Resize Handle */}
                            <div
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                if (e.button !== 0) return;
                                setInteraction({
                                  type: 'resize',
                                  eventId: evt.id,
                                  startX: e.clientX,
                                  startY: e.clientY,
                                  origStartMinutes: evt.startMinutes,
                                  origDuration: evt.duration,
                                  currentDuration: evt.duration,
                                  hasMoved: false,
                                });
                              }}
                              className="absolute inset-x-0 bottom-0 h-2.5 cursor-ns-resize flex items-center justify-center opacity-0 group-hover:opacity-100 spring-transition"
                            >
                              <div
                                className="w-7 h-1 rounded-full opacity-50"
                                style={{ backgroundColor: palette.accent }}
                              />
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Event Detail Popover */}
      {activePopoverEvent && (
        <EventPopover
          event={activePopoverEvent}
          anchorRect={popoverState?.rect}
          onUpdate={onUpdateEvent}
          onDelete={onDeleteEvent}
          onSelectForFocus={(ev) => onSelectEventForFocus(ev.id)}
          onClose={() => setPopoverState(null)}
        />
      )}
    </main>
  );
}
