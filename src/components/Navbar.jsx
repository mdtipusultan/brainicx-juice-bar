import { ShoppingBag } from 'lucide-react'

export default function Navbar({ darkNav, cartCount, onOpenCart, onOpenSignIn, userName }) {
  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        darkNav ? 'text-[#f8f5ef]' : 'text-[#201c33]'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
        {/* Brand */}
        <a
          href="#rolling"
          className="group flex items-center gap-2.5 text-sm sm:text-base tracking-tight"
        >
          <span className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] uppercase">
            BRAINICX
          </span>
          <span
            className={`hidden sm:inline-block h-[1px] w-4 transition-colors duration-500 ${
              darkNav ? 'bg-white/45' : 'bg-[#201c33]/35'
            }`}
          />
          <span
            className={`hidden sm:inline text-xs sm:text-sm font-medium transition-colors duration-500 ${
              darkNav ? 'text-white/75' : 'text-[#3f3858]/80'
            }`}
          >
            Shake Your Mood
          </span>
        </a>

        {/* Navigation */}
        <nav className="flex items-center gap-2 sm:gap-6">
          <div className="hidden md:flex items-center gap-6 text-xs font-semibold tracking-wide">
            <a
              href="#rolling"
              className="opacity-75 transition-opacity hover:opacity-100"
            >
              Craft
            </a>
            <a
              href="#swirl"
              className="opacity-75 transition-opacity hover:opacity-100"
            >
              Swirl
            </a>
            <a
              href="#customize"
              className="opacity-75 transition-opacity hover:opacity-100"
            >
              Customize
            </a>
            <a
              href="#ready"
              className="opacity-75 transition-opacity hover:opacity-100"
            >
              Menu
            </a>
          </div>

          <button
            onClick={onOpenCart}
            aria-label="Open order bag"
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              darkNav
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                : 'border-white/70 bg-white/45 text-[#201c33] hover:bg-white/75'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#6c52d9] px-1 text-[10px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSignIn}
            className={`rounded-full px-4 sm:px-5 py-1.5 sm:py-2 text-xs font-bold shadow-sm transition-all cursor-pointer ${
              darkNav
                ? 'bg-[#faf6ee] text-[#1c1830] hover:bg-white'
                : 'bg-[#fffaf2]/90 text-[#221d36] border border-white/80 hover:bg-white'
            }`}
          >
            {userName ? userName : 'Sign In'}
          </button>
        </nav>
      </div>
    </header>
  )
}
