import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'cart'
const LEGACY_KEY = 'backroar_cart'

function loadCartFromStorage() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      raw = localStorage.getItem(LEGACY_KEY)
      if (raw) {
        try {
          localStorage.setItem(STORAGE_KEY, raw)
        } catch {
          /* ignore */
        }
      }
    }
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id !== 'undefined' &&
          item.name &&
          typeof item.price === 'number' &&
          typeof item.quantity === 'number'
      )
      .map((item) => ({
        id: item.id,
        name: String(item.name),
        price: item.price,
        quantity: Math.max(1, Math.floor(item.quantity)),
      }))
  } catch {
    return []
  }
}

function saveCartToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore quota / private mode */
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => loadCartFromStorage())

  useEffect(() => {
    saveCartToStorage(cartItems)
  }, [cartItems])

  const addToCart = useCallback((product) => {
    if (!product || typeof product.id === 'undefined') return
    const name = product.name != null ? String(product.name) : 'Item'
    const price =
      typeof product.price === 'number' && !Number.isNaN(product.price)
        ? product.price
        : 0
    const qtyToAdd =
      typeof product.quantity === 'number' && product.quantity > 0
        ? Math.floor(product.quantity)
        : 1

    setCartItems((prev) => {
      const idx = prev.findIndex((i) => String(i.id) === String(product.id))
      if (idx === -1) {
        return [...prev, { id: product.id, name, price, quantity: qtyToAdd }]
      }
      const next = [...prev]
      next[idx] = {
        ...next[idx],
        quantity: next[idx].quantity + qtyToAdd,
      }
      return next
    })
  }, [])

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) =>
      prev.filter((i) => String(i.id) !== String(productId))
    )
  }, [])

  /** Sets quantity; values below 1 remove the line. */
  const setQuantity = useCallback((productId, quantity) => {
    const q = Math.floor(Number(quantity))
    if (Number.isNaN(q) || q < 1) {
      removeFromCart(productId)
      return
    }

    setCartItems((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId) ? { ...item, quantity: q } : item
      )
    )
  }, [removeFromCart])

  const incrementQuantity = useCallback((productId) => {
    setCartItems((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }, [])

  const decrementQuantity = useCallback((productId) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (String(item.id) !== String(productId)) return item
          const nextQty = item.quantity - 1
          if (nextQty < 1) return null
          return { ...item, quantity: nextQty }
        })
        .filter(Boolean)
    )
  }, [])

  const clearCart = useCallback(() => {
    setCartItems([])
  }, [])

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
    [cartItems]
  )

  const totalPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
        0
      ),
    [cartItems]
  )

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      removeFromCart,
      setQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      totalPrice,
    }),
    [
      cartItems,
      addToCart,
      removeFromCart,
      setQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      totalPrice,
    ]
  )

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  )
}

/** Hook co-located with provider — standard React context pattern. */
// eslint-disable-next-line react-refresh/only-export-components -- useCart must live next to CartProvider
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}
