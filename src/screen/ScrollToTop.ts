import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Last scroll position per history entry; the browser can't restore it before the page renders. */
const positions = new Map<string, number>()

/** A new page opens at its top, Back returns to where the visitor was; anchors scroll themselves. */
export function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  const navigation = useNavigationType()
  const shownPath = useRef(pathname)

  useLayoutEffect(() => {
    if (shownPath.current !== pathname) {
      shownPath.current = pathname
      const saved = navigation === 'POP' ? positions.get(key) : undefined
      if (saved !== undefined) window.scrollTo({ top: saved, behavior: 'instant' })
      else if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
    }
    const remember = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [pathname, hash, key, navigation])

  return null
}
