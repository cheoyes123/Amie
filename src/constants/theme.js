export const START_HOUR = 8;
export const END_HOUR = 22;
export const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;
export const HOUR_HEIGHT = 68; // px per hour
export const SNAP_MINUTES = 15;

export const PASTEL_COLORS = {
  blue: {
    id: 'blue',
    label: '스카이 블루',
    bg: '#E0F2FE',
    bgHover: '#BAE6FD',
    border: '#BAE6FD',
    accent: '#38BDF8',
    text: '#0C4A6E',
    subtext: '#0284C7',
    dot: '#38BDF8',
  },
  sage: {
    id: 'sage',
    label: '세이지 그린',
    bg: '#DCFCE7',
    bgHover: '#BBF7D0',
    border: '#BBF7D0',
    accent: '#34D399',
    text: '#064E3B',
    subtext: '#059669',
    dot: '#34D399',
  },
  peach: {
    id: 'peach',
    label: '웜 피치',
    bg: '#FFEDD5',
    bgHover: '#FED7AA',
    border: '#FED7AA',
    accent: '#FB923C',
    text: '#7C2D12',
    subtext: '#EA580C',
    dot: '#FB923C',
  },
  lavender: {
    id: 'lavender',
    label: '라벤더',
    bg: '#F3E8FF',
    bgHover: '#E9D5FF',
    border: '#E9D5FF',
    accent: '#A78BFA',
    text: '#4C1D95',
    subtext: '#7C3AED',
    dot: '#A78BFA',
  },
  lemon: {
    id: 'lemon',
    label: '버터 옐로우',
    bg: '#FEF9C3',
    bgHover: '#FEF08A',
    border: '#FEF08A',
    accent: '#FACC15',
    text: '#713F12',
    subtext: '#CA8A04',
    dot: '#FACC15',
  },
};

export const ENERGY_LEVELS = {
  high: {
    id: 'high',
    badge: '⚡고집중',
    shortLabel: '고집중',
    bg: '#FEF9C3',
    text: '#854D0E',
    border: '#FEF08A',
  },
  light: {
    id: 'light',
    badge: '🌿가벼운 일',
    shortLabel: '가벼운 일',
    bg: '#DCFCE7',
    text: '#065F46',
    border: '#BBF7D0',
  },
};

// Biological circadian energy flow bands on the timegrid
export const ENERGY_ZONES = [
  {
    id: 'peak-morning',
    startMinutes: 9 * 60, // 09:00
    endMinutes: 12 * 60, // 12:00
    label: '⚡ 피크 집중 구간',
    type: 'peak',
    gradient:
      'linear-gradient(180deg, rgba(254, 249, 195, 0.38) 0%, rgba(255, 237, 213, 0.25) 100%)',
    pillBg: 'rgba(254, 249, 195, 0.85)',
    pillText: '#854D0E',
  },
  {
    id: 'rest-afternoon',
    startMinutes: 13 * 60, // 13:00
    endMinutes: 15 * 60, // 15:00
    label: '🌿 식곤증 · 휴식 리듬',
    type: 'low',
    gradient:
      'linear-gradient(180deg, rgba(220, 252, 231, 0.36) 0%, rgba(236, 253, 245, 0.24) 100%)',
    pillBg: 'rgba(220, 252, 231, 0.88)',
    pillText: '#065F46',
  },
  {
    id: 'second-wave',
    startMinutes: 16 * 60, // 16:00
    endMinutes: 18 * 60 + 30, // 18:30
    label: '✨ 오후 몰입 웨이브',
    type: 'peak',
    gradient:
      'linear-gradient(180deg, rgba(243, 232, 255, 0.28) 0%, rgba(224, 242, 254, 0.26) 100%)',
    pillBg: 'rgba(243, 232, 255, 0.85)',
    pillText: '#5B21B6',
  },
];

export const CATEGORY_COLOR_MAP = {
  디자인: 'peach',
  UI: 'peach',
  시안: 'peach',
  기획: 'lavender',
  리서치: 'lavender',
  전략: 'lavender',
  미팅: 'blue',
  회의: 'blue',
  싱크: 'blue',
  휴식: 'sage',
  산책: 'sage',
  리프레시: 'sage',
  개발: 'lemon',
  회고: 'lemon',
  정리: 'lemon',
};

export const HIGH_DURATION_OPTIONS = [
  { label: '30분', minutes: 30 },
  { label: '1시간', minutes: 60 },
  { label: '1.5시간', minutes: 90 },
  { label: '2시간', minutes: 120 },
];

export const LIGHT_DURATION_OPTIONS = [
  { label: '할 일만', minutes: null },
  { label: '10분', minutes: 10 },
  { label: '15분', minutes: 15 },
  { label: '20분', minutes: 20 },
];

export const DURATION_OPTIONS = HIGH_DURATION_OPTIONS;

export const AMBIENT_TRACKS = [
  {
    id: 'lofi',
    title: 'Midnight Lo-fi',
    artist: 'Warm Rhodes & Vinyl',
    mood: 'Deep Focus',
    gradient: 'from-[#FFEDD5] via-[#FEF9C3] to-[#F3E8FF]',
    accent: '#FB923C',
    bpmLabel: '72 BPM',
  },
  {
    id: 'rain',
    title: 'Rainy Studio',
    artist: 'Soft Drizzle & Window',
    mood: 'Calm Flow',
    gradient: 'from-[#E0F2FE] via-[#E0E7FF] to-[#F3E8FF]',
    accent: '#38BDF8',
    bpmLabel: 'Ambient',
  },
  {
    id: 'cafe',
    title: 'Seoul Roastery',
    artist: 'Warm Espresso Murmur',
    mood: 'Creative',
    gradient: 'from-[#FEF9C3] via-[#FFEDD5] to-[#F3E8FF]',
    accent: '#FACC15',
    bpmLabel: 'Binaural',
  },
  {
    id: 'forest',
    title: 'Nordic Breeze',
    artist: 'Pine Air & Harmonics',
    mood: 'Mindful',
    gradient: 'from-[#DCFCE7] via-[#E0F2FE] to-[#FEF9C3]',
    accent: '#34D399',
    bpmLabel: '432 Hz',
  },
];
