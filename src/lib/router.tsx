import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react'

interface RouterValue {
  path: string
  navigate: (to: string) => void
  goBack: () => void
}

const RouterContext = createContext<RouterValue>({ path: '/', navigate: () => {}, goBack: () => {} })

function normalize(path: string): string {
  if (!path) return '/'
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => normalize(window.location.pathname + window.location.search))
  const stack = useRef<string[]>([])

  useEffect(() => {
    const onPop = () => {
      const next = normalize(window.location.pathname + window.location.search)
      if (stack.current[stack.current.length - 1] === next) stack.current.pop()
      else stack.current.push(path)
      setPath(next)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [path])

  const navigate = useCallback((to: string) => {
    const current = normalize(window.location.pathname + window.location.search)
    if (to === current) return
    stack.current.push(current)
    window.history.pushState({}, '', to)
    setPath(normalize(to))
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const goBack = useCallback(() => {
    if (stack.current.length > 0) {
      stack.current.pop()
      window.history.back()
    } else if (normalize(window.location.pathname + window.location.search) !== '/') {
      window.history.replaceState({}, '', '/')
      setPath('/')
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [])

  const value = useMemo(() => ({ path, navigate, goBack }), [path, navigate, goBack])
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRoute() {
  return useContext(RouterContext)
}

export function Link({
  to,
  children,
  className,
  onClick,
  ...rest
}: {
  to: string
  children: ReactNode
  className?: string
  onClick?: () => void
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  const { navigate } = useRoute()
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        onClick?.()
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
