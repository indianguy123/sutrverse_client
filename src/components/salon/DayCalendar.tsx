import { cn } from '@/lib/utils';
import { formatLocalTime } from '@/lib/time';
import { dayjs } from '@/lib/time';

interface CalendarAppointment {
  id: string;
  customerName: string;
  service: string;
  startTime: string;
  endTime: string;
  status: string;
  isWalkIn?: boolean;
}

interface DayCalendarProps {
  appointments: CalendarAppointment[];
  date?: string;
}

const HOUR_START = 8;
const HOUR_END = 20;
const HOUR_HEIGHT = 120; // Increased px per hour to provide enough space for text

export function DayCalendar({ appointments, date }: DayCalendarProps) {
  const hours = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => i + HOUR_START);

  const getPosition = (timeStr: string) => {
    const d = dayjs(timeStr).tz('Asia/Kolkata');
    const hours = d.hour() + d.minute() / 60;
    return (hours - HOUR_START) * HOUR_HEIGHT;
  };

  const getDuration = (start: string, end: string) => {
    const s = dayjs(start);
    const e = dayjs(end);
    const durationHours = e.diff(s, 'minute') / 60;
    return Math.max(durationHours * HOUR_HEIGHT - 2, 28); // subtract 2px to leave a visual gap between adjacent blocks
  };

  const statusColors: Record<string, string> = {
    CONFIRMED: 'bg-primary/20 border-primary/40 text-primary',
    COMPLETED: 'bg-success/20 border-success/40 text-success',
    CANCELLED: 'bg-destructive/20 border-destructive/40 text-destructive',
    NO_SHOW: 'bg-accent/20 border-accent/40 text-accent',
  };

  return (
    <div className="glass-card p-4 overflow-y-auto max-h-[600px]">
      <div className="relative" style={{ height: `${(HOUR_END - HOUR_START) * HOUR_HEIGHT}px` }}>
        {/* Time grid */}
        {hours.map((hour) => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-border/30"
            style={{ top: `${(hour - HOUR_START) * HOUR_HEIGHT}px` }}
          >
            <span className="absolute -top-2.5 left-0 text-xs text-muted-foreground w-12 text-right pr-3">
              {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
            </span>
          </div>
        ))}

        {/* Now indicator */}
        {(() => {
          const now = dayjs().tz('Asia/Kolkata');
          const currentHour = now.hour() + now.minute() / 60;
          if (currentHour >= HOUR_START && currentHour <= HOUR_END) {
            const isCurrentDay = !date || dayjs().tz('Asia/Kolkata').format('YYYY-MM-DD') === date;
            if (isCurrentDay) {
              return (
                <div
                  className="absolute left-12 right-0 z-20"
                  style={{ top: `${(currentHour - HOUR_START) * HOUR_HEIGHT}px` }}
                >
                  <div className="relative">
                    <div className="absolute -left-1.5 -top-1.5 w-3 h-3 rounded-full bg-destructive" />
                    <div className="h-[2px] bg-destructive" />
                  </div>
                </div>
              );
            }
          }
          return null;
        })()}

        {/* Appointment blocks */}
        {appointments.map((appt) => {
          const top = getPosition(appt.startTime);
          const height = getDuration(appt.startTime, appt.endTime);
          const colors = statusColors[appt.status] || statusColors.CONFIRMED;

          return (
            <div
              key={appt.id}
              className={cn(
                'absolute left-14 right-2 rounded-md border-l-3 px-3 py-1.5 overflow-hidden cursor-pointer',
                'hover:shadow-lg transition-shadow duration-200',
                colors
              )}
              style={{
                top: `${top}px`,
                height: `${Math.max(height, 28)}px`,
                borderLeftWidth: '3px',
              }}
            >
              <p className="text-xs font-medium truncate">{appt.customerName}</p>
              <p className="text-[10px] opacity-70 truncate">
                {appt.service} · {formatLocalTime(appt.startTime)} - {formatLocalTime(appt.endTime)}
              </p>
              {appt.isWalkIn && (
                <span className="text-[9px] opacity-60">Walk-in</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
