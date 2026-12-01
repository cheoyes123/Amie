import React, { useState } from 'react';
import { Check, GripVertical, Plus, Trash2, Sparkles, Clock } from 'lucide-react';
import {
  ENERGY_LEVELS,
  HIGH_DURATION_OPTIONS,
  LIGHT_DURATION_OPTIONS,
  PASTEL_COLORS,
} from '../constants/theme';
import { formatDurationLabel } from '../utils/dateUtils';

export default function TodoSidebar({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onDragStartTodo,
  onDragEndTodo,
}) {
  const [title, setTitle] = useState('');
  const [energyLevel, setEnergyLevel] = useState('high');
  const [duration, setDuration] = useState(60);
  const [color, setColor] = useState('blue');
  const [isComposerFocused, setIsComposerFocused] = useState(false);

  const durationOptions =
    energyLevel === 'light' ? LIGHT_DURATION_OPTIONS : HIGH_DURATION_OPTIONS;

  const handleEnergySwitch = (nextLevel) => {
    setEnergyLevel(nextLevel);
    if (nextLevel === 'light') {
      setDuration(null); // default to "할 일만" (no fixed duration)
    } else {
      setDuration(60); // default to 1시간 for deep focus
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTodo({
      title: trimmed,
      duration,
      color,
      energyLevel,
      category: energyLevel === 'high' ? '집중' : '가벼운 일',
    });
    setTitle('');
  };

  const pendingCount = todos.filter((t) => !t.completed).length;

  return (
    <aside className="w-[295px] xl:w-[315px] shrink-0 h-full bg-[#FFFFFF] border-r border-[#EAEAEA] flex flex-col select-none">
      {/* Top Brand + Inbox Header */}
      <div className="px-5 pt-5 pb-3.5 border-b border-[#F2F2F2]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#171717] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <h1 className="text-[14px] font-semibold tracking-tight text-[#171717] leading-none">
                Amie Flow
              </h1>
              <p className="text-[11px] text-[#8E8E93] mt-1 leading-none">
                에너지 리듬 &amp; 로파이 룸
              </p>
            </div>
          </div>
          <span className="tabular-nums text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#6E6E73] border border-[#EAEAEA]">
            Inbox {pendingCount}
          </span>
        </div>

        {/* Quick To-do Input */}
        <form
          onSubmit={handleSubmit}
          className={`rounded-xl border spring-transition bg-[#FAFAFA] ${
            isComposerFocused
              ? 'border-[#D4D4D8] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.05)]'
              : 'border-[#EAEAEA] hover:border-[#DCDCDC]'
          }`}
        >
          <div className="flex items-center gap-2 px-3 py-2.5">
            <Plus className="w-4 h-4 text-[#9CA3AF] shrink-0" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setIsComposerFocused(true)}
              onBlur={() => setIsComposerFocused(false)}
              placeholder="오늘 할 일 추가 후 Enter..."
              className="w-full bg-transparent text-[13px] text-[#171717] placeholder:text-[#A1A1AA] focus:outline-none"
            />
          </div>

          {/* Energy Level Toggle Row */}
          <div className="px-3 pb-2 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1">
              {Object.values(ENERGY_LEVELS).map((lv) => {
                const active = energyLevel === lv.id;
                return (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => handleEnergySwitch(lv.id)}
                    style={
                      active
                        ? {
                            backgroundColor: lv.bg,
                            color: lv.text,
                            borderColor: lv.border,
                          }
                        : undefined
                    }
                    className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full border spring-transition cursor-pointer ${
                      active
                        ? 'shadow-2xs'
                        : 'bg-white border-[#EAEAEA] text-[#71717A] hover:text-[#171717]'
                    }`}
                  >
                    {lv.badge}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] text-[#A1A1AA]">
              {energyLevel === 'light' ? '미니 시간/일정만' : '집중 블록'}
            </span>
          </div>

          {/* Dynamic Duration + Color selector */}
          <div className="px-3 pb-2.5 pt-1.5 flex items-center justify-between border-t border-[#F1F1F1] gap-1.5">
            <div className="flex items-center gap-1 shrink-0">
              {Object.values(PASTEL_COLORS).map((palette) => (
                <button
                  key={palette.id}
                  type="button"
                  title={palette.label}
                  onClick={() => setColor(palette.id)}
                  className={`w-3.5 h-3.5 rounded-full spring-transition flex items-center justify-center cursor-pointer ${
                    color === palette.id
                      ? 'scale-110 ring-2 ring-offset-1 ring-[#171717]/20'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: palette.dot }}
                />
              ))}
            </div>

            <div className="flex items-center gap-0.5">
              {durationOptions.map((opt) => (
                <button
                  key={String(opt.minutes)}
                  type="button"
                  onClick={() => setDuration(opt.minutes)}
                  className={`tabular-nums text-[10px] px-1.5 py-0.5 rounded-md spring-transition cursor-pointer whitespace-nowrap ${
                    duration === opt.minutes
                      ? 'bg-[#171717] text-white font-medium'
                      : 'text-[#71717A] hover:bg-[#EFEFEF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>

      {/* Helper Banner */}
      <div className="px-5 py-2.5 bg-[#FAFAFA] border-b border-[#F2F2F2] flex items-center justify-between">
        <span className="text-[11px] text-[#71717A]">
          드래그하면 캘린더 타임블록으로 배치돼요
        </span>
        <Clock className="w-3 h-3 text-[#A1A1AA]" />
      </div>

      {/* To-do List */}
      <div className="flex-1 overflow-y-auto minimal-scroll px-3.5 py-3 space-y-2">
        {todos.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center px-4">
            <div className="w-9 h-9 rounded-full bg-[#F5F5F5] border border-[#EAEAEA] flex items-center justify-center mb-2.5">
              <Check className="w-4 h-4 text-[#A1A1AA]" />
            </div>
            <p className="text-[12.5px] font-medium text-[#52525B]">
              모든 할 일을 배치했어요
            </p>
            <p className="text-[11px] text-[#A1A1AA] mt-0.5">
              위 입력창에서 새 작업을 추가해보세요.
            </p>
          </div>
        ) : (
          todos.map((todo) => {
            const palette = PASTEL_COLORS[todo.color] || PASTEL_COLORS.blue;
            const energy =
              ENERGY_LEVELS[todo.energyLevel] || ENERGY_LEVELS.light;
            const hasDuration =
              todo.duration !== null && todo.duration !== undefined;

            return (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData(
                    'application/json',
                    JSON.stringify({ type: 'todo', todo })
                  );
                  onDragStartTodo?.(todo);
                }}
                onDragEnd={() => onDragEndTodo?.()}
                className={`group relative rounded-xl border border-[#EAEAEA] bg-white px-3 py-2.5 cursor-grab active:cursor-grabbing spring-transition hover:border-[#D4D4D8] hover:shadow-[0_4px_14px_rgba(0,0,0,0.04)] active:scale-[0.985] ${
                  todo.completed ? 'opacity-55 bg-[#FAFAFA]' : ''
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {/* Checkbox */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTodo(todo.id);
                    }}
                    aria-label="완료 토글"
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 spring-transition cursor-pointer ${
                      todo.completed
                        ? 'bg-[#171717] border-[#171717] text-white'
                        : 'border-[#D4D4D8] hover:border-[#171717]'
                    }`}
                  >
                    {todo.completed && (
                      <Check className="w-2.5 h-2.5 stroke-[2.8]" />
                    )}
                  </button>

                  {/* Title & Meta */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[13px] font-medium leading-[1.35] break-words ${
                        todo.completed
                          ? 'line-through text-[#A1A1AA]'
                          : 'text-[#171717]'
                      }`}
                    >
                      {todo.title}
                    </p>
                    <div className="mt-1.5 flex items-center flex-wrap gap-1.5">
                      <span
                        style={{
                          backgroundColor: energy.bg,
                          color: energy.text,
                          borderColor: energy.border,
                        }}
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded-md border leading-none"
                      >
                        {energy.badge}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#71717A] tabular-nums">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: palette.dot }}
                        />
                        {hasDuration ? formatDurationLabel(todo.duration) : '할 일만'}
                      </span>

                      <span className="text-[10.5px] text-[#A1A1AA] opacity-0 group-hover:opacity-100 spring-transition ml-auto flex items-center gap-0.5">
                        <GripVertical className="w-3 h-3" />
                        드래그
                      </span>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteTodo(todo.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#FEF2F2] spring-transition cursor-pointer"
                    title="삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Shortcut Hint */}
      <div className="px-5 py-3 border-t border-[#F2F2F2] bg-[#FAFAFA] flex items-center justify-between text-[11px] text-[#8E8E93]">
        <span>Enter 추가 · / 빠른 명령</span>
        <span className="tabular-nums">08:00 – 22:00</span>
      </div>
    </aside>
  );
}
