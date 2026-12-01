import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  Disc3,
  Target,
  Headphones,
  Receipt,
} from 'lucide-react';
import { AMBIENT_TRACKS, PASTEL_COLORS } from '../constants/theme';
import { ambientAudio } from '../utils/ambientAudio';
import {
  formatDurationLabel,
  formatMinutesToTime,
  toDateKey,
} from '../utils/dateUtils';

const TIMER_MODES = [
  { id: 'focus', label: '집중 25m', seconds: 25 * 60 },
  { id: 'short', label: '휴식 5m', seconds: 5 * 60 },
  { id: 'long', label: '긴 휴식 15m', seconds: 15 * 60 },
];

export default function FocusPanel({
  events,
  selectedEvent,
  onSelectEvent,
  onOpenReceipt,
  onTrackTick,
}) {
  const [modeId, setModeId] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);

  const activeMode = TIMER_MODES.find((m) => m.id === modeId) || TIMER_MODES[0];
  const progress = Math.max(
    0,
    Math.min(
      100,
      ((activeMode.seconds - secondsLeft) / activeMode.seconds) * 100
    )
  );
  const currentTrack = AMBIENT_TRACKS[trackIndex];

  const todayKey = toDateKey(new Date());
  const todayCompleted = events.filter(
    (ev) => ev.date === todayKey && ev.completed
  );
  const completedMinutes = todayCompleted.reduce(
    (sum, ev) => sum + ev.duration,
    0
  );

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          playCompletionChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isTimerRunning]);

  useEffect(() => {
    if (!isAudioPlaying) return;
    const id = setInterval(() => {
      onTrackTick?.(currentTrack.id, 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isAudioPlaying, currentTrack.id, onTrackTick]);

  useEffect(() => {
    return () => {
      ambientAudio.pause();
    };
  }, []);

  const playCompletionChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        g.gain.setValueAtTime(0.001, now + i * 0.14);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.14 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 1.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 1.3);
      });
    } catch {
      // ignore audio context block
    }
  };

  const handleModeChange = (mode) => {
    setModeId(mode.id);
    setIsTimerRunning(false);
    setSecondsLeft(mode.seconds);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(activeMode.seconds);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleAudio = () => {
    if (isAudioPlaying) {
      ambientAudio.pause();
      setIsAudioPlaying(false);
    } else {
      ambientAudio.setVolume(volume);
      ambientAudio.play(currentTrack.id);
      setIsAudioPlaying(true);
    }
  };

  const switchTrack = (nextIdx) => {
    const normalized =
      (nextIdx + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    setTrackIndex(normalized);
    if (isAudioPlaying) {
      ambientAudio.play(AMBIENT_TRACKS[normalized].id);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    ambientAudio.setVolume(val);
  };

  const linkedPalette = selectedEvent
    ? PASTEL_COLORS[selectedEvent.color] || PASTEL_COLORS.blue
    : PASTEL_COLORS.peach;

  const prevSelectedIdRef = useRef(selectedEvent?.id);
  useEffect(() => {
    if (selectedEvent && selectedEvent.id !== prevSelectedIdRef.current) {
      prevSelectedIdRef.current = selectedEvent.id;
    }
  }, [selectedEvent]);

  return (
    <aside className="w-[295px] xl:w-[320px] shrink-0 h-full bg-[#FFFFFF] border-l border-[#EAEAEA] flex flex-col justify-between p-4 gap-3.5 overflow-y-auto minimal-scroll select-none">
      <div className="flex flex-col gap-3.5">
        {/* Top Widget: Linked Focus Pomodoro Timer */}
        <section className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA]/70 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#71717A]" />
              <span className="text-[12px] font-semibold text-[#171717]">
                Focus Timer
              </span>
            </div>

            <span
              className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full border ${
                isTimerRunning
                  ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                  : 'bg-white text-[#71717A] border-[#EAEAEA]'
              }`}
            >
              {isTimerRunning ? '집중 중' : '대기'}
            </span>
          </div>

          {/* Linked Event Pill / Selector */}
          <div className="mb-3">
            {selectedEvent ? (
              <div
                style={{
                  backgroundColor: linkedPalette.bg,
                  borderColor: linkedPalette.border,
                }}
                className="rounded-xl border px-3 py-2 spring-transition"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: linkedPalette.accent }}
                  />
                  <span
                    style={{ color: linkedPalette.text }}
                    className="text-[12px] font-semibold truncate"
                  >
                    {selectedEvent.title}
                  </span>
                </div>
                <p
                  style={{ color: linkedPalette.subtext }}
                  className="tabular-nums text-[10.5px] font-medium mt-0.5 pl-3.5"
                >
                  {formatMinutesToTime(selectedEvent.startMinutes)} –{' '}
                  {formatMinutesToTime(
                    selectedEvent.startMinutes + selectedEvent.duration
                  )}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DCDCDC] bg-white px-3 py-2 text-[11.5px] text-[#8E8E93]">
                캘린더 일정을 클릭해 타이머와 연동하세요
              </div>
            )}

            {events.length > 0 && (
              <select
                value={selectedEvent?.id || ''}
                onChange={(e) => onSelectEvent(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-[11.5px] text-[#52525B] focus:outline-none focus:border-[#D4D4D8] cursor-pointer"
              >
                <option value="" disabled>
                  다른 일정 선택하기...
                </option>
                {[...events]
                  .sort(
                    (a, b) =>
                      a.date.localeCompare(b.date) ||
                      a.startMinutes - b.startMinutes
                  )
                  .map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.date.slice(5)} · {formatMinutesToTime(ev.startMinutes)}{' '}
                      · {ev.title}
                    </option>
                  ))}
              </select>
            )}
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#EFEFF1] mb-3">
            {TIMER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m)}
                className={`py-1.5 rounded-lg text-[11px] font-medium spring-transition cursor-pointer ${
                  modeId === m.id
                    ? 'bg-white text-[#171717] shadow-xs'
                    : 'text-[#71717A] hover:text-[#171717]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Countdown Display */}
          <div className="text-center py-1">
            <div className="tabular-nums text-[38px] font-semibold tracking-tight text-[#171717] leading-none">
              {formatTimer(secondsLeft)}
            </div>
            <p className="text-[11px] text-[#8E8E93] mt-1.5">
              {modeId === 'focus'
                ? '한 번에 한 가지 작업에만 몰입해보세요'
                : '잠시 시선을 떼고 숨을 고르세요'}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 mb-3.5 h-1.5 w-full rounded-full bg-[#EAEAEA] overflow-hidden">
            <div
              className="h-full rounded-full spring-transition"
              style={{
                width: `${progress}%`,
                backgroundColor: linkedPalette.accent,
              }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTimerRunning((r) => !r)}
              className="flex-1 h-9 rounded-xl bg-[#171717] hover:bg-[#27272A] active:scale-[0.98] text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5 shadow-xs spring-transition cursor-pointer"
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  일시정지
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  집중 시작
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              title="초기화"
              className="w-9 h-9 rounded-xl border border-[#EAEAEA] bg-white hover:bg-[#F5F5F5] active:scale-95 text-[#52525B] flex items-center justify-center spring-transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Middle Widget: Ambient BGM Player */}
        <section className="rounded-2xl border border-[#EAEAEA] bg-white p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-[#71717A]" />
              <span className="text-[12px] font-semibold text-[#171717]">
                Ambient Sound
              </span>
            </div>

            <div className="flex items-end gap-[3px] h-3.5 px-1">
              <span
                className={`w-[2.5px] rounded-full origin-bottom transition-all ${
                  isAudioPlaying ? 'h-full animate-eq-1' : 'h-1.5'
                }`}
                style={{ backgroundColor: currentTrack.accent }}
              />
              <span
                className={`w-[2.5px] rounded-full origin-bottom transition-all ${
                  isAudioPlaying ? 'h-full animate-eq-2' : 'h-2.5'
                }`}
                style={{ backgroundColor: currentTrack.accent }}
              />
              <span
                className={`w-[2.5px] rounded-full origin-bottom transition-all ${
                  isAudioPlaying ? 'h-full animate-eq-3' : 'h-1.5'
                }`}
                style={{ backgroundColor: currentTrack.accent }}
              />
              <span
                className={`w-[2.5px] rounded-full origin-bottom transition-all ${
                  isAudioPlaying ? 'h-full animate-eq-4' : 'h-2'
                }`}
                style={{ backgroundColor: currentTrack.accent }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAFAFA] border border-[#F1F1F1] mb-3">
            <div
              className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${currentTrack.gradient} shrink-0 flex items-center justify-center shadow-inner overflow-hidden`}
            >
              <div
                className={`w-8 h-8 rounded-full bg-white/40 backdrop-blur-xs border border-white/60 flex items-center justify-center ${
                  isAudioPlaying ? 'animate-spin-slow' : ''
                }`}
              >
                <Disc3 className="w-4 h-4 text-[#171717]/75" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-white border border-[#EAEAEA] text-[#71717A]">
                  {currentTrack.mood}
                </span>
                <span className="tabular-nums text-[10px] text-[#A1A1AA]">
                  {currentTrack.bpmLabel}
                </span>
              </div>
              <h3 className="text-[13px] font-semibold text-[#171717] truncate mt-1">
                {currentTrack.title}
              </h3>
              <p className="text-[10.5px] text-[#71717A] truncate">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              onClick={() => switchTrack(trackIndex - 1)}
              className="w-8 h-8 rounded-full hover:bg-[#F4F4F5] active:scale-95 text-[#52525B] flex items-center justify-center spring-transition cursor-pointer"
              title="이전 트랙"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleAudio}
              className="w-10 h-10 rounded-full bg-[#171717] hover:bg-[#27272A] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.14)] spring-transition cursor-pointer"
              title={isAudioPlaying ? '일시정지' : '재생'}
            >
              {isAudioPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => switchTrack(trackIndex + 1)}
              className="w-8 h-8 rounded-full hover:bg-[#F4F4F5] active:scale-95 text-[#52525B] flex items-center justify-center spring-transition cursor-pointer"
              title="다음 트랙"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-3 px-1">
            <Volume2 className="w-3.5 h-3.5 text-[#A1A1AA] shrink-0" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={volume}
              onChange={handleVolumeChange}
              className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#171717]"
            />
            <span className="tabular-nums text-[10.5px] text-[#8E8E93] w-7 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {AMBIENT_TRACKS.map((track, idx) => {
              const active = idx === trackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    setTrackIndex(idx);
                    if (isAudioPlaying) {
                      ambientAudio.play(track.id);
                    } else {
                      ambientAudio.setVolume(volume);
                      ambientAudio.play(track.id);
                      setIsAudioPlaying(true);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border text-left spring-transition cursor-pointer ${
                    active
                      ? 'bg-[#171717] border-[#171717] text-white'
                      : 'bg-[#FAFAFA] border-[#EAEAEA] text-[#52525B] hover:bg-[#F4F4F5]'
                  }`}
                >
                  <div className="text-[11px] font-medium truncate">
                    {track.title}
                  </div>
                  <div
                    className={`text-[9.5px] truncate ${
                      active ? 'text-white/65' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {track.mood}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom CTA: Time Receipt Button */}
      <button
        type="button"
        onClick={onOpenReceipt}
        className="w-full rounded-2xl border border-[#EAEAEA] bg-[#FFFDF9] hover:bg-[#FAF7F0] hover:border-[#D6D3CD] active:scale-[0.985] px-4 py-3 flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.03)] spring-transition cursor-pointer group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#171717] text-white flex items-center justify-center group-hover:rotate-[-4deg] spring-transition">
            <Receipt className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="text-[12.5px] font-semibold text-[#171717] leading-tight">
              오늘의 영수증 발행
            </p>
            <p className="tabular-nums text-[10.5px] text-[#78716C] mt-0.5">
              완료 {todayCompleted.length}건 ·{' '}
              {completedMinutes > 0
                ? formatDurationLabel(completedMinutes)
                : '0분'}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-[#A8A29E] group-hover:text-[#171717] spring-transition">
          PRINT →
        </span>
      </button>
    </aside>
  );
}
