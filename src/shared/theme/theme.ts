/** The app's only source of colours, spacing and type sizes. Screens never hard-code these. */
export const colors = {
  background: '#0B0B0C',
  card: '#16161A',
  cardPressed: '#1E1E23',
  border: '#26262C',
  text: '#FFFFFF',
  textMuted: '#8E8E93',
  accent: '#C8F03C',
  onAccent: '#0B0B0C',
  danger: '#FF453A',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { md: 12, lg: 16, pill: 999 } as const;

export const type = {
  label: { fontSize: 13, fontWeight: '500' as const, color: colors.textMuted },
  body: { fontSize: 16, fontWeight: '400' as const, color: colors.text },
  title: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  value: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  hero: { fontSize: 64, fontWeight: '700' as const, color: colors.text },
} as const;

/** Numbers that change while you look at them keep the same width. */
export const tabularNums = { fontVariant: ['tabular-nums' as const] };
