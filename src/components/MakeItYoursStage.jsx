import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ICE_LABELS, SWEETNESS_OPTIONS } from '../data/drinks'

const ICE_BAR_COLORS = [
  'linear-gradient(to top, #f7e4c9, #fff7ea)',
  'linear-gradient(to top, #f0d7c4, #fff0e2)',
  'linear-gradient(to top, #e2d1f4, #f5eaff)',
  'linear-gradient(to top, #c5c0f7, #e4e0ff)',
  'linear-gradient(to top, #9db4f9, #d2ddff)',
]

const FLOATING_DROPLETS = [
  { left: '34%', top: '26%', size: 12, bg: 'radial-gradient(circle at 30% 30%, #fff7ee, #f2be9d)', delay: 0 },
  { left: '65%', top: '22%', size: 16, bg: 'radial-gradient(circle at 30% 30%, #fffaf2, #ecc4a8)', delay: 1.1 },
  { left: '62%', top: '62%', size: 10, bg: 'radial-gradient(circle at 30% 30%, #fff, #e8b090)', delay: 2.2 },
  { left: '37%', top: '71%', size: 14, bg: 'radial-gradient(circle at 30% 30%, #564564, #140f19)', delay: 0.6 },
  { left: '58%', top: '44%', size: 9, bg: 'radial-gradient(circle at 30% 30%, #ffffff, #f8d8c0)', delay: 1.7 },
]

export default function MakeItYoursStage({
  sweetness,
  setSweetness,
  iceLevel,
  setIceLevel,
  creamLevel,
  setCreamLevel,
  drizzleLevel,
  setDrizzleLevel,
}) {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const imgScale = useTransform(scrollYProgress, [0, 0.45, 1], [1.07, 1.0, 1.03])
  const imgY = useTransform(scrollYProgress, [0, 1], ['-2.5%', '2.5%'])

  return (
    <section
      id="customize"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center py-20 sm:py-24"
      style={{
        background: 'linear-gradient(108deg, #eec2a7 0%, #eab494 52%, #d99c7d 100%)',
      }}
    >
      {/* Background studio hero photo with smooth scroll-linked parallax */}
      <motion.div
        style={{ scale: imgScale, y: imgY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <img
          src="/images/stage3-peach.jpg"
          alt="Brainicx customized boba drink with whipped cream and lavender straw"
          className="h-full w-full object-cover object-center mask-horizontal-soft transition-all duration-300"
          style={{
            filter: `saturate(${0.92 + drizzleLevel * 0.0022}) brightness(${0.96 + creamLevel * 0.0008})`,
          }}
        />
      </motion.div>

      {/* Animated concentric glowing ripple rings around dome lid (matches video 00:03.33–00:03.66!) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="relative h-full w-full">
          <div className="absolute left-1/2 top-[34%] h-[260px] w-[320px] sm:h-[340px] sm:w-[480px] -translate-x-1/2 -translate-y-1/2">
            <span className="animate-ripple-1 absolute left-1/2 top-1/2 block h-28 w-64 sm:h-36 sm:w-88 rounded-full border-2 border-white/80 shadow-[0_0_18px_rgba(255,255,255,0.5)]" />
            <span className="animate-ripple-2 absolute left-1/2 top-1/2 block h-28 w-64 sm:h-36 sm:w-88 rounded-full border-2 border-white/60 shadow-[0_0_14px_rgba(255,255,255,0.35)]" />
            <span className="animate-ripple-3 absolute left-1/2 top-1/2 block h-28 w-64 sm:h-36 sm:w-88 rounded-full border border-white/45" />
          </div>

          {/* Floating glossy peach & boba splash droplets around the cup */}
          {FLOATING_DROPLETS.map((d, idx) => (
            <span
              key={idx}
              className="animate-ambient-drift hidden sm:block absolute rounded-full shadow-lg"
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                background: d.bg,
                animationDelay: `${d.delay}s`,
                border: '1px solid rgba(255,255,255,0.45)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1380px] grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 sm:px-8 lg:px-12">
        {/* LEFT COLUMN: Headline + Mini Toppings Control */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.h2
            initial={{ opacity: 0, x: -24, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="puff-title-peach text-[clamp(2.8rem,6vw,5.2rem)] uppercase select-none"
          >
            MAKE IT
            <br />
            YOURS
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="hidden sm:flex items-center gap-3.5 max-w-xs"
          >
            {/* Vertical fill indicator */}
            <div className="glass-card-peach flex flex-col items-center justify-end h-44 w-12 rounded-full p-2">
              <div className="relative h-full w-4 overflow-hidden rounded-full bg-white/45">
                <motion.div
                  className="absolute bottom-0 left-0 right-0 rounded-full"
                  animate={{
                    height: `${Math.min(100, Math.round((sweetness / 120) * 65 + creamLevel * 0.35))}%`,
                  }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  style={{
                    background: 'linear-gradient(to top, #9b88ef 0%, #f5b79c 100%)',
                  }}
                />
              </div>
              <span className="mt-1.5 text-[10px] font-bold text-white drop-shadow-sm">%</span>
            </div>

            <div className="glass-card-peach flex-1 rounded-3xl p-4 flex flex-col gap-3.5 text-[#5b2e16]">
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-bold">
                  <span>Whipped Cream</span>
                  <span className="tabular-nums">{creamLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={creamLevel}
                  onChange={(e) => setCreamLevel(Number(e.target.value))}
                  className="glass-slider"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-bold">
                  <span>Caramel Drizzle</span>
                  <span className="tabular-nums">{drizzleLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={drizzleLevel}
                  onChange={(e) => setDrizzleLevel(Number(e.target.value))}
                  className="glass-slider"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* CENTER SPACER for the studio cup photo */}
        <div className="hidden lg:block lg:col-span-4 min-h-[420px]" />

        {/* RIGHT COLUMN: Sweetness Pills & Vertical Ice Level Bars */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col gap-4 lg:ml-auto w-full max-w-[300px]"
        >
          {/* Sweetness Level */}
          <div className="glass-card-peach rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#5e2f16]">
              <span>Sweetness Level</span>
              <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] tabular-nums">{sweetness}%</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SWEETNESS_OPTIONS.map((lvl) => {
                const active = sweetness === lvl
                return (
                  <motion.button
                    key={lvl}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSweetness(lvl)}
                    className={`rounded-full py-2 text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#522711] shadow-md scale-105'
                        : 'bg-white/35 text-[#5e2f16]/85 hover:bg-white/60'
                    }`}
                  >
                    {lvl}%
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Ice Level Vertical Pastel Bars (signature detail from video!) */}
          <div className="glass-card-peach rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#5e2f16]">
              <span>Ice Level</span>
              <span className="text-[11px] font-semibold opacity-85">{ICE_LABELS[iceLevel]}</span>
            </div>
            <div className="grid grid-cols-5 gap-2 items-end h-28">
              {ICE_LABELS.map((label, idx) => {
                const selected = idx <= iceLevel
                return (
                  <motion.button
                    key={label}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setIceLevel(idx)}
                    title={label}
                    className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer"
                  >
                    <motion.div
                      animate={{
                        height: `${48 + idx * 12}%`,
                        scale: selected ? 1.04 : 1,
                        opacity: selected ? 1 : 0.45,
                      }}
                      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                      className={`w-full rounded-xl border ${
                        selected ? 'border-white shadow-md' : 'border-white/40 group-hover:opacity-75'
                      }`}
                      style={{
                        background: ICE_BAR_COLORS[idx],
                      }}
                    />
                  </motion.button>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
