// Centralised design tokens & reusable style objects
// All styling lives in JS - zero external CSS files

export const tokens = {
  navy:       '#1E3A5F',
  navyLight:  '#2A4F82',
  gold:       '#C9A84C',
  goldLight:  '#E8C97E',
  cream:      '#FAF7F2',
  white:      '#FFFFFF',
  gray50:     '#F8F9FA',
  gray100:    '#F1F3F5',
  gray300:    '#CED4DA',
  gray500:    '#868E96',
  gray700:    '#495057',
  gray900:    '#212529',
  red:        '#E03131',
  green:      '#2F9E44',
  shadowSm:   '0 1px 3px rgba(0,0,0,0.08)',
  shadowMd:   '0 4px 16px rgba(0,0,0,0.10)',
  shadowLg:   '0 8px 32px rgba(0,0,0,0.14)',
  radius:     '12px',
  radiusLg:   '20px',
};

export const s = {
  // Layout
  page: { padding: '2rem 0 4rem' },
  container: { maxWidth: 1100, margin: '0 auto', padding: '0 1.25rem' },
  pageNarrow: { maxWidth: 480, margin: '0 auto', padding: '2.5rem 1.25rem' },

  // Card
  card: {
    background: tokens.white,
    borderRadius: tokens.radius,
    boxShadow: tokens.shadowSm,
    border: `1px solid ${tokens.gray100}`,
    padding: '1.5rem',
  },

  // Buttons
  btn: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '0.5rem', padding: '0.65rem 1.4rem', borderRadius: 8,
    fontSize: '0.92rem', fontWeight: 500, border: 'none',
    transition: 'all 0.18s ease', cursor: 'pointer',
  },
  btnPrimary:  { background: tokens.navy, color: '#fff' },
  btnGold:     { background: tokens.gold, color: tokens.navy },
  btnOutline:  { background: 'transparent', border: `1.5px solid ${tokens.navy}`, color: tokens.navy },
  btnDanger:   { background: tokens.red, color: '#fff' },
  btnSm:       { padding: '0.4rem 0.85rem', fontSize: '0.82rem' },
  btnFull:     { width: '100%' },
  btnDisabled: { opacity: 0.55, cursor: 'not-allowed' },

  // Form
  formGroup:   { marginBottom: '1.1rem' },
  formLabel:   {
    display: 'block', fontSize: '0.82rem', fontWeight: 600, color: tokens.gray700,
    marginBottom: '0.35rem', letterSpacing: '0.02em', textTransform: 'uppercase',
  },
  formControl: {
    width: '100%', padding: '0.65rem 0.9rem',
    border: `1.5px solid ${tokens.gray300}`, borderRadius: 8,
    fontSize: '0.95rem', background: '#fff', color: tokens.gray900,
    outline: 'none', transition: 'border-color 0.15s',
  },

  // Badges
  badge:      { display: 'inline-block', padding: '0.25em 0.7em', borderRadius: 6, fontSize: '0.75rem', fontWeight: 600 },
  badgeGreen: { background: '#D3F9D8', color: tokens.green },
  badgeRed:   { background: '#FFE3E3', color: tokens.red },
  badgeGray:  { background: tokens.gray100, color: tokens.gray700 },
  badgeGold:  { background: '#FFF3CD', color: '#856404' },

  // Misc
  divider:    { height: 1, background: tokens.gray100, margin: '1.25rem 0' },
  spinner:    {
    width: 28, height: 28, border: `3px solid ${tokens.gray100}`,
    borderTopColor: tokens.navy, borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  spinnerCenter: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 },
  emptyState: { textAlign: 'center', padding: '3rem 1rem', color: tokens.gray500 },

  // Stat card
  statCard:   {
    background: tokens.white, borderRadius: tokens.radius,
    border: `1px solid ${tokens.gray100}`, padding: '1.25rem 1.5rem',
  },
  statValue:  { fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: tokens.navy, lineHeight: 1 },
  statLabel:  { fontSize: '0.8rem', fontWeight: 500, color: tokens.gray500, marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.04em' },

  // Table UI
  tableWrap:  { overflowX: 'auto' },
  table:      { width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' },
  th:         { background: tokens.gray50, color: tokens.gray700, fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '0.75rem 1rem', textAlign: 'left' },
  td:         { padding: '0.85rem 1rem', borderTop: `1px solid ${tokens.gray100}`, color: tokens.gray700 },

  // Grid helpers
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' },
};

// Merge style objects together
export const cx = (...styles) => Object.assign({}, ...styles.filter(Boolean));

// Responsive grid: collapses on narrow screens
export function useGrid2() {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1024;
  return w < 640 ? { display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' } : s.grid2;
}
