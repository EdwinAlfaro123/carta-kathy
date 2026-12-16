import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { createPiano } from './audio/piano'
import { MuteButton } from './audio/MuteButton'
import { Letter } from './letter/Letter'
import { PhotoPage } from './letter/PhotoPage'
import { EnvelopeScene } from './scene/Envelope'
import { useStage } from './scene/useStage'

export default function App() {
  // Un solo piano para toda la app.
  const piano = useRef<ReturnType<typeof createPiano> | null>(null)
  if (!piano.current) piano.current = createPiano()

  const { stage, land, open, finishOpening } = useStage()
  const reduced = useReducedMotion() ?? false

  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)
  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMuted(next)
    piano.current?.setMuted(next)
  }, [])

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
      {stage === 'reading' && (
        <>
          <Letter reduced={reduced} />
          <PhotoPage reduced={reduced} />
        </>
      )}
      {(stage === 'opening' || stage === 'reading') && <MuteButton muted={muted} onToggle={toggleMuted} />}
    </main>
  )
}
