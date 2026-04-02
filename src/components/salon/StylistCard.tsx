import { motion } from 'framer-motion';
import { Clock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface StylistCardProps {
  id: string;
  name: string;
  bio?: string | null;
  photoUrl?: string | null;
  specialties: string[];
  slotDuration: number;
  index?: number;
}

export function StylistCard({ id, name, bio, photoUrl, specialties, slotDuration, index = 0 }: StylistCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="glass-card card-hover p-6 flex flex-col items-center text-center cursor-pointer group"
      onClick={() => navigate(`/book/${id}`)}
    >
      {/* Photo */}
      <div className="relative mb-4">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border group-hover:border-primary/50 transition-colors duration-300">
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
              <span className="text-2xl font-display font-bold text-foreground">
                {name.charAt(0)}
              </span>
            </div>
          )}
        </div>
        <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-1.5">
          <Sparkles size={12} />
        </div>
      </div>

      {/* Name */}
      <h3 className="font-display text-lg font-semibold text-foreground mb-1">{name}</h3>

      {/* Bio */}
      {bio && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3 max-w-[240px]">{bio}</p>
      )}

      {/* Specialties */}
      <div className="flex flex-wrap gap-1.5 justify-center mb-4">
        {specialties.slice(0, 3).map((s) => (
          <span key={s} className="badge bg-secondary text-muted-foreground text-[11px]">
            {s}
          </span>
        ))}
        {specialties.length > 3 && (
          <span className="badge bg-secondary text-muted-foreground text-[11px]">
            +{specialties.length - 3}
          </span>
        )}
      </div>

      {/* Slot Duration */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
        <Clock size={12} />
        <span>{slotDuration} min sessions</span>
      </div>

      {/* CTA */}
      <button className="btn-primary w-full text-sm mt-auto group-hover:shadow-lg group-hover:shadow-primary/20 transition-shadow">
        Book Now
      </button>
    </motion.div>
  );
}
