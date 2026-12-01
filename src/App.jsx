import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TodoSidebar from './components/TodoSidebar';
import CalendarGrid from './components/CalendarGrid';
import FocusPanel from './components/FocusPanel';
import TimeReceiptModal from './components/TimeReceiptModal';
import MonthlyTerrariumView from './components/MonthlyTerrariumView';
import {
  createSeedData,
  formatMinutesToTime,
  isLowEnergyOverlap,
  toDateKey,
} from './utils/dateUtils';
import { END_HOUR, PASTEL_COLORS } from './constants/theme';

const STORAGE_KEY = 'amie_flow_state_v7';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.todos) && Array.isArray(parsed.events)) {
        return {
          todos: parsed.todos,
          events: parsed.events,
          selectedEventId:
            parsed.selectedEventId || parsed.events[0]?.id || null,
        };
      }
    }
  } catch {
    // fallback to seed
  }
  const seed = createSeedData();
  return {
    todos: seed.todos,
    events: seed.events,
    selectedEventId: seed.events[2]?.id || seed.events[0]?.id || null,
  };
}

export default function App() {
  const [initial] = useState(() => loadInitialState());
  const [todos, setTodos] = useState(initial.todos);
  const [events, setEvents] = useState(initial.events);
  const [selectedEventId, setSelectedEventId] = useState(
    initial.selectedEventId
  );
  const [draggingTodo, setDraggingTodo] = useState(null);
  const [nudgedEventId, setNudgedEventId] = useState(null);
  const [viewMode, setViewMode] = useState('week'); // 'day' | 'week' | 'month'
  const [receiptDate, setReceiptDate] = useState(null);
  const [toast, setToast] = useState(null);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [ambientStats, setAmbientStats] = useState(() => {
    try {
      const raw = localStorage.getItem('amie_flow_sound_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.date === toDateKey(new Date())) return parsed;
      }
    } catch {
      // fallback
    }
    return {
      date: toDateKey(new Date()),
      secondsByTrack: { lofi: 0, rain: 0, cafe: 0, forest: 0 },
      lastTrackId: 'lofi',
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('amie_flow_sound_v1', JSON.stringify(ambientStats));
    } catch {
      // ignore
    }
  }, [ambientStats]);

  const handleTrackTick = useCallback((trackId, seconds = 1) => {
    const today = toDateKey(new Date());
    setAmbientStats((prev) => {
      const base =
        prev.date === today
          ? prev
          : { date: today, secondsByTrack: {}, lastTrackId: trackId };
      return {
        date: today,
        lastTrackId: trackId,
        secondsByTrack: {
          ...base.secondsByTrack,
          [trackId]: (base.secondsByTrack[trackId] || 0) + seconds,
        },
      };
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ todos, events, selectedEventId })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [todos, events, selectedEventId]);

  const showToast = useCallback((message, canUndo = false) => {
    setToast({ id: Date.now(), message, canUndo });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!nudgedEventId) return;
    const t = setTimeout(() => setNudgedEventId(null), 6500);
    return () => clearTimeout(t);
  }, [nudgedEventId]);

  const triggerEnergyCheck = useCallback((eventObj) => {
    if (
      eventObj.energyLevel === 'high' &&
      isLowEnergyOverlap(eventObj.startMinutes, eventObj.duration)
    ) {
      setNudgedEventId(eventObj.id);
      return true;
    }
    return false;
  }, []);

  const handleAddTodo = useCallback(
    ({ title, duration, color, energyLevel, category }) => {
      const newTodo = {
        id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        duration: duration === undefined ? null : duration,
        color,
        energyLevel: energyLevel || 'high',
        category: category || '집중',
        completed: false,
      };
      setTodos((prev) => [newTodo, ...prev]);
    },
    []
  );

  const handleToggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const handleDeleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleDropTodoAsEvent = useCallback(
    (todo, dateKey, startMinutes) => {
      const newEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: todo.title,
        date: dateKey,
        startMinutes,
        duration: todo.duration || 15,
        color: todo.color || 'blue',
        energyLevel: todo.energyLevel || 'light',
        category: todo.category || '일반',
        completed: false,
        memo: '',
      };
      setEvents((prev) => [...prev, newEvent]);
      setTodos((prev) => prev.filter((t) => t.id !== todo.id));
      setSelectedEventId(newEvent.id);
      setDraggingTodo(null);

      const nudged = triggerEnergyCheck(newEvent);
      if (!nudged) {
        showToast(
          `${formatMinutesToTime(startMinutes)}에 타임블록이 배치되었어요`
        );
      }
    },
    [showToast, triggerEnergyCheck]
  );

  const handleUpdateEvent = useCallback(
    (id, patch, options = {}) => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== id) return ev;
          const updated = { ...ev, ...patch };
          if (options.checkNudge) {
            setTimeout(() => triggerEnergyCheck(updated), 0);
          }
          return updated;
        })
      );
    },
    [triggerEnergyCheck]
  );

  const handleDeleteEvent = useCallback(
    (id) => {
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
      if (selectedEventId === id) {
        setSelectedEventId(null);
      }
      if (nudgedEventId === id) {
        setNudgedEventId(null);
      }
      showToast('일정이 삭제되었어요');
    },
    [selectedEventId, nudgedEventId, showToast]
  );

  const handleQuickCreateEvent = useCallback(
    (dateKey, startMinutes) => {
      const colorKeys = Object.keys(PASTEL_COLORS);
      const randomColor =
        colorKeys[Math.floor(Math.random() * colorKeys.length)];
      const created = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: '새로운 타임블록',
        date: dateKey,
        startMinutes,
        duration: 45,
        color: randomColor,
        energyLevel: 'light',
        category: '일반',
        completed: false,
        memo: '',
      };
      setEvents((prev) => [...prev, created]);
      showToast(`${formatMinutesToTime(startMinutes)} 새 일정을 추가했어요`);
      return created;
    },
    [showToast]
  );

  // Feature 3: Create event from Natural Language Smart Command Bar
  const handleCreateFromNLP = useCallback(
    (parsed) => {
      const created = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: parsed.title,
        date: parsed.date,
        startMinutes: parsed.startMinutes,
        duration: parsed.duration,
        color: parsed.color,
        energyLevel: parsed.energyLevel,
        category: parsed.category,
        completed: false,
        memo: '',
      };
      setEvents((prev) => [...prev, created]);
      setSelectedEventId(created.id);

      const nudged = triggerEnergyCheck(created);
      if (!nudged) {
        showToast(
          `${parsed.dateLabel} ${formatMinutesToTime(
            parsed.startMinutes
          )} “${parsed.title}” 추가됨`
        );
      }
    },
    [showToast, triggerEnergyCheck]
  );

  // Feature 2: Domino Ripple Shift (+30m for all upcoming events today, collision-free)
  const handleRippleShift = useCallback(
    (nowMinutes) => {
      const todayKey = toDateKey(new Date());
      const upcoming = events
        .filter(
          (ev) =>
            ev.date === todayKey &&
            !ev.completed &&
            ev.startMinutes >= nowMinutes - 15
        )
        .sort((a, b) => a.startMinutes - b.startMinutes);

      if (upcoming.length === 0) {
        showToast('현재 시각 이후로 밀 수 있는 미완료 일정이 없어요');
        return;
      }

      setUndoSnapshot(events);

      // Compute cascaded collision-free positions
      const shiftedMap = new Map();
      let prevEnd = 0;

      for (const ev of upcoming) {
        const desiredStart = ev.startMinutes + 30;
        const maxStart = END_HOUR * 60 - ev.duration;
        const nextStart = Math.min(maxStart, Math.max(desiredStart, prevEnd));
        shiftedMap.set(ev.id, nextStart);
        prevEnd = nextStart + ev.duration;
      }

      setEvents((prev) =>
        prev.map((ev) =>
          shiftedMap.has(ev.id)
            ? { ...ev, startMinutes: shiftedMap.get(ev.id) }
            : ev
        )
      );

      showToast(
        `이후 일정 ${upcoming.length}개를 +30분씩 부드럽게 밀었어요`,
        true
      );
    },
    [events, showToast]
  );

  const handleUndoRipple = useCallback(() => {
    if (!undoSnapshot) return;
    setEvents(undoSnapshot);
    setUndoSnapshot(null);
    setToast(null);
  }, [undoSnapshot]);

  const handleResetDemo = useCallback(() => {
    const seed = createSeedData();
    setTodos(seed.todos);
    setEvents(seed.events);
    setSelectedEventId(seed.events[2]?.id || seed.events[0]?.id || null);
    setNudgedEventId(null);
    setUndoSnapshot(null);
    showToast('샘플 일정과 할 일로 초기화되었어요');
  }, [showToast]);

  const selectedEvent = useMemo(
    () => events.find((ev) => ev.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#FAFAFA] text-[#171717] flex">
      {viewMode === 'month' ? (
        <MonthlyTerrariumView
          events={events}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          onOpenReceiptForDate={(dateKey) => setReceiptDate(dateKey)}
          onResetDemo={handleResetDemo}
        />
      ) : (
        <>
          {/* Left Sidebar: Inbox / To-do */}
          <TodoSidebar
            todos={todos}
            onAddTodo={handleAddTodo}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
            onDragStartTodo={setDraggingTodo}
            onDragEndTodo={() => setDraggingTodo(null)}
          />

          {/* Center Main: Energy-Flow Calendar & NLP Command Bar */}
          <CalendarGrid
            events={events}
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
            draggingTodo={draggingTodo}
            selectedEventId={selectedEventId}
            nudgedEventId={nudgedEventId}
            onDismissNudge={() => setNudgedEventId(null)}
            onSelectEventForFocus={setSelectedEventId}
            onDropTodoAsEvent={handleDropTodoAsEvent}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            onQuickCreateEvent={handleQuickCreateEvent}
            onCreateFromNLP={handleCreateFromNLP}
            onRippleShift={handleRippleShift}
            onResetDemo={handleResetDemo}
          />

          {/* Right Mini Panel: Lo-fi Room, Focus Pomodoro, Ambient Sound, Time Receipt CTA */}
          <FocusPanel
            events={events}
            selectedEvent={selectedEvent}
            onSelectEvent={setSelectedEventId}
            onOpenReceipt={() => setReceiptDate(toDateKey(new Date()))}
            onTrackTick={handleTrackTick}
          />
        </>
      )}

      {/* Daily Time Receipt Modal (Supports both Today & Historical Archive Dates!) */}
      {receiptDate && (
        <TimeReceiptModal
          events={events}
          ambientStats={ambientStats}
          targetDate={receiptDate}
          onClose={() => setReceiptDate(null)}
        />
      )}

      {/* Floating Amie Toast */}
      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#171717] text-white text-[12px] font-medium shadow-[0_10px_30px_rgba(0,0,0,0.18)] animate-pop-in flex items-center gap-3"
        >
          <span>{toast.message}</span>
          {toast.canUndo && undoSnapshot && (
            <button
              type="button"
              onClick={handleUndoRipple}
              className="text-[#FDE68A] hover:underline font-semibold cursor-pointer"
            >
              실행 취소
            </button>
          )}
        </div>
      )}
    </div>
  );
}
