import { afterEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { WaxSeal } from './WaxSeal'

afterEach(cleanup)

function Wrapper({ onBreak }: { onBreak: () => void }) {
  const [broken, setBroken] = useState(false)
  return (
    <WaxSeal
      disabled={broken}
      onBreak={() => {
        setBroken(true)
        onBreak()
      }}
    />
  )
}

describe('WaxSeal', () => {
  it('desactivado: el click no llama onBreak', () => {
    const onBreak = vi.fn()
    render(<WaxSeal disabled onBreak={onBreak} />)
    fireEvent.click(screen.getByRole('button', { name: 'Romper el sello' }))
    expect(onBreak).not.toHaveBeenCalled()
  })

  it('doble toque: onBreak se llama una sola vez', () => {
    const onBreak = vi.fn()
    render(<Wrapper onBreak={onBreak} />)
    const seal = screen.getByRole('button', { name: 'Romper el sello' })
    fireEvent.click(seal)
    fireEvent.click(seal)
    expect(onBreak).toHaveBeenCalledTimes(1)
  })

  it('doble toque sin que el padre lo desactive: también una sola vez', () => {
    const onBreak = vi.fn()
    render(<WaxSeal disabled={false} onBreak={onBreak} />)
    const seal = screen.getByRole('button', { name: 'Romper el sello' })
    fireEvent.click(seal)
    fireEvent.click(seal)
    expect(onBreak).toHaveBeenCalledTimes(1)
  })
})
