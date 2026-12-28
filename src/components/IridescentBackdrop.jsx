import { useEffect, useRef, useState } from 'react'

/**
 * Interactive Iridescent Cloud backdrop
 * Palette: MOON WHITE #EAF4FC · LAPIS #1E50A2 · PEACH PINK #F09199 · ANCIENT PURPLE #895B8A
 * - Rich soft iridescent cloud blooms along edges + airy Moon White center
 * - Clearly visible spring-smoothed cursor hover aura (Lapis + Peach Pink + Ancient Purple)
 * - Cursor-revealed precision dot lattice + subtle click ripple
 */
export function IridescentBackdrop() {
  const glowRef = useRef(null)
  const ringRef = useRef(null)
  const gridRef = useRef(null)
  const lapisBlobRef = useRef(null)
  const peachBlobRef = useRef(null)
  const purpleBlobRef = useRef(null)
  const [ripples, setRipples] = useState([])

  useEffect(() => {
    const target = { x: window.innerWidth * 0.68, y: window.innerHeight * 0.34 }
    const current = { x: target.x, y: target.y }
    let active = false
    let rafId

    const handleMove = (e) => {
      target.x = e.clientX
      target.y = e.clientY
      active = true
    }

    const handleLeave = () => {
      active = false
    }

    const handleClick = (e) => {
      const id = Date.now() + Math.random()
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 780)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerleave', handleLeave)
    window.addEventListener('pointerdown', handleClick, { passive: true })

    const animate = () => {
      current.x += (target.x - current.x) * 0.1
      current.y += (target.y - current.y) * 0.1

      const nx = current.x / window.innerWidth - 0.5
      const ny = current.y / window.innerHeight - 0.5

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${current.x - 280}px, ${current.y - 280}px, 0)`
        glowRef.current.style.opacity = active ? '1' : '0.78'
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x - 140}px, ${current.y - 140}px, 0)`
        ringRef.current.style.opacity = active ? '0.85' : '0'
      }

      if (gridRef.current) {
        const mask = `radial-gradient(360px circle at ${current.x}px ${current.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 48%, transparent 78%)`
        gridRef.current.style.webkitMaskImage = mask
        gridRef.current.style.maskImage = mask
        gridRef.current.style.opacity = active ? '1' : '0.6'
      }

      if (lapisBlobRef.current) {
        lapisBlobRef.current.style.transform = `translate3d(${nx * 64}px, ${ny * 48}px, 0)`
      }
      if (peachBlobRef.current) {
        peachBlobRef.current.style.transform = `translate3d(${-nx * 72}px, ${ny * 54}px, 0)`
      }
      if (purpleBlobRef.current) {
        purpleBlobRef.current.style.transform = `translate3d(${nx * 52}px, ${-ny * 48}px, 0)`
      }

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('pointerdown', handleClick)
    }
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#EAF4FC]"
      aria-hidden="true"
    >
      {/* Richer base Iridescent Cloud blooms with pointer parallax */}
      <div
        ref={lapisBlobRef}
        className="absolute -top-[18%] -left-[10%] h-[76vh] w-[62vw] rounded-full opacity-90 blur-[105px] will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 42% 44%, rgba(30,80,162,0.52) 0%, rgba(30,80,162,0.22) 45%, rgba(234,244,252,0) 76%)',
        }}
      />
      <div
        ref={peachBlobRef}
        className="absolute -top-[10%] -right-[10%] h-[74vh] w-[60vw] rounded-full opacity-95 blur-[100px] will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 56% 42%, rgba(240,145,153,0.68) 0%, rgba(240,145,153,0.28) 46%, rgba(234,244,252,0) 78%)',
        }}
      />
      <div
        ref={purpleBlobRef}
        className="absolute -bottom-[20%] left-[22%] h-[74vh] w-[66vw] rounded-full opacity-85 blur-[110px] will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(137,91,138,0.50) 0%, rgba(137,91,138,0.20) 46%, rgba(234,244,252,0) 76%)',
        }}
      />

      {/* Interactive hover iridescent aura following cursor */}
      <div
        ref={glowRef}
        className="fixed left-0 top-0 h-[560px] w-[560px] rounded-full blur-[64px] will-change-transform transition-opacity duration-300"
        style={{
          opacity: 0.78,
          background:
            'radial-gradient(circle at 38% 36%, rgba(240,145,153,0.75) 0%, rgba(137,91,138,0.44) 36%, rgba(30,80,162,0.38) 62%, transparent 78%)',
        }}
      />

      {/* Interactive hover-revealed precision dot lattice */}
      <div
        ref={gridRef}
        className="fixed inset-0 transition-opacity duration-300"
        style={{
          opacity: 0.6,
          backgroundImage: 'radial-gradient(rgba(30,80,162,0.48) 1.35px, transparent 1.35px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Subtle hairline cursor halo ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-[280px] w-[280px] rounded-full border border-[#1E50A2]/25 will-change-transform transition-opacity duration-300"
        style={{ opacity: 0 }}
      />

      {/* Tactile click ripple */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="cursor-ripple fixed h-36 w-36 rounded-full border border-[#1E50A2]/40"
          style={{
            left: r.x,
            top: r.y,
            background:
              'radial-gradient(circle, rgba(240,145,153,0.22) 0%, rgba(30,80,162,0.10) 55%, transparent 75%)',
          }}
        />
      ))}

      {/* Subtle tactile film grain */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.09] mix-blend-multiply" aria-hidden="true">
        <filter id="iridescentFineGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#iridescentFineGrain)" />
      </svg>
    </div>
  )
}
