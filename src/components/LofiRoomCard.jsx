import React from 'react';
import { Home, Sparkles } from 'lucide-react';
import { PASTEL_COLORS } from '../constants/theme';
import LofiRoomSvg from './LofiRoomSvg';

function getRoomStageInfo(completedCount, isAllClear) {
  if (isAllClear && completedCount > 0) {
    return {
      badge: "TODAY'S ROOM COMPLETED ✨",
      message: '알전구와 별똥별이 빛나는 완벽한 밤이 완성됐어요',
      stepLabel: 'ALL CLEAR',
    };
  }
  if (completedCount >= 3) {
    return {
      badge: '노을 & 고양이',
      message: '창밖 초승달 아래 러그 위 고양이까지 찾아왔어요',
      stepLabel: 'STAGE 3',
    };
  }
  if (completedCount === 2) {
    return {
      badge: '책상 스탠드 ON',
      message: '노트북·머그컵과 따뜻한 스탠드 불빛이 켜졌어요',
      stepLabel: 'STAGE 2',
    };
  }
  if (completedCount === 1) {
    return {
      badge: '러그 & 화분 배치',
      message: '포근한 파스텔 러그와 싱그러운 화분이 놓였어요',
      stepLabel: 'STAGE 1',
    };
  }
  return {
    badge: '빈 작업실',
    message: '일정을 완료해 나만의 방을 채워보세요',
    stepLabel: 'STAGE 0',
  };
}

export default function LofiRoomCard({ todayEvents }) {
  const totalCount = todayEvents.length;
  const completedEvents = [...todayEvents]
    .filter((ev) => ev.completed)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  const completedCount = completedEvents.length;
  const isAllClear = totalCount > 0 && completedCount === totalCount;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const rugColor = completedEvents[0]?.color || 'blue';
  const secondaryColor =
    completedEvents[1]?.color || completedEvents[0]?.color || 'peach';
  const rugPalette = PASTEL_COLORS[rugColor] || PASTEL_COLORS.blue;

  const info = getRoomStageInfo(completedCount, isAllClear);

  return (
    <section className="rounded-2xl border border-[#EAEAEA] bg-white p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Home className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
          <span className="text-[12px] font-semibold text-[#171717] truncate">
            오늘의 미니어처 룸
          </span>
        </div>

        <span
          style={
            isAllClear
              ? {
                  backgroundColor: '#FEF9C3',
                  color: '#854D0E',
                  borderColor: '#FEF08A',
                }
              : completedCount > 0
              ? {
                  backgroundColor: rugPalette.bg,
                  color: rugPalette.text,
                  borderColor: rugPalette.border,
                }
              : undefined
          }
          className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
            completedCount === 0
              ? 'bg-[#F5F5F5] text-[#71717A] border-[#EAEAEA]'
              : ''
          }`}
        >
          {info.badge}
        </span>
      </div>

      {/* 4:3 Cutaway Miniature Room SVG Frame */}
      <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#EAEAEA] bg-[#FAF6EE] relative">
        <LofiRoomSvg
          completedCount={completedCount}
          isAllClear={isAllClear}
          rugColor={rugColor}
          secondaryColor={secondaryColor}
          animate={true}
          className="w-full h-full object-cover"
        />

        {isAllClear && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-[#FEF08A] text-[9.5px] font-semibold flex items-center gap-1 animate-pop-in">
            <Sparkles className="w-2.5 h-2.5" />
            100% COZY ROOM
          </div>
        )}
      </div>

      {/* Flavor text + Step progress */}
      <div className="mt-2.5">
        <p className="text-[11px] font-medium text-[#52525B] leading-snug">
          {info.message}
        </p>

        <div className="mt-2 flex items-center justify-between text-[10.5px] mb-1">
          <span className="text-[#71717A] tabular-nums">
            완료 {completedCount}/{totalCount}개 소품
          </span>
          <span className="font-semibold text-[#171717] tabular-nums">
            {completionRate}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#EFEFF1] overflow-hidden">
          <div
            className="h-full rounded-full spring-transition"
            style={{
              width: `${completionRate}%`,
              backgroundColor:
                completedCount === 0
                  ? '#D4D4D8'
                  : isAllClear
                  ? '#FACC15'
                  : rugPalette.accent,
            }}
          />
        </div>
      </div>
    </section>
  );
}
