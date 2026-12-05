export const colors = {
  bg: '#F5F7FB',
  card: '#FFFFFF',
  text: '#1C2333',
  muted: '#6B7489',
  border: '#E3E7EF',
  primary: '#2F6FED',
  danger: '#D64545',
  dangerBg: '#FDE4E4',
  warn: '#C98A00',
  warnBg: '#FFF4D6',
};

export const LOW_STOCK = 10;

export function formatINR(n) {
  const v = Number(n) || 0;
  const [whole, dec] = v.toFixed(2).split('.');
  // Indian digit grouping: 12,34,567.89
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return `₹${grouped}.${dec}`;
}

export function expiryStatus(dateStr) {
  if (!dateStr) return null;
  const days = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  if (days < 0) return { label: 'Expired', color: colors.danger, bg: colors.dangerBg };
  if (days <= 30) return { label: `${days}d left`, color: colors.warn, bg: colors.warnBg };
  return null;
}
