import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import Navbar from './components/Navbar'
import RollingPearlsStage from './components/RollingPearlsStage'
import SwirlStage from './components/SwirlStage'
import MakeItYoursStage from './components/MakeItYoursStage'
import ReadyToGoStage from './components/ReadyToGoStage'
import { CartDrawer, SignInModal, ChatAssistant } from './components/OrderModal'
import { BRAINICX_DRINKS, ICE_LABELS, PEARL_STYLES } from './data/drinks'

export default function App() {
  // Stage 1: Rolling pearls customization
  const [pearls, setPearls] = useState(50)
  const [pearlStyleId, setPearlStyleId] = useState('classic')
  const [pearlSize, setPearlSize] = useState(65)
  const [chewiness, setChewiness] = useState(78)
  const [dropSpeed, setDropSpeed] = useState(58)
  const [isPlaying, setIsPlaying] = useState(true)

  // Stage 2: Swirl ratios
  const [teaRatio, setTeaRatio] = useState(68)
  const [milkRatio, setMilkRatio] = useState(72)
  const [swirlLevel, setSwirlLevel] = useState(65)

  // Stage 3 & 4 shared customization
  const [sweetness, setSweetness] = useState(50)
  const [iceLevel, setIceLevel] = useState(1) // 0..4 => Less Ice default
  const [creamLevel, setCreamLevel] = useState(80)
  const [drizzleLevel, setDrizzleLevel] = useState(70)

  // Stage 4: Selected drink & UI modals
  const [selectedDrinkIdx, setSelectedDrinkIdx] = useState(0)
  const [favorites, setFavorites] = useState({})
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [userName, setUserName] = useState('')
  const [darkNav, setDarkNav] = useState(false)

  // Adapt navbar ink when scrolling into the dark velvet "READY TO GO" stage
  useEffect(() => {
    const onScroll = () => {
      const readyEl = document.getElementById('ready')
      if (!readyEl) return
      const rect = readyEl.getBoundingClientRect()
      setDarkNav(rect.top < 90 && rect.bottom > 180)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const currentDrink = BRAINICX_DRINKS[selectedDrinkIdx]
  const pearlStyle = PEARL_STYLES.find((p) => p.id === pearlStyleId) || PEARL_STYLES[0]
  const extraPearlCost = pearls > 50 ? (pearls - 50) * 0.03 : 0
  const totalPrice = Number((currentDrink.basePrice + extraPearlCost).toFixed(2))

  const handleOrderNow = () => {
    const summary = `${sweetness}% Sweetness • ${pearls} ${pearlStyle.label} Pearls • ${ICE_LABELS[iceLevel]}`
    const key = `${currentDrink.id}-${sweetness}-${pearls}-${pearlStyleId}-${iceLevel}`
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key)
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { key, name: currentDrink.name, summary, price: totalPrice, qty: 1 }]
    })
    setCartOpen(true)
  }

  const handleUpdateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    )
  }

  const handleRemove = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key))
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <Navbar
        darkNav={darkNav}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenSignIn={() => setSignInOpen(true)}
        userName={userName}
      />

      <main>
        <RollingPearlsStage
          pearls={pearls}
          setPearls={setPearls}
          pearlStyleId={pearlStyleId}
          setPearlStyleId={setPearlStyleId}
          pearlSize={pearlSize}
          setPearlSize={setPearlSize}
          chewiness={chewiness}
          setChewiness={setChewiness}
          dropSpeed={dropSpeed}
          setDropSpeed={setDropSpeed}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
        />

        <SwirlStage
          teaRatio={teaRatio}
          setTeaRatio={setTeaRatio}
          milkRatio={milkRatio}
          setMilkRatio={setMilkRatio}
          swirlLevel={swirlLevel}
          setSwirlLevel={setSwirlLevel}
          iceLevel={iceLevel}
          setIceLevel={setIceLevel}
        />

        <MakeItYoursStage
          sweetness={sweetness}
          setSweetness={setSweetness}
          iceLevel={iceLevel}
          setIceLevel={setIceLevel}
          creamLevel={creamLevel}
          setCreamLevel={setCreamLevel}
          drizzleLevel={drizzleLevel}
          setDrizzleLevel={setDrizzleLevel}
        />

        <ReadyToGoStage
          selectedDrinkIdx={selectedDrinkIdx}
          setSelectedDrinkIdx={setSelectedDrinkIdx}
          sweetness={sweetness}
          setSweetness={setSweetness}
          iceLevel={iceLevel}
          setIceLevel={setIceLevel}
          pearls={pearls}
          totalPrice={totalPrice}
          isFavorite={Boolean(favorites[currentDrink.id])}
          onToggleFavorite={() =>
            setFavorites((f) => ({ ...f, [currentDrink.id]: !f[currentDrink.id] }))
          }
          onOrderNow={handleOrderNow}
        />
      </main>

      {/* Brand Footer */}
      <footer className="bg-[#110e22] text-[#d6d1e3] border-t border-white/10">
        <div className="mx-auto flex max-w-[1380px] flex-col sm:flex-row items-center justify-between gap-4 px-6 sm:px-12 py-8 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold tracking-[0.06em] text-white uppercase">
              BRAINICX
            </span>
            <span className="h-3.5 w-[1px] bg-white/25" />
            <span className="text-white/70">Juice Bar — Shake Your Mood</span>
          </div>

          <div className="flex items-center gap-6 text-white/65">
            <a href="#rolling" className="hover:text-white transition">
              Craft
            </a>
            <a href="#swirl" className="hover:text-white transition">
              Swirl
            </a>
            <a href="#customize" className="hover:text-white transition">
              Customize
            </a>
            <a href="#ready" className="hover:text-white transition">
              Order
            </a>
          </div>

          <p className="text-white/45">© 2026 Brainicx Juice Bar</p>
        </div>
      </footer>

      {/* Floating Bottom-Right Chat Bubble (matches video!) */}
      <button
        onClick={() => setChatOpen((o) => !o)}
        aria-label="Open Brainicx Barista chat"
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#a896f5] to-[#7962db] text-white shadow-[0_10px_28px_rgba(92,70,198,0.45)] border-2 border-white/80 hover:scale-105 active:scale-95 transition cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" />
      </button>

      {/* Modals & Drawers */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={() => setCart([])}
      />
      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignIn={(name) => setUserName(name)}
      />
      <ChatAssistant open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  )
}
