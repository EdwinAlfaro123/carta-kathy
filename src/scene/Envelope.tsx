import { useEffect, useId, useRef } from 'react'
import {
  motion,
  transform,
  useAnimate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import type { Stage } from './useStage'
import { Table } from './Table'
import { WaxSeal } from './WaxSeal'
import './scene.css'

type Bezier = [number, number, number, number]
const EASE_OUT: Bezier = [0.22, 1, 0.36, 1]
const EASE_FALL: Bezier = [0.5, 0, 0.75, 0.3]
const LAND_AT = 0.98

// Caída ligada al scroll: balanceo que se amortigua al llegar a la mesa.
const rotateAt = transform([0, 0.35, 0.68, 0.88, LAND_AT], [-8, 5, -2, 0, 0])
const swayAt = transform([0, 0.35, 0.68, 0.88, LAND_AT], [-18, 12, -5, 0, 0])
const shadowScaleAt = transform([0, LAND_AT], [0.3, 1])
const shadowOpacityAt = transform([0.15, LAND_AT], [0, 1])
const scrollHintAt = transform([0, 0.55, 0.9], [1, 0.75, 0])


type Props = {
  stage: Stage
  reduced: boolean
  onLand: () => void
  onBreak: () => void
  onOpened: () => void
}

export function EnvelopeScene({ stage, reduced, onLand, onBreak, onOpened }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  // Una vez en la mesa, el sobre se queda quieto aunque se vuelva a subir.
  const landed = useRef(false)
  landed.current = reduced || stage !== 'falling'
  const at = (p: number) => (landed.current ? LAND_AT : Math.min(p, LAND_AT))

  const y = useTransform(scrollYProgress, (p) => {
    const rest = 1 - at(p) / LAND_AT
    return -1.1 * window.innerHeight * rest * rest
  })
  const x = useTransform(scrollYProgress, (p) => swayAt(at(p)))
  const rotate = useTransform(scrollYProgress, (p) => rotateAt(at(p)))
  const shadowScale = useTransform(scrollYProgress, (p) => shadowScaleAt(at(p)))
  const shadowOpacity = useTransform(scrollYProgress, (p) => shadowOpacityAt(at(p)))
  const scrollHint = useTransform(scrollYProgress, scrollHintAt)

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v >= LAND_AT) onLand()
  })
  useEffect(() => {
    if (reduced) onLand()
  }, [reduced, onLand])

  // Apertura
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const flapRot = useMotionValue(0)
  const foldTop = useMotionValue(-180)
  const foldBottom = useMotionValue(180)
  const started = useRef(false)

  useEffect(() => {
    if (stage !== 'opening' || started.current) return
    started.current = true
    if (reduced) onOpened()
    const d = (s: number) => (reduced ? 0 : s)
    const root = scope.current
    const envelope = root.querySelector<HTMLElement>('.envelope')!
    const letter = root.querySelector<HTMLElement>('.letter')!

    let cancelled = false
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const wait = (s: number) =>
      new Promise<void>((r) => {
        const t = setTimeout(() => {
          timers.delete(t)
          r()
        }, s * 1000)
        timers.add(t)
      })

    const run = async () => {
      // 1. El sello se parte y las mitades caen girando (0.5 s).
      const fall = { duration: d(0.5), ease: EASE_FALL, times: [0, 0.16, 1] }
      animate('.seal__half--l', { x: [0, -3, -18], y: [0, 2, 92], rotate: [0, -5, -28], opacity: [1, 1, 0] }, fall)
      animate('.seal__half--r', { x: [0, 3, 20], y: [0, 3, 100], rotate: [0, 6, 34], opacity: [1, 1, 0] }, fall)
      await wait(d(0.38))
      if (cancelled) return

      // 2. La solapa se abre con un muelle sin rebote (~0.6 s).
      animate(flapRot, 180, reduced ? { duration: 0 } : { type: 'spring', stiffness: 150, damping: 20 })
      await wait(d(0.55))
      if (cancelled) return

      // 3. La carta sube fuera del sobre (0.7 s).
      const rise = -envelope.offsetHeight * 0.97
      await animate(letter, { y: rise }, { duration: d(0.7), ease: EASE_OUT }).finished
      if (cancelled) return

      // 4. Pasa delante, se despliega y crece hasta ocupar la pantalla (0.8 s).
      letter.style.zIndex = '8'
      const view = stageRef.current!.getBoundingClientRect()
      const box = letter.getBoundingClientRect()
      const scale = Math.min((view.width * 0.9) / box.width, (view.height * 0.9) / box.height)
      const dy = view.top + view.height / 2 - (box.top + box.height / 2)
      await Promise.all([
        animate(foldTop, 0, { duration: d(0.55), ease: EASE_OUT }).finished,
        animate(foldBottom, 0, { duration: d(0.55), delay: d(0.22), ease: EASE_OUT }).finished,
        animate(letter, { y: rise + dy, scale }, { duration: d(0.8), ease: EASE_OUT }).finished,
      ])
      if (cancelled) return
      onOpened()
    }
    void run()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section ref={sectionRef} className={reduced ? 'scene scene--still' : 'scene'}>
      <div ref={stageRef} className="scene__stage">
        <div className="scene__wall" aria-hidden="true" />
        <Table />

        <div ref={scope} className="scene__anchor">
          <motion.div
            className="floor-shadow"
            aria-hidden="true"
            style={{ scale: shadowScale, opacity: shadowOpacity }}
          />
          <motion.div className="faller" style={{ x, y, rotate }}>
            <div className="envelope">
              <EnvelopeBack />
              <Flap rotation={flapRot} />
              <div className="letter" aria-hidden="true">
                <div className="letter__panel letter__panel--mid" />
                <motion.div
                  className="letter__panel letter__panel--bottom"
                  style={{ rotateX: foldBottom, transformPerspective: 1100 }}
                />
                <motion.div
                  className="letter__panel letter__panel--top"
                  style={{ rotateX: foldTop, transformPerspective: 1100 }}
                />
              </div>
              <Pocket />
              <div className="envelope__seal">
                <WaxSeal disabled={stage !== 'sealed'} idle={stage === 'sealed'} onBreak={onBreak} />
              </div>
            </div>
          </motion.div>
        </div>

        {stage === 'falling' && !reduced && (
          <motion.p className="hint hint--scroll" style={{ opacity: scrollHint }}>
            desliza
            <svg className="hint__arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.p>
        )}
        <motion.p
          className="hint hint--tap"
          initial={{ opacity: 0, y: 6 }}
          animate={stage === 'sealed' ? { opacity: 1, y: 0 } : { opacity: 0, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.6, delay: stage === 'sealed' && !reduced ? 0.5 : 0, ease: EASE_OUT }}
        >
          toca el sello
        </motion.p>
      </div>
    </section>
  )
}

