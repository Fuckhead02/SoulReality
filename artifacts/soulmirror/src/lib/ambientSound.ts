export type AmbientSoundId = "off" | "rain" | "ocean" | "wind" | "temple-bells";

export const AMBIENT_SOUNDS: { id: AmbientSoundId; label: string; symbol: string }[] = [
  { id: "off", label: "Silence", symbol: "○" },
  { id: "rain", label: "Rain", symbol: "☔" },
  { id: "ocean", label: "Ocean", symbol: "≈" },
  { id: "wind", label: "Wind", symbol: "〜" },
  { id: "temple-bells", label: "Temple Bells", symbol: "𖠋" },
];

const STORAGE_KEY = "soulmirror.ambient";

export interface AmbientPrefs {
  sound: AmbientSoundId;
  volume: number; // 0-1
}

export function loadAmbientPrefs(): AmbientPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { sound: "off", volume: 0.35 };
    const parsed = JSON.parse(raw);
    return {
      sound: AMBIENT_SOUNDS.some((s) => s.id === parsed.sound) ? parsed.sound : "off",
      volume: typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : 0.35,
    };
  } catch {
    return { sound: "off", volume: 0.35 };
  }
}

export function saveAmbientPrefs(prefs: AmbientPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors (e.g. private browsing)
  }
}

/**
 * Builds a looping noise-based ambient sound graph in the given AudioContext,
 * connected to `destination`. Returns a stop() to tear it down.
 */
export function buildAmbientGraph(
  ctx: AudioContext,
  destination: AudioNode,
  sound: AmbientSoundId
): { stop: () => void } | null {
  if (sound === "off") return null;

  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buffer;
  noiseSrc.loop = true;

  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const extraNodes: AudioScheduledSourceNode[] = [];

  if (sound === "rain") {
    filter.type = "highpass";
    filter.frequency.value = 1500;
    gain.gain.value = 0.25;
  } else if (sound === "ocean") {
    filter.type = "lowpass";
    filter.frequency.value = 700;
    gain.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
    extraNodes.push(lfo);
  } else if (sound === "wind") {
    filter.type = "bandpass";
    filter.frequency.value = 500;
    filter.Q.value = 0.6;
    gain.gain.value = 0.35;
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    extraNodes.push(lfo);
  } else if (sound === "temple-bells") {
    filter.type = "lowpass";
    filter.frequency.value = 100;
    gain.gain.value = 0.02; // near-silent noise bed under the bells

    // periodic bell tone
    let bellTimer: number | null = null;
    const playBell = () => {
      const now = ctx.currentTime;
      const bellFreqs = [523.25, 659.25, 784.0];
      const freq = bellFreqs[Math.floor(Math.random() * bellFreqs.length)];
      const osc = ctx.createOscillator();
      const bellGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      bellGain.gain.setValueAtTime(0, now);
      bellGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 4);
      osc.connect(bellGain);
      bellGain.connect(destination);
      osc.start(now);
      osc.stop(now + 4.2);
    };
    playBell();
    bellTimer = window.setInterval(playBell, 9000);

    noiseSrc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    noiseSrc.start();

    return {
      stop: () => {
        if (bellTimer) window.clearInterval(bellTimer);
        try { noiseSrc.stop(); } catch { /* already stopped */ }
      },
    };
  }

  noiseSrc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noiseSrc.start();

  return {
    stop: () => {
      extraNodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
      try { noiseSrc.stop(); } catch { /* already stopped */ }
    },
  };
}
