import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, User, Phone, Mail, Scissors, Loader2 } from 'lucide-react';
import { SlotPicker } from '@/components/salon/SlotPicker';
import { apiFetch, fetcher } from '@/lib/api';
import { todayLocal, formatLocalTime, formatLocalDate } from '@/lib/time';

interface Stylist {
  id: string; name: string; bio: string | null; photoUrl: string | null;
  specialties: string[]; slotDuration: number;
}
interface Slot { startTime: string; endTime: string; available: boolean; }
interface AvailabilityData {
  stylist: { id: string; name: string; slotDuration: number; };
  date: string; slots: Slot[]; closed: boolean;
}

const steps = ['Date & Time', 'Your Details', 'Confirm'];

export default function BookingPage() {
  const { stylistId } = useParams<{ stylistId: string }>();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [stylist, setStylist] = useState<Stylist | null>(null);
  const [selectedDate, setSelectedDate] = useState(todayLocal());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [closed, setClosed] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [service, setService] = useState('');

  // Idempotency key — generated once on mount
  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  // Load stylist info
  useEffect(() => {
    fetcher<Stylist[]>('/public/stylists').then((all) => {
      const found = all.find((s) => s.id === stylistId);
      if (found) setStylist(found);
    });
  }, [stylistId]);

  // Load availability when date changes
  useEffect(() => {
    if (!stylistId) return;
    setSlotsLoading(true);
    setSelectedSlot(null);
    fetcher<AvailabilityData>(`/public/stylists/${stylistId}/availability?date=${selectedDate}`)
      .then((data) => {
        setSlots(data.slots);
        setClosed(data.closed);
      })
      .catch(() => { setSlots([]); setClosed(false); })
      .finally(() => setSlotsLoading(false));
  }, [stylistId, selectedDate]);

  const canProceedStep0 = selectedSlot !== null;
  const canProceedStep1 = customerName.trim() && customerPhone.trim() && service.trim();

  const handleSubmit = async () => {
    if (!selectedSlot || !stylistId) return;
    setSubmitting(true);

    const res = await apiFetch<any>('/public/appointments', {
      method: 'POST',
      headers: { 'X-Idempotency-Key': idempotencyKey },
      body: JSON.stringify({
        stylistId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        service: service.trim(),
        startTime: selectedSlot.startTime,
      }),
    });

    setSubmitting(false);

    if (res.data) {
      navigate(`/confirmation/${res.data.id}`);
    } else {
      alert(res.error || 'Booking failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="page-container py-4 flex items-center gap-4">
          <button onClick={() => navigate('/')} className="btn-ghost p-2">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-display text-xl font-semibold">Book Appointment</h1>
            <p className="text-sm text-muted-foreground">{stylist?.name || 'Loading...'}</p>
          </div>
        </div>
      </header>

      <div className="page-container max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-8">
          {/* Left Panel — Stylist Info (sticky on desktop) */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8 glass-card p-6 text-center">
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 border-2 border-border">
                {stylist?.photoUrl ? (
                  <img src={stylist.photoUrl} alt={stylist.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                    <span className="text-xl font-display font-bold">{stylist?.name?.charAt(0)}</span>
                  </div>
                )}
              </div>
              <h2 className="font-display text-lg font-semibold mb-1">{stylist?.name}</h2>
              {stylist?.bio && <p className="text-sm text-muted-foreground mb-3">{stylist.bio}</p>}
              <div className="flex flex-wrap gap-1.5 justify-center">
                {stylist?.specialties.map((s) => (
                  <span key={s} className="badge bg-secondary text-muted-foreground text-[11px]">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel — Steps */}
          <div className="lg:col-span-2">
            {/* Step Indicator */}
            <div className="flex items-center gap-2 mb-8">
              {steps.map((label, i) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    i < step ? 'bg-primary text-primary-foreground' :
                    i === step ? 'bg-primary text-primary-foreground' :
                    'bg-secondary text-muted-foreground'
                  }`}>
                    {i < step ? <Check size={14} /> : i + 1}
                  </div>
                  <span className={`text-sm hidden sm:inline ${i === step ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {label}
                  </span>
                  {i < steps.length - 1 && (
                    <div className={`w-8 h-px ${i < step ? 'bg-primary' : 'bg-border'}`} />
                  )}
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {/* Step 0: Date & Slot */}
              {step === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <SlotPicker
                    stylistId={stylistId || ''}
                    slots={slots}
                    selectedDate={selectedDate}
                    selectedSlot={selectedSlot}
                    onDateChange={setSelectedDate}
                    onSlotSelect={setSelectedSlot}
                    loading={slotsLoading}
                    closed={closed}
                  />

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={() => setStep(1)}
                      disabled={!canProceedStep0}
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 1: Details */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                      <User size={14} /> Full Name *
                    </label>
                    <input
                      type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name" className="input-field"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                      <Phone size={14} /> Phone Number *
                    </label>
                    <input
                      type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210" className="input-field"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                      <Mail size={14} /> Email
                      <span className="text-muted-foreground text-xs font-normal">(optional — get confirmation email)</span>
                    </label>
                    <input
                      type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="your@email.com" className="input-field"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                      <Scissors size={14} /> Service *
                    </label>
                    <input
                      type="text" value={service} onChange={(e) => setService(e.target.value)}
                      placeholder="e.g. Haircut, Balayage, Beard Trim" className="input-field"
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <button onClick={() => setStep(0)} className="btn-secondary">Back</button>
                    <button
                      onClick={() => setStep(2)}
                      disabled={!canProceedStep1}
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      Review <ArrowRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Confirm */}
              {step === 2 && selectedSlot && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="glass-card p-6 space-y-4 mb-6">
                    <h3 className="font-display text-lg font-semibold">Booking Summary</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground text-sm">Stylist</span>
                        <span className="text-sm font-medium">{stylist?.name}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground text-sm">Service</span>
                        <span className="text-sm font-medium">{service}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground text-sm">Date</span>
                        <span className="text-sm font-medium">{formatLocalDate(selectedSlot.startTime, 'dddd, MMMM D YYYY')}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground text-sm">Time</span>
                        <span className="text-sm font-medium">
                          {formatLocalTime(selectedSlot.startTime)} — {formatLocalTime(selectedSlot.endTime)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-muted-foreground text-sm">Name</span>
                        <span className="text-sm font-medium">{customerName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      {submitting ? (
                        <><Loader2 size={16} className="animate-spin" /> Booking...</>
                      ) : (
                        <><Check size={16} /> Confirm Booking</>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
