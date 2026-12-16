// One place to change the accent colour. Default = Tayyab logo green.
// Preview the video's yellow with  ?accent=yellow  (or set DEFAULT below).
const ACCENTS = {
  green: { hex: '#5cc83c', ink: '#0b1a07' },
  yellow: { hex: '#ffc400', ink: '#0f1012' },
};
const DEFAULT = 'green';
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('accent') : null;
export const ACCENT = ACCENTS[q] || ACCENTS[DEFAULT];
export const ACCENT_INT = parseInt(ACCENT.hex.slice(1), 16);
export function applyTheme() {
  const r = document.documentElement.style;
  r.setProperty('--accent', ACCENT.hex);
  r.setProperty('--accent-ink', ACCENT.ink);
}
