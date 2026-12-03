export interface SocialLinks {
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  zalo: string | null;
}

export interface StoreInfo {
  name: string;
  slogan: string | null;
  foundedYear: number | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  mapUrl: string | null;
  social: SocialLinks;
}

/** dayOfWeek: 0 = Chủ nhật ... 6 = Thứ 7 (giống Date.getDay()) */
export interface OpeningHour {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string | null;
  closeTime: string | null;
}

export interface TodayHours {
  /** yyyy-MM-dd theo giờ Việt Nam */
  date: string;
  isOpenToday: boolean;
  openTime: string | null;
  closeTime: string | null;
  isOpenNow: boolean;
  note: string | null;
}

export interface StoreOverview {
  info: StoreInfo;
  openingHours: OpeningHour[];
  today: TodayHours;
}

export const DAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export function formatHours(open: string | null, close: string | null): string {
  return open && close ? `${open} – ${close}` : 'Nghỉ';
}

export function todayHoursLabel(t: TodayHours): string {
  return t.isOpenToday ? formatHours(t.openTime, t.closeTime) : (t.note ?? 'Hôm nay nghỉ');
}

/** Cả tuần cùng giờ thì gộp thành 1 dòng "Mỗi ngày", khác nhau thì liệt kê từng ngày */
export function summarizeWeek(week: OpeningHour[]): { label: string; hours: string }[] {
  if (week.length === 0) return [];
  const rows = week.map((d) => ({
    label: DAY_NAMES[d.dayOfWeek],
    hours: d.isOpen ? formatHours(d.openTime, d.closeTime) : 'Nghỉ',
  }));
  const allSame = rows.every((r) => r.hours === rows[0].hours);
  return allSame ? [{ label: 'Mỗi ngày', hours: rows[0].hours }] : rows;
}

/** Các mốc giờ đặt bàn của một ngày: từ giờ mở tới (giờ đóng - 60 phút), cách nhau 30 phút */
export function buildTimeSlots(week: OpeningHour[], isoDate: string, step = 30, lastBeforeClose = 60): string[] {
  if (!isoDate) return [];
  const day = new Date(`${isoDate}T00:00`).getDay();
  const hours = week.find((d) => d.dayOfWeek === day);
  if (!hours?.isOpen || !hours.openTime || !hours.closeTime) return [];

  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const pad = (n: number) => String(n).padStart(2, '0');

  const slots: string[] = [];
  for (let m = toMinutes(hours.openTime); m <= toMinutes(hours.closeTime) - lastBeforeClose; m += step) {
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}
