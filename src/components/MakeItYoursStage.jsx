import { motion } from 'framer-motion'
import { ICE_LABELS, SWEETNESS_OPTIONS } from '../data/drinks'

const ICE_BAR_COLORS = [
  'linear-gradient(to top, #f7e4c9, #fff7ea)',
  'linear-gradient(to top, #f0d7c4, #fff0e2)',
  'linear-gradient(to top, #e2d1f4, #f5eaff)',
  'linear-gradient(to top, #c5c0f7, #e4e0ff)',
  'linear-gradient(to top, #9db4f9, #d2ddff)',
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
  return (
    <section
      id="customize"
      className="relative min-h-screen w-full overflow-hidden flex items-center py-20 sm:py-24"
      style={{
        background: 'linear-gradient(108deg, #eec2a7 0%, #eab494 52%, #d99c7d 100%)',
      }}
    >
      {/* Background studio hero photo */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <img
          src="/images/stage3-peach.jpg"
          alt="Brainicx customized boba drink with whipped cream and lavender straw"
          className="h-full w-full object-cover object-center mask-horizontal-soft"
        />

        {/* Animated concentric glowing ripple rings around dome lid (matches video!) */}
        <div
          className="absolute left-1/2 top-[30%] h-[300px] w-[300px] sm:h-[420px] sm:w-[420px]"
          aria-hidden="true"
        >
          <span className="animate-ripple-1 absolute left-1/2 top-1/2 block h-44 w-72 sm:h-52 sm:w-96 rounded-full border-2 border-white/75" />
          <span className="animate-ripple-2 absolute left-1/2 top-1/2 block h-44 w-72 sm:h-52 sm:w-96 rounded-full border-2 border-white/60" />
          <span className="animate-ripple-3 absolute left-1/2 top-1/2 block h-44 w-72 sm:h-52 sm:w-96 rounded-full border border-white/45" />
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1380px] grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 sm:px-8 lg:px-12">
        {/* LEFT COLUMN: Headline + Mini Toppings Control */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.h2
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7 }}
            className="puff-title-peach text-[clamp(2.8rem,6vw,5.2rem)] uppercase select-none"
          >
            MAKE IT
            <br />
            YOURS
          </motion.h2>

          <div className="hidden sm:flex items-center gap-3.5 max-w-xs">
            {/* Vertical fill indicator */}
            <div className="glass-card-peach flex flex-col items-center justify-end h-44 w-12 rounded-full p-2">
              <div className="relative h-full w-4 overflow-hidden rounded-full bg-white/45">
                <div
                  className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-300"
                  style={{
                    height: `${Math.min(100, Math.round((sweetness / 120) * 65 + creamLevel * 0.35))}%`,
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
                  <span>{creamLevel}%</span>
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
                  <span>{drizzleLevel}%</span>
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
          </div>
        </div>

        {/* CENTER SPACER for the studio cup photo */}
        <div className="hidden lg:block lg:col-span-4 min-h-[420px]" />

        {/* RIGHT COLUMN: Sweetness Pills & Vertical Ice Level Bars */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-4 flex flex-col gap-4 lg:ml-auto w-full max-w-[300px]"
        >
          {/* Sweetness Level */}
          <div className="glass-card-peach rounded-[24px] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#5e2f16]">
              <span>Sweetness Level</span>
              <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px]">{sweetness}%</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SWEETNESS_OPTIONS.map((lvl) => {
                const active = sweetness === lvl
                return (
                  <button
                    key={lvl}
                    onClick={() => setSweetness(lvl)}
                    className={`rounded-full py-2 text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#522711] shadow-md scale-105'
                        : 'bg-white/35 text-[#5e2f16]/85 hover:bg-white/60'
                    }`}
                  >
                    {lvl}%
                  </button>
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
                  <button
                    key={label}
                    onClick={() => setIceLevel(idx)}
                    title={label}
                    className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer"
                  >
                    <div
                      className={`w-full rounded-xl transition-all duration-300 border ${
                        selected
                          ? 'border-white shadow-md scale-105 opacity-100'
                          : 'border-white/40 opacity-45 hover:opacity-75'
                      }`}
                      style={{
                        height: `${48 + idx * 12}%`,
                        background: ICE_BAR_COLORS[idx],
                      }}
                    />
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
