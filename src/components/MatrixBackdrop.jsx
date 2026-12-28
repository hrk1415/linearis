import { useEffect, useRef } from 'react'

/**
 * DeepBook-inspired interactive vertical order-book / packet tick matrix
 * rendered on a GPU-smooth 2D canvas.
 * - Sparse electric cobalt (#0057FF) ticks pulse along vertical dashed columns
 * - Moving the pointer lights up nearby matrix ticks in cobalt with a whisper of
 *   iridescent peach (#F09199) / purple (#895B8A) aura from the user's FeralUI palette.
 */
export function MatrixBackdrop({ className = '', heightClass = 'h-full' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let rafId
    let ticks = []

    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false }
    const colGap = 28
    const rowGap = 22

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : window.innerWidth
      height = rect ? rect.height : window.innerHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cols = Math.ceil(width / colGap)
      ticks = []
      for (let c = 0; c < cols; c++) {
        // Seed 2–3 animated packet ticks per column
        const count = 1 + (c % 3 === 0 ? 1 : 0)
        for (let k = 0; k < count; k++) {
          ticks.push({
            col: c,
            y: Math.random() * height,
            speed: 18 + Math.random() * 44,
            len: 2 + Math.floor(Math.random() * 5),
            alpha: 0.16 + Math.random() * 0.45,
            hue: Math.random() > 0.86 ? 'peach' : Math.random() > 0.8 ? 'purple' : 'cobalt',
          })
        }
      }
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = e.clientX - rect.left
      pointer.ty = e.clientY - rect.top
      pointer.active = true
    }

    const onLeave = () => {
      pointer.active = false
      pointer.tx = -9999
      pointer.ty = -9999
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    let last = performance.now()
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      pointer.x += (pointer.tx - pointer.x) * 0.12
      pointer.y += (pointer.ty - pointer.y) * 0.12

      ctx.clearRect(0, 0, width, height)

      // Ambient pointer hover bloom (cobalt + whisper of iridescent peach/purple)
      if (pointer.active && pointer.x > -200 && pointer.y > -200) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 10, pointer.x, pointer.y, 320)
        g.addColorStop(0, 'rgba(0, 87, 255, 0.24)')
        g.addColorStop(0.45, 'rgba(137, 91, 138, 0.12)')
        g.addColorStop(0.75, 'rgba(240, 145, 153, 0.06)')
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, width, height)
      }

      // Vertical dashed matrix columns
      const cols = Math.ceil(width / colGap)
      const rows = Math.ceil(height / rowGap)

      for (let c = 0; c < cols; c++) {
        const x = c * colGap + colGap * 0.5
        const dx = Math.abs(x - pointer.x)
        const nearCol = pointer.active && dx < 220

        // Subtle baseline column ticks
        for (let r = 0; r < rows; r++) {
          const y = r * rowGap + 6
          let dist = 9999
          if (nearCol) {
            const dy = y - pointer.y
            dist = Math.hypot(dx, dy)
          }

          if (dist < 220) {
            const strength = 1 - dist / 220
            ctx.fillStyle =
              dist < 95
                ? `rgba(59, 130, 246, ${0.22 + strength * 0.65})`
                : `rgba(0, 87, 255, ${0.12 + strength * 0.32})`
            ctx.fillRect(x - 1, y, 2.2, 8)
          } else if ((c * 7 + r * 3) % 4 === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.065)'
            ctx.fillRect(x - 0.5, y, 1.2, 6)
          }
        }
      }

      // Animated sparse glowing packet ticks traveling vertically
      for (let i = 0; i < ticks.length; i++) {
        const t = ticks[i]
        t.y += t.speed * dt
        if (t.y > height + 40) t.y = -40
        const x = t.col * colGap + colGap * 0.5
        const dist = pointer.active ? Math.hypot(x - pointer.x, t.y - pointer.y) : 9999
        const boost = dist < 240 ? (1 - dist / 240) * 0.55 : 0
        const alpha = Math.min(1, t.alpha + boost)

        ctx.fillStyle =
          t.hue === 'peach'
            ? `rgba(240, 145, 153, ${alpha})`
            : t.hue === 'purple'
              ? `rgba(137, 91, 138, ${alpha})`
              : `rgba(0, 87, 255, ${alpha})`

        for (let k = 0; k < t.len; k++) {
          ctx.fillRect(x - 1, t.y - k * rowGap, 2.2, 9)
        }
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${heightClass} ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Gentle bottom fade into canvas */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05070B] to-transparent" />
    </div>
  )
}
