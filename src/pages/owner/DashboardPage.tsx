import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, DollarSign, Users, TrendingUp, Loader2 } from 'lucide-react';
import { fetcher } from '@/lib/api';
import { AppointmentCard } from '@/components/salon/AppointmentCard';
import { WeeklyHeatmap } from '@/components/salon/WeeklyHeatmap';
import { formatLocalTime, formatLocalDate } from '@/lib/time';

interface DashboardData {
  kpis: {
    todayBookings: number;
    weeklyRevenue: string;
    weeklyCompleted: number;
    activeStylists: number;
    utilization: Array<{ stylistId: string; _count: { id: number } }>;
  };
  todayAppointments: any[];
  upcoming: any[];
  heatmap: Record<string, Record<number, number>>;
  timezone: string;
}

const KPICard = ({ icon: Icon, label, value, trend }: { icon: any; label: string; value: string; trend?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-5"
  >
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon size={18} className="text-primary" />
      </div>
      {trend && <span className="text-xs text-success font-medium">{trend}</span>}
    </div>
    <p className="text-2xl font-bold text-foreground">{value}</p>
    <p className="text-xs text-muted-foreground mt-1">{label}</p>
  </motion.div>
);

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetcher<DashboardData>('/owner/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <div className="skeleton w-10 h-10 rounded-lg" />
              <div className="skeleton w-20 h-7" />
              <div className="skeleton w-24 h-3" />
            </div>
          ))}
        </div>
        <div className="skeleton h-48 rounded-lg" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-container text-center py-16">
        <p className="text-muted-foreground">Failed to load dashboard data.</p>
      </div>
    );
  }

  return (
    <div className="page-container space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="section-title">Dashboard</h1>
        <p className="text-sm text-muted-foreground">{data.timezone}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Calendar} label="Today's Bookings" value={data.kpis.todayBookings.toString()} />
        <KPICard icon={DollarSign} label="Weekly Revenue" value={`₹${Number(data.kpis.weeklyRevenue).toLocaleString()}`} />
        <KPICard icon={TrendingUp} label="Completed This Week" value={data.kpis.weeklyCompleted.toString()} />
        <KPICard icon={Users} label="Active Stylists" value={data.kpis.activeStylists.toString()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Upcoming</h3>
          {data.upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No upcoming appointments</p>
          ) : (
            <div className="space-y-2">
              {data.upcoming.map((appt: any) => (
                <AppointmentCard
                  key={appt.id}
                  {...appt}
                  stylistName={appt.stylist?.name}
                  compact
                />
              ))}
            </div>
          )}
        </div>

        {/* Heatmap */}
        <WeeklyHeatmap data={data.heatmap} />
      </div>

      {/* Today's Appointments */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Today's Schedule</h3>
        {data.todayAppointments.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Calendar size={32} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No appointments today</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.todayAppointments.map((appt: any) => (
              <AppointmentCard
                key={appt.id}
                {...appt}
                stylistName={appt.stylist?.name}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
