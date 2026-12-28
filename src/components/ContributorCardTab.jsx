import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import { CONTRIBUTOR_ROLES } from '../data/optimumData'

function hashString(str) {
  let hash = 2166136261
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/** Draws a sculpted 3D liquid-chrome torus lobe peeking from the card edges */
function drawLiquidChromeLobe(ctx, cx, cy, rx, ry, isLeft) {
  ctx.save()
  ctx.shadowColor = 'rgba(15, 23, 42, 0.24)'
  ctx.shadowBlur = 34
  ctx.shadowOffsetX = isLeft ? 10 : -10
  ctx.shadowOffsetY = 14

  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  const metal = ctx.createRadialGradient(
    cx - rx * 0.22,
    cy - ry * 0.28,
    rx * 0.12,
    cx,
    cy,
    Math.max(rx, ry) * 1.05,
  )
  metal.addColorStop(0, '#FFFFFF')
  metal.addColorStop(0.38, '#F8FAFC')
  metal.addColorStop(0.68, '#CBD5E1')
  metal.addColorStop(0.88, '#64748B')
  metal.addColorStop(1, '#1E293B')
  ctx.fillStyle = metal
  ctx.fill()

  // Crisp specular rim highlight
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Inner dark metallic rim for 3D depth
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()
}

function drawPeanutTorus(ctx, x, y, w, h, color) {
  const sx = w / 80
  const sy = h / 48
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sx, sy)
  ctx.beginPath()
  ctx.moveTo(23, 7)
  ctx.bezierCurveTo(12.5, 7, 5, 14.6, 5, 24)
  ctx.bezierCurveTo(5, 33.4, 12.5, 41, 23, 41)
  ctx.bezierCurveTo(29.2, 41, 34.1, 37.8, 40, 37.8)
  ctx.bezierCurveTo(45.9, 37.8, 50.8, 41, 57, 41)
  ctx.bezierCurveTo(67.5, 41, 75, 33.4, 75, 24)
  ctx.bezierCurveTo(75, 14.6, 67.5, 7, 57, 7)
  ctx.bezierCurveTo(50.8, 7, 45.9, 10.2, 40, 10.2)
  ctx.bezierCurveTo(34.1, 10.2, 29.2, 7, 23, 7)
  ctx.closePath()
  ctx.strokeStyle = color
  ctx.lineWidth = 9.5
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.restore()
}

/** Draws Optimum's scalloped silver foil rosette seal with center mark */
function drawFoilSeal(ctx, cx, cy, radius) {
  ctx.save()
  ctx.shadowColor = 'rgba(15, 23, 42, 0.22)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 6

  // Scalloped outer foil edge
  const teeth = 28
  ctx.beginPath()
  for (let i = 0; i <= teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth
    const r = i % 2 === 0 ? radius : radius * 0.91
    const px = cx + Math.cos(angle) * r
    const py = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()

  const foilGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius)
  foilGrad.addColorStop(0, '#FFFFFF')
  foilGrad.addColorStop(0.35, '#CBD5E1')
  foilGrad.addColorStop(0.65, '#F1F5F9')
  foilGrad.addColorStop(1, '#94A3B8')
  ctx.fillStyle = foilGrad
  ctx.fill()

  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // Inner recessed circle
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.72, 0, Math.PI * 2)
  const innerGrad = ctx.createLinearGradient(cx, cy - radius * 0.7, cx, cy + radius * 0.7)
  innerGrad.addColorStop(0, '#CBD5E1')
  innerGrad.addColorStop(0.5, '#F8FAFC')
  innerGrad.addColorStop(1, '#94A3B8')
  ctx.fillStyle = innerGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Center Optimum flat dark torus inside seal
  const tw = radius * 0.94
  const th = tw * 0.6
  drawPeanutTorus(ctx, cx - tw / 2, cy - th / 2, tw, th, '#202631')
  ctx.restore()
}

