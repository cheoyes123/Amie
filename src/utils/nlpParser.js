import {
  CATEGORY_COLOR_MAP,
  END_HOUR,
  START_HOUR,
} from '../constants/theme';
import { addDays, snapMinutes, toDateKey } from './dateUtils';

const HIGH_ENERGY_CATEGORIES = new Set(['디자인', 'UI', '시안', '기획', '리서치', '전략', '개발']);

export function parseNaturalCommand(rawInput, baseDate = new Date()) {
  const input = rawInput.trim();
  if (!input) return null;

  let working = input;
  const today = new Date(baseDate);
  today.setHours(0, 0, 0, 0);

  // 1. Parse Category (#태그)
  let category = '일반';
  let color = 'blue';
  const tagMatch = working.match(/#([가-힣a-zA-Z0-9_-]+)/);
  if (tagMatch) {
    category = tagMatch[1];
    working = working.replace(tagMatch[0], ' ');
    for (const [key, mappedColor] of Object.entries(CATEGORY_COLOR_MAP)) {
      if (category.includes(key)) {
        color = mappedColor;
        break;
      }
    }
  }

  // 2. Parse Date Keyword (오늘, 내일, 모레, 어제, M월 D일, M/D)
  let targetDate = new Date(today);
  let dateLabel = '오늘';

  if (/오늘/.test(working)) {
    working = working.replace(/오늘/, ' ');
    dateLabel = '오늘';
  } else if (/내일/.test(working)) {
    targetDate = addDays(today, 1);
    working = working.replace(/내일/, ' ');
    dateLabel = '내일';
  } else if (/모레/.test(working)) {
    targetDate = addDays(today, 2);
    working = working.replace(/모레/, ' ');
    dateLabel = '모레';
  } else if (/어제/.test(working)) {
    targetDate = addDays(today, -1);
    working = working.replace(/어제/, ' ');
    dateLabel = '어제';
  } else {
    const mdMatch = working.match(/(\d{1,2})\s*[월/]\s*(\d{1,2})\s*일?/);
    if (mdMatch) {
      const m = parseInt(mdMatch[1], 10) - 1;
      const d = parseInt(mdMatch[2], 10);
      targetDate = new Date(today.getFullYear(), m, d);
      working = working.replace(mdMatch[0], ' ');
      dateLabel = `${m + 1}/${d}`;
    }
  }

  // 3. Parse Duration (e.g., 1시간 30분, 1.5시간, 2시간, 45분, 1h, 30m)
  // Parse duration BEFORE start time so "1시간 30분" isn't confused with "30분"
  let duration = 60;
  let durationMatched = false;

  const hrMinMatch = working.match(/(\d+(?:\.\d+)?)\s*시간(?:\s*(\d+)\s*분)?/);
  if (hrMinMatch) {
    const hrs = parseFloat(hrMinMatch[1]);
    const mins = hrMinMatch[2] ? parseInt(hrMinMatch[2], 10) : 0;
    duration = Math.max(15, snapMinutes(Math.round(hrs * 60 + mins)));
    working = working.replace(hrMinMatch[0], ' ');
    durationMatched = true;
  } else {
    // Only match standalone N분 if it's NOT preceded by N시 (e.g. "3시 30분" is start time)
    const minOnlyMatch = working.match(/(?<!시\s*)(\d+)\s*분/);
    if (minOnlyMatch) {
      const parsedMin = parseInt(minOnlyMatch[1], 10);
      duration = Math.max(5, Math.round(parsedMin / 5) * 5);
      working = working.replace(minOnlyMatch[0], ' ');
      durationMatched = true;
    } else {
      const enMatch = working.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|m|min)\b/i);
      if (enMatch) {
        const val = parseFloat(enMatch[1]);
        const unit = enMatch[2].toLowerCase();
        duration = unit.startsWith('h') ? Math.round(val * 60) : Math.round(val);
        duration = Math.max(5, Math.round(duration / 5) * 5);
        working = working.replace(enMatch[0], ' ');
        durationMatched = true;
      }
    }
  }

  // 4. Parse Start Time (HH:MM or 오전/오후 N시 M분/반)
  let startMinutes = null;

  const colonTimeMatch = working.match(/\b(\d{1,2}):(\d{2})\b/);
  if (colonTimeMatch) {
    const h = parseInt(colonTimeMatch[1], 10);
    const m = parseInt(colonTimeMatch[2], 10);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      startMinutes = h * 60 + m;
      working = working.replace(colonTimeMatch[0], ' ');
    }
  }

  if (startMinutes === null) {
    const krTimeMatch = working.match(
      /(오전|오후)?\s*(\d{1,2})\s*시(?:\s*(반|(\d{1,2})\s*분))?/
    );
    if (krTimeMatch) {
      const meridiem = krTimeMatch[1];
      let h = parseInt(krTimeMatch[2], 10);
      let m = 0;
      if (krTimeMatch[3] === '반') {
        m = 30;
      } else if (krTimeMatch[4]) {
        m = parseInt(krTimeMatch[4], 10);
      }
      if (meridiem === '오후' && h < 12) h += 12;
      if (meridiem === '오전' && h === 12) h = 0;
      startMinutes = h * 60 + m;
      working = working.replace(krTimeMatch[0], ' ');
    }
  }

  if (startMinutes === null) {
    const now = new Date();
    const nowMins = snapMinutes(now.getHours() * 60 + now.getMinutes() + 15);
    startMinutes = Math.max(START_HOUR * 60, Math.min(END_HOUR * 60 - duration, nowMins));
  } else {
    startMinutes = Math.max(
      START_HOUR * 60,
      Math.min(END_HOUR * 60 - duration, snapMinutes(startMinutes))
    );
  }

  // 5. Remaining text = Title
  const title = working.replace(/\s+/g, ' ').trim() || `${category} 타임블록`;

  // Infer energy level
  let energyLevel = 'light';
  if (HIGH_ENERGY_CATEGORIES.has(category) || (durationMatched && duration >= 60)) {
    energyLevel = 'high';
  }
  if (/휴식|산책|미팅|회의|점심|커피|체크|회신/.test(title)) {
    energyLevel = 'light';
  }

  // If no duration specified and inferred light task, default to 15m micro-block
  if (!durationMatched && energyLevel === 'light') {
    duration = 15;
  }

  return {
    title,
    date: toDateKey(targetDate),
    dateLabel,
    startMinutes,
    duration,
    durationMatched,
    category,
    color,
    energyLevel,
  };
}
