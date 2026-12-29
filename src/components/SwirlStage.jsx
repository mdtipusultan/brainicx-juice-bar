import { motion } from 'framer-motion'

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
  const fillPercent = Math.min(100, Math.round((teaRatio + milkRatio) * 0.55 + swirlLevel * 0.15))

  return (
    <section
      id="swirl"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-20 sm:py-24"
      style={{
        background: 'linear-gradient(108deg, #f1ebdf 0%, #eae2d4 52%, #d7caba 100%)',
      }}
    >
      {/* Background studio photography — dual tea & milk streams pouring into cup */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <img
          src="/images/stage2-swirl.jpg"
          alt="Brown sugar tea and fresh milk pouring into Brainicx cup"
          className="h-full w-full object-cover object-center opacity-95 mask-horizontal-soft transition-all duration-500"
          style={{
            filter: `contrast(${0.98 + swirlLevel * 0.0012}) saturate(${0.9 + teaRatio * 0.003})`,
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
      </div>

      {/* Headline */}
      <div className="relative z-20 mx-auto max-w-3xl px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
          transition={{ duration: 0.65 }}
          className="hidden sm:flex items-center gap-3.5"
        >
          {/* Vertical thermometer/fill meter */}
          <div className="glass-card-warm flex flex-col items-center justify-end h-52 w-12 rounded-full p-2">
            <div className="relative h-full w-4 overflow-hidden rounded-full bg-white/50">
              <div
                className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-300"
                style={{
                  height: `${Math.max(18, fillPercent)}%`,
                  background:
                    'linear-gradient(to top, #c8742a 0%, #eab26e 55%, #f7e4c6 100%)',
                }}
              />
            </div>
            <span className="mt-2 text-[10px] font-bold text-[#7c532c]">{fillPercent}%</span>
          </div>

          <div className="flex flex-col gap-3 w-44">
            <div className="glass-card-warm rounded-2xl px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5e4124]">
                <span>Brown Sugar</span>
                <span>{teaRatio}%</span>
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
                <span>{milkRatio}%</span>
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
          transition={{ duration: 0.65 }}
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
