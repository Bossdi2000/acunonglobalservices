import { Header } from './components/Header'
import { BottomNav, WhatsAppFab } from './components/BottomNav'
import { Footer } from './components/Footer'
import { RouterProvider, useRoute } from './lib/router'
import { CartProvider } from './lib/CartContext'
import { StoreProvider } from './lib/store'
import { ThemeProvider } from './lib/theme'
import { AdminPage } from './admin/AdminPage'
import { Home } from './pages/Home'
import { Shop } from './pages/Shop'
import { ProductPage } from './pages/Product'
import { CartPage } from './pages/Cart'
import { CalculatorPage } from './pages/CalculatorPage'
import { TrackOrderPage } from './pages/TrackOrderPage'
import { ContactPage } from './pages/ContactPage'
import { InfoPage } from './pages/InfoPage'
import { InstallationsPage } from './pages/InstallationsPage'
import { EstimatePage } from './pages/EstimatePage'
import { FaqPage } from './pages/FaqPage'

function Routes() {
  const { path } = useRoute()
  const clean = path.split('?')[0].split('#')[0]

  if (clean === '/admin') return <AdminPage />

  let page: React.ReactNode
  if (clean === '/' || clean === '') page = <Home />
  else if (clean === '/shop') page = <Shop />
  else if (clean.startsWith('/categories/')) page = <Shop categorySlug={clean.replace('/categories/', '')} />
  else if (clean.startsWith('/products/')) page = <ProductPage slug={decodeURIComponent(clean.replace('/products/', ''))} />
  else if (clean === '/cart') page = <CartPage />
  else if (clean === '/calculator') page = <CalculatorPage />
  else if (clean === '/track-order') page = <TrackOrderPage />
  else if (clean === '/contact') page = <ContactPage />
  else if (clean === '/installations') page = <InstallationsPage />
  else if (clean === '/estimate') page = <EstimatePage />
  else if (clean === '/faq' || clean === '/questions') page = <FaqPage />
  else if (clean === '/policy' || clean === '/privacy' || clean === '/terms')
    page = <InfoPage kind={clean.slice(1) as 'policy' | 'privacy' | 'terms'} />
  else page = <Home />

  return (
    <div className="min-h-screen">
      <Header />
      <main>{page}</main>
      <Footer />
      <WhatsAppFab />
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <StoreProvider>
          <CartProvider>
            <Routes />
          </CartProvider>
        </StoreProvider>
      </RouterProvider>
    </ThemeProvider>
  )
}
