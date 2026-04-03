import { useState, useEffect } from 'react';
import { fetcher, apiFetch } from '@/lib/api';
import { AppointmentCard } from '@/components/salon/AppointmentCard';

interface PaginatedData {
  appointments: any[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export default function OwnerAppointmentsPage() {
  const [data, setData] = useState<PaginatedData | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetcher<PaginatedData>(`/owner/appointments?page=${page}&limit=12`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      if (status === 'CANCELLED') {
        const confirmCancel = window.confirm('Are you sure you want to cancel this appointment?');
        if (!confirmCancel) return;
      }

      const res = await apiFetch(`/owner/appointments/${id}/cancel`, {
        method: 'PATCH',
      });

      if (res.error) throw new Error(res.error);

      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          appointments: prev.appointments.map((a) =>
            a.id === id ? { ...a, status } : a
          ),
        };
      });
    } catch (err) {
      console.error('Failed to change status:', err);
      alert('Failed to cancel appointment. Please try again.');
    }
  };

  return (
    <div className="page-container">
      <h1 className="section-title mb-6">All Appointments</h1>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-4 space-y-3">
              <div className="skeleton h-4 w-20 rounded-full" />
              <div className="skeleton h-4 w-40" />
              <div className="skeleton h-3 w-32" />
            </div>
          ))}
        </div>
      ) : !data || data.appointments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">No appointments found</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.appointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                {...appt}
                stylistName={appt.stylist?.name}
                showDate
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm"
              >
                Previous
              </button>
              <span className="flex items-center text-sm text-muted-foreground px-4">
                Page {page} of {data.pagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data!.pagination.totalPages, p + 1))}
                disabled={page === data.pagination.totalPages}
                className="btn-secondary text-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
