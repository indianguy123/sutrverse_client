import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { dayjs } from '@/lib/time';

interface HeatmapData {
  [date: string]: {
    [hour: number]: number;
  };
}

interface WeeklyHeatmapProps {
  data: HeatmapData;
  timezone?: string;
}

const HOURS = Array.from({ length: 10 }, (_, i) => i + 9); // 9 AM to 6 PM
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WeeklyHeatmap({ data }: WeeklyHeatmapProps) {
  const { dates, maxVal } = useMemo(() => {
    const today = dayjs().tz('Asia/Kolkata');
    const monday = today.startOf('week').add(1, 'day');
    const dates = Array.from({ length: 7 }, (_, i) => monday.add(i, 'day').format('YYYY-MM-DD'));
    
    let maxVal = 0;
    Object.values(data).forEach((hours) => {
      Object.values(hours).forEach((count) => {
        if (count > maxVal) maxVal = count;
      });
    });

    return { dates, maxVal: maxVal || 1 };
  }, [data]);

  const getIntensity = (count: number): string => {
    if (count === 0) return 'bg-secondary';
    const ratio = count / maxVal;
    if (ratio <= 0.25) return 'bg-primary/20';
    if (ratio <= 0.5) return 'bg-primary/40';
    if (ratio <= 0.75) return 'bg-primary/60';
    return 'bg-primary/90';
  };

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Weekly Booking Density
      </h3>
      
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          {/* Hour labels */}
          <div className="flex gap-1 mb-1 pl-12">
            {HOURS.map((h) => (
              <div key={h} className="flex-1 text-center text-[10px] text-muted-foreground">
                {h > 12 ? `${h - 12}p` : h === 12 ? '12p' : `${h}a`}
              </div>
            ))}
          </div>

          {/* Grid */}
          {dates.map((date, dayIdx) => (
            <div key={date} className="flex items-center gap-1 mb-1">
              <span className="w-10 text-xs text-muted-foreground text-right pr-2">
                {DAY_NAMES[dayIdx]}
              </span>
              {HOURS.map((hour) => {
                const count = data[date]?.[hour] || 0;
                return (
                  <div
                    key={hour}
                    className={cn(
                      'flex-1 h-6 rounded-sm transition-colors duration-200 cursor-default',
                      getIntensity(count)
                    )}
                    title={`${DAY_NAMES[dayIdx]} ${hour}:00 — ${count} booking${count !== 1 ? 's' : ''}`}
                  />
                );
              })}
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center justify-end gap-1 mt-3">
            <span className="text-[10px] text-muted-foreground mr-1">Less</span>
            <div className="w-3 h-3 rounded-sm bg-secondary" />
            <div className="w-3 h-3 rounded-sm bg-primary/20" />
            <div className="w-3 h-3 rounded-sm bg-primary/40" />
            <div className="w-3 h-3 rounded-sm bg-primary/60" />
            <div className="w-3 h-3 rounded-sm bg-primary/90" />
            <span className="text-[10px] text-muted-foreground ml-1">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
