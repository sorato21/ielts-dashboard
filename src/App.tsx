import { useState } from 'react'
import Nav from './components/Nav'
import Dashboard from './pages/Dashboard'
import TodayTasks from './pages/TodayTasks'
import WeeklyPlan from './pages/WeeklyPlan'
import SkillDetail from './pages/SkillDetail'
import Settings from './pages/Settings'

type Page = 'dashboard' | 'today' | 'weekly' | 'skill' | 'settings'

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [selectedSkill, setSelectedSkill] = useState<string>('Reading')

  function navigate(target: string, skill?: string) {
    if (target === 'skill' && skill) setSelectedSkill(skill)
    setPage(target as Page)
  }

  function navChange(p: 'dashboard' | 'today' | 'weekly' | 'settings') {
    setPage(p)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav currentPage={page} onNavigate={navChange} />
      <main className="max-w-4xl mx-auto px-4 py-6 pb-12">
        {page === 'dashboard' && <Dashboard onNavigate={navigate} />}
        {page === 'today'     && <TodayTasks />}
        {page === 'weekly'    && <WeeklyPlan />}
        {page === 'settings'  && <Settings />}
        {page === 'skill'     && (
          <SkillDetail
            skill={selectedSkill}
            onBack={() => setPage('dashboard')}
          />
        )}
      </main>
    </div>
  )
}
