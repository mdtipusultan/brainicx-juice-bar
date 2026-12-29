import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, CheckCircle2, Trash2, Send } from 'lucide-react'

export function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onClearCart,
}) {
  const [checkedOut, setCheckedOut] = useState(false)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  const handleCheckout = () => {
    setCheckedOut(true)
    setTimeout(() => {
      onClearCart()
      setCheckedOut(false)
      onClose()
    }, 2400)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#0d0b1a]/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#faf6ee] text-[#1c1830] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e5ddd0] px-6 py-5">
              <div>
                <h3 className="font-display text-xl font-bold">Your Brainicx Bag</h3>
                <p className="text-xs text-[#6f6880]">Freshly crafted to order</p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-2 hover:bg-[#ebe4d7] transition cursor-pointer"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkedOut ? (
                <div className="flex h-full flex-col items-center justify-center text-center gap-3">
                  <CheckCircle2 className="h-14 w-14 text-[#5f47c4]" />
                  <h4 className="font-display text-2xl font-bold">Order Confirmed!</h4>
                  <p className="max-w-xs text-sm text-[#645c76]">
                    Our Brainicx baristas are rolling your pearls right now. Enjoy your mood!
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center gap-2 text-[#6f6880]">
                  <p className="font-display text-lg font-semibold text-[#2a2442]">
                    Your bag is empty
                  </p>
                  <p className="text-xs max-w-[220px]">
                    Customize your drink and hit &ldquo;Order Now&rdquo; to add it here.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-2xl border border-[#e6dfd2] bg-white/80 p-4 flex items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="min-w-0">
                        <h4 className="font-display text-base font-bold truncate">
                          {item.name}
                        </h4>
                        <p className="mt-0.5 text-[11px] text-[#6d657f]">{item.summary}</p>
                        <p className="mt-1.5 text-sm font-bold text-[#1d1930] tabular-nums">
                          ${(item.price * item.qty).toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#dfd7c9] hover:bg-[#f2ece1] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#dfd7c9] hover:bg-[#f2ece1] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onRemove(item.key)}
                          className="ml-1 rounded-full p-1.5 text-[#9a8ea6] hover:text-[#d94a6a] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && !checkedOut && (
              <div className="border-t border-[#e5ddd0] bg-white/60 px-6 py-5 space-y-4">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>Subtotal</span>
                  <span className="font-display text-xl tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="iridescent-btn w-full rounded-full py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#1f1936] cursor-pointer"
                >
                  Place Brainicx Order
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export function SignInModal({ open, onClose, onSignIn }) {
  const [name, setName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onSignIn(name.trim())
    setName('')
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#0d0b1a]/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="fixed left-1/2 top-1/2 z-50 w-[92%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-[#faf6ee] p-7 text-[#1c1830] shadow-2xl border border-white"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-2xl font-bold">Welcome to Brainicx</h3>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 hover:bg-[#ebe4d7] cursor-pointer"
                aria-label="Close sign in"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#6c647e] mb-5">
              Enter your name to personalize your Brainicx Juice Bar cup label & rewards.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Your first name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-[#dfd7c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#9e8be6] transition"
                autoFocus
              />
              <button
                type="submit"
                className="iridescent-btn w-full rounded-full py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#211b38] cursor-pointer"
              >
                Continue
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function ChatAssistant({ open, onClose }) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hey! Welcome to Brainicx Juice Bar. Want a recommendation for your mood today?',
    },
  ])

  const send = (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    setMessages((m) => [
      ...m,
      { from: 'user', text: trimmed },
      {
        from: 'bot',
        text: 'Try our Brown Sugar Dream with 50 pearls and Less Ice — or Mango Burst for a bright tropical boost!',
      },
    ])
    setInput('')
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.94 }}
          className="fixed bottom-20 right-5 z-50 w-[300px] sm:w-[330px] overflow-hidden rounded-[24px] bg-[#faf6ee] text-[#1d1930] shadow-2xl border border-white"
        >
          <div className="flex items-center justify-between bg-[#1c1833] px-4 py-3 text-white">
            <div>
              <p className="font-display text-sm font-bold tracking-wide">Brainicx Barista</p>
              <p className="text-[10px] text-white/70">Online • Ready to mix</p>
            </div>
            <button onClick={onClose} className="rounded-full p-1 hover:bg-white/15 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-56 space-y-2.5 overflow-y-auto p-4 text-xs">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                  msg.from === 'bot'
                    ? 'bg-[#ece6fa] text-[#282042] mr-6'
                    : 'bg-[#1c1833] text-white ml-8'
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-[#e5ddd0] p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a flavor..."
              className="flex-1 rounded-full bg-white px-3.5 py-2 text-xs outline-none border border-[#e3dbcd]"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6b54cf] text-white hover:bg-[#5b44c0] cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
