// Small helpers for text, money and dates
const $ = (id) => document.getElementById(id);
const CURR = { USD: '$' };

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function fmtMoney(v, cur = 'USD', signed = false) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '—';
  const n = Number(v);
  const sym = CURR[cur] || (cur + ' ');
  const sign = signed && n > 0 ? '+' : (n < 0 ? '-' : '');
  const a = Math.abs(n);
  const digits = (cur === 'JPY' || a >= 10000) ? 0 : 2;
  return sign + sym + a.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function fmtPct(v, signed = true) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '—';
  const n = Number(v);
  return (signed && n > 0 ? '+' : '') + n.toFixed(1) + '%';
}

function fmtDay(iso, withYear = false) {
  if (!iso) return '—';
  const far = withYear || iso.slice(0, 4) !== String(new Date().getFullYear());
  return new Date(iso.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(far ? { year: 'numeric' } : {}) });
}

function localDay(iso) {
  return fmtDay(new Date(iso).toLocaleDateString('sv'), true);
}

function fmtWhole(v, cur) {
  return fmtMoney(Math.round(v), cur, true).replace(/\.00$/, '');
}

function fmtPrice(v, cur) {
  return fmtMoney(Number(v), cur).replace(/\.00$/, '');
}

function fmtWhen(iso) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString() ? `today ${time}` : `${fmtDay(d.toLocaleDateString('sv'))} ${time}`;
}

function pnlClass(v) {
  if (v === null || v === undefined) return '';
  return Number(v) > 0 ? 'buy' : (Number(v) < 0 ? 'danger-txt' : '');
}

function tagAt(at, text) {
  const half = Math.ceil(text.length * 3.6);
  return `left:clamp(${half}px, ${at.toFixed(1)}%, calc(100% - ${half}px));transform:translateX(-50%);`;
}
