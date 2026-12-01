export const START_HOUR = 8;
export const END_HOUR = 22;
export const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;
export const HOUR_HEIGHT = 68; // px per hour
export const SNAP_MINUTES = 15;

export const PASTEL_COLORS = {
  blue: {
    id: 'blue',
    label: '스카이 블루',
    bg: '#EFF6FF',
    bgHover: '#DBEAFE',
    border: '#BFDBFE',
    accent: '#60A5FA',
    text: '#1E3A8A',
    subtext: '#3B82F6',
    dot: '#60A5FA',
  },
  sage: {
    id: 'sage',
    label: '세이지 그린',
    bg: '#ECFDF5',
    bgHover: '#D1FAE5',
    border: '#A7F3D0',
    accent: '#34D399',
    text: '#064E3B',
    subtext: '#059669',
    dot: '#34D399',
  },
  peach: {
    id: 'peach',
    label: '웜 피치',
    bg: '#FFF1EB',
    bgHover: '#FFE4D6',
    border: '#FECDB8',
    accent: '#FB923C',
    text: '#7C2D12',
    subtext: '#EA580C',
    dot: '#FB923C',
  },
  lavender: {
    id: 'lavender',
    label: '라벤더',
    bg: '#F5F3FF',
    bgHover: '#EDE9FE',
    border: '#DDD6FE',
    accent: '#A78BFA',
    text: '#4C1D95',
    subtext: '#7C3AED',
    dot: '#A78BFA',
  },
  lemon: {
    id: 'lemon',
    label: '버터 옐로우',
    bg: '#FEFCE8',
    bgHover: '#FEF9C3',
    border: '#FDE68A',
    accent: '#FBBF24',
    text: '#713F12',
    subtext: '#D97706',
    dot: '#FBBF24',
  },
};

export const ENERGY_LEVELS = {
  high: {
    id: 'high',
    badge: '⚡고집중',
    shortLabel: '고집중',
    bg: '#FEF3C7',
    text: '#92400E',
    border: '#FDE68A',
  },
  light: {
    id: 'light',
    badge: '🌿가벼운 일',
    shortLabel: '가벼운 일',
    bg: '#ECFDF5',
    text: '#065F46',
    border: '#A7F3D0',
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
      'linear-gradient(180deg, rgba(254, 243, 199, 0.34) 0%, rgba(224, 242, 254, 0.28) 100%)',
    pillBg: 'rgba(254, 243, 199, 0.75)',
    pillText: '#92400E',
  },
  {
    id: 'rest-afternoon',
    startMinutes: 13 * 60, // 13:00
    endMinutes: 15 * 60, // 15:00
    label: '🌿 식곤증 · 휴식 리듬',
    type: 'low',
    gradient:
      'linear-gradient(180deg, rgba(209, 250, 229, 0.32) 0%, rgba(236, 253, 245, 0.24) 100%)',
    pillBg: 'rgba(209, 250, 229, 0.8)',
    pillText: '#065F46',
  },
  {
    id: 'second-wave',
    startMinutes: 16 * 60, // 16:00
    endMinutes: 18 * 60 + 30, // 18:30
    label: '✨ 오후 몰입 웨이브',
    type: 'peak',
    gradient:
      'linear-gradient(180deg, rgba(237, 233, 254, 0.24) 0%, rgba(239, 246, 255, 0.24) 100%)',
    pillBg: 'rgba(237, 233, 254, 0.78)',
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

export const DURATION_OPTIONS = [
  { label: '30분', minutes: 30 },
  { label: '45분', minutes: 45 },
  { label: '1시간', minutes: 60 },
  { label: '1.5시간', minutes: 90 },
  { label: '2시간', minutes: 120 },
];

export const AMBIENT_TRACKS = [
  {
    id: 'lofi',
    title: 'Midnight Lo-fi',
    artist: 'Warm Rhodes & Vinyl',
    mood: 'Deep Focus',
    gradient: 'from-[#FFE4D6] via-[#FDE68A] to-[#DDD6FE]',
    accent: '#FB923C',
    bpmLabel: '72 BPM',
  },
  {
    id: 'rain',
    title: 'Rainy Studio',
    artist: 'Soft Drizzle & Window',
    mood: 'Calm Flow',
    gradient: 'from-[#DBEAFE] via-[#E0E7FF] to-[#C7D2FE]',
    accent: '#60A5FA',
    bpmLabel: 'Ambient',
  },
  {
    id: 'cafe',
    title: 'Seoul Roastery',
    artist: 'Warm Espresso Murmur',
    mood: 'Creative',
    gradient: 'from-[#FEF3C7] via-[#FDE68A] to-[#F5D0FE]',
    accent: '#D97706',
    bpmLabel: 'Binaural',
  },
  {
    id: 'forest',
    title: 'Nordic Breeze',
    artist: 'Pine Air & Harmonics',
    mood: 'Mindful',
    gradient: 'from-[#D1FAE5] via-[#ECFDF5] to-[#BFDBFE]',
    accent: '#10B981',
    bpmLabel: '432 Hz',
  },
];
