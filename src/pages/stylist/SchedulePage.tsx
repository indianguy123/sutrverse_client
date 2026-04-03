import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetcher } from '@/lib/api';
import { DayCalendar } from '@/components/salon/DayCalendar';
import { dayjs, todayLocal } from '@/lib/time';
import type { RootState } from '@/store';

export default function SchedulePage() {
  const [date, setDate] = useState(todayLocal());
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetcher<any>(`/stylist/schedule?from=${date}&to=${date}`)
      .then((data) => setAppointments(data.appointments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [date]);

  const goDay = (offset: number) => {
    setDate(dayjs(date).add(offset, 'day').format('YYYY-MM-DD'));
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:justify-between mb-6">
        <h1 className="section-title">My Schedule</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => goDay(-1)} className="btn-ghost p-2">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium min-w-[140px] text-center">
            {dayjs(date).format('dddd, MMM D')}
          </span>
          <button onClick={() => goDay(1)} className="btn-ghost p-2">
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setDate(todayLocal())} className="btn-secondary text-xs">
            Today
          </button>
        </div>
      </div>

      {loading ? (
        <div className="glass-card p-4 space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-12 rounded-md" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">No appointments for this day</p>
        </div>
      ) : (
        <DayCalendar appointments={appointments} date={date} />
      )}
    </div>
  );
}
