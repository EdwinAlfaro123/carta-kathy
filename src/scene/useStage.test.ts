import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useStage } from './useStage'

describe('useStage', () => {
  it('empieza en falling y open() no hace nada antes de aterrizar', () => {
    const { result } = renderHook(() => useStage())
    expect(result.current.stage).toBe('falling')
    act(() => result.current.open())
    expect(result.current.stage).toBe('falling')
  })

  it('land(); open(); open(); deja opening (una sola transición)', () => {
    const { result } = renderHook(() => useStage())
    act(() => {
      result.current.land()
      result.current.open()
      result.current.open()
    })
    expect(result.current.stage).toBe('opening')
  })

  it('finishOpening() lleva a reading, que es terminal', () => {
    const { result } = renderHook(() => useStage())
    act(() => {
      result.current.land()
      result.current.open()
      result.current.finishOpening()
    })
    expect(result.current.stage).toBe('reading')
    act(() => {
      result.current.land()
      result.current.open()
      result.current.finishOpening()
    })
    expect(result.current.stage).toBe('reading')
  })

  it('finishOpening() sin abrir no hace nada', () => {
    const { result } = renderHook(() => useStage())
    act(() => result.current.finishOpening())
    expect(result.current.stage).toBe('falling')
  })
})
