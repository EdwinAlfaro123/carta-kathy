import { useId, useRef } from 'react'

type Props = {
  disabled: boolean
  onBreak: () => void
  /** Sobre ya en la mesa y esperando el toque: activa el pulso suave. */
  idle?: boolean
}

// Borde de cera irregular: círculo con ondulaciones deterministas.
const EDGE = (() => {
  const pts: string[] = []
  const n = 90
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r =
      46 + 1.9 * Math.sin(5 * a + 1.2) + 1.2 * Math.sin(9 * a + 0.4) + 0.7 * Math.sin(17 * a + 2.1)
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
})()

function SealArt() {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" className="seal__art">
      <defs>
        <radialGradient id={`${id}w`} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#b0434f" />
          <stop offset="0.45" stopColor="#7a1f2b" />
          <stop offset="1" stopColor="#4a0f18" />
        </radialGradient>
        <radialGradient id={`${id}d`} cx="58%" cy="62%" r="60%">
          <stop offset="0" stopColor="#6c1925" />
          <stop offset="1" stopColor="#80222f" />
        </radialGradient>
      </defs>
      <path d={EDGE} fill={`url(#${id}w)`} />
      {/* brillo de la cera en el borde superior */}
      <path d={EDGE} fill="none" stroke="rgba(255,214,200,0.22)" strokeWidth="1.2" transform="translate(-0.6 -0.8)" />
      {/* hundido del sello: anillo con luz abajo-derecha y sombra arriba-izquierda */}
      <circle cx="50" cy="50" r="33" fill={`url(#${id}d)`} />
      <circle cx="50" cy="50" r="33" fill="none" stroke="rgba(40,4,10,0.55)" strokeWidth="2" transform="translate(-0.7 -0.7)" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="rgba(255,190,180,0.28)" strokeWidth="1.2" transform="translate(0.8 0.8)" />
      <circle cx="50" cy="50" r="28.5" fill="none" stroke="rgba(255,200,190,0.16)" strokeWidth="0.6" />
      {/* K en relieve */}
      <g fontFamily="'Cormorant Garamond', Georgia, serif" fontWeight="600" fontSize="44" textAnchor="middle">
        <text x="50.9" y="65.9" fill="rgba(35,3,9,0.6)">K</text>
        <text x="49.3" y="64.3" fill="rgba(255,200,190,0.35)">K</text>
        <text x="50" y="65" fill="#8e2a37">K</text>
      </g>
    </svg>
  )
}

export function WaxSeal({ disabled, onBreak, idle = false }: Props) {
  const fired = useRef(false)
  return (
    <button
      type="button"
      className="seal"
      aria-label="Romper el sello"
      disabled={disabled}
      data-idle={idle || undefined}
      onClick={() => {
        if (disabled || fired.current) return
        fired.current = true
        onBreak()
      }}
    >
      <span className="seal__halo" aria-hidden="true" />
      <span className="seal__shadow" aria-hidden="true" />
      <span className="seal__body" aria-hidden="true">
        <span className="seal__half seal__half--l">
          <SealArt />
        </span>
        <span className="seal__half seal__half--r">
          <SealArt />
        </span>
      </span>
    </button>
  )
}
