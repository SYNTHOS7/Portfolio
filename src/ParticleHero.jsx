import { useEffect, useRef } from 'react'

export default function ParticleHero({ text = 'SHLOK SHAH' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId
    let particles = []
    const mouse = { x: -9999, y: -9999, radius: 110 }
    let w = 0
    let h = 0

    const buildParticles = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = parent.clientWidth
      h = parent.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Render target text offscreen to sample crisp particle coordinates
      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const octx = off.getContext('2d')

      const fontSize = Math.max(46, Math.min(w * 0.145, 168))
      octx.fillStyle = '#ffffff'
      octx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`
      octx.textAlign = 'center'
      octx.textBaseline = 'middle'
      octx.fillText(text, w / 2, h / 2)

      const imgData = octx.getImageData(0, 0, w, h).data
      const gap = w < 640 ? 4 : 5
      particles = []

      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          const alpha = imgData[(y * w + x) * 4 + 3]
          if (alpha > 140) {
            particles.push({
              x: prefersReduced ? x : x + (Math.random() - 0.5) * 40,
              y: prefersReduced ? y : y + (Math.random() - 0.5) * 40,
              ox: x,
              oy: y,
              vx: 0,
              vy: 0,
              size: w < 640 ? 1.5 : 1.7,
              alpha: 0.55 + Math.random() * 0.45,
            })
          }
        }
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, w, h)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (!prefersReduced) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < mouse.radius && dist > 0.01) {
            const force = (mouse.radius - dist) / mouse.radius
            const angle = Math.atan2(dy, dx)
            p.vx += Math.cos(angle) * force * 4.2
            p.vy += Math.sin(angle) * force * 4.2
          }

          // Magnetic spring back to origin letter position
          p.vx += (p.ox - p.x) * 0.085
          p.vy += (p.oy - p.y) * 0.085
          p.vx *= 0.82
          p.vy *= 0.82
          p.x += p.vx
          p.y += p.vy
        }

        const speed = Math.abs(p.vx) + Math.abs(p.vy)
        const bright = Math.min(1, p.alpha + speed * 0.08)
        ctx.fillStyle = `rgba(250, 250, 250, ${bright.toFixed(2)})`
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }

      rafId = requestAnimationFrame(animate)
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    buildParticles()
    document.fonts?.ready.then(buildParticles)
    animate()

    window.addEventListener('resize', buildParticles)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', buildParticles)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [text])

  return (
    <div className="particle-stage">
      <canvas ref={canvasRef} aria-label={text} role="img" />
      <h1 className="sr-only">{text} — Full-Stack AI Developer</h1>
    </div>
  )
}
