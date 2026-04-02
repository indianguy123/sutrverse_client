import { useState, useEffect } from 'react';
import { fetcher } from '@/lib/api';
import { AppointmentCard } from '@/components/salon/AppointmentCard';

interface PaginatedData {
  appointments: any[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export default function HistoryPage() {
  const [data, setData] = useState<PaginatedData | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetcher<PaginatedData>(`/stylist/history?page=${page}&limit=12`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="page-container">
      <h1 className="section-title mb-6">Appointment History</h1>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-4 space-y-2">
              <div className="skeleton h-4 w-24 rounded-full" />
              <div className="skeleton h-4 w-48" />
            </div>
          ))}
        </div>
      ) : !data || data.appointments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">No past appointments</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.appointments.map((appt) => (
              <AppointmentCard key={appt.id} {...appt} showDate />
            ))}
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm">Previous</button>
              <span className="flex items-center text-sm text-muted-foreground px-4">Page {page} of {data.pagination.totalPages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page === data.pagination.totalPages} className="btn-secondary text-sm">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
