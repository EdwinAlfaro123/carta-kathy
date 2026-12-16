export type Note = { time: number; freq: number; dur: number }

const CYCLE = 32
const CHORD_LEN = 4
const MASTER = 0.12

// C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 G5 A5
const F = { C4: 261.63, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0 }

// I - vi - IV - V, dos pasadas por ciclo (8 acordes x 4 s = 32 s)
const CHORDS: number[][] = [
  [F.C4, F.E4, F.G4, F.C5, F.E5],
  [F.A4, F.C5, F.E5, F.A5],
  [F.F4, F.A4, F.C5, F.E5],
  [F.G4, F.B4, F.D5, F.G5],
]

export function buildProgression(): Note[] {
  const out: Note[] = []
  for (let i = 0; i < 8; i++) {
    const chord = CHORDS[i % 4]
    const base = i * CHORD_LEN
    const notes = i < 4 ? chord : [...chord].reverse()
    notes.forEach((freq, k) => out.push({ time: base + k * 0.5, freq, dur: 2.5 }))
  }
  return out
}

type Piano = { start(): void; setMuted(m: boolean): void }

function makeImpulse(ctx: AudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 2.5)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-3 * i) / len * 2.3)
  }
  return buf
}

export function createPiano(): Piano {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let input: AudioNode | null = null
  let muted = false
  let started = false
  let disabled = false

  const playNote = (n: Note, at: number) => {
    if (!ctx || !input) return
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(0.35, at + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, at + n.dur + 0.5)
    g.connect(input)
    const mk = (type: OscillatorType, freq: number, level: number) => {
      const o = ctx!.createOscillator()
      const og = ctx!.createGain()
      o.type = type
      o.frequency.value = freq
      og.gain.value = level
      o.connect(og)
      og.connect(g)
      o.start(at)
      o.stop(at + n.dur + 0.6)
    }
    mk('sine', n.freq, 1)
    mk('triangle', n.freq, 0.2)
  }

  return {
    start() {
      if (started || disabled) return
      try {
        const Ctor = globalThis.AudioContext ?? (globalThis as any).webkitAudioContext
        if (!Ctor) { disabled = true; return }
        try { const s = (navigator as any).audioSession; if (s) s.type = 'playback' } catch {}
        ctx = new Ctor() as AudioContext
        started = true
        ctx.resume?.()?.catch?.(() => {})
        if (typeof document !== 'undefined') {
          const c = ctx
          document.addEventListener('visibilitychange', () => {
            try {
              const p = document.hidden ? c.suspend() : c.resume()
              p?.catch?.(() => {})
            } catch { /* ignore */ }
          })
        }
        master = ctx.createGain()
        const now = ctx.currentTime
        master.gain.setValueAtTime(0, now)
        master.gain.linearRampToValueAtTime(muted ? 0 : MASTER, now + 2)
        master.connect(ctx.destination)
        const conv = ctx.createConvolver()
        conv.buffer = makeImpulse(ctx)
        const wet = ctx.createGain()
        wet.gain.value = 0.5
        const dry = ctx.createGain()
        dry.gain.value = 0.8
        input = ctx.createGain()
        input.connect(dry)
        dry.connect(master)
        input.connect(conv)
        conv.connect(wet)
        wet.connect(master)

        const prog = buildProgression()
        const t0 = now + 0.1
        let cycle = 0
        let idx = 0
        const tick = () => {
          try {
            if (!ctx) return
            const horizon = ctx.currentTime + 1
            for (;;) {
              const n = prog[idx]
              const at = t0 + cycle * CYCLE + n.time
              if (at > horizon) break
              if (at >= ctx.currentTime - 0.05) playNote(n, at)
              if (++idx >= prog.length) { idx = 0; cycle++ }
            }
          } catch { /* ignore */ }
        }
        tick()
        setInterval(tick, 250)
      } catch {
        disabled = true
      }
    },
    setMuted(m: boolean) {
      muted = m
      try {
        if (!ctx || !master) return
        const now = ctx.currentTime
        master.gain.cancelScheduledValues(now)
        master.gain.setValueAtTime(master.gain.value, now)
        master.gain.linearRampToValueAtTime(m ? 0 : MASTER, now + 0.3)
      } catch { /* ignore */ }
    },
  }
}
