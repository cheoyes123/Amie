import { START_HOUR, END_HOUR, SNAP_MINUTES, ENERGY_ZONES } from '../constants/theme';

const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date, offset) {
  const next = new Date(date);
  next.setDate(next.getDate() + offset);
  return next;
}

export function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekDates(anchorDate) {
  const monday = startOfWeek(anchorDate);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function formatDayHeader(date) {
  return {
    weekday: KOREAN_DAYS[date.getDay()],
    dayNumber: date.getDate(),
    key: toDateKey(date),
  };
}

export function formatYearMonth(date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
}

export function formatMinutesToTime(totalMinutes) {
  const clamped = Math.max(START_HOUR * 60, Math.min(END_HOUR * 60, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDurationLabel(minutes) {
  if (minutes === null || minutes === undefined) return '시간 미지정';
  if (minutes < 60) return `${minutes}분`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

export function snapMinutes(minutes) {
  return Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
}

export function isLowEnergyOverlap(startMinutes, duration = 30) {
  const lowZone = ENERGY_ZONES.find((z) => z.type === 'low');
  if (!lowZone) return false;
  const endMinutes = startMinutes + duration;
  const overlapStart = Math.max(startMinutes, lowZone.startMinutes);
  const overlapEnd = Math.min(endMinutes, lowZone.endMinutes);
  return overlapEnd - overlapStart >= 15;
}

export function createSeedData(baseDate = new Date()) {
  const today = new Date(baseDate);
  today.setHours(0, 0, 0, 0);
  const todayKey = toDateKey(today);

  const weekDates = getWeekDates(today);
  const tomorrow = addDays(today, 1);
  const yesterday = addDays(today, -1);

  const altDay1 =
    toDateKey(tomorrow) === toDateKey(weekDates[6]) || tomorrow > weekDates[6]
      ? toDateKey(yesterday)
      : toDateKey(tomorrow);

  // 4 sample To-dos with energy levels & micro-durations for light tasks
  const todos = [
    {
      id: 'todo-1',
      title: '온보딩 마이크로 인터랙션 프로토타입 다듬기',
      duration: 60,
      color: 'peach',
      energyLevel: 'high',
      category: '디자인',
      completed: false,
    },
    {
      id: 'todo-2',
      title: '디자인 시스템 컬러 토큰 오타 체크',
      duration: 15,
      color: 'sage',
      energyLevel: 'light',
      category: '정리',
      completed: false,
    },
    {
      id: 'todo-3',
      title: '신규 유저 리서치 인사이트 구조화',
      duration: 60,
      color: 'lavender',
      energyLevel: 'high',
      category: '리서치',
      completed: false,
    },
    {
      id: 'todo-4',
      title: '주간 스프린트 슬랙 코멘트 회신',
      duration: null,
      color: 'blue',
      energyLevel: 'light',
      category: '미팅',
      completed: false,
    },
  ];

  // 4 sample Events on Today (2 completed -> Rug, Plants, Mug, Laptop & Desk Lamp Glow ON!)
  const events = [
    {
      id: 'evt-1',
      title: '모닝 프로덕트 체크인',
      date: todayKey,
      startMinutes: 9 * 60 + 15, // 09:15
      duration: 15,
      color: 'blue',
      energyLevel: 'light',
      category: '미팅',
      completed: true,
      memo: '오늘 집중할 핵심 작업 가볍게 공유',
    },
    {
      id: 'evt-2',
      title: '핵심 타임블로킹 UI 집중 설계',
      date: todayKey,
      startMinutes: 10 * 60 + 15, // 10:15 (peak morning)
      duration: 90,
      color: 'peach',
      energyLevel: 'high',
      category: '디자인',
      completed: true,
      memo: '파스텔 팔레트 균형과 에너지 흐름 배경 틴트 시안 완성',
    },
    {
      id: 'evt-3',
      title: '오후 몰입: 인터랙티브 시안 리서치',
      date: todayKey,
      startMinutes: 15 * 60 + 30, // 15:30
      duration: 60,
      color: 'lavender',
      energyLevel: 'high',
      category: '리서치',
      completed: false,
      memo: '고집중 세컨드 웨이브 진입 전 핵심 레퍼런스 구조화',
    },
    {
      id: 'evt-4',
      title: '가벼운 컴포넌트 QA & 하루 회고',
      date: todayKey,
      startMinutes: 17 * 60, // 17:00
      duration: 20,
      color: 'sage',
      energyLevel: 'light',
      category: '회고',
      completed: false,
      memo: '마이크로 인터랙션 확인 후 오늘의 방 완성하기',
    },
  ];

  // Generate 14 realistic archive days in current month (8 at 100%, 6 at ~50%)
  // + 12 days in previous month so Monthly Cozy Apartment Archive looks rich right away!
  const archiveTemplates = [
    [
      { title: '디자인 시스템 토큰 개편', duration: 90, color: 'peach', energyLevel: 'high', category: '디자인' },
      { title: '프로덕트 위클리 싱크', duration: 30, color: 'blue', energyLevel: 'light', category: '미팅' },
      { title: '사용자 인터뷰 녹취 분석', duration: 60, color: 'lavender', energyLevel: 'high', category: '리서치' },
      { title: '산책 & 가벼운 회고 노트', duration: 20, color: 'sage', energyLevel: 'light', category: '휴식' },
    ],
    [
      { title: '신규 대시보드 와이어프레임', duration: 120, color: 'peach', energyLevel: 'high', category: '디자인' },
      { title: '데일리 스탠드업 체크인', duration: 15, color: 'blue', energyLevel: 'light', category: '미팅' },
      { title: '마이크로 카피라이팅 다듬기', duration: 45, color: 'lemon', energyLevel: 'light', category: '기획' },
    ],
    [
      { title: '결제 플로우 UX 리서치', duration: 90, color: 'lavender', energyLevel: 'high', category: '리서치' },
      { title: '컴포넌트 스펙 QA 리뷰', duration: 45, color: 'sage', energyLevel: 'light', category: '개발' },
      { title: '팀 커피챗 & 레퍼런스 공유', duration: 20, color: 'blue', energyLevel: 'light', category: '미팅' },
      { title: '주간 회고 & 정리', duration: 30, color: 'lemon', energyLevel: 'light', category: '회고' },
    ],
    [
      { title: '브랜드 에디토리얼 시안 작업', duration: 90, color: 'peach', energyLevel: 'high', category: '디자인' },
      { title: '모바일 반응형 그리드 점검', duration: 60, color: 'blue', energyLevel: 'high', category: '디자인' },
      { title: '슬랙 이슈 트리아지', duration: 15, color: 'sage', energyLevel: 'light', category: '정리' },
    ],
  ];

  const addArchiveMonth = (year, month, dayOffsets, prefix) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    dayOffsets.forEach(({ day, fullClear }, idx) => {
      if (day < 1 || day > daysInMonth) return;
      const dKey = toDateKey(new Date(year, month, day));
      if (dKey === todayKey) return;
      const tpl = archiveTemplates[idx % archiveTemplates.length];
      const halfCount = Math.max(1, Math.floor(tpl.length / 2));

      let cursor = 9 * 60 + 30;
      tpl.forEach((item, j) => {
        events.push({
          id: `arch-${prefix}-${day}-${j}`,
          title: item.title,
          date: dKey,
          startMinutes: cursor,
          duration: item.duration,
          color: item.color,
          energyLevel: item.energyLevel,
          category: item.category,
          completed: fullClear ? true : j < halfCount,
          memo: '',
        });
        cursor += item.duration + 30;
      });
    });
  };

  // Pick 14 days in current month (8 full 100%, 6 partial 50%) outside this week if today is start of month
  const curYear = today.getFullYear();
  const curMonth = today.getMonth();
  const curDay = today.getDate();

  const candidatePastDays = [];
  for (let d = 1; d < curDay; d++) candidatePastDays.push(d);

  // If current month is early (e.g. Dec 1), showcase days from day 7..29 so today's week stays clean while the apartment glows!
  const currentMonthSchedule =
    candidatePastDays.length >= 14
      ? [
          { day: Math.max(1, curDay - 1), fullClear: true },
          { day: Math.max(1, curDay - 2), fullClear: false },
          { day: Math.max(1, curDay - 3), fullClear: true },
          { day: Math.max(1, curDay - 4), fullClear: true },
          { day: Math.max(1, curDay - 5), fullClear: false },
          { day: Math.max(1, curDay - 6), fullClear: true },
          { day: Math.max(1, curDay - 8), fullClear: false },
          { day: Math.max(1, curDay - 9), fullClear: true },
          { day: Math.max(1, curDay - 10), fullClear: true },
          { day: Math.max(1, curDay - 11), fullClear: false },
          { day: Math.max(1, curDay - 12), fullClear: true },
          { day: Math.max(1, curDay - 13), fullClear: false },
          { day: Math.max(1, curDay - 15), fullClear: true },
          { day: Math.max(1, curDay - 16), fullClear: false },
        ]
      : [
          { day: 8, fullClear: true },
          { day: 9, fullClear: true },
          { day: 10, fullClear: false },
          { day: 11, fullClear: true },
          { day: 13, fullClear: false },
          { day: 14, fullClear: true },
          { day: 16, fullClear: true },
          { day: 17, fullClear: false },
          { day: 19, fullClear: true },
          { day: 21, fullClear: false },
          { day: 22, fullClear: true },
          { day: 24, fullClear: false },
          { day: 26, fullClear: true },
          { day: 28, fullClear: false },
        ];

  addArchiveMonth(curYear, curMonth, currentMonthSchedule, 'cur');

  // Also seed previous month so navigating to "<" shows an active cozy apartment
  const prevMonthDate = new Date(curYear, curMonth - 1, 1);
  addArchiveMonth(
    prevMonthDate.getFullYear(),
    prevMonthDate.getMonth(),
    [
      { day: 3, fullClear: true },
      { day: 5, fullClear: false },
      { day: 7, fullClear: true },
      { day: 9, fullClear: true },
      { day: 11, fullClear: false },
      { day: 13, fullClear: true },
      { day: 15, fullClear: false },
      { day: 18, fullClear: true },
      { day: 20, fullClear: true },
      { day: 22, fullClear: false },
      { day: 24, fullClear: true },
      { day: 26, fullClear: false },
      { day: 27, fullClear: true },
      { day: 29, fullClear: false },
    ],
    'prev'
  );

  return { todos, events };
}
