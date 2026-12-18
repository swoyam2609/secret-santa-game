const NOTE: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
};

type Event = { beat: number; note: string; dur: number; kind: "lead" | "bass" };

const MELODY: [string, number][] = [
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1], ["D4", 1], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 2],
  ["F4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["E4", 1], ["E4", 2],
  ["E4", 1], ["G4", 1], ["C4", 1], ["D4", 1], ["E4", 4],
  ["F4", 1], ["F4", 1], ["F4", 2],
  ["F4", 1], ["E4", 1], ["E4", 2],
  ["G4", 1], ["G4", 1], ["F4", 1], ["D4", 1], ["C4", 4],
];

function buildEvents(): { events: Event[]; loopBeats: number } {
  const events: Event[] = [];
  let beat = 0;
  for (const [note, dur] of MELODY) {
    events.push({ beat, note, dur, kind: "lead" });
    beat += dur;
  }
  const loopBeats = beat;
  for (let b = 0; b < loopBeats; b += 4) {
    events.push({
      beat: b,
      note: b % 8 === 0 ? "C3" : "G3",
      dur: 3.5,
      kind: "bass",
    });
  }
  events.sort((a, b) => a.beat - b.beat);
  return { events, loopBeats };
}

/** A tiny synthesized Christmas loop — no audio files, no licensing. */
export class ChristmasMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private loopStart = 0;
  private index = 0;
  private readonly beat = 0.43;
  private readonly events: Event[];
  private readonly loopBeats: number;

  constructor() {
    const built = buildEvents();
    this.events = built.events;
    this.loopBeats = built.loopBeats;
  }

  get playing() {
    return this.ctx?.state === "running";
  }

  async start() {
    if (this.ctx) {
      if (this.ctx.state !== "running") await this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    // iOS only unlocks an AudioContext that starts a source inside the gesture.
    const unlock = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = unlock;
    src.connect(ctx.destination);
    src.start(0);
    await ctx.resume();
    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    this.loopStart = ctx.currentTime + 0.15;
    this.index = 0;
    this.timer = window.setInterval(() => this.schedule(), 100);
    this.schedule();
  }

  stop() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
    }
  }

  private schedule() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const ahead = ctx.currentTime + 0.6;
    for (;;) {
      const ev = this.events[this.index];
      const t = this.loopStart + ev.beat * this.beat;
      if (t > ahead) break;
      this.play(ev, t, ctx, master);
      this.index += 1;
      if (this.index >= this.events.length) {
        this.index = 0;
        this.loopStart += this.loopBeats * this.beat;
      }
    }
  }

  private play(ev: Event, t: number, ctx: AudioContext, master: GainNode) {
    const freq = NOTE[ev.note];
    if (!freq) return;
    const dur = ev.dur * this.beat;

    const gain = ctx.createGain();
    gain.connect(master);
    const osc = ctx.createOscillator();
    osc.type = ev.kind === "bass" ? "triangle" : "sine";
    osc.frequency.value = freq;
    osc.connect(gain);
    const peak = ev.kind === "bass" ? 0.5 : 0.9;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + Math.max(dur * 0.9, 0.12),
    );
    osc.start(t);
    osc.stop(t + dur + 0.05);

    if (ev.kind === "lead") {
      const shimmer = ctx.createOscillator();
      const sg = ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.value = freq * 2;
      shimmer.connect(sg);
      sg.connect(master);
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.7);
      shimmer.start(t);
      shimmer.stop(t + dur + 0.05);
    }
  }
}
