import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

// Draw a rounded crystalline ice cube with specular bevels
function drawIceCube(ctx, x, y, size, angle, alpha) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.globalAlpha = alpha

  const half = size / 2
  const r = size * 0.22

  ctx.beginPath()
  ctx.moveTo(-half + r, -half)
  ctx.lineTo(half - r, -half)
  ctx.quadraticCurveTo(half, -half, half, -half + r)
  ctx.lineTo(half, half - r)
  ctx.quadraticCurveTo(half, half, half - r, half)
  ctx.lineTo(-half + r, half)
  ctx.quadraticCurveTo(-half, half, -half, half - r)
  ctx.lineTo(-half, -half + r)
  ctx.quadraticCurveTo(-half, -half, -half + r, -half)
  ctx.closePath()

  const grad = ctx.createLinearGradient(-half, -half, half, half)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.82)')
  grad.addColorStop(0.45, 'rgba(235, 244, 255, 0.34)')
  grad.addColorStop(1, 'rgba(202, 218, 240, 0.56)')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'
  ctx.lineWidth = Math.max(1.1, size * 0.045)
  ctx.stroke()

  // Inner crystalline facet line
  ctx.beginPath()
  ctx.moveTo(-half * 0.58, -half * 0.42)
  ctx.lineTo(half * 0.32, -half * 0.52)
  ctx.lineTo(half * 0.48, half * 0.1)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'
  ctx.lineWidth = Math.max(0.9, size * 0.032)
  ctx.stroke()

  ctx.restore()
}

