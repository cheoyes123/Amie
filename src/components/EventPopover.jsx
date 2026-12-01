import React, { useEffect, useRef, useState } from 'react';
import { Clock, Play, Trash2, X, AlignLeft, Check } from 'lucide-react';
import { ENERGY_LEVELS, PASTEL_COLORS } from '../constants/theme';
import { formatDurationLabel, formatMinutesToTime } from '../utils/dateUtils';

export default function EventPopover({
  event,
  anchorRect,
  onUpdate,
  onDelete,
  onSelectForFocus,
  onClose,
}) {
  const [title, setTitle] = useState(event.title);
  const [memo, setMemo] = useState(event.memo || '');
  const popoverRef = useRef(null);

  useEffect(() => {
    setTitle(event.title);
    setMemo(event.memo || '');
  }, [event]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    const t = setTimeout(() => {
      window.addEventListener('mousedown', handleClickOutside);
    }, 30);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
      clearTimeout(t);
    };
  }, [onClose]);

  const palette = PASTEL_COLORS[event.color] || PASTEL_COLORS.blue;

  const popWidth = 320;
  const popHeight = 375;
  let left = anchorRect
    ? anchorRect.right + 12
    : window.innerWidth / 2 - popWidth / 2;
  let top = anchorRect
    ? anchorRect.top
    : window.innerHeight / 2 - popHeight / 2;

  if (left + popWidth > window.innerWidth - 16) {
    left = anchorRect
      ? anchorRect.left - popWidth - 12
      : window.innerWidth - popWidth - 16;
  }
  if (left < 16) left = 16;
  if (top + popHeight > window.innerHeight - 16) {
    top = window.innerHeight - popHeight - 16;
  }
  if (top < 16) top = 16;

  const commitTitle = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== event.title) {
      onUpdate(event.id, { title: trimmed });
    } else if (!trimmed) {
      setTitle(event.title);
    }
  };

  const commitMemo = () => {
    if (memo !== (event.memo || '')) {
      onUpdate(event.id, { memo });
    }
  };

  return (
    <div
      ref={popoverRef}
      style={{ left: `${left}px`, top: `${top}px`, width: `${popWidth}px` }}
      className="fixed z-50 rounded-2xl bg-white border border-[#EAEAEA] shadow-[0_18px_48px_rgba(0,0,0,0.12)] p-4 animate-pop-in"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
          <span className="tabular-nums text-[11.5px] font-medium text-[#71717A] flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatMinutesToTime(event.startMinutes)} –{' '}
            {formatMinutesToTime(event.startMinutes + event.duration)}
            <span className="text-[#A1A1AA] ml-0.5">
              ({formatDurationLabel(event.duration)})
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-[#A1A1AA] hover:text-[#171717] hover:bg-[#F5F5F5] spring-transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Editable Title */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={commitTitle}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commitTitle();
            e.currentTarget.blur();
          }
        }}
        className="w-full text-[15px] font-semibold text-[#171717] bg-[#FAFAFA] hover:bg-[#F4F4F5] focus:bg-white border border-transparent focus:border-[#D4D4D8] rounded-xl px-2.5 py-2 focus:outline-none spring-transition"
        placeholder="일정 제목"
      />

      {/* Completion + Energy Level */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onUpdate(event.id, { completed: !event.completed })}
          className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-lg border spring-transition cursor-pointer ${
            event.completed
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
              : 'bg-[#FAFAFA] border-[#EAEAEA] text-[#52525B] hover:bg-[#F4F4F5]'
          }`}
        >
          <Check className="w-3 h-3 stroke-[2.5]" />
          {event.completed ? '완료됨' : '완료 표시'}
        </button>

        <div className="flex items-center gap-1">
          {Object.values(ENERGY_LEVELS).map((lv) => {
            const active = (event.energyLevel || 'light') === lv.id;
            return (
              <button
                key={lv.id}
                type="button"
                onClick={() => onUpdate(event.id, { energyLevel: lv.id })}
                style={
                  active
                    ? {
                        backgroundColor: lv.bg,
                        color: lv.text,
                        borderColor: lv.border,
                      }
                    : undefined
                }
                className={`text-[10.5px] font-medium px-2 py-1 rounded-lg border spring-transition cursor-pointer ${
                  active
                    ? ''
                    : 'bg-white border-[#EAEAEA] text-[#71717A] hover:text-[#171717]'
                }`}
              >
                {lv.badge}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pastel Color Picker */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11.5px] font-medium text-[#71717A]">컬러 태그</span>
        <div className="flex items-center gap-1.5">
          {Object.values(PASTEL_COLORS).map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.label}
              onClick={() => onUpdate(event.id, { color: p.id })}
              className={`w-5 h-5 rounded-full spring-transition cursor-pointer border ${
                event.color === p.id
                  ? 'scale-110 ring-2 ring-offset-1 ring-[#171717]/25 border-white'
                  : 'border-black/5 opacity-80 hover:opacity-100'
              }`}
              style={{ backgroundColor: p.accent }}
            />
          ))}
        </div>
      </div>

      {/* Memo */}
      <div className="mt-3">
        <label className="text-[11.5px] font-medium text-[#71717A] flex items-center gap-1.5 mb-1.5">
          <AlignLeft className="w-3 h-3" />
          메모
        </label>
        <textarea
          rows={3}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          onBlur={commitMemo}
          placeholder="세부 내용이나 회의 링크를 적어두세요..."
          className="w-full resize-none rounded-xl bg-[#FAFAFA] focus:bg-white border border-[#EAEAEA] focus:border-[#D4D4D8] px-2.5 py-2 text-[12.5px] text-[#27272A] placeholder:text-[#A1A1AA] focus:outline-none spring-transition leading-relaxed"
        />
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-[#F2F2F2] flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            onSelectForFocus(event);
            onClose();
          }}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg bg-[#171717] text-white hover:bg-[#27272A] active:scale-[0.97] spring-transition cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current" />
          이 일정 집중하기
        </button>

        <button
          type="button"
          onClick={() => {
            onDelete(event.id);
            onClose();
          }}
          className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1.5 rounded-lg text-[#EF4444] hover:bg-[#FEF2F2] active:scale-[0.97] spring-transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          삭제
        </button>
      </div>
    </div>
  );
}
