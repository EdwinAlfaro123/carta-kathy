import { motion } from 'motion/react'
import './letter.css'

const PHOTO = `${import.meta.env.BASE_URL}la-mejor-foto.jpg`

export function PhotoPage({ reduced = false }: { reduced?: boolean }) {
  return (
    <section className="photo">
      <motion.figure
        className="photo__polaroid"
        initial={reduced ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="photo__tape" aria-hidden="true" />
        <img
          className="photo__img"
          src={PHOTO}
          alt="La mejor foto"
          loading="lazy"
          decoding="async"
          width={1536}
          height={864}
        />
        <figcaption className="photo__caption">la mejor foto (para mi)</figcaption>
      </motion.figure>
    </section>
  )
}
