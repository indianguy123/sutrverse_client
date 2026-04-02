import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Loader2, Check } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { dayjs } from '@/lib/time';

export default function WalkInPage() {
  const [form, setForm] = useState({
    customerName: '', customerPhone: '', customerEmail: '',
    service: '', notes: '', price: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const now = new Date();
    const res = await apiFetch('/stylist/walk-in', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        startTime: now.toISOString(),
        price: form.price ? parseFloat(form.price) : undefined,
      }),
    });

    setSubmitting(false);
    if (res.data) {
      setSuccess(true);
      setForm({ customerName: '', customerPhone: '', customerEmail: '', service: '', notes: '', price: '' });
      setTimeout(() => setSuccess(false), 3000);
    } else {
      alert(res.error || 'Failed to log walk-in');
    }
  };

  return (
    <div className="page-container max-w-lg">
      <h1 className="section-title mb-6">Log Walk-In</h1>

      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="glass-card p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium mb-1.5">Customer Name *</label>
          <input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className="input-field" placeholder="Walk-in customer" required />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Phone *</label>
          <input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
            className="input-field" placeholder="+91 98765 43210" required />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Email <span className="text-muted-foreground text-xs">(optional)</span></label>
          <input value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
            className="input-field" placeholder="customer@email.com" type="email" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Service *</label>
          <input value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}
            className="input-field" placeholder="Haircut, Trim, etc." required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Price</label>
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="input-field" placeholder="₹500" type="number" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field" placeholder="Optional" />
          </div>
        </div>

        <button type="submit" disabled={submitting || !form.customerName || !form.customerPhone || !form.service}
          className="btn-primary w-full inline-flex items-center justify-center gap-2">
          {submitting ? <><Loader2 size={16} className="animate-spin" /> Logging...</>
            : success ? <><Check size={16} /> Walk-in Logged!</>
            : <><UserPlus size={16} /> Log Walk-In</>}
        </button>
      </motion.form>
    </div>
  );
}
