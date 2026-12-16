import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Letter } from './Letter'
import { PhotoPage } from './PhotoPage'
import { LETTER_PARAGRAPHS } from './letterText'
import { splitWords } from './reveal'

afterEach(cleanup)

describe('Letter', () => {
  it('contiene el texto de la carta', () => {
    const { container } = render(<Letter />)
    expect(container.textContent).toContain('Hola')
    expect(container.textContent).toContain('orgulloso')
  })

  it('renderiza una palabra por cada palabra de los párrafos', () => {
    const { container } = render(<Letter />)
    const total = LETTER_PARAGRAPHS.reduce((n, p) => n + splitWords(p).length, 0)
    expect(container.querySelectorAll('[data-word]')).toHaveLength(total)
  })

  it('muestra siempre las dos primeras palabras y oculta la tercera', () => {
    const { container } = render(<Letter />)
    const words = container.querySelectorAll('[data-word]')
    expect(words[0]).toHaveClass('is-on')
    expect(words[1]).toHaveClass('is-on')
    expect(words[2]).not.toHaveClass('is-on')
  })
})

describe('PhotoPage', () => {
  it('muestra la foto y el rótulo exacto', () => {
    render(<PhotoPage />)
    expect(screen.getByRole('img', { name: 'La mejor foto' })).toBeInTheDocument()
    expect(screen.getByText('la mejor foto (para mi)')).toBeInTheDocument()
  })
})
