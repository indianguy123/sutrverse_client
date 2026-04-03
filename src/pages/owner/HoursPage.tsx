import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { apiFetch, fetcher } from '@/lib/api';

interface HourEntry {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function HoursPage() {
  const [hours, setHours] = useState<HourEntry[]>(
    Array.from({ length: 7 }, (_, i) => ({
      dayOfWeek: i,
      openTime: '09:00',
      closeTime: '18:00',
      isClosed: i === 0, // Sunday closed by default
    }))
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Try to load existing hours from a stylist's salon data
    fetcher<any[]>('/public/stylists')
      .then(() => {
        // Hours are loaded from the owner endpoint if needed, 
        // or we use defaults
      })
      .catch(() => {});
  }, []);

  const updateHour = (day: number, field: keyof HourEntry, value: any) => {
    setHours((prev) =>
      prev.map((h) => (h.dayOfWeek === day ? { ...h, [field]: value } : h))
    );
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await apiFetch<any>('/owner/salon/hours', {
      method: 'PATCH',
      body: JSON.stringify({ hours }),
    });
    setSaving(false);
    if (res.data) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="page-container max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Operating Hours</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary inline-flex items-center gap-2 text-sm"
        >
          {saving ? (
            <><Loader2 size={16} className="animate-spin" /> Saving...</>
          ) : saved ? (
            <><Save size={16} /> Saved!</>
          ) : (
            <><Save size={16} /> Save Changes</>
          )}
        </button>
      </div>

      <div className="space-y-3">
        {hours.map((h) => (
          <div key={h.dayOfWeek} className="glass-card p-4 flex items-center gap-4 flex-wrap sm:flex-nowrap">
            <div className="w-24 shrink-0">
              <span className="text-sm font-medium text-foreground">{DAY_NAMES[h.dayOfWeek]}</span>
            </div>

            <label className="flex items-center gap-2 shrink-0 border-none cursor-pointer">
              <input
                type="checkbox"
                checked={!h.isClosed}
                onChange={(e) => updateHour(h.dayOfWeek, 'isClosed', !e.target.checked)}
                className="w-4 h-4 rounded border-border bg-secondary accent-primary"
              />
              <span className="text-xs text-muted-foreground">Open</span>
            </label>

            {!h.isClosed && (
              <div className="flex items-center gap-2 flex-1 min-w-[200px] sm:min-w-0">
                <input
                  type="time"
                  value={h.openTime}
                  onChange={(e) => updateHour(h.dayOfWeek, 'openTime', e.target.value)}
                  className="input-field text-sm py-1.5 px-2 w-auto"
                />
                <span className="text-muted-foreground text-sm">to</span>
                <input
                  type="time"
                  value={h.closeTime}
                  onChange={(e) => updateHour(h.dayOfWeek, 'closeTime', e.target.value)}
                  className="input-field text-sm py-1.5 px-2 w-auto"
                />
              </div>
            )}

            {h.isClosed && (
              <span className="text-sm text-muted-foreground italic">Closed</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