/** Patrón del forro interior: celosía burdeos con puntos dorados. */
function Liner({ id }: { id: string }) {
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width="4" height="4">
      <rect width="4" height="4" fill="#6b1c28" />
      <path d="M0 0L4 4M4 0L0 4" stroke="rgba(236,204,156,0.2)" strokeWidth="0.3" />
      <circle cx="2" cy="2" r="0.32" fill="rgba(236,204,156,0.4)" />
      <circle cx="0" cy="0" r="0.32" fill="rgba(236,204,156,0.4)" />
      <circle cx="4" cy="4" r="0.32" fill="rgba(236,204,156,0.4)" />
    </pattern>
  )
}

/** Interior del sobre (se ve por la V al abrir la solapa). */
function EnvelopeBack() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="envelope__back" viewBox="0 0 100 62.5" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <Liner id={`${id}l`} />
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(20,4,6,0)" />
          <stop offset="0.5" stopColor="rgba(20,4,6,0.45)" />
        </linearGradient>
      </defs>
      <rect width="100" height="62.5" fill="#e4d3b5" />
      <rect x="2.2" y="1.6" width="95.6" height="59.3" fill={`url(#${id}l)`} />
      <rect width="100" height="62.5" fill={`url(#${id}s)`} />
    </svg>
  )
}

function Flap({ rotation }: { rotation: MotionValue<number> }) {
  const id = useId().replace(/:/g, '')
  const front = useTransform(rotation, [89, 91], [1, 0])
  const back = useTransform(rotation, [89, 91], [0, 1])
  // Cerrada va sobre el bolsillo; abierta queda detrás de la carta.
  const zIndex = useTransform(rotation, (r) => (r < 90 ? 5 : 2))
  const shape = 'M0 0H100L55.5 34.2Q50 37.6 44.5 34.2Z'
  return (
    <motion.div className="flap" style={{ rotateX: rotation, transformPerspective: 900, zIndex }}>
      <motion.div className="flap__face flap__face--front" style={{ opacity: front }}>
        <svg viewBox="0 0 100 37.5" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f7eedf" />
              <stop offset="1" stopColor="#ebdcc2" />
            </linearGradient>
            <filter id={`${id}h`} x="-10%" y="-10%" width="120%" height="140%">
              <feDropShadow dx="0" dy="0.9" stdDeviation="0.9" floodColor="#3a1d0c" floodOpacity="0.32" />
            </filter>
          </defs>
          <path d={shape} fill={`url(#${id}f)`} filter={`url(#${id}h)`} />
          <path d="M0 0.2L44.5 34.2Q50 37.6 55.5 34.2L100 0.2" fill="none" stroke="rgba(255,252,244,0.7)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="paper-grain paper-grain--flap" />
      </motion.div>
      <motion.div className="flap__face" style={{ opacity: back }}>
        <svg viewBox="0 0 100 37.5" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <Liner id={`${id}l`} />
          </defs>
          <path d={shape} fill="#e6d6ba" />
          <path d="M4.5 0H95.5L54 31Q50 33.6 46 31Z" fill={`url(#${id}l)`} />
        </svg>
      </motion.div>
    </motion.div>
  )
}

/** Bolsillo delantero: dos solapas laterales y la inferior. */
function Pocket() {
  const id = useId().replace(/:/g, '')
  return (
    <div className="pocket" aria-hidden="true">
      <svg viewBox="0 0 100 62.5" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2e7d3" />
            <stop offset="1" stopColor="#e5d5b8" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#efe3cd" />
            <stop offset="1" stopColor="#e2d1b3" />
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f8f0e2" />
            <stop offset="1" stopColor="#efe2ca" />
          </linearGradient>
          <filter id={`${id}h`} x="-10%" y="-20%" width="120%" height="140%">
            <feDropShadow dx="0" dy="-0.5" stdDeviation="0.8" floodColor="#3a1d0c" floodOpacity="0.22" />
          </filter>
        </defs>
        <path d="M0 0L50 32L0 62.5Z" fill={`url(#${id}a)`} />
        <path d="M100 0L50 32L100 62.5Z" fill={`url(#${id}b)`} />
        <path d="M0 62.5L44.5 31.6Q50 28 55.5 31.6L100 62.5Z" fill={`url(#${id}c)`} filter={`url(#${id}h)`} />
        <path d="M0 0L50 32L100 0" fill="none" stroke="rgba(255,252,244,0.75)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="paper-grain paper-grain--pocket" />
    </div>
  )
}