export function ContributorCardTab({ importedStat }) {
  const canvasRef = useRef(null)
  const [discordHandle, setDiscordHandle] = useState('@your_handle')
  const [ensOrLabel, setEnsOrLabel] = useState('')
  const [roleId, setRoleId] = useState(CONTRIBUTOR_ROLES[0].id)
  const [cardTheme, setCardTheme] = useState('seal') // 'seal' | 'ticket' | 'cobalt'
  const [statLine, setStatLine] = useState(importedStat || 'Built Linearis · Optimum RLNC Workbench')
  const [noteLine, setNoteLine] = useState('Signal Edge + mump2p Validator Kit · Community Build')
  const [copiedDiscord, setCopiedDiscord] = useState(false)

  useEffect(() => {
    if (importedStat) setStatLine(importedStat)
  }, [importedStat])

  const role = CONTRIBUTOR_ROLES.find((r) => r.id === roleId) || CONTRIBUTOR_ROLES[0]
  const displayIdentity = ensOrLabel.trim() || 'NO WALLET REQUIRED'
  const seedNum = hashString(`${discordHandle}-${role.id}`)
  const serialId = `OPT-${String((seedNum % 90000) + 10000)}`
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = 1200
    const H = 675

    ctx.clearRect(0, 0, W, H)

    // =====================================================
    // EDITION 1: CHROME SEAL (Inspired by Optimum's PDF Certificate)
    // =====================================================
    if (cardTheme === 'seal') {
      // Soft Iridescent Moon White backdrop
      ctx.fillStyle = '#EAF4FC'
      ctx.fillRect(0, 0, W, H)

      const g1 = ctx.createRadialGradient(W * 0.16, H * 0.16, 20, W * 0.16, H * 0.16, 560)
      g1.addColorStop(0, 'rgba(30, 80, 162, 0.24)')
      g1.addColorStop(1, 'transparent')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, W, H)

      const g2 = ctx.createRadialGradient(W * 0.86, H * 0.22, 20, W * 0.86, H * 0.22, 520)
      g2.addColorStop(0, 'rgba(240, 145, 153, 0.36)')
      g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, W, H)

      // Outer rounded white certificate frame (PDF exact feel)
      drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 24)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.14)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Clip interior for sculpted 3D liquid-chrome lobes peeking from edges
      ctx.save()
      drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 24)
      ctx.clip()
      drawLiquidChromeLobe(ctx, 30, H * 0.44, 155, 138, true)
      drawLiquidChromeLobe(ctx, W - 18, H * 0.44, 152, 138, false)
      ctx.restore()

      // Top Centered Brand Header: [flat torus] optimum
      const brandY = 82
      drawPeanutTorus(ctx, W / 2 - 110, brandY - 15, 48, 29, '#202631')
      ctx.fillStyle = '#202631'
      ctx.font = '700 36px "Space Grotesk", Inter, sans-serif'
      ctx.fillText('optimum', W / 2 - 52, brandY + 11)

      // Main Uppercase Credential Title (mirrors PDF's CERTIFICATE / OF ACHIEVEMENT)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#0B1220'
      ctx.font = '700 48px "Space Grotesk", Inter, sans-serif'
      ctx.fillText('CONTRIBUTOR PASS', W / 2, 178)

      // Hairline flanked subtitle
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.25)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(W / 2 - 230, 210)
      ctx.lineTo(W / 2 - 115, 210)
      ctx.moveTo(W / 2 + 115, 210)
      ctx.lineTo(W / 2 + 230, 210)
      ctx.stroke()

      ctx.fillStyle = '#42546E'
      ctx.font = '600 15px "JetBrains Mono", monospace'
      ctx.fillText(role.label.toUpperCase(), W / 2, 215)

      ctx.fillStyle = '#51617A'
      ctx.font = '500 13px "JetBrains Mono", monospace'
      ctx.fillText('ISSUED BY LINEARIS · OPTIMUM RLNC TO', W / 2, 260)

      // Big Handle / Recipient Name
      ctx.fillStyle = '#0B1220'
      ctx.font = '700 64px "Space Grotesk", Inter, sans-serif'
      ctx.fillText((discordHandle || '@builder').slice(0, 20), W / 2, 334)

      // Rule under handle
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.2)'
      ctx.beginPath()
      ctx.moveTo(W / 2 - 280, 362)
      ctx.lineTo(W / 2 + 280, 362)
      ctx.stroke()

      // Highlight metric & note
      ctx.fillStyle = '#1E50A2'
      ctx.font = '600 20px "JetBrains Mono", monospace'
      ctx.fillText((statLine || 'Optimum Ecosystem Contributor').slice(0, 48), W / 2, 404)

      ctx.fillStyle = '#42546E'
      ctx.font = '500 15px Inter, sans-serif'
      ctx.fillText(noteLine.slice(0, 68), W / 2, 434)

      // Bottom Left Block: Serial & Tag (authentic, no fake signature)
      ctx.fillStyle = '#0B1220'
      ctx.font = '600 18px "JetBrains Mono", monospace'
      ctx.fillText(serialId, 285, 535)
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.3)'
      ctx.beginPath()
      ctx.moveTo(165, 550)
      ctx.lineTo(405, 550)
      ctx.stroke()
      ctx.fillStyle = '#51617A'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(`UNOFFICIAL · ${displayIdentity.slice(0, 18)}`, 285, 572)

      // Bottom Center: Scalloped Silver Foil Seal
      drawFoilSeal(ctx, W / 2, 548, 56)

      // Bottom Right Block: Date
      ctx.fillStyle = '#0B1220'
      ctx.font = '600 18px "Space Grotesk", Inter, sans-serif'
      ctx.fillText(todayLabel, W - 285, 535)
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.3)'
      ctx.beginPath()
      ctx.moveTo(W - 405, 550)
      ctx.lineTo(W - 165, 550)
      ctx.stroke()
      ctx.fillStyle = '#51617A'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText('DATE · @get_optimum', W - 285, 572)

      ctx.textAlign = 'left'
      return
    }

    // =====================================================
    // EDITIONS 2 & 3: CLOUD TICKET & DARK MATRIX (Split-Stub)
    // =====================================================
    const isCobalt = cardTheme === 'cobalt'

    if (isCobalt) {
      ctx.fillStyle = '#05070B'
      ctx.fillRect(0, 0, W, H)
      const g = ctx.createRadialGradient(W * 0.25, H * 0.2, 20, W * 0.25, H * 0.2, 560)
      g.addColorStop(0, 'rgba(0, 87, 255, 0.26)')
      g.addColorStop(1, 'transparent')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    } else {
      ctx.fillStyle = '#EAF4FC'
      ctx.fillRect(0, 0, W, H)
      const g1 = ctx.createRadialGradient(W * 0.14, H * 0.18, 20, W * 0.14, H * 0.18, 580)
      g1.addColorStop(0, 'rgba(30, 80, 162, 0.50)')
      g1.addColorStop(1, 'transparent')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, W, H)

      const g2 = ctx.createRadialGradient(W * 0.72, H * 0.22, 20, W * 0.72, H * 0.22, 520)
      g2.addColorStop(0, 'rgba(240, 145, 153, 0.65)')
      g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, W, H)

      const g3 = ctx.createRadialGradient(W * 0.45, H * 0.95, 20, W * 0.45, H * 0.95, 560)
      g3.addColorStop(0, 'rgba(137, 91, 138, 0.48)')
      g3.addColorStop(1, 'transparent')
      ctx.fillStyle = g3
      ctx.fillRect(0, 0, W, H)
    }

    const cx = 46
    const cy = 46
    const cw = W - 92
    const ch = H - 92
    const splitX = 815
    const notchR = 16

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(cx + 22, cy)
    ctx.lineTo(splitX - notchR, cy)
    ctx.arc(splitX, cy, notchR, Math.PI, 0, true)
    ctx.lineTo(cx + cw - 22, cy)
    ctx.quadraticCurveTo(cx + cw, cy, cx + cw, cy + 22)
    ctx.lineTo(cx + cw, cy + ch - 22)
    ctx.quadraticCurveTo(cx + cw, cy + ch, cx + cw - 22, cy + ch)
    ctx.lineTo(splitX + notchR, cy + ch)
    ctx.arc(splitX, cy + ch, notchR, 0, Math.PI, true)
    ctx.lineTo(cx + 22, cy + ch)
    ctx.quadraticCurveTo(cx, cy + ch, cx, cy + ch - 22)
    ctx.lineTo(cx, cy + 22)
    ctx.quadraticCurveTo(cx, cy, cx + 22, cy)
    ctx.closePath()

    ctx.shadowColor = isCobalt ? 'rgba(0,0,0,0.6)' : 'rgba(15, 23, 42, 0.16)'
    ctx.shadowBlur = 32
    ctx.shadowOffsetY = 12
    ctx.fillStyle = isCobalt ? '#0A0D14' : 'rgba(255, 255, 255, 0.72)'
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.clip()

    if (!isCobalt) {
      const leftGlow = ctx.createLinearGradient(cx, cy, splitX, cy + ch)
      leftGlow.addColorStop(0, 'rgba(255,255,255,0.65)')
      leftGlow.addColorStop(0.55, 'rgba(234,244,252,0.45)')
      leftGlow.addColorStop(1, 'rgba(240,145,153,0.28)')
      ctx.fillStyle = leftGlow
      ctx.fillRect(cx, cy, splitX - cx, ch)
    }

    ctx.save()
    ctx.strokeStyle = isCobalt ? 'rgba(0,87,255,0.16)' : 'rgba(30,80,162,0.08)'
    ctx.lineWidth = 1.8
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath()
      ctx.moveTo(cx, cy + ch * 0.62)
      ctx.bezierCurveTo(cx + 260, cy + ch * 0.62 + i * 52, cx + 520, cy + ch * 0.62 - i * 44, splitX, cy + ch * 0.45)
      ctx.stroke()
    }
    ctx.restore()

    if (isCobalt) {
      ctx.fillStyle = '#05070B'
    } else {
      const stubGrad = ctx.createLinearGradient(splitX, cy, cx + cw, cy + ch)
      stubGrad.addColorStop(0, '#0F1B33')
      stubGrad.addColorStop(0.55, '#1E3A6E')
      stubGrad.addColorStop(1, '#2D254B')
      ctx.fillStyle = stubGrad
    }
    ctx.fillRect(splitX, cy, cx + cw - splitX, ch)

    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    for (let x = splitX + 20; x < cx + cw - 12; x += 18) {
      for (let y = cy + 20; y < cy + ch - 12; y += 18) {
        ctx.fillRect(x, y, 1.5, 1.5)
      }
    }

    ctx.save()
    ctx.setLineDash([6, 7])
    ctx.strokeStyle = isCobalt ? 'rgba(255,255,255,0.22)' : 'rgba(11,18,32,0.22)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(splitX, cy + notchR + 6)
    ctx.lineTo(splitX, cy + ch - notchR - 6)
    ctx.stroke()
    ctx.restore()
    ctx.restore()

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(cx + 22, cy)
    ctx.lineTo(splitX - notchR, cy)
    ctx.arc(splitX, cy, notchR, Math.PI, 0, true)
    ctx.lineTo(cx + cw - 22, cy)
    ctx.quadraticCurveTo(cx + cw, cy, cx + cw, cy + 22)
    ctx.lineTo(cx + cw, cy + ch - 22)
    ctx.quadraticCurveTo(cx + cw, cy + ch, cx + cw - 22, cy + ch)
    ctx.lineTo(splitX + notchR, cy + ch)
    ctx.arc(splitX, cy + ch, notchR, 0, Math.PI, true)
    ctx.lineTo(cx + 22, cy + ch)
    ctx.quadraticCurveTo(cx, cy + ch, cx, cy + ch - 22)
    ctx.lineTo(cx, cy + 22)
    ctx.quadraticCurveTo(cx, cy, cx + 22, cy)
    ctx.closePath()
    ctx.strokeStyle = isCobalt ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.9)'
    ctx.lineWidth = 1.8
    ctx.stroke()
    ctx.restore()

    const lx = cx + 44

    drawPeanutTorus(ctx, lx, cy + 48, 58, 35, isCobalt ? '#FFFFFF' : '#202631')

    ctx.fillStyle = isCobalt ? '#FFFFFF' : '#0B1220'
    ctx.font = '700 28px "Space Grotesk", Inter, sans-serif'
    ctx.fillText('optimum', lx + 72, cy + 68)

    ctx.fillStyle = isCobalt ? '#71717A' : '#51617A'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText('LINEARIS · OPTIMUM RLNC', lx + 72, cy + 88)

    drawRoundedRect(ctx, splitX - 216, cy + 48, 178, 34, 6)
    ctx.fillStyle = isCobalt ? 'rgba(0, 87, 255, 0.18)' : 'rgba(30, 80, 162, 0.1)'
    ctx.fill()
    ctx.strokeStyle = isCobalt ? 'rgba(0, 87, 255, 0.55)' : 'rgba(30, 80, 162, 0.25)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = isCobalt ? '#60A5FA' : '#1E50A2'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(role.label.toUpperCase(), splitX - 127, cy + 69)
    ctx.textAlign = 'left'

    ctx.fillStyle = isCobalt ? '#71717A' : '#66758C'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText('CONTRIBUTOR HANDLE', lx, cy + 190)

    ctx.fillStyle = isCobalt ? '#FFFFFF' : '#0B1220'
    ctx.font = '700 64px "Space Grotesk", Inter, sans-serif'
    ctx.fillText((discordHandle || '@builder').slice(0, 18), lx, cy + 256)

    ctx.strokeStyle = isCobalt ? 'rgba(255,255,255,0.12)' : 'rgba(11,18,32,0.12)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(lx, cy + 306)
    ctx.lineTo(splitX - 38, cy + 306)
    ctx.stroke()

    ctx.fillStyle = isCobalt ? '#71717A' : '#66758C'
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText('HIGHLIGHT METRIC', lx, cy + 340)

    ctx.fillStyle = isCobalt ? '#60A5FA' : '#1E50A2'
    ctx.font = '700 24px "JetBrains Mono", monospace'
    ctx.fillText((statLine || 'Optimum Ecosystem Contributor').slice(0, 36), lx, cy + 375)

    ctx.fillStyle = isCobalt ? '#A1A1AA' : '#42546E'
    ctx.font = '500 14px Inter, sans-serif'
    ctx.fillText(noteLine.slice(0, 62), lx, cy + 418)

    ctx.strokeStyle = isCobalt ? 'rgba(255,255,255,0.1)' : 'rgba(11,18,32,0.1)'
    ctx.beginPath()
    ctx.moveTo(lx, cy + ch - 82)
    ctx.lineTo(splitX - 38, cy + ch - 82)
    ctx.stroke()

    ctx.fillStyle = isCobalt ? '#71717A' : '#66758C'
    ctx.font = '600 10.5px "JetBrains Mono", monospace'
    ctx.fillText('IDENTITY TAG', lx, cy + ch - 52)
    ctx.fillText('ECOSYSTEM', lx + 310, cy + ch - 52)

    ctx.fillStyle = isCobalt ? '#E4E4E7' : '#0B1220'
    ctx.font = '600 14px "JetBrains Mono", monospace'
    ctx.fillText(displayIdentity.slice(0, 22), lx, cy + ch - 30)
    ctx.fillText('@get_optimum · UNOFFICIAL', lx + 310, cy + ch - 30)

    const sx = splitX + 38
    const sw = cx + cw - sx - 38

    drawRoundedRect(ctx, sx, cy + 44, sw, 42, 6)
    ctx.fillStyle = isCobalt ? '#0057FF' : 'rgba(255,255,255,0.14)'
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '700 15px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(role.badge, sx + sw / 2, cy + 71)
    ctx.textAlign = 'left'

    const gridOriginY = cy + 124
    const cell = 36
    const gap = 8
    const matrixTotal = 6 * cell + 5 * gap
    const mx = sx + (sw - matrixTotal) / 2

    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = '600 10px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText('UNIQUE RLNC SHARD MATRIX', sx + sw / 2, gridOriginY - 12)
    ctx.textAlign = 'left'

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const symC = c < 3 ? c : 5 - c
        const bit = (seedNum >> ((r * 3 + symC) % 28)) & 1
        const rx = mx + c * (cell + gap)
        const ry = gridOriginY + r * (cell + gap)

        if (bit) {
          if (isCobalt) {
            ctx.fillStyle = (r + c) % 3 === 0 ? '#60A5FA' : '#0057FF'
          } else {
            ctx.fillStyle =
              (r + c) % 4 === 0 ? '#F09199' : (r + c) % 2 === 0 ? '#93C5FD' : '#FFFFFF'
          }
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
        }
        drawRoundedRect(ctx, rx, ry, cell, cell, 5)
        ctx.fill()
      }
    }

    const stubFootY = cy + ch - 110
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.beginPath()
    ctx.moveTo(sx, stubFootY)
    ctx.lineTo(sx + sw, stubFootY)
    ctx.stroke()

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '500 10.5px "JetBrains Mono", monospace'
    ctx.fillText('PASS SERIAL', sx, stubFootY + 28)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '700 26px "JetBrains Mono", monospace'
    ctx.fillText(serialId, sx, stubFootY + 60)

    ctx.fillStyle = isCobalt ? '#60A5FA' : '#F09199'
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText('RLNC · mump2p · SIGNAL', sx, stubFootY + 86)
  }, [discordHandle, role, statLine, noteLine, displayIdentity, serialId, seedNum, cardTheme, todayLabel])

  const downloadPng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `optimum-pass-${cardTheme}-${serialId.toLowerCase()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const discordMessage = [
    `**Linearis | Optimum RLNC Workbench: Community Contribution**`,
    `Handle: ${discordHandle} | Track: **${role.label}** (\`${serialId}\`)`,
    `Highlight: **${statLine}**`,
    `Built interactive Signal feed break-even + mump2p validator uplift calculators, 12s slot timeline, and sidecar CLI generator for @get_optimum.`,
    `Feedback welcome!`,
  ].join('\n')

  const copyDiscordPost = async () => {
    try {
      await navigator.clipboard.writeText(discordMessage)
      setCopiedDiscord(true)
      setTimeout(() => setCopiedDiscord(false), 1800)
    } catch {
      // ignore
    }
  }

  const tweetText = encodeURIComponent(
    `Built Linearis (Optimum RLNC Workbench), an unofficial engineering toolkit for @get_optimum:\n\n• Signal feed break-even & latency comparator\n• mump2p validator uplift & sidecar CLI kit\n• 12s Ethereum slot propagation timeline\n\n${statLine} (${serialId})`,
  )

  return (
    <div className="space-y-8 text-[#0B1220]">
      <div className="border-b border-[#0B1220]/10 pb-6">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E50A2] flex items-center gap-2">
          <span className="h-1.5 w-1.5 bg-[#1E50A2]" />
          Community Showcase · Collectible Pass
        </div>
        <h1 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0B1220]">
          Export your Optimum Contributor Pass.
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="term-card p-5 lg:col-span-8 space-y-5">
          <div className="border border-[#0B1220]/12 overflow-hidden">
            <canvas ref={canvasRef} width={1200} height={675} className="w-full h-auto block" />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadPng}
              className="inline-flex items-center gap-2 bg-[#1E50A2] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B1220] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG (1200×675)
            </button>
            <button
              onClick={copyDiscordPost}
              className="inline-flex items-center gap-2 border border-[#0B1220]/15 bg-white/75 px-4 py-2.5 text-xs font-semibold text-[#0B1220] hover:bg-white transition cursor-pointer"
            >
              {copiedDiscord ? <Check className="w-3.5 h-3.5 text-[#1E50A2]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedDiscord ? 'Copied Discord Text' : 'Copy Discord Pitch'}
            </button>
            <a
              href={`https://x.com/intent/tweet?text=${tweetText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#0B1220]/15 bg-white/75 px-4 py-2.5 text-xs font-semibold text-[#42546E] hover:text-[#0B1220] hover:bg-white transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              Draft X Post
            </a>
          </div>
        </div>

        <div className="term-card p-6 lg:col-span-4 space-y-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1220]">
            Customize Pass
          </h2>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-2">
              Pass Edition
            </label>
            <div className="grid grid-cols-3 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
              {[
                { id: 'seal', label: 'Chrome Seal' },
                { id: 'ticket', label: 'Cloud Ticket' },
                { id: 'cobalt', label: 'Dark Matrix' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCardTheme(t.id)}
                  className={`py-2.5 font-mono text-[10.5px] cursor-pointer transition ${
                    cardTheme === t.id ? 'bg-[#1E50A2] text-white' : 'bg-white/75 text-[#42546E] hover:text-[#0B1220]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">
              Discord / X Handle
            </label>
            <input
              type="text"
              value={discordHandle}
              onChange={(e) => setDiscordHandle(e.target.value)}
              className="w-full border border-[#0B1220]/15 bg-white/80 px-3.5 py-2.5 text-sm text-[#0B1220] outline-none focus:border-[#1E50A2]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">
              ENS / Tag <span className="text-[#66758C]">(Optional)</span>
            </label>
            <input
              type="text"
              value={ensOrLabel}
              onChange={(e) => setEnsOrLabel(e.target.value)}
              placeholder="vitalik.eth or leave blank"
              className="w-full border border-[#0B1220]/15 bg-white/80 px-3.5 py-2.5 font-mono text-xs text-[#0B1220] placeholder:text-[#66758C] outline-none focus:border-[#1E50A2]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">
              Contributor Track
            </label>
            <div className="grid grid-cols-2 gap-px bg-[#0B1220]/10 border border-[#0B1220]/10">
              {CONTRIBUTOR_ROLES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRoleId(r.id)}
                  className={`p-3 text-left transition cursor-pointer ${
                    roleId === r.id ? 'bg-[#1E50A2] text-white' : 'bg-white/75 text-[#42546E] hover:text-[#0B1220]'
                  }`}
                >
                  <div className={`font-mono text-[10px] ${roleId === r.id ? 'text-[#FADADD]' : 'text-[#1E50A2]'}`}>{r.badge}</div>
                  <div className="text-xs font-medium mt-0.5">{r.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">
              Highlight Stat
            </label>
            <input
              type="text"
              value={statLine}
              onChange={(e) => setStatLine(e.target.value)}
              className="w-full border border-[#0B1220]/15 bg-white/80 px-3.5 py-2.5 font-mono text-xs font-semibold text-[#1E50A2] outline-none focus:border-[#1E50A2]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#51617A] mb-1.5">
              Footer Note
            </label>
            <input
              type="text"
              value={noteLine}
              onChange={(e) => setNoteLine(e.target.value)}
              className="w-full border border-[#0B1220]/15 bg-white/80 px-3.5 py-2.5 text-xs text-[#42546E] outline-none focus:border-[#1E50A2]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
