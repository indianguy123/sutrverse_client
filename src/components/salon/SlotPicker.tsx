import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { dayjs } from '@/lib/time';
import { formatLocalTime } from '@/lib/time';

interface Slot {
  startTime: string;
  endTime: string;
  available: boolean;
}

interface SlotPickerProps {
  stylistId: string;
  slots: Slot[];
  selectedDate: string;
  selectedSlot: Slot | null;
  onDateChange: (date: string) => void;
  onSlotSelect: (slot: Slot) => void;
  loading?: boolean;
  closed?: boolean;
}

export function SlotPicker({
  slots,
  selectedDate,
  selectedSlot,
  onDateChange,
  onSlotSelect,
  loading,
  closed,
}: SlotPickerProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  // Generate 7 days starting from today + weekOffset
  const today = dayjs().tz('Asia/Kolkata');
  const startOfWeek = today.add(weekOffset * 7, 'day');
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = startOfWeek.add(i, 'day');
    return {
      date: d.format('YYYY-MM-DD'),
      dayName: d.format('ddd'),
      dayNum: d.format('D'),
      monthName: d.format('MMM'),
      isToday: d.isSame(today, 'day'),
      isPast: d.isBefore(today, 'day'),
    };
  });

  return (
    <div className="space-y-6">
      {/* Date Picker */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Select Date</h3>
          <div className="flex gap-1">
            <button
              onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
              disabled={weekOffset === 0}
              className="btn-ghost p-1.5 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="btn-ghost p-1.5"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {days.map((day) => (
            <button
              key={day.date}
              onClick={() => !day.isPast && onDateChange(day.date)}
              disabled={day.isPast}
              className={cn(
                'flex flex-col items-center py-2 px-1 sm:py-3 sm:px-2 rounded-lg transition-all duration-200 text-center',
                day.date === selectedDate
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                  : day.isPast
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-secondary hover:bg-secondary-hover text-foreground',
                day.isToday && day.date !== selectedDate && 'ring-1 ring-primary/50'
              )}
            >
              <span className="text-[10px] uppercase tracking-wider opacity-70">{day.dayName}</span>
              <span className="text-base sm:text-lg font-semibold">{day.dayNum}</span>
              <span className="text-[10px] opacity-60">{day.monthName}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Slots Grid */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Available Slots</h3>
        
        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton h-10 rounded-md" />
            ))}
          </div>
        ) : closed ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">Salon is closed on this day</p>
          </div>
        ) : slots.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No slots available for this date</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDate}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-3 sm:grid-cols-4 gap-2"
            >
              {slots.map((slot, i) => (
                <motion.button
                  key={slot.startTime}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => slot.available && onSlotSelect(slot)}
                  disabled={!slot.available}
                  className={cn(
                    'py-2.5 px-3 rounded-md text-sm font-medium transition-all duration-200',
                    slot.available
                      ? selectedSlot?.startTime === slot.startTime
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]'
                        : 'bg-secondary text-foreground hover:bg-secondary-hover hover:scale-[1.02] active:scale-[0.97]'
                      : 'bg-muted text-muted-foreground/40 cursor-not-allowed line-through'
                  )}
                >
                  {formatLocalTime(slot.startTime)}
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
