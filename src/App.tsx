import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { routes } from '@/config/routes'
import { ErrorBoundary } from '@/screen/ErrorBoundary'
import { ScrollToTop } from '@/screen/ScrollToTop'
import { MainScreen } from '@/screen/MainScreen'

const BriefScreen = lazy(() => import('@/screen/BriefScreen'))

export default function App() {
  return (
    <>
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Routes>
            <Route path={routes.home} element={<MainScreen />} />
            <Route path={routes.brief} element={<BriefScreen />} />
            <Route path="*" element={<Navigate to={routes.home} replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  )
}
