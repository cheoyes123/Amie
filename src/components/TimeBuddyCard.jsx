import React from 'react';
import { Sparkles } from 'lucide-react';
import { PASTEL_COLORS } from '../constants/theme';
import TimeBuddySvg, { getBuddyStage } from './TimeBuddySvg';

const STAGE_META = [
  {
    badge: 'Lv.0 대기',
    message: '일정을 완료해 구름 속 친구를 깨워주세요',
  },
  {
    badge: 'Lv.1 구름 뭉게',
    message: '파스텔 구름 친구가 눈을 떴어요!',
  },
  {
    badge: 'Lv.2 귀·꼬리 발현',
    message: '귀여운 귀와 꼬리, 스카프가 생겼어요',
  },
  {
    badge: 'Lv.3 올클리어!',
    message: '반짝이는 별 왕관 타임 버디가 탄생했어요!',
  },
];

export default function TimeBuddyCard({ todayEvents }) {
  const totalCount = todayEvents.length;
  const completedEvents = [...todayEvents]
    .filter((ev) => ev.completed)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  const completedCount = completedEvents.length;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const stage = getBuddyStage(completionRate);
  const meta = STAGE_META[stage];

  const primaryColor = completedEvents[0]?.color || 'blue';
  const secondaryColor =
    completedEvents[1]?.color || completedEvents[0]?.color || 'peach';
  const primaryPalette = PASTEL_COLORS[primaryColor] || PASTEL_COLORS.blue;

  return (
    <section className="rounded-2xl border border-[#EAEAEA] bg-white p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span className="text-[12px] font-semibold text-[#171717]">
            오늘의 타임 버디
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            style={
              stage > 0
                ? {
                    backgroundColor: primaryPalette.bg,
                    color: primaryPalette.text,
                    borderColor: primaryPalette.border,
                  }
                : undefined
            }
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
              stage === 0
                ? 'bg-[#F5F5F5] text-[#71717A] border-[#EAEAEA]'
                : ''
            }`}
          >
            {meta.badge}
          </span>
        </div>
      </div>

      {/* Character Stage Box */}
      <div
        style={{
          background:
            stage === 3
              ? `linear-gradient(180deg, ${primaryPalette.bg}88 0%, #FFFDF9 100%)`
              : '#FAFAFA',
        }}
        className="rounded-xl border border-[#F0F0F0] py-2.5 px-3 flex flex-col items-center justify-center relative overflow-hidden spring-transition"
      >
        <TimeBuddySvg
          stage={stage}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          size={110}
          animate={true}
        />

        <p className="text-[11px] font-medium text-[#52525B] text-center mt-0.5 leading-snug">
          {meta.message}
        </p>
      </div>

      {/* Progress Bar + Evolution Steps */}
      <div className="mt-2.5">
        <div className="flex items-center justify-between text-[10.5px] mb-1">
          <span className="text-[#71717A] tabular-nums">
            오늘 {completedCount}/{totalCount} 완료
          </span>
          <span className="font-semibold text-[#171717] tabular-nums">
            {completionRate}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#EFEFF1] overflow-hidden relative">
          <div
            className="h-full rounded-full spring-transition"
            style={{
              width: `${completionRate}%`,
              backgroundColor:
                stage === 0 ? '#D4D4D8' : primaryPalette.accent,
            }}
          />
        </div>
      </div>
    </section>
  );
}
