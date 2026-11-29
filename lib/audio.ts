"use client";
/**
 * Audio director.
 *  - Uses Howler.js with your own ORIGINAL recordings if present in /public/audio
 *    (sanai-loop.mp3, tutari.mp3, nagara.mp3 — see README "Audio").
 *  - If a file is missing, falls back to a tiny WebAudio synthesiser so the site
 *    always has an original, royalty-free score (sanai-like drone + melody,
 *    tutari-like brass call, nagara drum hits). Zero bytes downloaded.
 *  - Nothing plays until the guest taps "प्रवेश करा / Enter" (autoplay policy).
 */
import { Howl, Howler } from "howler";
import { invite } from "@/invite.config";
import { asset } from "./paths";

export type Cue = "tutari" | "nagara" | "bell" | "seal" | "crescendo";

class AudioDirector {
  private started = false;
  private muted = false;
  private howls: Partial<Record<"sanai" | "tutari" | "nagara", Howl>> = {};
  private failed = new Set<string>();
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padStop: (() => void) | null = null;

  /** Must be called from a user gesture. */
  start() {
    if (this.started) return;
    this.started = true;
    this.ctx = Howler.ctx ?? new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);
    this.master.gain.exponentialRampToValueAtTime(0.9, this.ctx.currentTime + 3);

    const a = invite.assets.audio;
    const make = (key: "sanai" | "tutari" | "nagara", src: string, loop = false, volume = 0.8) => {
      if (!src) { this.failed.add(key); return; }
      this.howls[key] = new Howl({
        src: [asset(src)], loop, volume, html5: false, preload: true,
        onloaderror: () => { this.failed.add(key); if (key === "sanai") this.startSynthPad(); },
      });
    };
    make("sanai", a.sanai, true, 0.45);
    make("tutari", a.tutari, false, 0.9);
    make("nagara", a.nagara, false, 0.9);

    const sanai = this.howls.sanai;
    if (sanai) { sanai.once("load", () => { sanai.fade(0, 0.45, 3000); sanai.play(); }); }
    else this.startSynthPad();
  }

  setMuted(m: boolean) {
    this.muted = m;
    Howler.mute(m);
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(m ? 0.0001 : 0.9, this.ctx.currentTime, 0.25);
    }
  }

  cue(c: Cue) {
    if (!this.started || this.muted) return;
    if (c === "tutari" && this.howls.tutari && !this.failed.has("tutari")) { this.howls.tutari.play(); return; }
    if (c === "nagara" && this.howls.nagara && !this.failed.has("nagara")) { this.howls.nagara.play(); return; }
    switch (c) {
      case "tutari": return this.synthTutari();
      case "nagara": return this.synthNagara(1);
      case "bell": return this.synthBell();
      case "seal": return this.synthNagara(0.6, 70);
      case "crescendo": return this.synthCrescendo();
    }
  }

  // ───────────────────────── synth fallback (original, generated) ─────────────────────────
  private now() { return this.ctx!.currentTime; }

  /** Tanpura-style Sa–Pa drone with a slow sanai-like melody in Raga Bhoop (S R G P D). */
  private startSynthPad() {
    if (!this.ctx || !this.master || this.padStop) return;
    const ctx = this.ctx;
    const bus = ctx.createGain(); bus.gain.value = 0.22; bus.connect(this.master);
    const sa = 146.83; // D3
    const drones = [sa / 2, sa, sa * 1.5, sa * 2].map((f, i) => {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = (i - 1.5) * 3;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600 + i * 150; lp.Q.value = 0.7;
      const g = ctx.createGain(); g.gain.value = i === 0 ? 0.18 : 0.08;
      o.connect(lp).connect(g).connect(bus); o.start();
      return o;
    });
    // Melody voice (reedy: square + bandpass + vibrato)
    const mel = ctx.createOscillator(); mel.type = "square";
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1200; bp.Q.value = 1.6;
    const mg = ctx.createGain(); mg.gain.value = 0;
    const vib = ctx.createOscillator(); vib.frequency.value = 5.2;
    const vibG = ctx.createGain(); vibG.gain.value = 6;
    vib.connect(vibG).connect(mel.frequency);
    mel.connect(bp).connect(mg).connect(bus); mel.start(); vib.start();

    const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]; // S R G P D S'
    const phrase = [3, 4, 5, 4, 3, 2, 3, 1, 2, 0, 0, 2, 3, 4, 3, 2];
    let step = 0;
    const tick = () => {
      if (!this.ctx) return;
      const t0 = this.now();
      const f = sa * 2 * scale[phrase[step % phrase.length]];
      mel.frequency.setTargetAtTime(f, t0, 0.08); // meend (glide)
      mg.gain.cancelScheduledValues(t0);
      mg.gain.setTargetAtTime(0.07, t0, 0.15);
      mg.gain.setTargetAtTime(0.025, t0 + 1.2, 0.4);
      step++;
    };
    tick();
    const id = window.setInterval(tick, 1700);
    this.padStop = () => { clearInterval(id); drones.forEach((o) => o.stop()); mel.stop(); vib.stop(); };
  }

  /** Bright rising brass call, tutari-like. */
  private synthTutari() {
    const ctx = this.ctx!, out = this.master!;
    const t0 = this.now();
    const notes = [[293.66, 0, 0.5], [440, 0.45, 0.4], [587.33, 0.8, 1.6]] as const;
    for (const [f, at, dur] of notes) {
      for (const det of [-6, 0, 7]) {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.detune.value = det;
        o.frequency.setValueAtTime(f * 0.94, t0 + at);
        o.frequency.exponentialRampToValueAtTime(f, t0 + at + 0.12);
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(400, t0 + at);
        lp.frequency.exponentialRampToValueAtTime(3200, t0 + at + 0.15);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(0.09, t0 + at + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        o.connect(lp).connect(g).connect(out);
        o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
      }
    }
    this.synthNagara(1, 55, 0.05);
  }

  /** Deep kettle-drum hit: pitched sine drop + filtered noise. */
  private synthNagara(gain = 1, base = 58, delay = 0) {
    const ctx = this.ctx!, out = this.master!;
    const t0 = this.now() + delay;
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(base * 2.2, t0);
    o.frequency.exponentialRampToValueAtTime(base, t0 + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.8 * gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + 1.5);

    const len = Math.floor(ctx.sampleRate * 0.3);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const n = ctx.createBufferSource(); n.buffer = buf;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const ng = ctx.createGain(); ng.gain.value = 0.35 * gain;
    n.connect(lp).connect(ng).connect(out); n.start(t0);
  }

  private synthBell() {
    const ctx = this.ctx!, out = this.master!;
    const t0 = this.now();
    [1, 2.76, 5.4].forEach((r, i) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = 587.33 * r;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.12 / (i + 1), t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.5 / (i + 1));
      o.connect(g).connect(out); o.start(t0); o.stop(t0 + 4);
    });
  }

  private synthCrescendo() {
    for (let i = 0; i < 10; i++) this.synthNagara(0.4 + i * 0.07, 58, i * (0.42 - i * 0.025));
    setTimeout(() => this.cue("tutari"), 2600);
  }
}

export const audio = new AudioDirector();
