import { useCallback, useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { createPiano } from './audio/piano'
import { EnvelopeScene } from './scene/Envelope'
import { useStage } from './scene/useStage'

export default function App() {
  // Un solo piano para toda la app (Task 5 le añade el botón de silencio).
  const piano = useRef<ReturnType<typeof createPiano> | null>(null)
  if (!piano.current) piano.current = createPiano()

  const { stage, land, open, finishOpening } = useStage()
  const reduced = useReducedMotion() ?? false

  const handleBreak = useCallback(() => {
    open()
    piano.current?.start()
  }, [open])

  useEffect(() => {
    if (stage !== 'reading') return
    document.getElementById('carta')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [stage, reduced])

  return (
    <main>
      <EnvelopeScene
        stage={stage}
        reduced={reduced}
        onLand={land}
        onBreak={handleBreak}
        onOpened={finishOpening}
      />
      {stage === 'reading' && <section id="carta" style={{ minHeight: '100svh' }} />}
    </main>
  )
}
