import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Link, useRoute } from '../lib/router'
import { ProductCard } from '../components/ProductCard'
import { GlassCard, Pill, SectionHeader } from '../components/ui'

export function Shop({ categorySlug }: { categorySlug?: string }) {
  const { data } = useStore()
  const { path, navigate } = useRoute()
  const query = new URLSearchParams(path.split('?')[1] ?? '').get('q') ?? ''
  const [search, setSearch] = useState(query)
  useEffect(() => setSearch(query), [query])
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [onlyInStock, setOnlyInStock] = useState(false)

  const activeCategory = categorySlug ?? 'all'
  const category = data.categories.find((c) => c.slug === categorySlug)

  const products = useMemo(() => {
    let list = data.products.filter((p) => activeCategory === 'all' || p.category === activeCategory)
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
    }
    if (onlyInStock) list = list.filter((p) => p.stock > 0)
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [activeCategory, search, sort, onlyInStock, data.products])

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-safe sm:px-5">
      <div className="mb-6 flex items-center gap-2 text-xs text-white/50">
        <Link to="/" className="hover:text-[#f8c030]">Home</Link>
        <span>/</span>
        <span className="text-white/80">{category?.name ?? 'Catalog'}</span>
      </div>

      <SectionHeader
        eyebrow={category?.badge ?? 'Acunon Store'}
        title={category?.name ?? 'Solar Equipment & Power Systems'}
        subtitle={category?.subtitle ?? 'Quality solar equipment to power your home or business.'}
      />

      <GlassCard className="mb-6 p-4" glow="gold">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="glass flex flex-1 items-center gap-2 rounded-full px-4 py-2.5">
            <Search className="h-4 w-4 text-[#f8c030]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search panels, inverters, batteries..."
              className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-white/40 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-white/50" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="glass rounded-full px-4 py-2.5 text-xs font-semibold text-white focus:outline-none"
            >
              <option value="featured" className="bg-[#11150e]">Sort: Featured</option>
              <option value="low" className="bg-[#11150e]">Price: Low to High</option>
              <option value="high" className="bg-[#11150e]">Price: High to Low</option>
            </select>
            <Pill active={onlyInStock} onClick={() => setOnlyInStock((v) => !v)}>In Stock</Pill>
          </div>
        </div>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          <Pill active={activeCategory === 'all'} onClick={() => navigate('/shop')}>
            All Products
          </Pill>
          {data.categories.map((c) => (
            <Link key={c.slug} to={`/categories/${c.slug}`}>
              <Pill active={activeCategory === c.slug}>{c.name}</Pill>
            </Link>
          ))}
        </div>
      </GlassCard>

      <div className="mb-4 text-xs font-semibold text-white/55">{products.length} products</div>

      {products.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 text-center">
          <div className="font-display text-xl font-bold text-white">No products found</div>
          <p className="mt-2 text-sm text-white/55">Try another search or browse all equipment.</p>
          <div className="mt-5">
            <Link to="/shop" className="text-sm font-bold text-[#f8c030] hover:underline">View all equipment →</Link>
          </div>
        </GlassCard>
      )}
    </div>
  )
}
