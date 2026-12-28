import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** A new page opens at its top; in-page anchors keep their own scrolling. */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
