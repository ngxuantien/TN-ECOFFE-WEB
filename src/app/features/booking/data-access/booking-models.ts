export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';

export interface BookingArea {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
}

export interface BookingSlot {
  time: string;
  areas: { areaId: string; remaining: number }[];
}

export interface Availability {
  date: string;
  maxDaysAhead: number;
  durationMinutes: number;
  areas: BookingArea[];
  slots: BookingSlot[];
}

export interface CreateReservationRequest {
  date: string;
  time: string;
  guests: number;
  areaId: string;
  customerName: string;
  phone: string;
  note: string;
}

export interface Reservation {
  code: string;
  status: ReservationStatus;
  areaName: string;
  startAt: string;
  endAt: string;
  guests: number;
  customerName: string;
  phone: string;
  note: string | null;
  canCancel: boolean;
}

export interface ReservationSummary {
  codeEnding: string;
  status: ReservationStatus;
  areaName: string;
  startAt: string;
  guests: number;
  canCancel: boolean;
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: 'Chờ quán xác nhận',
  confirmed: 'Đã xác nhận',
  seated: 'Đã nhận bàn',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  no_show: 'Khách không đến',
};
