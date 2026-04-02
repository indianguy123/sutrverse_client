import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { HeroScene } from '@/components/three/HeroScene';
import { StylistCard } from '@/components/salon/StylistCard';
import { fetcher } from '@/lib/api';

interface Stylist {
  id: string;
  name: string;
  bio: string | null;
  photoUrl: string | null;
  specialties: string[];
  slotDuration: number;
}

export default function LandingPage() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetcher<Stylist[]>('/public/stylists')
      .then(setStylists)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <HeroScene />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background z-10" />

        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles size={16} className="text-primary" />
              <span className="text-xs uppercase tracking-[0.3em] text-primary font-medium">Premium Salon Experience</span>
              <Sparkles size={16} className="text-primary" />
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-[0.9]">
              Luxe
              <span className="gradient-text"> Studio</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Where artistry meets elegance. Book your next transformation with our master stylists.
            </p>

            <motion.a
              href="#stylists"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary inline-flex items-center gap-2 text-base px-8 py-3"
            >
              Book an Appointment
              <ArrowRight size={18} />
            </motion.a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center pt-2">
            <div className="w-1 h-2 rounded-full bg-primary" />
          </div>
        </motion.div>
      </section>

      {/* Stylists Section */}
      <section id="stylists" className="page-container py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Our Stylists
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Each artist brings their unique expertise and passion. Choose your stylist and begin your journey.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-6 space-y-4">
                <div className="skeleton w-24 h-24 rounded-full mx-auto" />
                <div className="skeleton h-5 w-32 mx-auto" />
                <div className="skeleton h-4 w-48 mx-auto" />
                <div className="flex justify-center gap-2">
                  <div className="skeleton h-5 w-16 rounded-full" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                </div>
                <div className="skeleton h-10 rounded-md" />
              </div>
            ))}
          </div>
        ) : stylists.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No stylists available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stylists.map((stylist, i) => (
              <StylistCard key={stylist.id} {...stylist} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="page-container text-center">
          <p className="font-display text-lg text-foreground mb-2">Luxe Studio</p>
          <p className="text-sm text-muted-foreground">42 MG Road, Bengaluru · +91 80 4567 8900</p>
          <p className="text-xs text-muted-foreground/60 mt-4">© 2026 Luxe Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
