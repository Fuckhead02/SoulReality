import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { ArrowLeft, Save, Star } from "lucide-react";
import { ZODIAC_SIGNS, SOUL_SEASONS } from "@/lib/guides";
import { useGetProfile, useSaveProfile } from "@workspace/api-client-react";
import { microInteractions } from "@/lib/microInteractions";

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const { data: profile, refetch } = useGetProfile();

  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthLat, setBirthLat] = useState("");
  const [birthLng, setBirthLng] = useState("");
  const [sunSign, setSunSign] = useState("");
  const [soulSeason, setSoulSeason] = useState("");
  const [burningQuestion, setBurningQuestion] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile && profile.id !== 0) {
      setBirthDate(profile.birthDate ?? "");
      setBirthTime(profile.birthTime ?? "");
      setBirthPlace(profile.birthPlace ?? "");
      setSunSign(profile.sunSign ?? "");
      setSoulSeason(profile.soulSeason ?? "");
      setBurningQuestion(profile.burningQuestion ?? "");
    }
    // Load lat/lng from localStorage
    try {
      const stored = JSON.parse(localStorage.getItem("soulmirror_profile") ?? "{}");
      if (stored.birthLat) setBirthLat(String(stored.birthLat));
      if (stored.birthLng) setBirthLng(String(stored.birthLng));
    } catch { /* ignore */ }
  }, [profile]);

  const saveProfile = useSaveProfile({
    mutation: {
      onSuccess: () => {
        refetch();
        const snap = {
          sunSign,
          soulSeason,
          burningQuestion,
          birthDate: birthDate || undefined,
          birthTime: birthTime || undefined,
          birthLat: birthLat ? parseFloat(birthLat) : undefined,
          birthLng: birthLng ? parseFloat(birthLng) : undefined,
        };
        localStorage.setItem("soulmirror_profile", JSON.stringify(snap));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      },
    },
  });

  const handleSave = () => {
    saveProfile.mutate({
      data: {
        birthDate: birthDate || null,
        birthTime: birthTime || null,
        birthPlace: birthPlace || null,
        sunSign: sunSign || null,
        soulSeason: soulSeason || null,
        burningQuestion: burningQuestion || null,
      },
    });
  };

  const hasChartData = birthDate && (birthLat && birthLng);

  return (
    <div className="flex flex-col h-screen overflow-hidden relative page-enter">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 cosmic-card border-b border-purple-900/30 flex-shrink-0 z-10">
        <button onClick={() => setLocation("/")} className="text-purple-400 hover:text-purple-200 p-1 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <span className="text-gold" style={{ color: "var(--gold)" }}>✦</span>
        <h2 className="font-cinzel text-sm font-semibold text-purple-100 flex-1" style={{ fontFamily: "'Cinzel', serif" }}>
          Your Soul Profile
        </h2>
        {hasChartData && (
          <button
            onClick={() => setLocation("/chat/astrologer")}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: "rgba(196,181,253,0.12)",
              border: "1px solid rgba(196,181,253,0.25)",
              color: "#c4b5fd",
              fontFamily: "'Cinzel', serif",
              fontSize: "0.65rem",
              letterSpacing: "0.05em",
            }}
          >
            <Star size={10} />
            View Chart
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 z-10">
        <motion.div
          {...microInteractions.fadeInUp}
          className="max-w-lg mx-auto"
        >
          <p className="text-sm text-purple-300/45 italic text-center mb-6" style={{ fontFamily: "'Crimson Pro', serif" }}>
            Your celestial coordinates help the guides offer more personalized wisdom.
          </p>

          <div className="space-y-5">
            {/* Sun Sign */}
            <div className="cosmic-card rounded-xl p-5">
              <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-400/65 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>
                ☀ Your Sun Sign
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {ZODIAC_SIGNS.map((sign) => (
                  <button
                    key={sign}
                    onClick={() => setSunSign(sunSign === sign ? "" : sign)}
                    className="px-2 py-2 rounded-lg text-xs transition-all duration-200"
                    style={{
                      background: sunSign === sign ? "rgba(196,181,253,0.15)" : "transparent",
                      border: `1px solid ${sunSign === sign ? "rgba(196,181,253,0.45)" : "rgba(196,181,253,0.12)"}`,
                      color: sunSign === sign ? "#e8d5ff" : "rgba(196,181,253,0.5)",
                      fontFamily: "'Crimson Pro', serif",
                    }}
                  >
                    {sign}
                  </button>
                ))}
              </div>
            </div>

            {/* Soul Season */}
            <div className="cosmic-card rounded-xl p-5">
              <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-400/65 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>
                🌿 Your Soul Season
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {SOUL_SEASONS.map((season) => (
                  <button
                    key={season}
                    onClick={() => setSoulSeason(soulSeason === season ? "" : season)}
                    className="px-3 py-2.5 rounded-lg text-sm transition-all duration-200"
                    style={{
                      background: soulSeason === season ? "rgba(196,181,253,0.15)" : "transparent",
                      border: `1px solid ${soulSeason === season ? "rgba(196,181,253,0.45)" : "rgba(196,181,253,0.12)"}`,
                      color: soulSeason === season ? "#e8d5ff" : "rgba(196,181,253,0.5)",
                      fontFamily: "'Crimson Pro', serif",
                    }}
                  >
                    {season}
                  </button>
                ))}
              </div>
            </div>

            {/* Celestial Coordinates */}
            <div className="cosmic-card rounded-xl p-5 space-y-3">
              <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-400/65" style={{ fontFamily: "'Cinzel', serif" }}>
                🌙 Celestial Coordinates
              </h3>
              <p className="text-xs text-purple-400/35 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                Your birth details power the Cosmic Astrologer's real chart calculations.
              </p>
              <div>
                <label className="text-xs text-purple-400/45 mb-1 block">Birth Date</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full bg-transparent border border-purple-800/35 rounded-lg px-3 py-2 text-sm text-purple-100 focus:outline-none focus:border-purple-600/55 transition-colors"
                  style={{ colorScheme: "dark" }}
                />
              </div>
              <div>
                <label className="text-xs text-purple-400/45 mb-1 block">Birth Time <span className="text-purple-400/25">(optional — improves accuracy)</span></label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full bg-transparent border border-purple-800/35 rounded-lg px-3 py-2 text-sm text-purple-100 focus:outline-none focus:border-purple-600/55 transition-colors"
                  style={{ colorScheme: "dark" }}
                />
              </div>
              <div>
                <label className="text-xs text-purple-400/45 mb-1 block">Birth Place <span className="text-purple-400/25">(city, country)</span></label>
                <input
                  type="text"
                  placeholder="e.g. London, UK"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full bg-transparent border border-purple-800/35 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/25 focus:outline-none focus:border-purple-600/55 transition-colors"
                />
              </div>

              {/* Lat/Lng for precise house calculation */}
              <div className="pt-1 border-t border-purple-800/20">
                <p className="text-xs text-purple-400/30 mb-2" style={{ fontFamily: "'Crimson Pro', serif" }}>
                  For precise house positions (optional):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-purple-400/35 mb-1 block">Latitude</label>
                    <input
                      type="number"
                      placeholder="e.g. 51.5"
                      value={birthLat}
                      onChange={(e) => setBirthLat(e.target.value)}
                      step="0.1"
                      min="-90" max="90"
                      className="w-full bg-transparent border border-purple-800/25 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/20 focus:outline-none focus:border-purple-600/45 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400/35 mb-1 block">Longitude</label>
                    <input
                      type="number"
                      placeholder="e.g. -0.13"
                      value={birthLng}
                      onChange={(e) => setBirthLng(e.target.value)}
                      step="0.1"
                      min="-180" max="180"
                      className="w-full bg-transparent border border-purple-800/25 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/20 focus:outline-none focus:border-purple-600/45 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Burning Question */}
            <div className="cosmic-card rounded-xl p-5">
              <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-400/65 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>
                🔥 Your Burning Question
              </h3>
              <p className="text-xs text-purple-400/35 mb-2 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                The central question your soul is seeking to answer right now.
              </p>
              <textarea
                placeholder="What question lives at the center of your heart?…"
                value={burningQuestion}
                onChange={(e) => setBurningQuestion(e.target.value)}
                rows={3}
                className="w-full bg-transparent border border-purple-800/35 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/25 resize-none focus:outline-none focus:border-purple-600/55 transition-colors"
                style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1rem" }}
              />
            </div>

            {/* Save */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={saveProfile.isPending}
              className="w-full py-3 rounded-xl text-sm font-cinzel tracking-wider transition-all flex items-center justify-center gap-2"
              style={{
                fontFamily: "'Cinzel', serif",
                background: saved ? "rgba(134,239,172,0.12)" : "rgba(212,175,55,0.1)",
                border: `1px solid ${saved ? "rgba(134,239,172,0.35)" : "rgba(212,175,55,0.3)"}`,
                color: saved ? "#86efac" : "#d4af37",
              }}
            >
              {saved ? (
                <>✦ Profile Saved to the Stars</>
              ) : (
                <>
                  <Save size={14} />
                  Save Profile
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
