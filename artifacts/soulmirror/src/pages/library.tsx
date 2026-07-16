import { useRef } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { ArrowLeft, Play, Pause, Heart } from "lucide-react";
import { MUSIC_CATEGORIES, getTrack, getCategory } from "@/lib/musicLibrary";
import { useMusicPlayer } from "@/lib/musicPlayer";
import { useLanguage } from "@/lib/i18n";

function SwipeRow({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="text-lg">{emoji}</span>
        <h2 className="text-sm tracking-widest uppercase text-purple-200/70" style={{ fontFamily: "'Cinzel', serif" }}>{title}</h2>
      </div>
      <div ref={scrollRef} className="flex gap-3 overflow-x-auto pb-2 px-1 snap-x snap-mandatory" style={{ scrollbarWidth: "thin" }}>
        {children}
      </div>
    </div>
  );
}

function TrackCard({ categoryId, trackId, index }: { categoryId: string; trackId: string; index: number }) {
  const { currentTrack, playing, isLibraryMode, playLibraryTrack, togglePlay, toggleFavorite, isFavorite } = useMusicPlayer();
  const t = getTrack(categoryId, trackId);
  if (!t) return null;
  const isCurrent = isLibraryMode && currentTrack?.id === t.id;
  const fav = isFavorite(categoryId, trackId);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => (isCurrent ? togglePlay() : playLibraryTrack(categoryId, trackId))}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") (isCurrent ? togglePlay() : playLibraryTrack(categoryId, trackId)); }}
      className="relative flex-shrink-0 w-32 h-32 rounded-xl p-3 flex flex-col justify-between text-left cursor-pointer snap-start outline-none"
      style={{
        background: "rgba(10,10,30,0.6)",
        border: isCurrent ? "1px solid rgba(196,181,253,0.7)" : "1px solid rgba(196,181,253,0.15)",
        boxShadow: isCurrent ? "0 0 22px rgba(196,181,253,0.35)" : "none",
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl">🎵</span>
        <button
          onClick={(e) => { e.stopPropagation(); toggleFavorite(categoryId, trackId); }}
          className="cursor-pointer"
        >
          <Heart size={13} color={fav ? "#f472b6" : "#c4b5fd60"} fill={fav ? "#f472b6" : "none"} />
        </button>
      </div>
      <div>
        <div className="text-xs text-purple-100 mb-1">Track {index}</div>
        <div className="flex items-center gap-1.5 text-[10px] text-purple-400/50">
          {isCurrent && playing ? <Pause size={10} /> : <Play size={10} />}
          <span>{isCurrent && playing ? "Playing" : "Play"}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function WisdomMusicLibraryPage() {
  const [, setLocation] = useLocation();
  const { favorites } = useMusicPlayer();
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-y-auto page-enter pb-32">
      <div className="max-w-4xl mx-auto px-4 pt-8">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 text-xs text-purple-400/60 hover:text-purple-200 mb-6 cursor-pointer uppercase tracking-widest">
          <ArrowLeft size={14} /> Back
        </button>

        <h1 className="text-3xl mb-1" style={{ color: "#c4b5fd", fontFamily: "'Cinzel Decorative', serif" }}>
          Meditation Music Library
        </h1>
        <p className="text-sm text-purple-300/40 italic mb-8" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Sacred soundscapes for every chamber of the soul
        </p>

        {favorites.length > 0 && (
          <SwipeRow title={t("player.favorites")} emoji="❤️">
            {favorites.map((f) => {
              const cat = getCategory(f.categoryId);
              const idx = cat?.tracks.findIndex((tr) => tr.id === f.trackId) ?? -1;
              if (idx < 0) return null;
              return <TrackCard key={`${f.categoryId}-${f.trackId}`} categoryId={f.categoryId} trackId={f.trackId} index={idx + 1} />;
            })}
          </SwipeRow>
        )}

        {MUSIC_CATEGORIES.map((cat) => (
          <SwipeRow key={cat.id} title={cat.name} emoji={cat.emoji}>
            {cat.tracks.map((track, i) => (
              <TrackCard key={track.id} categoryId={cat.id} trackId={track.id} index={i + 1} />
            ))}
          </SwipeRow>
        ))}
      </div>
    </div>
  );
}
