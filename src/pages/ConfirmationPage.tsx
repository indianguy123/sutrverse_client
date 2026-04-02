import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Calendar, Download, ArrowLeft, Clock, User, Scissors } from 'lucide-react';
import { fetcher } from '@/lib/api';
import { formatLocalDateTime, formatLocalTime, formatLocalDate } from '@/lib/time';

interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  service: string;
  startTime: string;
  endTime: string;
  status: string;
  stylist: {
    name: string;
    photoUrl?: string;
    salon: { name: string; timezone: string; phone?: string; email?: string };
  };
}

export default function ConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetcher<Appointment>(`/public/appointments/${id}`)
      .then(setAppointment)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const downloadICS = () => {
    if (!appointment) return;

    const start = new Date(appointment.startTime);
    const end = new Date(appointment.endTime);
    
    const pad = (n: number) => n.toString().padStart(2, '0');
    const formatICS = (d: Date) => 
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//LuxeStudio//Booking//EN',
      'BEGIN:VEVENT',
      `DTSTART:${formatICS(start)}`,
      `DTEND:${formatICS(end)}`,
      `SUMMARY:${appointment.service} at ${appointment.stylist.salon.name}`,
      `DESCRIPTION:Stylist: ${appointment.stylist.name}\\nBooking ID: ${appointment.id}`,
      `LOCATION:${appointment.stylist.salon.name}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${appointment.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="skeleton w-16 h-16 rounded-full mx-auto" />
          <div className="skeleton w-48 h-6 mx-auto" />
          <div className="skeleton w-64 h-4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Booking not found</p>
          <Link to="/" className="btn-primary">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card max-w-md w-full p-8"
      >
        {/* Success Checkmark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-6"
        >
          <Check size={28} className="text-success" />
        </motion.div>

        <h1 className="font-display text-2xl font-bold text-center mb-2">Booking Confirmed!</h1>
        <p className="text-muted-foreground text-center text-sm mb-8">
          Your appointment has been booked successfully.
        </p>

        {/* Booking Details */}
        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-3 py-2.5 px-4 bg-secondary/50 rounded-lg">
            <User size={16} className="text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Stylist</p>
              <p className="text-sm font-medium">{appointment.stylist.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-2.5 px-4 bg-secondary/50 rounded-lg">
            <Scissors size={16} className="text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Service</p>
              <p className="text-sm font-medium">{appointment.service}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-2.5 px-4 bg-secondary/50 rounded-lg">
            <Calendar size={16} className="text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Date & Time</p>
              <p className="text-sm font-medium">{formatLocalDateTime(appointment.startTime)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-2.5 px-4 bg-secondary/50 rounded-lg">
            <Clock size={16} className="text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Booking ID</p>
              <p className="text-xs font-mono text-muted-foreground">{appointment.id}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button onClick={downloadICS} className="btn-primary w-full inline-flex items-center justify-center gap-2">
            <Download size={16} /> Add to Calendar
          </button>
          <Link to="/" className="btn-secondary w-full inline-flex items-center justify-center gap-2">
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
