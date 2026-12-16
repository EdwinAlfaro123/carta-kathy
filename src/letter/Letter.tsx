import { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react'
import { motion, transform, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { LETTER_PARAGRAPHS } from './letterText'
import { splitWords, visibleWordCount } from './reveal'
import './letter.css'

// El texto se revela en el 90 % del recorrido; el resto deja reposar la última línea.
const revealAt = transform([0, 0.9], [0, 1])

const Word = memo(function Word({ text, on }: { text: string; on: boolean }) {
  return (
    <span data-word className={on ? 'carta__word is-on' : 'carta__word'}>
      {text}
    </span>
  )
})

export function Letter({ reduced = false }: { reduced?: boolean }) {
  const paragraphs = useMemo(() => LETTER_PARAGRAPHS.map(splitWords), [])
  const total = useMemo(() => paragraphs.reduce((n, w) => n + w.length, 0), [paragraphs])

  const sectionRef = useRef<HTMLElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  const [visible, setVisible] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = visibleWordCount(revealAt(p), total)
    setVisible((prev) => (prev === next ? prev : next))
  })

  // Cuánto sobra el texto respecto a la hoja: eso es lo que sube con el progreso.
  const overflow = useMotionValue(0)
  useEffect(() => {
    if (reduced) return
    const measure = () => {
      const view = viewRef.current
      const text = textRef.current
      if (!view || !text) return
      overflow.set(Math.max(0, text.offsetHeight - view.clientHeight))
    }
    measure()
    window.addEventListener('resize', measure)
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    if (ro && viewRef.current && textRef.current) {
      ro.observe(viewRef.current)
      ro.observe(textRef.current)
    }
    return () => {
      window.removeEventListener('resize', measure)
      ro?.disconnect()
    }
  }, [reduced, overflow])

  const y = useTransform(() => -overflow.get() * revealAt(scrollYProgress.get()))

  let index = 0
  return (
    <section id="carta" ref={sectionRef} className={reduced ? 'carta carta--still' : 'carta'}>
      <div className="carta__stage">
        <article className="carta__sheet" aria-label="Carta para Katherine">
          <div className="carta__view" ref={viewRef}>
            <motion.div className="carta__text" ref={textRef} style={reduced ? undefined : { y }}>
              {paragraphs.map((words, pi) => (
                <p key={pi}>
                  {words.map((word, wi) => {
                    const i = index++
                    const on = reduced || i < Math.max(2, visible)
                    return (
                      <Fragment key={wi}>
                        {wi > 0 && ' '}
                        <Word text={word} on={on} />
                      </Fragment>
                    )
                  })}
                </p>
              ))}
            </motion.div>
          </div>
        </article>
      </div>
    </section>
  )
}
