const OPEN_BIDDING_STATUSES = new Set([
  'aktif',
  'segera ditutup',
  'active',
  'open',
  'closing soon',
]);

export function canSubmitBidding(status?: string) {
  const normalizedStatus = (status || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
  return OPEN_BIDDING_STATUSES.has(normalizedStatus);
}

export function formatJakartaDateTime(value?: string) {
  if (!value) return '';

  const normalizedValue = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value)
    ? `${value.replace(' ', 'T').replace(/Z$/i, '')}Z`
    : value;
  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) return value;

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);

  return `${formattedDate} WIB`;
}
