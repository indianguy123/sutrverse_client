import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Scissors } from 'lucide-react';
import { Link } from 'react-router-dom';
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
    <div className="min-h-screen bg-background relative selection:bg-primary/30">
      {/* Navbar with Portals */}
      <nav className="absolute top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-6 md:px-12 backdrop-blur-sm">
        <div className="font-display text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <span>Luxe<span className="text-primary italic font-normal">Studio</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Stylist Portal
          </Link>
          <Link
            to="/login"
            className="text-sm font-medium bg-foreground/5 border border-foreground/10 text-foreground px-6 py-2.5 rounded-full hover:bg-foreground hover:text-background transition-all shadow-sm backdrop-blur-md"
          >
            Admin Access
          </Link>
        </div>
      </nav>

      {/* Modern Hero Section with Mesh Gradient */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
        {/* Animated Mesh Gradient Background */}
        <div className="absolute inset-0 z-0 overflow-hidden mix-blend-normal opacity-40 dark:opacity-60">
          <motion.div 
            animate={{ 
              x: [0, 200, -100, 0], 
              y: [0, -150, 100, 0],
              scale: [1, 1.3, 0.8, 1],
              rotate: [0, 180, 360]
            }} 
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] rounded-full bg-primary/40 blur-[130px]" 
          />
          <motion.div 
            animate={{ 
              x: [0, -150, 100, 0], 
              y: [0, 150, -100, 0],
              scale: [1, 0.9, 1.2, 1],
              rotate: [360, 180, 0]
            }} 
            transition={{ duration: 18, repeat: Infinity, ease: "linear", delay: 1 }}
            className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[80%] rounded-full bg-purple-600/30 blur-[150px]" 
          />
        </div>
        
        {/* Radial vignette for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--background)_100%)] z-[2] mix-blend-normal opacity-80" />

        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto mt-12 w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="inline-flex items-center justify-center gap-2 mb-10 px-5 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md"
            >
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs sm:text-sm uppercase tracking-[0.2em] text-foreground/80 font-medium">Elevate Your Style</span>
            </motion.div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-[7rem] font-bold text-foreground mb-8 leading-[1.05] tracking-tight">
              Artistry in every <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">Detail.</span>
            </h1>

            <p className="text-lg sm:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed font-light">
              Experience the pinnacle of hair design and care. Book your next transformation with our master stylists.
            </p>

            <motion.a
              href="#stylists"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative inline-flex items-center justify-center gap-3 text-lg px-10 py-5 bg-foreground text-background font-medium rounded-full overflow-hidden shadow-2xl transition-all hover:shadow-primary/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Scissors size={20} className="relative z-10" />
              <span className="relative z-10">Book an Appointment</span>
              <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 hidden sm:block"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-foreground/20 flex items-start justify-center pt-2">
            <div className="w-1 h-2 rounded-full bg-foreground/60" />
          </div>
        </motion.div>
      </section>

      {/* Stylists Section */}
      <section id="stylists" className="page-container py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Our Stylists
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
            Each artist brings their unique expertise and passion. Choose your stylist and begin your journey.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-8 space-y-5 rounded-3xl border border-border/50">
                <div className="skeleton w-32 h-32 rounded-full mx-auto" />
                <div className="skeleton h-6 w-40 mx-auto" />
                <div className="skeleton h-4 w-56 mx-auto" />
                <div className="flex justify-center gap-3 mt-4">
                  <div className="skeleton h-7 w-20 rounded-full" />
                  <div className="skeleton h-7 w-24 rounded-full" />
                </div>
                <div className="skeleton h-12 rounded-xl mt-6" />
              </div>
            ))}
          </div>
        ) : stylists.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border border-border/50">
            <p className="text-lg text-muted-foreground">No stylists available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stylists.map((stylist, i) => (
              <StylistCard key={stylist.id} {...stylist} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-16 bg-muted/10">
        <div className="page-container flex flex-col items-center justify-center text-center">
          <div className="flex justify-center items-center gap-2 mb-6 text-foreground">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-display text-xl font-bold">Luxe<span className="text-primary italic font-normal">Studio</span></span>
          </div>
          <p className="text-muted-foreground font-light mb-8 max-w-sm">
            42 MG Road, Bengaluru <br/> +91 80 4567 8900
          </p>
          <div className="w-24 h-px bg-border mb-8" />
          <p className="text-sm text-muted-foreground/60">© 2026 Luxe Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
