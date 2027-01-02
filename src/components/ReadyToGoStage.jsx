import { useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react'
import { BRAINICX_DRINKS, ICE_LABELS } from '../data/drinks'

const BOKEH_PARTICLES = [
  { left: '42%', top: '24%', size: 6, delay: 0 },
  { left: '56%', top: '18%', size: 8, delay: 1.4 },
  { left: '48%', top: '34%', size: 5, delay: 2.3 },
  { left: '61%', top: '42%', size: 7, delay: 0.8 },
  { left: '35%', top: '48%', size: 5, delay: 1.9 },
  { left: '53%', top: '58%', size: 6, delay: 2.9 },
]

export default function ReadyToGoStage({
  selectedDrinkIdx,
  setSelectedDrinkIdx,
  sweetness,
  setSweetness,
  iceLevel,
  setIceLevel,
  pearls,
  totalPrice,
  isFavorite,
  onToggleFavorite,
  onOrderNow,
}) {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.0, 1.03])

  const drink = BRAINICX_DRINKS[selectedDrinkIdx]

  const prevDrink = () =>
    setSelectedDrinkIdx((i) => (i - 1 + BRAINICX_DRINKS.length) % BRAINICX_DRINKS.length)
  const nextDrink = () =>
    setSelectedDrinkIdx((i) => (i + 1) % BRAINICX_DRINKS.length)

  return (
    <section
      id="ready"
      ref={sectionRef}
      className="relative w-full overflow-hidden flex flex-col bg-[#0e101d]"
    >
      {/* Top Dramatic Midnight Velvet Stage */}
      <div className="relative min-h-[78vh] w-full flex items-center py-20 sm:py-24">
        {/* Background studio hero photo with smooth scroll-linked settle */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.img
            style={{ scale: imgScale, filter: drink.filterStyle }}
            src="/images/stage4-ready.jpg"
            alt={drink.name}
            className="h-full w-full object-cover object-center transition-[filter] duration-700 will-change-transform"
          />

          {/* Breathing studio spotlight halo behind the drink */}
          <div
            className="animate-liquid-pulse absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 38% 48% at 50% 48%, rgba(255,226,192,0.16) 0%, rgba(168,144,245,0.08) 45%, rgba(14,16,29,0) 76%)',
            }}
          />

          {/* Floating velvet bokeh dust sparkles */}
          {BOKEH_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="animate-ambient-drift hidden sm:block absolute rounded-full bg-[#fff5e4]/55 blur-[1px]"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}

          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(14,16,29,0.78) 0%, rgba(14,16,29,0.18) 42%, rgba(14,16,29,0.35) 100%)',
            }}
          />
        </div>

        {/* Left & Right Stage Content */}
        <div className="relative z-20 mx-auto grid w-full max-w-[1380px] grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 sm:px-8 lg:px-12">
          {/* LEFT: Ready To Go Headline + CTA + Carousel */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 text-[#faf6ee]"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
              {drink.badge} · {drink.calories}
            </span>

            <h2 className="font-display mt-4 text-[clamp(2.8rem,6vw,4.9rem)] font-bold uppercase leading-[0.94] tracking-tight">
              READY
              <br />
              TO GO
            </h2>

            <AnimatePresence mode="wait">
              <motion.p
                key={drink.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="mt-4 max-w-sm text-xs sm:text-sm leading-relaxed text-white/75"
              >
                {drink.tagline}
              </motion.p>
            </AnimatePresence>

            <div className="mt-6 flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={onOrderNow}
                className="inline-flex items-center gap-2 rounded-full bg-white/16 border border-white/30 px-6 py-2.5 text-xs font-bold text-white backdrop-blur-md hover:bg-white/26 transition cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Shop Now</span>
              </motion.button>
            </div>

            {/* Carousel Controls */}
            <div className="mt-8 flex items-center gap-3">
              <button
                onClick={prevDrink}
                aria-label="Previous drink"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {BRAINICX_DRINKS.map((d, i) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDrinkIdx(i)}
                    aria-label={`Select ${d.shortName}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === selectedDrinkIdx ? 'w-7 bg-[#f4d7ba]' : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={nextDrink}
                aria-label="Next drink"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* CENTER SPACER */}
          <div className="hidden lg:block lg:col-span-4" />

          {/* RIGHT: Dark Frosted Sweetness & Ice Controls */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 lg:ml-auto flex flex-col gap-4 w-full max-w-[290px]"
          >
            {/* Sweetness Panel */}
            <div className="glass-card-dark rounded-[22px] p-5 text-white">
              <div className="mb-3 flex items-center justify-between text-xs font-bold">
                <span>Sweetness Level</span>
                <span className="text-[#f4d7ba] tabular-nums">{sweetness}%</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[0, 50, 100].map((lvl) => {
                  const active = sweetness === lvl || (lvl === 100 && sweetness > 100)
                  return (
                    <motion.button
                      key={lvl}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSweetness(lvl)}
                      className={`rounded-full py-2 text-[11px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#e7c5a1] text-[#1a162b] shadow-md'
                          : 'bg-white/12 text-white/80 hover:bg-white/22'
                      }`}
                    >
                      {lvl}%
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Ice Level Panel */}
            <div className="glass-card-dark rounded-[22px] p-5 text-white">
              <div className="mb-3 flex items-center justify-between text-xs font-bold">
                <span>Ice Level</span>
                <span className="text-white/70 text-[11px]">{ICE_LABELS[iceLevel]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={1}
                value={iceLevel}
                onChange={(e) => setIceLevel(Number(e.target.value))}
                className="glass-slider-dark"
              />
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                {[
                  { label: 'Less', val: 1 },
                  { label: 'Normal', val: 3 },
                  { label: 'Extra', val: 4 },
                ].map((opt) => (
                  <motion.button
                    key={opt.label}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setIceLevel(opt.val)}
                    className={`rounded-full py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                      iceLevel === opt.val
                        ? 'bg-white/90 text-[#19152b]'
                        : 'bg-white/10 text-white/75 hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Cream Product Summary Bar (matches video exact finish!) */}
      <div className="relative z-30 w-full bg-[#faf6ee] border-t border-[#e7dfd1]">
        <div className="mx-auto flex max-w-[1380px] flex-col sm:flex-row items-start sm:items-center justify-between gap-5 px-6 sm:px-10 lg:px-12 py-7 sm:py-8">
          <div>
            <AnimatePresence mode="wait">
              <motion.h3
                key={drink.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="font-display text-2xl sm:text-3xl font-bold text-[#1d1930] leading-tight"
              >
                {drink.name}
              </motion.h3>
            </AnimatePresence>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#6f6880]">
              {sweetness}% Sweetness • {pearls} Pearls • {ICE_LABELS[iceLevel]}
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#1d1930] tabular-nums">
              ${totalPrice.toFixed(2)}
            </p>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-4">
            <button
              onClick={onToggleFavorite}
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold text-[#4a435c] hover:bg-[#eee8db] transition cursor-pointer"
              aria-label="Save to favorites"
            >
              <span>{isFavorite ? 'Saved' : 'Save'}</span>
              <Heart
                className={`h-5 w-5 transition-colors ${
                  isFavorite ? 'fill-[#e05777] text-[#e05777]' : 'text-[#4a435c]'
                }`}
              />
            </button>

            <button
              onClick={onOrderNow}
              className="iridescent-btn rounded-full px-9 sm:px-12 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-[#221c38] cursor-pointer"
            >
              Order Now
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
