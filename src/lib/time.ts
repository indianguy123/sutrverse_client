import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export { dayjs };

const SALON_TZ = 'Asia/Kolkata';

export function formatLocalTime(utcDate: string | Date, format: string = 'h:mm A'): string {
  return dayjs(utcDate).tz(SALON_TZ).format(format);
}

export function formatLocalDate(utcDate: string | Date, format: string = 'ddd, MMM D'): string {
  return dayjs(utcDate).tz(SALON_TZ).format(format);
}

export function formatLocalDateTime(utcDate: string | Date): string {
  return dayjs(utcDate).tz(SALON_TZ).format('dddd, MMMM D YYYY [at] h:mm A');
}

export function todayLocal(): string {
  return dayjs().tz(SALON_TZ).format('YYYY-MM-DD');
}

export function isToday(dateStr: string): boolean {
  return dateStr === todayLocal();
}
