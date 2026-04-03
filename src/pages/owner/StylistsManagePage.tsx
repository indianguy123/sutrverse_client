import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { apiFetch, fetcher } from '@/lib/api';
import { PhotoUpload } from '@/components/salon/PhotoUpload';

interface Stylist {
  id: string; name: string; bio: string | null; photoUrl: string | null;
  specialties: string[]; slotDuration: number; isActive: boolean;
}

export default function StylistsManagePage() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Stylist | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '', bio: '', photoUrl: '', specialties: '', slotDuration: 30,
  });

  useEffect(() => {
    loadStylists();
  }, []);

  const loadStylists = async () => {
    try {
      const data = await fetcher<Stylist[]>('/public/stylists');
      setStylists(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', bio: '', photoUrl: '', specialties: '', slotDuration: 30 });
    setDrawerOpen(true);
  };

  const openEdit = (s: Stylist) => {
    setEditing(s);
    setForm({
      name: s.name,
      bio: s.bio || '',
      photoUrl: s.photoUrl || '',
      specialties: s.specialties.join(', '),
      slotDuration: s.slotDuration,
    });
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      name: form.name,
      bio: form.bio || null,
      photoUrl: form.photoUrl || null,
      specialties: form.specialties.split(',').map((s) => s.trim()).filter(Boolean),
      slotDuration: form.slotDuration,
    };

    if (editing) {
      await apiFetch(`/owner/stylists/${editing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/owner/stylists', { method: 'POST', body: JSON.stringify(payload) });
    }

    setSaving(false);
    setDrawerOpen(false);
    loadStylists();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this stylist?')) return;
    await apiFetch(`/owner/stylists/${id}`, { method: 'DELETE' });
    loadStylists();
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:justify-between mb-6">
        <h1 className="section-title">Stylists</h1>
        <button onClick={openAdd} className="btn-primary inline-flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Stylist
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-6 space-y-4">
              <div className="skeleton w-20 h-20 rounded-full mx-auto" />
              <div className="skeleton h-5 w-32 mx-auto" />
              <div className="skeleton h-4 w-48 mx-auto" />
            </div>
          ))}
        </div>
      ) : stylists.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground mb-4">No stylists added yet</p>
          <button onClick={openAdd} className="btn-primary text-sm">Add Your First Stylist</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stylists.map((s) => (
            <motion.div
              key={s.id}
              layout
              className="glass-card p-6 text-center"
            >
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-3 border-2 border-border">
                {s.photoUrl ? (
                  <img src={s.photoUrl} alt={s.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                    <span className="text-xl font-bold">{s.name.charAt(0)}</span>
                  </div>
                )}
              </div>
              <h3 className="font-display text-base font-semibold mb-1">{s.name}</h3>
              {s.bio && <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{s.bio}</p>}
              <div className="flex flex-wrap gap-1 justify-center mb-3">
                {s.specialties.map((sp) => (
                  <span key={sp} className="badge bg-secondary text-muted-foreground text-[10px]">{sp}</span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mb-3">{s.slotDuration} min slots</p>
              <div className="flex gap-2 justify-center">
                <button onClick={() => openEdit(s)} className="btn-ghost text-xs inline-flex items-center gap-1">
                  <Edit2 size={12} /> Edit
                </button>
                <button onClick={() => handleDelete(s.id)} className="btn-ghost text-xs text-destructive inline-flex items-center gap-1">
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-card border-l border-border z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-lg font-semibold">
                    {editing ? 'Edit Stylist' : 'Add Stylist'}
                  </h2>
                  <button onClick={() => setDrawerOpen(false)} className="btn-ghost p-1.5">
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-2">Photo</label>
                    <PhotoUpload
                      currentUrl={form.photoUrl || undefined}
                      onUpload={(url) => setForm({ ...form, photoUrl: url })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field"
                      placeholder="Stylist name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Bio</label>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setForm({ ...form, bio: e.target.value })}
                      className="input-field min-h-[80px] resize-none"
                      placeholder="Brief description..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Specialties</label>
                    <input
                      value={form.specialties}
                      onChange={(e) => setForm({ ...form, specialties: e.target.value })}
                      className="input-field"
                      placeholder="Comma separated: Balayage, Highlights, Cuts"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Slot Duration</label>
                    <select
                      value={form.slotDuration}
                      onChange={(e) => setForm({ ...form, slotDuration: Number(e.target.value) })}
                      className="input-field"
                    >
                      <option value={30}>30 minutes</option>
                      <option value={60}>60 minutes</option>
                    </select>
                  </div>

                  <button
                    onClick={handleSave}
                    disabled={!form.name || saving}
                    className="btn-primary w-full inline-flex items-center justify-center gap-2"
                  >
                    {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : editing ? 'Update Stylist' : 'Add Stylist'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
