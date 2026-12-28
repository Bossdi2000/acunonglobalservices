import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { formatNaira, openWhatsApp, waLink } from './config'
import { useStore, type AdminOrder } from './store'
import { lookupOrderStatus, placeOrder } from './sync'
import type { CartItem, GuestOrder } from './types'

const CART_KEY = 'ags_cart_v1'
const ORDERS_KEY = 'ags_orders_v1'
const CALC_KEY = 'ags_calc_v1'
const CUSTOMER_KEY = 'ags_customer_v1'

export interface CustomerDetails {
  name: string
  phone: string
  state: string
  address: string
  note: string
}

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  orders: GuestOrder[]
  customer: CustomerDetails
  calcState: string | null
  addToCart: (productId: string, quantity?: number) => void
  updateQty: (productId: string, quantity: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  setCustomer: (details: Partial<CustomerDetails>) => void
  setCalcState: (state: string | null) => void
  orderMessage: (details?: Partial<CustomerDetails>) => string
  placeWhatsAppOrder: (details?: Partial<CustomerDetails>) => GuestOrder | null
  getOrderWaLink: (order: GuestOrder) => string
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { productMap, addOrder } = useStore()
  const [items, setItems] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []))
  const [orders, setOrders] = useState<GuestOrder[]>(() => readJson<GuestOrder[]>(ORDERS_KEY, []))
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>({})
  const [customer, setCustomerState] = useState<CustomerDetails>(() =>
    readJson<CustomerDetails>(CUSTOMER_KEY, { name: '', phone: '', state: '', address: '', note: '' }),
  )
  const [calcState, setCalcStateState] = useState<string | null>(() => readJson<string | null>(CALC_KEY, null))

  useEffect(() => writeJson(CART_KEY, items), [items])
  useEffect(() => writeJson(ORDERS_KEY, orders), [orders])
  useEffect(() => writeJson(CUSTOMER_KEY, customer), [customer])
  useEffect(() => writeJson(CALC_KEY, calcState), [calcState])

  useEffect(() => {
    if (!orders.length) return
    let active = true
    const ids = orders.map((o) => o.id)
    const poll = async () => {
      const entries = await Promise.all(
        ids.map(async (id) => {
          try {
            const found = await lookupOrderStatus(id)
            return found ? ([id, found.status] as const) : null
          } catch {
            return null
          }
        }),
      )
      if (!active) return
      const next = Object.fromEntries(entries.filter(Boolean) as (readonly [string, string])[])
      if (Object.keys(next).length) setOrderStatuses((prev) => ({ ...prev, ...next }))
    }
    void poll()
    const timer = window.setInterval(() => void poll(), 10000)
    const onFocus = () => void poll()
    window.addEventListener('focus', onFocus)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [orders.map((o) => o.id).join(',')])

  const addToCart = useCallback((productId: string, quantity = 1) => {
    if (!productMap[productId]) return
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i,
        )
      }
      return [...prev, { productId, quantity }]
    })
  }, [productMap])

  const updateQty = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, quantity) } : i)),
    )
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const setCustomer = useCallback((details: Partial<CustomerDetails>) => {
    setCustomerState((prev) => ({ ...prev, ...details }))
  }, [])

  const setCalcState = useCallback((state: string | null) => setCalcStateState(state), [])

  const validItems = useMemo(
    () => items.filter((i) => productMap[i.productId]).map((i) => ({ ...i, product: productMap[i.productId] })),
    [items, productMap],
  )

  const count = useMemo(() => validItems.reduce((s, i) => s + i.quantity, 0), [validItems])
  const subtotal = useMemo(() => validItems.reduce((s, i) => s + i.product.price * i.quantity, 0), [validItems])

  const orderMessage = useCallback(
    (details?: Partial<CustomerDetails>) => {
      const d = { ...customer, ...details }
      const date = new Date().toLocaleDateString('en-NG')
      const lines = [
        `*NEW SOLAR ORDER — ACUNON GLOBAL SERVICES*`,
        `Date: ${date}`,
        ``,
        `*Customer Details*`,
        `• Name: ${d.name || 'Not provided'}`,
        `• Phone: ${d.phone || 'Not provided'}`,
        `• State: ${d.state || 'Not provided'}`,
        `• Delivery Address: ${d.address || 'Not provided'}`,
        ``,
        `*Items (${count} unit${count === 1 ? '' : 's'})*`,
        ...validItems.map(
          (i, idx) =>
            `${idx + 1}. ${i.product.name} x${i.quantity} = ${formatNaira(i.product.price * i.quantity)}`,
        ),
        ``,
        `*Estimated Total: ${formatNaira(subtotal)}*`,
        ...(d.note ? [``, `*Note:* ${d.note}`] : []),
        ``,
        `Please confirm:`,
        `1. Availability & warranty`,
        `2. Delivery cost & timeline`,
        `3. How to complete payment`,
      ]
      return lines.join('\n')
    },
    [customer, validItems, subtotal, count],
  )

  const placeWhatsAppOrder = useCallback(
    (details?: Partial<CustomerDetails>) => {
      if (!validItems.length) return null
      const d = { ...customer, ...details }
      if (details) setCustomer(details)
      const id = `AGS-${Date.now().toString().slice(-8)}`
      const createdAt = new Date().toISOString()
      const order: GuestOrder = {
        id,
        createdAt,
        items: validItems.map((i) => ({
          productId: i.productId,
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price,
          image: i.product.image,
        })),
        total: subtotal,
        customerName: d.name,
        customerPhone: d.phone,
        state: d.state,
        address: d.address,
        note: d.note,
        status: 'Awaiting WhatsApp Confirmation',
        channel: 'WhatsApp',
      }
      const adminOrder: AdminOrder = {
        id,
        createdAt,
        customerName: d.name || 'WhatsApp Customer',
        customerPhone: d.phone,
        state: d.state || 'Lagos',
        items: validItems.map((i) => ({
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price,
        })),
        total: subtotal,
        note: [d.address ? `Delivery: ${d.address}` : '', d.note].filter(Boolean).join(' | '),
        status: 'New',
      }
      void placeOrder(adminOrder).catch(() => void addOrder(adminOrder))
      setOrders((prev) => [order, ...prev].slice(0, 30))
      openWhatsApp(orderMessage(d))
      return order
    },
    [validItems, subtotal, customer, setCustomer, orderMessage, addOrder],
  )

  const liveOrders = useMemo(
    () =>
      orders.map((o) => {
        const live = orderStatuses[o.id]
        return live && live !== 'New' ? { ...o, status: live as GuestOrder['status'] } : o
      }),
    [orders, orderStatuses],
  )

  const getOrderWaLink = useCallback((order: GuestOrder) => {
    const msg = [
      `*ORDER FOLLOW-UP — ${order.id}*`,
      `Date: ${new Date(order.createdAt).toLocaleDateString('en-NG')}`,
      `Status: ${order.status}`,
      ``,
      `• Name: ${order.customerName || 'Not provided'}`,
      `• Phone: ${order.customerPhone || 'Not provided'}`,
      `• State: ${order.state || 'Not provided'}`,
      `• Address: ${order.address || 'Not provided'}`,
      ``,
      `*Items*`,
      ...order.items.map((i, idx) => `${idx + 1}. ${i.name} x${i.quantity} = ${formatNaira(i.price * i.quantity)}`),
      ``,
      `*Total: ${formatNaira(order.total)}*`,
      ...(order.note ? [``, `Note: ${order.note}`] : []),
      ``,
      `Please confirm availability and delivery.`,
    ].join('\n')
    return waLink(msg)
  }, [])

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    orders: liveOrders,
    customer,
    calcState,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    setCustomer,
    setCalcState,
    orderMessage,
    placeWhatsAppOrder,
    getOrderWaLink,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
