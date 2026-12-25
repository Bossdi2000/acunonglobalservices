export type CategorySlug = string

export interface Category {
  slug: CategorySlug
  name: string
  shortName: string
  badge: string
  subtitle: string
  icon: string
  accent: string
  image: string
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategorySlug
  brand: string
  price: number
  originalPrice?: number
  image: string
  gallery?: string[]
  sku: string
  stock: number
  badge?: string
  warranty?: string
  rating: number
  reviews: number
  description: string
  specs: Record<string, string>
  popular?: boolean
  isNew?: boolean
  wattage?: number
  capacityWh?: number
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface GuestOrder {
  id: string
  createdAt: string
  items: { productId: string; name: string; quantity: number; price: number; image: string }[]
  total: number
  customerName: string
  customerPhone: string
  state: string
  address: string
  note: string
  status: 'Awaiting WhatsApp Confirmation'
  channel: 'WhatsApp'
}

export interface InstallationProject {
  id: string
  title: string
  location: string
  systemSize: string
  summary: string
  details: string
  mediaType: 'image' | 'video'
  mediaUrl: string
  date: string
}
