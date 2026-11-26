import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { dataService } from './services'
import { AppShell } from './layout/AppShell'
import { LoadingState } from './components/Feedback'

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const DetailPage = lazy(() => import('./pages/DetailPage').then((module) => ({ default: module.DetailPage })))
const RoutinePage = lazy(() => import('./pages/RoutinePage').then((module) => ({ default: module.RoutinePage })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })))
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage').then((module) => ({ default: module.HowItWorksPage })))

export default function App() {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        dataService.accelerateDemo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return <Suspense fallback={<LoadingState />}><Routes><Route element={<AppShell />}>
    <Route index element={<HomePage />} />
    <Route path=":roomId" element={<DetailPage />} />
    <Route path="routine/:roomId" element={<RoutinePage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="how-it-works" element={<HowItWorksPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></Suspense>
}