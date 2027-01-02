import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  Droplets,
  CircleDot,
  Palette,
  ArrowDown,
} from 'lucide-react'
import { PEARL_STYLES } from '../data/drinks'

// Cubic Bezier evaluation for rolling pearls along curved glass tubes
function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t
  const mt2 = mt * mt
  const t2 = t * t
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  }
}

// Normalized cup geometry measured directly from /public/images/stage1-cup.jpg (1152x864)
const CUP_NORM = {
  cx: 0.5,
  rimBackY: 0.26,
  rimCenterY: 0.282,
  rimFrontY: 0.305,
  rimOuterHalfW: 0.151,
  rimInnerHalfW: 0.136,
  wallTopY: 0.312,
  wallTopHalfW: 0.131,
  wallMidY: 0.805,
  wallMidHalfW: 0.097,
  baseY: 0.868,
  baseHalfW: 0.088,
  baseCurveH: 0.014,
}

function getCupMetrics(containerRect, imgRect) {
  const imgX = imgRect.left - containerRect.left
  const imgY = imgRect.top - containerRect.top
  const imgW = imgRect.width
  const imgH = imgRect.height

  const cx = imgX + imgW * CUP_NORM.cx
  const rimBackY = imgY + imgH * CUP_NORM.rimBackY
  const rimCenterY = imgY + imgH * CUP_NORM.rimCenterY
  const rimFrontY = imgY + imgH * CUP_NORM.rimFrontY
  const rimOuterHalfW = imgW * CUP_NORM.rimOuterHalfW
  const rimInnerHalfW = imgW * CUP_NORM.rimInnerHalfW
  const wallTopY = imgY + imgH * CUP_NORM.wallTopY
  const wallTopHalfW = imgW * CUP_NORM.wallTopHalfW
  const wallMidY = imgY + imgH * CUP_NORM.wallMidY
  const wallMidHalfW = imgW * CUP_NORM.wallMidHalfW
  const baseY = imgY + imgH * CUP_NORM.baseY
  const baseHalfW = imgW * CUP_NORM.baseHalfW
  const baseCurveH = imgH * CUP_NORM.baseCurveH

  // Exact inner half-width of the tapered cup at any canvas y
  const innerHalfWAtY = (y) => {
    if (y <= wallTopY) return wallTopHalfW
    if (y <= wallMidY) {
      const t = (y - wallTopY) / Math.max(1, wallMidY - wallTopY)
      return wallTopHalfW + (wallMidHalfW - wallTopHalfW) * t
    }
    const t = Math.min(1, (y - wallMidY) / Math.max(1, baseY - wallMidY))
    return wallMidHalfW + (baseHalfW - wallMidHalfW) * t
  }

  // Elliptical inner floor y at horizontal offset dx from center
  const floorYAtX = (x) => {
    const ratio = Math.min(1, Math.abs(x - cx) / Math.max(1, baseHalfW))
    return baseY - baseCurveH * (1 - Math.sqrt(Math.max(0, 1 - ratio * ratio)))
  }

  // Actually, a cup bottom curves UP at the left/right edges (lowest at center, higher at sides)
  const curvedFloorY = (x) => {
    const ratio = Math.min(1, Math.abs(x - cx) / Math.max(1, baseHalfW))
    return baseY + baseCurveH * Math.sqrt(Math.max(0, 1 - ratio * ratio)) - baseCurveH * 0.85
  }

  return {
    imgX,
    imgY,
    imgW,
    imgH,
    cx,
    rimBackY,
    rimCenterY,
    rimFrontY,
    rimOuterHalfW,
    rimInnerHalfW,
    wallTopY,
    wallTopHalfW,
    wallMidY,
    wallMidHalfW,
    baseY,
    baseHalfW,
    baseCurveH,
    innerHalfWAtY,
    floorYAtX,
    curvedFloorY,
  }
}

