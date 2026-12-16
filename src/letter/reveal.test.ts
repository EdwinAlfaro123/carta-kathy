import { describe, expect, it } from 'vitest'
import { LETTER_PARAGRAPHS } from './letterText'
import { splitWords, visibleWordCount } from './reveal'

describe('LETTER_PARAGRAPHS', () => {
  it('tiene dos párrafos con el texto verbatim', () => {
    expect(LETTER_PARAGRAPHS.length).toBe(2)
    expect(LETTER_PARAGRAPHS[0].startsWith('Hola Katherine, solo te escribo')).toBe(true)
    expect(LETTER_PARAGRAPHS[1].endsWith('orgulloso del mundo')).toBe(true)
    expect(LETTER_PARAGRAPHS[0]).toContain('"fuerza"')
    expect(LETTER_PARAGRAPHS[0]).toContain(' pq ')
  })
})

describe('visibleWordCount', () => {
  it('mapea y limita el progreso', () => {
    expect(visibleWordCount(0, 100)).toBe(0)
    expect(visibleWordCount(1, 100)).toBe(100)
    expect(visibleWordCount(0.5, 100)).toBe(50)
    expect(visibleWordCount(-0.2, 100)).toBe(0)
    expect(visibleWordCount(1.3, 100)).toBe(100)
  })
})

describe('splitWords', () => {
  it('separa por espacios y descarta vacíos', () => {
    expect(splitWords('a  b c').length).toBe(3)
  })
})
