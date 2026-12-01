import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Command, CornerDownLeft, Sparkles } from 'lucide-react';
import { ENERGY_LEVELS, PASTEL_COLORS } from '../constants/theme';
import { formatDurationLabel, formatMinutesToTime } from '../utils/dateUtils';
import { parseNaturalCommand } from '../utils/nlpParser';

export default function SmartCommandBar({ onCreateFromNLP }) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  // Global "/" shortcut to focus the smart command bar
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'input' || tag === 'textarea' || e.target?.isContentEditable;

      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        setValue('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const parsed = useMemo(() => {
    if (!value.trim()) return null;
    return parseNaturalCommand(value);
  }, [value]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsed) return;
    onCreateFromNLP(parsed);
    setValue('');
    inputRef.current?.blur();
  };

  const parsedPalette = parsed
    ? PASTEL_COLORS[parsed.color] || PASTEL_COLORS.blue
    : null;

  return (
    <div className="px-6 py-2.5 bg-[#FAFAFA] border-b border-[#EAEAEA] relative z-30">
      <form
        onSubmit={handleSubmit}
        className={`relative rounded-xl border bg-white spring-transition flex items-center gap-2.5 px-3 py-1.5 ${
          isFocused
            ? 'border-[#171717]/30 shadow-[0_6px_22px_rgba(0,0,0,0.06)] ring-2 ring-[#171717]/5'
            : 'border-[#EAEAEA] hover:border-[#D4D4D8]'
        }`}
      >
        <div className="w-6 h-6 rounded-lg bg-[#F5F5F5] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#52525B]">
          <Sparkles className="w-3.5 h-3.5" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder='자연어로 빠른 일정 추가 · 예: "오늘 15:00 1시간 시안 리서치 #디자인"'
          className="flex-1 min-w-0 bg-transparent text-[12.5px] text-[#171717] placeholder:text-[#A1A1AA] focus:outline-none py-1"
        />

        {/* Shortcut / Enter hint */}
        {value.trim() ? (
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#171717] text-white text-[11px] font-medium hover:bg-[#27272A] active:scale-95 spring-transition cursor-pointer shrink-0"
          >
            <span>추가</span>
            <CornerDownLeft className="w-3 h-3" />
          </button>
        ) : (
          <div className="hidden md:flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4F4F5] border border-[#EAEAEA] text-[10.5px] font-medium text-[#71717A] shrink-0">
            <Command className="w-2.5 h-2.5 opacity-60" />
            <span>/ 키로 입력</span>
          </div>
        )}
      </form>

      {/* Live Parsed Preview Pills */}
      {parsed && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1 animate-pop-in">
          <span className="text-[10.5px] font-medium text-[#8E8E93] mr-0.5">
            인식 결과:
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-[#EAEAEA] text-[11px] font-medium text-[#171717]">
            {parsed.dateLabel}
          </span>
          <span className="tabular-nums px-2 py-0.5 rounded-md bg-white border border-[#EAEAEA] text-[11px] font-semibold text-[#171717]">
            {formatMinutesToTime(parsed.startMinutes)} –{' '}
            {formatMinutesToTime(parsed.startMinutes + parsed.duration)}
          </span>
          <span className="tabular-nums px-2 py-0.5 rounded-md bg-white border border-[#EAEAEA] text-[11px] text-[#52525B]">
            {formatDurationLabel(parsed.duration)}
          </span>
          <span
            style={{
              backgroundColor: parsedPalette.bg,
              borderColor: parsedPalette.border,
              color: parsedPalette.text,
            }}
            className="px-2 py-0.5 rounded-md border text-[11px] font-medium"
          >
            #{parsed.category}
          </span>
          <span
            style={{
              backgroundColor: ENERGY_LEVELS[parsed.energyLevel].bg,
              color: ENERGY_LEVELS[parsed.energyLevel].text,
              borderColor: ENERGY_LEVELS[parsed.energyLevel].border,
            }}
            className="px-2 py-0.5 rounded-md border text-[10.5px] font-medium"
          >
            {ENERGY_LEVELS[parsed.energyLevel].badge}
          </span>
          <span className="text-[11.5px] font-semibold text-[#171717] ml-1 truncate max-w-[260px]">
            “{parsed.title}”
          </span>
        </div>
      )}
    </div>
  );
}
