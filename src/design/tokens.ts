// 색상 시스템
export const colors = {
  // 베이스 (단일 다크 톤으로 통일)
  bg: {
    base: '#0a0e1a',           // 메인 배경 (모든 씬 공통)
    surface: '#131829',         // 카드/패널
    elevated: '#1c2238',        // 강조 패널
    overlay: 'rgba(10,14,26,0.85)', // 오버레이
  },

  // 액센트 (의미 기반)
  accent: {
    trump: '#dc2626',          // 트럼프/공격/위협 (빨강)
    trumpLight: '#ef4444',
    trumpDim: 'rgba(220,38,38,0.15)',

    chip: '#10b981',           // 칩/스택/긍정 (포커 그린)
    chipLight: '#34d399',
    chipDim: 'rgba(16,185,129,0.15)',

    warning: '#f59e0b',        // 경고/반면교사 (앰버)
    warningLight: '#fbbf24',
    warningDim: 'rgba(245,158,11,0.15)',

    info: '#3b82f6',           // 정보/중립 (블루)
    infoLight: '#60a5fa',
    infoDim: 'rgba(59,130,246,0.15)',
  },

  // 텍스트
  text: {
    primary: '#f1f5f9',        // 본문
    secondary: '#94a3b8',      // 보조
    muted: '#64748b',           // 약함
    inverse: '#0a0e1a',
  },

  // 보더/구분선
  border: {
    subtle: 'rgba(255,255,255,0.06)',
    default: 'rgba(255,255,255,0.12)',
    strong: 'rgba(255,255,255,0.24)',
  },
} as const;

// 타이포그래피 스케일
export const typography = {
  // 폰트 사이즈 (1920x1080 기준)
  size: {
    hero: 132,        // 타이틀 카드
    title: 88,         // 씬 제목
    subtitle: 56,      // 부제
    h1: 72,            // 큰 강조
    h2: 52,            // 중간 강조
    body: 38,          // 본문
    caption: 28,       // 캡션
    small: 22,         // 작은 텍스트
  },

  weight: {
    regular: 400,
    semibold: 600,
    extrabold: 800,
  },

  // 줄간격
  lineHeight: {
    tight: 1.1,
    normal: 1.4,
    relaxed: 1.6,
  },

  // 자간
  letterSpacing: {
    tight: '-0.03em',
    normal: '-0.01em',
    wide: '0.05em',
  },
} as const;

// 여백 시스템 (8px 기반)
export const spacing = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 40,
  xl: 64,
  xxl: 96,
  xxxl: 128,
} as const;

// 보더 라디우스
export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

// 애니메이션 (일관된 timing)
export const motion = {
  // spring 설정 (모든 entrance에 사용)
  spring: {
    soft: { damping: 18, mass: 0.8, stiffness: 100 },
    snappy: { damping: 14, mass: 0.6, stiffness: 180 },
    bouncy: { damping: 10, mass: 0.5, stiffness: 200 },
  },

  // duration (frames @ 30fps)
  duration: {
    fast: 8,    // 약 0.27s
    normal: 15, // 0.5s
    slow: 24,   // 0.8s
    enter: 18,  // 진입 기본값
  },

  // 이징
  easing: {
    out: [0.16, 1, 0.3, 1],     // ease-out-expo
    inOut: [0.65, 0, 0.35, 1],  // ease-in-out
  },
} as const;

// 챕터 색상 매핑 (씬 그룹별 액센트)
export const chapterAccents = {
  intro: 'trump',           // 1-2 인트로
  diagnosis: 'trump',       // 3-5 진단
  bigstack: 'chip',         // 6-8 빅스택 운영
  image: 'info',            // 9-11 테이블 이미지
  position: 'info',         // 12-14 포지션 플레이
  weakness: 'warning',      // 15-19 반면교사
  takeaway: 'chip',         // 20-22 교훈
  outro: 'trump',           // 23-24 결론
} as const;

