const DAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

const toUtcDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

export function addDays(isoDate: string, days: number): string {
  const date = toUtcDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function listDays(from: string, count: number): string[] {
  return from ? Array.from({ length: count }, (_, i) => addDays(from, i)) : [];
}

export function shortDate(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${day}/${month}`;
}

export function dayName(isoDate: string, today: string): string {
  if (isoDate === today) return 'Hôm nay';
  if (isoDate === addDays(today, 1)) return 'Ngày mai';
  return DAY_NAMES[toUtcDate(isoDate).getUTCDay()];
}

export function formatDateTime(utc: string): string {
  const local = new Date(new Date(utc).getTime() + VIETNAM_OFFSET_MS).toISOString();
  const isoDate = local.slice(0, 10);
  return `${local.slice(11, 16)}, ${DAY_NAMES[toUtcDate(isoDate).getUTCDay()]} ${shortDate(isoDate)}`;
}