export default function RollingPearlsStage({
  pearls,
  setPearls,
  pearlStyleId,
  setPearlStyleId,
  pearlSize,
  setPearlSize,
  chewiness,
  setChewiness,
  dropSpeed,
  setDropSpeed,
  isPlaying,
  setIsPlaying,
}) {
  const containerRef = useRef(null)
  const cupImgRef = useRef(null)
  const canvasRef = useRef(null)
  const styleRef = useRef(PEARL_STYLES[0])
  const configRef = useRef({ pearls, pearlSize, chewiness, dropSpeed, isPlaying })

  useEffect(() => {
    styleRef.current = PEARL_STYLES.find((s) => s.id === pearlStyleId) || PEARL_STYLES[0]
  }, [pearlStyleId])

  useEffect(() => {
    configRef.current = { pearls, pearlSize, chewiness, dropSpeed, isPlaying }
  }, [pearls, pearlSize, chewiness, dropSpeed, isPlaying])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    const cupImg = cupImgRef.current
    if (!canvas || !container || !cupImg) return
    const ctx = canvas.getContext('2d')

    let animId
    let lastTime = performance.now()
    let spawnTimer = 0
    const rolling = [] // pearls traveling inside the curved glass tubes
    const falling = [] // pearls dropping from tube exits into the cup
    const settled = [] // pearls piled organically inside the bottom of the cup

    const getMetrics = () => {
      const cRect = container.getBoundingClientRect()
      const iRect = cupImg.getBoundingClientRect()
      if (iRect.width < 10 || iRect.height < 10) return null
      return { w: cRect.width, h: cRect.height, cup: getCupMetrics(cRect, iRect) }
    }

    const computePearlRadius = (cup, sizePct) => {
      // Scale pearl radius strictly relative to the rendered cup width so ~50 pearls form a low, realistic pile
      const baseRatio = 0.0115 + (sizePct / 100) * 0.006 // ~1.15% to 1.75% of cup image width
      return Math.max(5.5, Math.min(12.5, cup.imgW * baseRatio))
    }

    const clampInsideCup = (p, cup, r) => {
      // Keep pearl vertically above inner curved floor
      const floorY = cup.curvedFloorY(p.x) - r
      if (p.y > floorY) {
        p.y = floorY
        if (p.vy > 0) p.vy *= -0.18
        p.vx *= 0.72
      }

      // Keep pearl horizontally inside tapered inner walls
      const maxHalf = Math.max(r * 0.5, cup.innerHalfWAtY(p.y) - r * 1.08)
      if (p.x < cup.cx - maxHalf) {
        p.x = cup.cx - maxHalf
        if (p.vx < 0) p.vx = Math.abs(p.vx) * 0.28
      } else if (p.x > cup.cx + maxHalf) {
        p.x = cup.cx + maxHalf
        if (p.vx > 0) p.vx = -Math.abs(p.vx) * 0.28
      }
    }

    // Resolve circle-circle overlaps so pearls stack naturally without clipping outside
    const relaxSettled = (cup, r, iterations = 3) => {
      for (let iter = 0; iter < iterations; iter++) {
        for (let i = 0; i < settled.length; i++) {
          const a = settled[i]
          const ra = r + a.rOffset * 0.35
          for (let j = i + 1; j < settled.length; j++) {
            const b = settled[j]
            const rb = r + b.rOffset * 0.35
            const dx = b.x - a.x
            const dy = b.y - a.y
            const minDist = (ra + rb) * 0.96
            const distSq = dx * dx + dy * dy
            if (distSq > 0 && distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq)
              const overlap = (minDist - dist) * 0.52
              const nx = dx / dist
              const ny = dy / dist
              a.x -= nx * overlap
              a.y -= ny * overlap
              b.x += nx * overlap
              b.y += ny * overlap
            } else if (distSq === 0) {
              a.x -= 0.5
              b.x += 0.5
            }
          }
          clampInsideCup(a, cup, ra)
        }
      }
    }

    const createSettledPearl = (cup, r, index) => {
      const innerBottom = cup.baseHalfW - r * 1.15
      const frac = ((index * 0.61803398875) % 1) * 2 - 1 // golden-ratio spread
      const row = Math.floor(index / 7)
      return {
        x: cup.cx + frac * innerBottom * 0.92,
        y: cup.baseY - r - row * (r * 1.55) - (index % 3) * 1.5,
        vx: 0,
        vy: 0,
        rOffset: ((index % 5) - 2) * 0.45,
      }
    }

    const seedCup = () => {
      const m = getMetrics()
      if (!m) return
      const r = computePearlRadius(m.cup, configRef.current.pearlSize)
      settled.length = 0
      const count = Math.min(configRef.current.pearls, 72)
      for (let i = 0; i < count; i++) {
        settled.push(createSettledPearl(m.cup, r, i))
      }
      relaxSettled(m.cup, r, 14)
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, rect.width * dpr)
      canvas.height = Math.max(1, rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    seedCup()

    const handleResize = () => {
      resize()
      seedCup()
    }
    const handleImgLoad = () => {
      resize()
      seedCup()
    }

    window.addEventListener('resize', handleResize)
    cupImg.addEventListener('load', handleImgLoad)

    const getTubePaths = (w, cup) => {
      const tubeOffsetY = cup.imgH * 0.032
      // Left curved tube ending right inside the left-upper mouth of the cup
      const left = {
        p0: { x: -45, y: cup.rimCenterY - cup.imgH * 0.11 },
        p1: { x: Math.max(40, cup.cx - cup.rimOuterHalfW - (w * 0.18)), y: cup.rimCenterY - cup.imgH * 0.02 },
        p2: { x: cup.cx - cup.rimOuterHalfW - cup.imgW * 0.055, y: cup.rimCenterY + cup.imgH * 0.055 },
        p3: { x: cup.cx - cup.rimInnerHalfW * 0.48, y: cup.rimCenterY - tubeOffsetY },
      }
      // Right curved tube ending right inside the right-upper mouth of the cup
      const right = {
        p0: { x: w + 45, y: cup.rimCenterY - cup.imgH * 0.13 },
        p1: { x: Math.min(w - 40, cup.cx + cup.rimOuterHalfW + (w * 0.18)), y: cup.rimCenterY - cup.imgH * 0.03 },
        p2: { x: cup.cx + cup.rimOuterHalfW + cup.imgW * 0.055, y: cup.rimCenterY + cup.imgH * 0.055 },
        p3: { x: cup.cx + cup.rimInnerHalfW * 0.48, y: cup.rimCenterY - tubeOffsetY },
      }
      return { left, right }
    }

    const drawTubeLayer = (path, tubeW, mode) => {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(path.p0.x, path.p0.y)
      ctx.bezierCurveTo(path.p1.x, path.p1.y, path.p2.x, path.p2.y, path.p3.x, path.p3.y)
      ctx.lineCap = 'round'

      if (mode === 'back') {
        const grad = ctx.createLinearGradient(0, path.p0.y, 0, path.p2.y)
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.56)')
        grad.addColorStop(0.5, 'rgba(236, 232, 250, 0.28)')
        grad.addColorStop(1, 'rgba(165, 152, 202, 0.36)')
        ctx.strokeStyle = grad
        ctx.lineWidth = tubeW
        ctx.stroke()

        // Outer soft border stroke
        ctx.strokeStyle = 'rgba(155, 142, 192, 0.28)'
        ctx.lineWidth = tubeW + 2.5
        ctx.stroke()
      } else {
        // Subtle front translucent glass sheen over rolling pearls
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
        ctx.lineWidth = tubeW * 0.88
        ctx.stroke()

        // Top glossy rim highlight
        ctx.save()
        ctx.translate(0, -tubeW * 0.34)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
        ctx.lineWidth = Math.max(2, tubeW * 0.085)
        ctx.stroke()
        ctx.restore()

        // Bottom cool refraction line
        ctx.save()
        ctx.translate(0, tubeW * 0.36)
        ctx.strokeStyle = 'rgba(148, 134, 188, 0.36)'
        ctx.lineWidth = Math.max(1.5, tubeW * 0.065)
        ctx.stroke()
        ctx.restore()
      }
      ctx.restore()
    }

    const drawCupInteriorClip = (cup) => {
      // Exact tapered interior polygon + generous open top margin above tube exits so falling pearls are never sliced
      const topY = cup.rimBackY - cup.imgH * 0.09
      ctx.beginPath()
      ctx.moveTo(cup.cx - cup.rimInnerHalfW * 0.96, topY)
      ctx.lineTo(cup.cx + cup.rimInnerHalfW * 0.96, topY)
      ctx.lineTo(cup.cx + cup.wallTopHalfW * 0.975, cup.wallTopY)
      ctx.lineTo(cup.cx + cup.wallMidHalfW * 0.975, cup.wallMidY)
      ctx.lineTo(cup.cx + cup.baseHalfW * 0.975, cup.baseY - cup.baseCurveH * 0.35)
      ctx.quadraticCurveTo(
        cup.cx,
        cup.baseY + cup.baseCurveH * 0.72,
        cup.cx - cup.baseHalfW * 0.975,
        cup.baseY - cup.baseCurveH * 0.35
      )
      ctx.lineTo(cup.cx - cup.wallMidHalfW * 0.975, cup.wallMidY)
      ctx.lineTo(cup.cx - cup.wallTopHalfW * 0.975, cup.wallTopY)
      ctx.closePath()
    }

    const drawCupFrontGlassSheen = (cup) => {
      ctx.save()
      drawCupInteriorClip(cup)
      ctx.clip()

      // Soft left-side vertical glass highlight over pearls
      const leftGrad = ctx.createLinearGradient(
        cup.cx - cup.wallMidHalfW,
        0,
        cup.cx - cup.wallMidHalfW * 0.25,
        0
      )
      leftGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)')
      leftGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.34)')
      leftGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)')
      leftGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = leftGrad
      ctx.fillRect(
        cup.cx - cup.rimInnerHalfW,
        cup.rimCenterY,
        cup.rimInnerHalfW * 2,
        cup.baseY - cup.rimCenterY + 24
      )

      // Subtle right-side specular reflection band
      const rightGrad = ctx.createLinearGradient(
        cup.cx + cup.wallMidHalfW * 0.45,
        0,
        cup.cx + cup.wallMidHalfW,
        0
      )
      rightGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
      rightGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0.22)')
      rightGrad.addColorStop(1, 'rgba(235, 232, 248, 0.12)')
      ctx.fillStyle = rightGrad
      ctx.fillRect(
        cup.cx,
        cup.rimCenterY,
        cup.rimInnerHalfW,
        cup.baseY - cup.rimCenterY + 24
      )

      // Bottom plastic thickness glaze
      const bottomGlaze = ctx.createLinearGradient(0, cup.baseY - cup.baseCurveH * 1.4, 0, cup.baseY + cup.baseCurveH)
      bottomGlaze.addColorStop(0, 'rgba(255, 255, 255, 0)')
      bottomGlaze.addColorStop(0.6, 'rgba(255, 255, 255, 0.14)')
      bottomGlaze.addColorStop(1, 'rgba(218, 214, 234, 0.28)')
      ctx.fillStyle = bottomGlaze
      ctx.fillRect(
        cup.cx - cup.wallMidHalfW,
        cup.baseY - cup.baseCurveH * 1.4,
        cup.wallMidHalfW * 2,
        cup.baseCurveH * 2.6
      )

      ctx.restore()

      // Subtle curved front rim lip highlight so falling pearls visibly drop *behind* the front rim
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(
        cup.cx,
        cup.rimCenterY,
        cup.rimOuterHalfW * 0.99,
        cup.imgH * 0.022,
        0,
        0.08 * Math.PI,
        0.92 * Math.PI
      )
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'
      ctx.lineWidth = Math.max(1.8, cup.imgW * 0.004)
      ctx.stroke()
      ctx.restore()
    }

    const drawPearl = (x, y, r, style) => {
      const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r)
      g.addColorStop(0, style.color1)
      g.addColorStop(0.55, style.color2)
      g.addColorStop(1, '#08060c')

      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = g
      ctx.fill()

      // Glossy specular dot
      ctx.beginPath()
      ctx.ellipse(x - r * 0.3, y - r * 0.32, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2)
      ctx.fillStyle = style.highlight
      ctx.fill()

      // Subtle rim bounce light
      ctx.beginPath()
      ctx.arc(x + r * 0.26, y + r * 0.34, r * 0.14, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.22)'
      ctx.fill()
    }

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const m = getMetrics()
      if (!m) {
        animId = requestAnimationFrame(render)
        return
      }
      const { w, h, cup } = m
      const {
        pearls: targetPearls,
        pearlSize: sizePct,
        chewiness: chewyPct,
        dropSpeed: speedPct,
        isPlaying: active,
      } = configRef.current
      const style = styleRef.current

      ctx.clearRect(0, 0, w, h)

      const r = computePearlRadius(cup, sizePct)
      const tubeW = Math.max(r * 2.55, cup.imgW * 0.044)
      const tubes = getTubePaths(w, cup)
      const speedFactor = 0.28 + (speedPct / 100) * 0.46
      const bounceFactor = 0.18 + (chewyPct / 100) * 0.28

      // Ensure cup starts populated even if image finished loading after first effect tick
      if (settled.length === 0 && targetPearls > 0) {
        const count = Math.min(targetPearls, 72)
        for (let i = 0; i < count; i++) settled.push(createSettledPearl(cup, r, i))
        relaxSettled(cup, r, 12)
      }

      // Sync settled count smoothly with slider
      const desiredSettled = Math.max(0, Math.min(targetPearls, 72))
      while (settled.length > desiredSettled) settled.pop()
      while (settled.length < Math.min(desiredSettled, 18) && falling.length === 0) {
        settled.push(createSettledPearl(cup, r, settled.length))
      }

      // Spawn rolling pearls continuously while playing
      if (active) {
        spawnTimer += dt
        const interval = Math.max(0.18, 0.46 - (speedPct / 100) * 0.24)
        if (spawnTimer >= interval && rolling.length < 20) {
          spawnTimer = 0
          const side = Math.random() > 0.5 ? 'left' : 'right'
          rolling.push({
            side,
            t: 0,
            speed: speedFactor * (0.88 + Math.random() * 0.26),
            rOffset: (Math.random() - 0.5) * 1.4,
          })
        }
      }

      // 1. Update settled pearls with gravity + organic packing strictly inside cup walls
      const gravity = 820
      for (let i = 0; i < settled.length; i++) {
        const p = settled[i]
        p.vy += gravity * dt * 0.55
        p.vx *= 0.88
        p.x += p.vx * dt
        p.y += p.vy * dt
        clampInsideCup(p, cup, r + p.rOffset * 0.35)
      }
      relaxSettled(cup, r, 4)

      // 2. Update falling pearls dropping strictly inside the cup opening
      for (let i = falling.length - 1; i >= 0; i--) {
        const p = falling[i]
        if (active) {
          p.vy += 940 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          const pr = r + p.rOffset * 0.35

          // Keep strictly inside the tapered glass walls during fall
          const maxHalf = Math.max(pr * 0.5, cup.innerHalfWAtY(p.y) - pr * 1.08)
          if (p.x < cup.cx - maxHalf) {
            p.x = cup.cx - maxHalf
            p.vx = Math.abs(p.vx) * bounceFactor
          } else if (p.x > cup.cx + maxHalf) {
            p.x = cup.cx + maxHalf
            p.vx = -Math.abs(p.vx) * bounceFactor
          }

          // Check landing against top of settled pile or floor
          let hit = false
          const floorY = cup.curvedFloorY(p.x) - pr
          if (p.y >= floorY) {
            p.y = floorY
            hit = true
          } else {
            for (let j = 0; j < settled.length; j++) {
              const s = settled[j]
              const sr = r + s.rOffset * 0.35
              const dx = p.x - s.x
              const dy = p.y - s.y
              const minD = (pr + sr) * 0.96
              if (dx * dx + dy * dy <= minD * minD && p.y < cup.baseY + cup.baseCurveH) {
                hit = true
                break
              }
            }
          }

          if (hit) {
            if (settled.length < desiredSettled) {
              settled.push({
                x: p.x,
                y: p.y,
                vx: p.vx * 0.25,
                vy: -Math.abs(p.vy) * bounceFactor * 0.3,
                rOffset: p.rOffset,
              })
            }
            falling.splice(i, 1)
          }
        }
      }

      // 3. Draw BACK layer of curved glass tubes
      drawTubeLayer(tubes.left, tubeW, 'back')
      drawTubeLayer(tubes.right, tubeW, 'back')

      // 4. Draw ROLLING pearls inside the curved glass tubes
      for (let i = rolling.length - 1; i >= 0; i--) {
        const p = rolling[i]
        if (active) p.t += p.speed * dt
        const path = p.side === 'left' ? tubes.left : tubes.right
        const pos = cubicBezier(path.p0, path.p1, path.p2, path.p3, Math.min(p.t, 1))
        drawPearl(pos.x, pos.y, r + p.rOffset * 0.35, style)

        if (p.t >= 1) {
          falling.push({
            x: pos.x,
            y: pos.y,
            // Aim smoothly inward toward the cup center so pearls fall cleanly into the mouth
            vx: (p.side === 'left' ? 1 : -1) * (cup.imgW * (0.04 + Math.random() * 0.045)),
            vy: -cup.imgH * (0.03 + Math.random() * 0.02),
            rOffset: p.rOffset,
          })
          rolling.splice(i, 1)
        }
      }

      // 5. Draw FRONT glossy glass sheen over the rolling tubes
      drawTubeLayer(tubes.left, tubeW, 'front')
      drawTubeLayer(tubes.right, tubeW, 'front')

      // 6. Draw FALLING & SETTLED pearls strictly clipped INSIDE the cup interior
      ctx.save()
      drawCupInteriorClip(cup)
      ctx.clip()

      for (let i = 0; i < settled.length; i++) {
        const p = settled[i]
        drawPearl(p.x, p.y, r + p.rOffset * 0.35, style)
      }
      for (let i = 0; i < falling.length; i++) {
        const p = falling[i]
        drawPearl(p.x, p.y, r + p.rOffset * 0.35, style)
      }

      ctx.restore()

      // 7. Draw translucent front glass sheen + curved front rim highlight OVER the pearls
      drawCupFrontGlassSheen(cup)

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      cupImg.removeEventListener('load', handleImgLoad)
    }
  }, [])

  const activeStyle = PEARL_STYLES.find((s) => s.id === pearlStyleId) || PEARL_STYLES[0]

  return (
    <section
      id="rolling"
      className="relative min-h-screen w-full overflow-hidden bg-[#dbd8e9] pt-20 pb-36 flex flex-col justify-between"
    >
      {/* Subtle radial glow behind cup */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.45) 0%, rgba(219,216,233,0) 58%)',
        }}
      />

      {/* Big Puffy 3D Headline */}
      <div className="relative z-20 mx-auto max-w-4xl px-4 pt-2 sm:pt-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="puff-title text-[clamp(2.9rem,8vw,6.3rem)] uppercase select-none"
        >
          LET&apos;S GET
          <br />
          ROLLING
        </motion.h1>
      </div>

      {/* Central Visual: Empty Studio Cup + Pixel-locked Tubes & Rolling Pearl Canvas */}
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
      >
        {/* Centered studio cup image */}
        <img
          ref={cupImgRef}
          src="/images/stage1-cup.jpg"
          alt="Brainicx clear bubble tea cup"
          className="absolute bottom-[13%] h-[68vh] max-h-[680px] w-auto object-contain select-none"
          style={{
            mixBlendMode: 'multiply',
            filter: 'contrast(1.03) brightness(1.03)',
          }}
        />

        {/* Live 60fps curved glass tubes + rolling & cup-clipped settling boba pearls */}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>

      {/* Left & Right Interactive Floating Glassmorphism Controls */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1380px] flex-1 items-center justify-between px-4 sm:px-8 lg:px-12 mt-6 sm:mt-10">
        {/* LEFT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="hidden md:flex items-center gap-3.5"
        >
          {/* Vertical icon dock */}
          <div className="glass-card-light flex flex-col items-center gap-3 rounded-full py-3.5 px-2.5">
            {PEARL_STYLES.map((st) => (
              <button
                key={st.id}
                onClick={() => setPearlStyleId(st.id)}
                title={st.label}
                className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                  pearlStyleId === st.id
                    ? 'scale-115 border-white shadow-md'
                    : 'border-white/50 opacity-75 hover:opacity-100 hover:scale-105'
                }`}
                style={{ backgroundColor: st.swatch }}
              />
            ))}
            <div className="my-0.5 h-[1px] w-5 bg-[#352f4d]/15" />
            <Palette className="h-4 w-4 text-[#4a4268]" />
          </div>

          {/* 3 Slider pills */}
          <div className="flex flex-col gap-3 w-48">
            <div className="glass-card-light rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#3c3457]">
                <span className="flex items-center gap-1.5">
                  <CircleDot className="h-3.5 w-3.5" /> Pearl Size
                </span>
                <span>{pearlSize}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={pearlSize}
                onChange={(e) => setPearlSize(Number(e.target.value))}
                className="glass-slider"
              />
            </div>

            <div className="glass-card-light rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#3c3457]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Chewiness
                </span>
                <span>{chewiness}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={chewiness}
                onChange={(e) => setChewiness(Number(e.target.value))}
                className="glass-slider"
              />
            </div>

            <div className="glass-card-light rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#3c3457]">
                <span className="flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5" /> Drop Speed
                </span>
                <span>{dropSpeed}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={dropSpeed}
                onChange={(e) => setDropSpeed(Number(e.target.value))}
                className="glass-slider"
              />
            </div>
          </div>
        </motion.div>

        {/* RIGHT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="ml-auto flex flex-col gap-3 w-full max-w-[230px] sm:max-w-[260px]"
        >
          {/* Iridescent Pearl Counter Card */}
          <div className="iridescent-card rounded-[24px] px-5 py-4 text-[#211b38]">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-65">
              {activeStyle.label}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl sm:text-5xl font-bold leading-none tabular-nums">
                {pearls}
              </span>
              <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] opacity-80">
                Pearls
              </span>
            </div>
          </div>

          {/* Pearl Count Slider */}
          <div className="glass-card-light rounded-full px-4 py-3 flex items-center gap-3">
            <input
              type="range"
              min={10}
              max={72}
              value={pearls}
              onChange={(e) => setPearls(Number(e.target.value))}
              className="glass-slider"
              aria-label="Number of pearls"
            />
          </div>

          {/* Playback Control Pill */}
          <div className="glass-card-light flex items-center justify-between rounded-full px-3 py-2 text-[#2b2444]">
            <button
              onClick={() => setPearls((p) => Math.max(10, p - 5))}
              className="rounded-full p-1.5 hover:bg-white/60 transition cursor-pointer"
              aria-label="Decrease pearls"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              onClick={() => setIsPlaying((v) => !v)}
              className="flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm hover:bg-white transition cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Rolling' : 'Paused'}</span>
            </button>

            <button
              onClick={() => setPearls((p) => Math.min(72, p + 5))}
              className="rounded-full p-1.5 hover:bg-white/60 transition cursor-pointer"
              aria-label="Increase pearls"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Caramel Wave Transition Banner — "BROWN SUGAR DREAM" */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        <div
          className="relative w-full pt-8 pb-6 sm:pb-8 px-6 sm:px-12 text-white"
          style={{
            background: 'linear-gradient(105deg, #c87f2c 0%, #bd7426 52%, #a85f19 100%)',
            borderTopLeftRadius: '38px',
            borderTopRightRadius: '38px',
            boxShadow: '0 -10px 40px rgba(120, 68, 18, 0.2)',
          }}
        >
          <div className="mx-auto flex max-w-[1380px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide uppercase leading-none">
                Brown Sugar Dream
              </h2>
              <p className="mt-1.5 max-w-md text-xs sm:text-sm text-white/85">
                Hand-rolled pearls dropped fresh into signature Brainicx chilled milk tea.
              </p>
            </div>

            <a
              href="#swirl"
              className="inline-flex items-center gap-2 rounded-full bg-white/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md border border-white/35 hover:bg-white/30 transition"
            >
              <span>Watch It Swirl</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
