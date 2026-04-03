import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isApiConfigured } from '../api/config.js'
import {
  createCartLine,
  deleteCartLine,
  deleteCart,
  fetchCart,
  patchCartLine,
} from '../api/cartApi.js'
import { ApiError } from '../api/http.js'
import { normalizeCart } from '../api/normalize.js'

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
          typeof item.quantity === 'number',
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
    /* ignore */
  }
}

function LocalCartProvider({ children }) {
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
      prev.filter((i) => String(i.id) !== String(productId)),
    )
  }, [])

  const setQuantity = useCallback(
    (productId, quantity) => {
      const q = Math.floor(Number(quantity))
      if (Number.isNaN(q) || q < 1) {
        removeFromCart(productId)
        return
      }

      setCartItems((prev) =>
        prev.map((item) =>
          String(item.id) === String(productId) ? { ...item, quantity: q } : item,
        ),
      )
    },
    [removeFromCart],
  )

  const incrementQuantity = useCallback((productId) => {
    setCartItems((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId)
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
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
        .filter(Boolean),
    )
  }, [])

  const clearCart = useCallback(() => {
    setCartItems([])
  }, [])

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
    [cartItems],
  )

  const totalPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
        0,
      ),
    [cartItems],
  )

  const value = useMemo(
    () => ({
      mode: 'local',
      cartItems,
      addToCart,
      removeFromCart,
      setQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      totalPrice,
      cartLoading: false,
      cartError: null,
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
    ],
  )

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  )
}

function mapNormalizedToUiLines(norm) {
  return norm.lines.map((line) => ({
    id: String(line.variantId),
    lineId: line.lineId,
    name: line.name,
    price: line.price,
    quantity: line.quantity,
  }))
}

function ApiCartProvider({ children }) {
  const queryClient = useQueryClient()

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      try {
        return normalizeCart(await fetchCart())
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) {
          return normalizeCart({ lines: [] })
        }
        throw e
      }
    },
  })

  const norm = useMemo(
    () => cartQuery.data ?? { lines: [], id: null, raw: null },
    [cartQuery.data],
  )
  const cartItems = useMemo(() => mapNormalizedToUiLines(norm), [norm])

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['cart'] })
  }, [queryClient])

  const addLineMut = useMutation({
    mutationFn: ({ variant, quantity }) =>
      createCartLine({ variant, quantity: quantity ?? 1 }),
    onSuccess: invalidate,
  })

  const patchLineMut = useMutation({
    mutationFn: ({ lineId, quantity }) => patchCartLine(lineId, { quantity }),
    onSuccess: invalidate,
  })

  const deleteLineMut = useMutation({
    mutationFn: (lineId) => deleteCartLine(lineId),
    onSuccess: invalidate,
  })

  const clearMut = useMutation({
    mutationFn: () => deleteCart(),
    onSuccess: invalidate,
  })

  const addToCart = useCallback(
    (product) => {
      if (!product || product.id == null) return
      const payload = {
        variant: product.variantId ?? product.id,
        quantity: product.quantity ?? 1,
      }
      if (product.design_notes) {
        payload.design_notes = product.design_notes
      }
      addLineMut.mutate(payload)
    },
    [addLineMut],
  )

  const findLine = useCallback(
    (productId) =>
      norm.lines.find((l) => String(l.variantId) === String(productId)),
    [norm.lines],
  )

  const removeFromCart = useCallback(
    (productId) => {
      const line = findLine(productId)
      if (line?.lineId != null) deleteLineMut.mutate(line.lineId)
    },
    [findLine, deleteLineMut],
  )

  const setQuantity = useCallback(
    (productId, quantity) => {
      const q = Math.floor(Number(quantity))
      const line = findLine(productId)
      if (!line?.lineId) return
      if (Number.isNaN(q) || q < 1) {
        deleteLineMut.mutate(line.lineId)
        return
      }
      patchLineMut.mutate({ lineId: line.lineId, quantity: q })
    },
    [findLine, patchLineMut, deleteLineMut],
  )

  const incrementQuantity = useCallback(
    (productId) => {
      const line = findLine(productId)
      if (!line?.lineId) return
      patchLineMut.mutate({
        lineId: line.lineId,
        quantity: line.quantity + 1,
      })
    },
    [findLine, patchLineMut],
  )

  const decrementQuantity = useCallback(
    (productId) => {
      const line = findLine(productId)
      if (!line?.lineId) return
      if (line.quantity <= 1) {
        deleteLineMut.mutate(line.lineId)
        return
      }
      patchLineMut.mutate({
        lineId: line.lineId,
        quantity: line.quantity - 1,
      })
    },
    [findLine, patchLineMut, deleteLineMut],
  )

  const clearCart = useCallback(() => {
    clearMut.mutate()
  }, [clearMut])

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
    [cartItems],
  )

  const totalPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
        0,
      ),
    [cartItems],
  )

  const cartLoading = cartQuery.isLoading || cartQuery.isFetching
  const cartError = cartQuery.error

  const value = useMemo(
    () => ({
      mode: 'api',
      cartItems,
      addToCart,
      removeFromCart,
      setQuantity,
      incrementQuantity,
      decrementQuantity,
      clearCart,
      totalItems,
      totalPrice,
      cartLoading,
      cartError,
      refetchCart: () => cartQuery.refetch(),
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
      cartLoading,
      cartError,
      cartQuery,
    ],
  )

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  )
}

export function CartProvider({ children }) {
  if (isApiConfigured()) {
    return <ApiCartProvider>{children}</ApiCartProvider>
  }
  return <LocalCartProvider>{children}</LocalCartProvider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}
