import { describe, it, expect, afterEach } from 'vitest'
import { buildProgression, createPiano } from './piano'

describe('buildProgression', () => {
  it('freqs in range, times non-decreasing, cycle < 32 s', () => {
    const p = buildProgression()
    expect(p.length).toBeGreaterThan(0)
    for (const n of p) {
      expect(n.freq).toBeGreaterThanOrEqual(261)
      expect(n.freq).toBeLessThanOrEqual(881)
    }
    for (let i = 1; i < p.length; i++) expect(p[i].time).toBeGreaterThanOrEqual(p[i - 1].time)
    expect(p[p.length - 1].time).toBeLessThan(32)
  })
})

describe('createPiano without AudioContext', () => {
  const g = globalThis as any
  const saved = { a: g.AudioContext, w: g.webkitAudioContext }
  afterEach(() => {
    g.AudioContext = saved.a
    g.webkitAudioContext = saved.w
  })
  it('never throws', () => {
    g.AudioContext = undefined
    g.webkitAudioContext = undefined
    expect(() => {
      const p = createPiano()
      p.start()
      p.start()
      p.setMuted(true)
      p.setMuted(false)
    }).not.toThrow()
  })
  it('never throws if constructor throws', () => {
    g.AudioContext = function () { throw new Error('no') }
    expect(() => {
      const p = createPiano()
      p.setMuted(true)
      p.start()
    }).not.toThrow()
  })
})
