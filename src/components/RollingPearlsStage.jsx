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

// Quadratic/Cubic Bezier helpers for rolling pearls along curved glass tubes
function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t
  const mt2 = mt * mt
  const t2 = t * t
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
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
  const canvasRef = useRef(null)
  const styleRef = useRef(PEARL_STYLES[0])
  const configRef = useRef({ pearls, pearlSize, dropSpeed, isPlaying })

  useEffect(() => {
    styleRef.current = PEARL_STYLES.find((s) => s.id === pearlStyleId) || PEARL_STYLES[0]
  }, [pearlStyleId])

  useEffect(() => {
    configRef.current = { pearls, pearlSize, dropSpeed, isPlaying }
  }, [pearls, pearlSize, dropSpeed, isPlaying])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let animId
    let lastTime = performance.now()
    let spawnTimer = 0
    const rolling = [] // pearls moving through left & right tubes
    const settled = [] // pearls resting in the bottom of the cup
    const falling = [] // pearls dropping from tube exits into cup

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    // Pre-populate settled pearls inside the cup for immediate visual richness
    const seedCup = () => {
      const rect = canvas.getBoundingClientRect()
      const cx = rect.width / 2
      const baseBottom = rect.height * 0.785
      settled.length = 0
      const count = Math.min(configRef.current.pearls, 65)
      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / 8)
        const col = i % 8
        const spread = (col - 3.5) * (rect.width * 0.017)
        const jitterX = Math.sin(i * 12.7) * 5
        const jitterY = Math.cos(i * 9.3) * 3
        settled.push({
          x: cx + spread * (1 + row * 0.03) + jitterX,
          y: baseBottom - row * 12 + jitterY,
          rOffset: (i % 3) * 0.7,
        })
      }
    }
    seedCup()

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

      // Subtle rim light
      ctx.beginPath()
      ctx.arc(x + r * 0.25, y + r * 0.35, r * 0.14, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.2)'
      ctx.fill()
    }

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      const cx = w / 2
      const { pearls: targetPearls, pearlSize: sizePct, dropSpeed: speedPct, isPlaying: active } =
        configRef.current
      const style = styleRef.current

      ctx.clearRect(0, 0, w, h)

      // Responsive cup bounds (matches centered stage1-cup.jpg)
      const cupBottomY = h * 0.785
      const cupHalfW = Math.min(w * 0.085, 82)
      const r = Math.max(7, Math.min(13.5, (7.5 + (sizePct / 100) * 5.2) * (w < 640 ? 0.75 : 1)))

      // Bezier tube centerlines
      const leftP0 = { x: -20, y: h * 0.23 }
      const leftP1 = { x: w * 0.16, y: h * 0.29 }
      const leftP2 = { x: w * 0.24, y: h * 0.44 }
      const leftP3 = { x: cx - cupHalfW * 0.52, y: h * 0.38 }

      const rightP0 = { x: w + 20, y: h * 0.21 }
      const rightP1 = { x: w * 0.84, y: h * 0.27 }
      const rightP2 = { x: w * 0.76, y: h * 0.44 }
      const rightP3 = { x: cx + cupHalfW * 0.52, y: h * 0.38 }

      const speedFactor = 0.24 + (speedPct / 100) * 0.42

      // Spawn rolling pearls continuously while playing
      if (active) {
        spawnTimer += dt
        const interval = Math.max(0.18, 0.46 - (speedPct / 100) * 0.24)
        if (spawnTimer >= interval && rolling.length < 22) {
          spawnTimer = 0
          const side = Math.random() > 0.5 ? 'left' : 'right'
          rolling.push({
            side,
            t: 0,
            speed: speedFactor * (0.85 + Math.random() * 0.3),
            rOffset: (Math.random() - 0.5) * 2,
          })
        }
      }

      // Sync settled count smoothly with slider
      const desiredSettled = Math.max(0, Math.min(targetPearls, 72))
      while (settled.length > desiredSettled) settled.pop()
      while (settled.length < Math.min(desiredSettled, 20) && falling.length === 0) {
        const i = settled.length
        const row = Math.floor(i / 8)
        const col = i % 8
        settled.push({
          x: cx + (col - 3.5) * (r * 1.65) + Math.sin(i * 7.1) * 4,
          y: cupBottomY - row * (r * 1.45),
          rOffset: (i % 3) * 0.5,
        })
      }

      // Draw settled pearls inside cup bottom
      for (let i = 0; i < settled.length; i++) {
        const p = settled[i]
        const row = Math.floor(i / 8)
        const col = i % 8
        const targetX = cx + (col - 3.5) * (r * 1.52) + Math.sin(i * 11.3) * 4
        const targetY = cupBottomY - row * (r * 1.32) - Math.abs(Math.cos(i * 5.2)) * 2.5
        p.x += (targetX - p.x) * 0.08
        p.y += (targetY - p.y) * 0.08
        drawPearl(p.x, p.y, r + p.rOffset * 0.35, style)
      }

      // Update & draw rolling pearls along glass tubes
      for (let i = rolling.length - 1; i >= 0; i--) {
        const p = rolling[i]
        if (active) p.t += p.speed * dt
        const pos =
          p.side === 'left'
            ? cubicBezier(leftP0, leftP1, leftP2, leftP3, Math.min(p.t, 1))
            : cubicBezier(rightP0, rightP1, rightP2, rightP3, Math.min(p.t, 1))
        drawPearl(pos.x, pos.y, r + p.rOffset * 0.3, style)

        if (p.t >= 1) {
          falling.push({
            x: pos.x,
            y: pos.y,
            vx: p.side === 'left' ? 42 + Math.random() * 24 : -(42 + Math.random() * 24),
            vy: -30 + Math.random() * 20,
            rOffset: p.rOffset,
          })
          rolling.splice(i, 1)
        }
      }

      // Update & draw falling pearls dropping into cup
      const surfaceY = cupBottomY - Math.floor(settled.length / 8) * (r * 1.32)
      for (let i = falling.length - 1; i >= 0; i--) {
        const p = falling[i]
        if (active) {
          p.vy += 860 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          // Keep gently inside cup walls
          if (p.x < cx - cupHalfW + r) {
            p.x = cx - cupHalfW + r
            p.vx = Math.abs(p.vx) * 0.4
          }
          if (p.x > cx + cupHalfW - r) {
            p.x = cx + cupHalfW - r
            p.vx = -Math.abs(p.vx) * 0.4
          }
        }
        drawPearl(p.x, p.y, r + p.rOffset * 0.3, style)

        if (p.y >= surfaceY) {
          if (settled.length < desiredSettled) {
            settled.push({ x: p.x, y: surfaceY, rOffset: p.rOffset })
          }
          falling.splice(i, 1)
        }
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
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

      {/* Central Visual: Empty Studio Cup + Curved Glass Tubes + Rolling Pearl Canvas */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        {/* Centered studio cup image */}
        <img
          src="/images/stage1-cup.jpg"
          alt="Brainicx clear bubble tea cup"
          className="absolute bottom-[13%] h-[68vh] max-h-[680px] w-auto object-contain select-none"
          style={{
            mixBlendMode: 'multiply',
            filter: 'contrast(1.03) brightness(1.03)',
          }}
        />

        {/* Curved Frosted Glass Tubes (SVG overlay behind/over pearls) */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="glassTubeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
              <stop offset="45%" stopColor="rgba(240,237,252,0.22)" />
              <stop offset="100%" stopColor="rgba(165,155,198,0.42)" />
            </linearGradient>
          </defs>

          {/* Left curved chute outer glass */}
          <path
            d="M -40 205 C 210 265, 330 395, 645 340"
            fill="none"
            stroke="url(#glassTubeGrad)"
            strokeWidth="52"
            strokeLinecap="round"
          />
          <path
            d="M -40 190 C 210 250, 330 380, 645 325"
            fill="none"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M -40 220 C 210 280, 330 410, 645 355"
            fill="none"
            stroke="rgba(155,142,190,0.42)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Right curved chute outer glass */}
          <path
            d="M 1480 185 C 1230 245, 1110 395, 795 340"
            fill="none"
            stroke="url(#glassTubeGrad)"
            strokeWidth="52"
            strokeLinecap="round"
          />
          <path
            d="M 1480 170 C 1230 230, 1110 380, 795 325"
            fill="none"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 1480 200 C 1230 260, 1110 410, 795 355"
            fill="none"
            stroke="rgba(155,142,190,0.42)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Live 60fps rolling & settling boba pearls */}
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
