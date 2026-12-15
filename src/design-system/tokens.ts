/**
 * Anzaar Restaurant — Typed Design System Tokens
 * Programmatic mirror of /src/styles/tokens.css for strict TypeScript usage.
 */

export const colors = {
  background: {
    main: '#080808',
    secondary: '#101010',
    card: '#181818',
    elevated: '#202020',
  },
  gold: {
    primary: '#D4AF37',
    bright: '#F1CC69',
    deep: '#A77C28',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#D0CCC4',
    muted: '#A39D93',
    onGold: '#080808',
  },
  borders: {
    subtle: '#34312A',
    gold: 'rgba(212, 175, 55, 0.42)',
    error: 'rgba(224, 118, 112, 0.7)',
  },
  semantic: {
    canvas: '#080808',
    secondary: '#101010',
    card: '#181818',
    elevated: '#202020',
    accent: '#D4AF37',
    accentHover: '#F1CC69',
    accentActive: '#A77C28',
    textPrimary: '#FFFFFF',
    textSecondary: '#D0CCC4',
    textMuted: '#A39D93',
    textOnAccent: '#080808',
    success: '#7FB075',
    warning: '#D4AF37',
    error: '#E07670',
  },
} as const;

export const typography = {
  families: {
    serif: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
    sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  scale: {
    displayXl: 'clamp(2.75rem, 5vw, 4.75rem)',
    displayLg: 'clamp(2.15rem, 3.8vw, 3.5rem)',
    headingLg: 'clamp(1.75rem, 2.6vw, 2.375rem)',
    headingMd: '1.5rem',
    headingSm: '1.25rem',
    bodyLg: '1.0625rem',
    bodyMd: '0.9375rem',
    bodySm: '0.8125rem',
    caption: '0.75rem',
  },
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeights: {
    display: 1.06,
    heading: 1.18,
    tight: 1.35,
    body: 1.65,
  },
  letterSpacing: {
    display: '-0.02em',
    heading: '-0.01em',
    body: '0.01em',
    eyebrow: '0.16em',
  },
} as const;

export const spacing = {
  xs: '0.5rem',
  sm: '1rem',
  md: '1.5rem',
  lg: '2rem',
  xl: '3rem',
  '2xl': '4rem',
  '3xl': '6rem',
  containers: {
    narrow: '960px',
    default: '1200px',
    wide: '1440px',
  },
} as const;

export const borders = {
  width: {
    hairline: '1px',
  },
  radius: {
    none: '0px',
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '8px',
  },
} as const;

export const shadows = {
  surface:
    '0 18px 42px -16px rgba(0, 0, 0, 0.85), 0 1px 0 0 rgba(255, 255, 255, 0.03) inset',
  elevated:
    '0 24px 60px -18px rgba(0, 0, 0, 0.92), 0 1px 0 0 rgba(212, 175, 55, 0.1) inset',
  buttonGold: '0 10px 28px -8px rgba(212, 175, 55, 0.45)',
  focusGold: '0 0 0 2px #080808, 0 0 0 4px rgba(212, 175, 55, 0.9)',
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1440,
} as const;

export const buttonTokens = {
  variants: {
    primary: {
      background: colors.gold.primary,
      hoverBackground: colors.gold.bright,
      activeBackground: colors.gold.deep,
      text: colors.text.onGold,
      border: 'transparent',
    },
    secondary: {
      background: 'transparent',
      hoverBackground: colors.gold.primary,
      activeBackground: colors.gold.deep,
      text: colors.text.primary,
      hoverText: colors.text.onGold,
      border: colors.borders.gold,
    },
    ghost: {
      background: 'transparent',
      hoverBackground: colors.background.elevated,
      activeBackground: colors.background.card,
      text: colors.text.secondary,
      hoverText: colors.text.primary,
      border: 'transparent',
    },
  },
  sizes: {
    sm: { minHeight: '38px', paddingX: '16px', paddingY: '8px', fontSize: '0.8125rem' },
    md: { minHeight: '44px', paddingX: '24px', paddingY: '10px', fontSize: '0.875rem' },
    lg: { minHeight: '50px', paddingX: '32px', paddingY: '12px', fontSize: '0.9375rem' },
  },
} as const;

export const motion = {
  durations: {
    fastMs: 150,
    normalMs: 200,
    slowMs: 400,
  },
  easing: {
    editorial: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeOut: [0.16, 1, 0.3, 1] as const,
  },
  compositorOnlyProperties: ['transform', 'opacity', 'filter'] as const,
} as const;

export const designTokens = {
  colors,
  typography,
  spacing,
  borders,
  shadows,
  breakpoints,
  buttonTokens,
  motion,
} as const;

export type DesignTokens = typeof designTokens;