// 씬 레이아웃 그리드
export const layout = {
  width: 1920,
  height: 1080,

  // 안전 영역
  safeArea: {
    horizontal: 80,    // 양쪽 80px
    top: 40,           // 상단 40px
    bottom: 60,        // 하단 60px (브랜드 마크 영역)
    titleBottom: 280,  // 타이틀 영역 끝 (visual 시작점)
  },

  // 컨텐츠 그리드 (legacy, 일부 컴포넌트 호환용)
  content: {
    maxWidth: 1760,
    titleY: 140,
    bodyTop: 280,
  },
} as const;

// 비주얼 영역 (모든 visual 컴포넌트가 이 영역 안에 렌더링)
// x: 80 ~ 1840 (1760px wide), y: 280 ~ 1020 (740px tall)
export const VISUAL_AREA = {
  width: 1920 - 80 * 2, // 1760
  height: 1080 - 280 - 60, // 740
} as const;

// 효과 (글로우 / 그림자)
// 사용 원칙: hero/outro 메인 타이틀, 강조 통계 숫자, 핵심 결론 단어에만 적용
export const effects = {
  glow: {
    trump: '0 0 40px rgba(220,38,38,0.5), 0 0 80px rgba(220,38,38,0.3)',
    trumpStrong: '0 0 60px rgba(220,38,38,0.7), 0 0 120px rgba(220,38,38,0.4)',
    chip: '0 0 40px rgba(16,185,129,0.5), 0 0 80px rgba(16,185,129,0.3)',
    warning: '0 0 40px rgba(245,158,11,0.5), 0 0 80px rgba(245,158,11,0.3)',
    info: '0 0 40px rgba(59,130,246,0.5), 0 0 80px rgba(59,130,246,0.3)',
    soft: '0 0 30px rgba(255,255,255,0.15)',
  },

  // 카드 그림자
  shadow: {
    sm: '0 4px 12px rgba(0,0,0,0.25)',
    md: '0 8px 24px rgba(0,0,0,0.35)',
    lg: '0 16px 48px rgba(0,0,0,0.45)',
  },
} as const;

// 액센트 키 타입 (의미 기반 4종)
export type AccentKey = 'trump' | 'chip' | 'warning' | 'info';

export type ChapterKey = keyof typeof chapterAccents;

// 액센트 색상 헬퍼 (base/light/dim 한 번에 가져오기)
export function getAccent(key: AccentKey) {
  return {
    base: colors.accent[key],
    light: colors.accent[`${key}Light` as const],
    dim: colors.accent[`${key}Dim` as const],
  };
}

// 액센트 키 → rgb 튜플 (애니메이션 가능한 글로우 빌더용; hex 의 단일 소스 보존)
const ACCENT_RGB: Record<AccentKey, readonly [number, number, number]> = {
  trump: [220, 38, 38],
  chip: [16, 185, 129],
  warning: [245, 158, 11],
  info: [59, 130, 246],
};

// 진입 시 페이드인할 수 있는 textShadow 글로우 빌더
// intensity 0 = 글로우 없음, 1 = effects.glow.{accent} 와 동일 강도
export function glowText(accent: AccentKey, intensity = 1): string {
  const [r, g, b] = ACCENT_RGB[accent];
  const a1 = (0.5 * intensity).toFixed(3);
  const a2 = (0.3 * intensity).toFixed(3);
  return `0 0 40px rgba(${r},${g},${b},${a1}), 0 0 80px rgba(${r},${g},${b},${a2})`;
}

// SVG / 이미지용 drop-shadow 글로우 빌더
export function glowDropShadow(accent: AccentKey, intensity = 1): string {
  const [r, g, b] = ACCENT_RGB[accent];
  const a1 = (0.55 * intensity).toFixed(3);
  const a2 = (0.35 * intensity).toFixed(3);
  return `drop-shadow(0 0 24px rgba(${r},${g},${b},${a1})) drop-shadow(0 0 48px rgba(${r},${g},${b},${a2}))`;
}

// 액센트 색을 임의 알파의 rgba 로 (그라데이션 배경 등에 사용)
export function accentRgba(accent: AccentKey, alpha: number): string {
  const [r, g, b] = ACCENT_RGB[accent];
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}
