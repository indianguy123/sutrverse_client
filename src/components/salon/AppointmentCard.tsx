import { cn } from '@/lib/utils';
import { formatLocalTime, formatLocalDate } from '@/lib/time';
import { Clock, User, Phone, Scissors, MoreVertical } from 'lucide-react';

interface AppointmentCardProps {
  id: string;
  customerName: string;
  customerPhone?: string;
  service: string;
  startTime: string;
  endTime: string;
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  isWalkIn?: boolean;
  stylistName?: string;
  showDate?: boolean;
  compact?: boolean;
  onStatusChange?: (id: string, status: string) => void;
}

const statusConfig = {
  CONFIRMED: { label: 'Confirmed', class: 'badge-confirmed' },
  COMPLETED: { label: 'Completed', class: 'badge-completed' },
  CANCELLED: { label: 'Cancelled', class: 'badge-cancelled' },
  NO_SHOW: { label: 'No Show', class: 'badge-noshow' },
};

export function AppointmentCard({
  customerName,
  customerPhone,
  service,
  startTime,
  endTime,
  status,
  isWalkIn,
  stylistName,
  showDate,
  compact,
}: AppointmentCardProps) {
  const statusInfo = statusConfig[status];

  if (compact) {
    return (
      <div className="flex items-center justify-between py-3 px-4 bg-secondary/50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <User size={14} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{customerName}</p>
            <p className="text-xs text-muted-foreground">{service}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{formatLocalTime(startTime)}</p>
          {stylistName && <p className="text-xs text-muted-foreground">{stylistName}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-4 card-hover">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={cn(statusInfo.class)}>{statusInfo.label}</span>
          {isWalkIn && (
            <span className="badge bg-accent/20 text-accent">Walk-in</span>
          )}
        </div>
        <button className="btn-ghost p-1">
          <MoreVertical size={14} className="text-muted-foreground" />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <User size={14} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{customerName}</span>
        </div>

        {customerPhone && (
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{customerPhone}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Scissors size={14} className="text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{service}</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock size={14} className="text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {showDate && `${formatLocalDate(startTime)} · `}
            {formatLocalTime(startTime)} — {formatLocalTime(endTime)}
          </span>
        </div>

        {stylistName && (
          <div className="flex items-center gap-2 pt-1 border-t border-border/50">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-[10px] font-bold text-primary">{stylistName.charAt(0)}</span>
            </div>
            <span className="text-xs text-muted-foreground">{stylistName}</span>
          </div>
        )}
      </div>
    </div>
  );
}
