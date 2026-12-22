export type TableCue = "shuffle" | "cut" | "draw" | "flip" | "drop" | "slide";

// Each stroke is filtered paper noise, optionally with a short, damped impact.
type Stroke = [startMs: number, lengthMs: number, cutoffHz: number, level: number, impactHz?: number];
const cues: Record<TableCue, { interval: number; vibration: number; strokes: Stroke[] }> = {
  shuffle: {
    interval: 310,
    vibration: 7,
    strokes: [
      [0, 132, 2400, 0.091],
      [21, 32, 5400, 0.083],
      [49, 35, 4750, 0.09],
      [71, 29, 5600, 0.065],
      [90, 42, 4600, 0.076],
      [122, 136, 2900, 0.082],
      [150, 37, 4700, 0.083],
      [180, 30, 5300, 0.06],
      [205, 41, 4300, 0.076],
      [243, 84, 2200, 0.128, 172],
    ],
  },
  cut: {
    interval: 165,
    vibration: 8,
    strokes: [
      [0, 66, 2800, 0.085],
      [39, 76, 2300, 0.12, 200],
      [119, 92, 2000, 0.143, 158],
    ],
  },
  draw: {
    interval: 66,
    vibration: 0,
    strokes: [
      [0, 49, 4200, 0.09],
      [19, 120, 2700, 0.103],
    ],
  },
  flip: {
    interval: 82,
    vibration: 5,
    strokes: [
      [0, 81, 2300, 0.08],
      [52, 33, 5600, 0.112, 525],
      [79, 58, 3600, 0.09, 260],
    ],
  },
  drop: {
    interval: 62,
    vibration: 6,
    strokes: [
      [0, 31, 5300, 0.074],
      [7, 89, 2750, 0.155, 186],
    ],
  },
  slide: { interval: 95, vibration: 0, strokes: [[0, 104, 2200, 0.052]] },
};

// Render once per cue. Even a full riffle uses a single source on the audio thread.
function synthesize(ctx: AudioContext, cue: TableCue) {
  const { strokes } = cues[cue];
  const rate = ctx.sampleRate;
  const length = Math.max(...strokes.map(([start, duration]) => start + duration));
  const buffer = ctx.createBuffer(1, Math.ceil((length * rate) / 1000), rate);
  const samples = buffer.getChannelData(0);
  const highPass = 1 - Math.exp((-2 * Math.PI * 580) / rate);
  for (const [start, duration, cutoff, level, impact] of strokes) {
    const offset = Math.floor((start * rate) / 1000);
    const size = Math.floor((duration * rate) / 1000);
    const lowPass = 1 - Math.exp((-2 * Math.PI * cutoff) / rate);
    let paper = 0,
      low = 0;
    for (let i = 0; i < size; i++) {
      const t = i / size;
      paper += lowPass * (Math.random() * 2 - 1 - paper);
      low += highPass * (paper - low);
      const body = impact ? 0.74 * Math.sin((2 * Math.PI * impact * (1 - 0.17 * t) * i) / rate) : 0;
      const envelope = impact ? Math.min(1, (i * 1000) / rate) * (1 - t) ** 5 : Math.sin(Math.PI * t);
      samples[offset + i] += level * envelope * (paper - low + body);
    }
  }
  return buffer;
}

/** One instance per table. Call unlock inside a tap after unmuting, including after app resume. */
export function createTableFoley() {
  let audio: AudioContext | undefined;
  let muted = true;
  let disposed = false;
  let lastBuzz = -Infinity;
  const last = new Map<TableCue, number>();
  const buffers = new Map<TableCue, AudioBuffer>();
  const playing = new Set<AudioBufferSourceNode>();

  function activate(start?: (context: AudioContext) => void) {
    if (muted || disposed || typeof window === "undefined") return;
    try {
      if (!audio || audio.state === "closed") {
        const Context =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Context) return;
        audio = new Context();
        // Prime WebKit synchronously in the trusted gesture, before any promises.
        const silent = audio.createBufferSource();
        silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
        silent.connect(audio.destination);
        silent.start();
      }
      const ctx = audio;
      if (ctx.state === "running") start?.(ctx);
      else
        void ctx
          .resume()
          .then(() => start?.(ctx))
          .catch(() => {});
    } catch {
      /* The table works even when audio is denied. */
    }
  }

  function play(cue: TableCue) {
    if (muted || disposed || typeof window === "undefined") return;
    const now = performance.now();
    const { interval, vibration } = cues[cue];
    if (now - (last.get(cue) ?? -Infinity) < interval) return;
    last.set(cue, now);
    if (vibration && now - lastBuzz > 90 && window.navigator?.vibrate) {
      lastBuzz = now;
      try {
        window.navigator.vibrate(vibration);
      } catch {
        /* Optional hardware. */
      }
    }
    activate((context) => {
      // A blocked autoplay request can resolve much later. Don't replay old gestures.
      if (
        muted ||
        disposed ||
        context.state !== "running" ||
        last.get(cue) !== now ||
        performance.now() - now > 140
      )
        return;
      const buffer = buffers.get(cue) ?? synthesize(context, cue);
      buffers.set(cue, buffer);
      const node = context.createBufferSource();
      node.buffer = buffer;
      node.playbackRate.value = 0.95 + Math.random() * 0.1;
      node.connect(context.destination);
      node.onended = () => {
        node.disconnect();
        playing.delete(node);
      };
      node.start();
      playing.add(node);
    });
  }

  function setMuted(value: boolean) {
    muted = value;
    if (!value) return;
    last.clear();
    for (const node of playing) node.stop();
    playing.clear();
  }

  function dispose() {
    disposed = true;
    setMuted(true);
    buffers.clear();
    if (audio && audio.state !== "closed") void audio.close().catch(() => {});
    audio = undefined;
  }

  return { unlock: () => activate(), play, setMuted, dispose };
}