export default function SwirlStage({
  teaRatio,
  setTeaRatio,
  milkRatio,
  setMilkRatio,
  swirlLevel,
  setSwirlLevel,
  iceLevel,
  setIceLevel,
}) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const stateRef = useRef({ teaRatio, milkRatio, swirlLevel, iceLevel })

  useEffect(() => {
    stateRef.current = { teaRatio, milkRatio, swirlLevel, iceLevel }
  }, [teaRatio, milkRatio, swirlLevel, iceLevel])

  // Cinematic scroll-linked zoom & vertical lift (matches video 00:01–00:02)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const bgScale = useTransform(scrollYProgress, [0, 0.45, 1], [1.08, 1.0, 1.04])
  const bgY = useTransform(scrollYProgress, [0, 1], ['-3%', '3%'])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let animId
    let lastTime = performance.now()
    let time = 0

    // Live tumbling crystalline ice cubes
    const cubes = Array.from({ length: 7 }, (_, i) => ({
      progress: i / 7,
      speed: 0.18 + (i % 3) * 0.055,
      laneOffset: (i % 2 === 0 ? -1 : 1) * (0.015 + (i % 3) * 0.02),
      sizeRatio: 0.028 + (i % 3) * 0.008,
      rotStart: i * 0.9,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.85 + (i % 3) * 0.35),
    }))

    // Live brown-sugar & fresh-milk splash droplets around the rim
    const droplets = []
    let dropTimer = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, rect.width * dpr)
      canvas.height = Math.max(1, rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      time += dt

      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      const { teaRatio: tea, milkRatio: milk, swirlLevel: swirl, iceLevel: ice } = stateRef.current

      ctx.clearRect(0, 0, w, h)

      const cupCx = w * 0.5
      const cupMouthY = h * 0.31
      const cupWidth = Math.min(w * 0.2, h * 0.34)
      const flowSpeed = 0.65 + (swirl / 100) * 1.15

      // 1. Subtle animated light highlights gliding down BOTH pouring streams
      ctx.save()
      ctx.lineCap = 'round'
      // Left brown sugar tea stream shimmer
      for (let i = 0; i < 4; i++) {
        const p = (time * flowSpeed * 0.42 + i / 4) % 1
        const sx = w * 0.385 + (cupCx - w * 0.015 - w * 0.385) * p + Math.sin(p * 8 + time * 4) * 3
        const sy = (cupMouthY + h * 0.06) * p
        const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 16)
        g.addColorStop(0, `rgba(255, 224, 175, ${0.42 * (tea / 100)})`)
        g.addColorStop(1, 'rgba(200, 118, 42, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(sx, sy, 16, 0, Math.PI * 2)
        ctx.fill()
      }
      // Right fresh milk stream shimmer
      for (let i = 0; i < 4; i++) {
        const p = (time * flowSpeed * 0.45 + i / 4 + 0.12) % 1
        const sx = w * 0.6 + (cupCx + w * 0.015 - w * 0.6) * p + Math.cos(p * 8 + time * 4) * 3
        const sy = (cupMouthY + h * 0.06) * p
        const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18)
        g.addColorStop(0, `rgba(255, 255, 255, ${0.58 * (milk / 100)})`)
        g.addColorStop(1, 'rgba(255, 250, 240, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(sx, sy, 18, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // 2. Tumbling crystalline ice cubes falling into the cup mouth (scaled by iceLevel!)
      const activeCubes = ice === 0 ? 0 : Math.min(cubes.length, 2 + ice)
      for (let i = 0; i < activeCubes; i++) {
        const c = cubes[i]
        c.progress = (c.progress + c.speed * (0.85 + swirl / 200) * dt) % 1
        const t = c.progress
        const easeY = t * t
        const cx = cupCx + c.laneOffset * w + Math.sin(t * Math.PI * 2 + i) * (cupWidth * 0.14)
        const cy = h * 0.06 + easeY * (cupMouthY + h * 0.08 - h * 0.06)
        const size = Math.max(18, Math.min(46, Math.min(w, h) * c.sizeRatio))
        const fadeIn = Math.min(1, t * 4.5)
        const fadeOut = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1
        drawIceCube(ctx, cx, cy, size, c.rotStart + t * c.rotSpeed * 2.2, fadeIn * fadeOut * 0.9)
      }

      // 3. Dynamic amber caramel & cream splash droplets popping at the rim impact zone
      dropTimer += dt
      const spawnInterval = Math.max(0.08, 0.2 - (swirl / 100) * 0.1)
      if (dropTimer >= spawnInterval && droplets.length < 22) {
        dropTimer = 0
        const isMilk = Math.random() > 0.48
        const dir = isMilk ? 1 : -1
        droplets.push({
          x: cupCx + dir * (Math.random() * cupWidth * 0.25),
          y: cupMouthY + h * 0.03,
          vx: dir * (30 + Math.random() * 68),
          vy: -(90 + Math.random() * 110) * (0.75 + swirl / 180),
          r: 2.5 + Math.random() * 4.2,
          life: 1,
          isMilk,
        })
      }

      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i]
        d.vy += 380 * dt
        d.x += d.vx * dt
        d.y += d.vy * dt
        d.life -= dt * 1.15
        if (d.life <= 0) {
          droplets.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.globalAlpha = d.life * 0.9
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = d.isMilk ? '#fffaf0' : '#c77226'
        ctx.fill()
        // tiny glossy dot
        ctx.beginPath()
        ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.3, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.75)'
        ctx.fill()
        ctx.restore()
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const fillPercent = Math.min(100, Math.round((teaRatio + milkRatio) * 0.55 + swirlLevel * 0.15))

  return (
    <section
      id="swirl"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-20 sm:py-24"
      style={{
        background: 'linear-gradient(108deg, #f1ebdf 0%, #eae2d4 52%, #d7caba 100%)',
      }}
    >
      {/* Background studio photography — dual tea & milk streams pouring into cup */}
      <motion.div
        style={{ scale: bgScale, y: bgY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <img
          src="/images/stage2-swirl.jpg"
          alt="Brown sugar tea and fresh milk pouring into Brainicx cup"
          className="h-full w-full object-cover object-center opacity-95 mask-horizontal-soft transition-all duration-500"
          style={{
            filter: `contrast(${0.98 + swirlLevel * 0.0012}) saturate(${0.9 + teaRatio * 0.003})`,
          }}
        />
        {/* Subtle breathing marbled glow */}
        <div
          className="animate-liquid-pulse absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(255,244,225,0.28) 0%, rgba(208,148,88,0.1) 36%, rgba(241,235,223,0) 68%)',
          }}
        />
        {/* Subtle top warm vignette for crisp headline contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(241,235,223,0.45) 0%, rgba(241,235,223,0) 32%, rgba(241,235,223,0) 80%, rgba(238,194,167,0.45) 100%)',
          }}
        />
      </motion.div>

      {/* Live 60fps Canvas: falling crystalline ice cubes + stream shimmer + splash droplets */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      {/* Headline */}
      <div className="relative z-20 mx-auto max-w-3xl px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="puff-title-warm text-[clamp(2.8rem,7.2vw,5.8rem)] uppercase select-none"
        >
          WATCH IT
          <br />
          SWIRL
        </motion.h2>
      </div>

      {/* Floating Glassmorphism Controls */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-1 items-center justify-between gap-4 px-4 sm:px-8 lg:px-12 mt-8">
        {/* LEFT: Vertical fill gauge + ratio pills */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="hidden sm:flex items-center gap-3.5"
        >
          {/* Vertical thermometer/fill meter */}
          <div className="glass-card-warm flex flex-col items-center justify-end h-52 w-12 rounded-full p-2">
            <div className="relative h-full w-4 overflow-hidden rounded-full bg-white/50">
              <motion.div
                className="absolute bottom-0 left-0 right-0 rounded-full"
                animate={{ height: `${Math.max(18, fillPercent)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                style={{
                  background:
                    'linear-gradient(to top, #c8742a 0%, #eab26e 55%, #f7e4c6 100%)',
                }}
              />
            </div>
            <span className="mt-2 text-[10px] font-bold text-[#7c532c] tabular-nums">{fillPercent}%</span>
          </div>

          <div className="flex flex-col gap-3 w-44">
            <div className="glass-card-warm rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5e4124]">
                <span>Brown Sugar</span>
                <span className="tabular-nums">{teaRatio}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={teaRatio}
                onChange={(e) => setTeaRatio(Number(e.target.value))}
                className="glass-slider"
              />
            </div>

            <div className="glass-card-warm rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5e4124]">
                <span>Fresh Milk</span>
                <span className="tabular-nums">{milkRatio}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={milkRatio}
                onChange={(e) => setMilkRatio(Number(e.target.value))}
                className="glass-slider"
              />
            </div>
          </div>
        </motion.div>

        {/* RIGHT: Swirl Level & Ice Level sliders */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="ml-auto glass-card-warm w-full max-w-[240px] rounded-[26px] p-5 flex flex-col gap-5"
        >
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4a331d]">
              <span>Swirl Level</span>
              <span className="tabular-nums text-[#8f561f]">{swirlLevel}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={swirlLevel}
              onChange={(e) => setSwirlLevel(Number(e.target.value))}
              className="glass-slider"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4a331d]">
              <span>Ice Level</span>
              <span className="tabular-nums text-[#8f561f]">{iceLevel * 25}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={iceLevel}
              onChange={(e) => setIceLevel(Number(e.target.value))}
              className="glass-slider"
            />
          </div>

          <a
            href="#customize"
            className="mt-1 rounded-full bg-[#4a321c] px-4 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-[#fff8ef] hover:bg-[#362211] transition"
          >
            Next: Top It Off
          </a>
        </motion.div>
      </div>

      {/* Bottom breathing spacer */}
      <div className="h-4" />
    </section>
  )
}
