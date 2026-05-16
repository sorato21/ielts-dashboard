import { useState } from 'react'
import {
  getSettings,
  getMockTests,
  getBooks,
  getWeaknesses,
  getTodayRecord,
} from '../utils/storage'
import { SKILL_COLORS, SKILL_KEYS, SKILLS } from '../utils/constants'
import ProgressBar from '../components/ProgressBar'

function calcOverall(scores: Record<string, number>) {
  const avg = (scores.reading + scores.writing + scores.listening + scores.speaking) / 4
  return Math.round(avg * 2) / 2
}

type Props = { onNavigate: (page: string, skill?: string) => void }

export default function Dashboard({ onNavigate }: Props) {
  const [settings] = useState(getSettings())
  const [mockTests] = useState(getMockTests())
  const [books] = useState(getBooks())
  const [weaknesses] = useState(getWeaknesses())
  const [todayRecord] = useState(getTodayRecord())

  const overall = calcOverall(settings.currentScore)
  const todayActual = todayRecord.tasks.reduce((s: number, t: any) => s + (t.actualMinutes || 0), 0)
  const todayProgress = Math.min(100, Math.round((todayActual / settings.dailyGoalMinutes) * 100))

  return (
    <div className="space-y-6">

      {/* ── スコアヘッダー ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          <div className="text-center">
            <p className="text-xs text-gray-400 mb-1">目標スコア</p>
            <p className="text-3xl font-bold text-gray-700">{settings.targetScore.toFixed(1)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 mb-1">現在の推定スコア</p>
            <p className="text-3xl font-bold text-indigo-600">{overall.toFixed(1)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 mb-1">今日の目標</p>
            <p className="text-3xl font-bold text-gray-700">
              {settings.dailyGoalMinutes}
              <span className="text-base font-normal text-gray-400 ml-0.5">分</span>
            </p>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>今日の実績</span>
              <span className="font-medium text-gray-600">
                {todayActual}分 / {settings.dailyGoalMinutes}分
              </span>
            </div>
            <ProgressBar value={todayProgress} color="bg-indigo-500" height="h-3" />
            <p className="text-xs text-gray-400 text-right mt-1">{todayProgress}%</p>
          </div>
        </div>
      </div>

      {/* ── 4技能カード ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          4技能スコア
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SKILLS.map(skill => {
            const key = SKILL_KEYS[skill]
            const current = settings.currentScore[key]
            const target = settings.targetScore
            const gap = (target - current).toFixed(1)
            const progress = Math.round((current / target) * 100)
            const c = SKILL_COLORS[skill]
            const skillWeaknesses: any[] = weaknesses.weaknesses?.[key] ?? []
            const highWeaknesses = skillWeaknesses.filter((w: any) => w.level === '高').slice(0, 2)

            return (
              <div
                key={skill}
                className={`${c.bg} border ${c.border} rounded-xl p-4 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]`}
                onClick={() => onNavigate('skill', skill)}
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-gray-800">{skill}</h3>
                  <span className={`text-sm font-bold px-2.5 py-0.5 rounded-full ${c.badgeBg} ${c.badgeText}`}>
                    {current.toFixed(1)}
                  </span>
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">現在 {current.toFixed(1)}</span>
                    <span className="text-rose-500 font-medium">目標まで +{gap}</span>
                  </div>
                  <ProgressBar value={progress} color={c.bar} height="h-2" />
                </div>
                {highWeaknesses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {highWeaknesses.map((w: any, i: number) => (
                      <span
                        key={i}
                        className="text-xs bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full"
                      >
                        {w.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 参考書の進捗 ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          参考書の進捗
        </h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {books.map((book: any) => {
            const pct = Math.round((book.current / book.total) * 100)
            return (
              <div key={book.id} className="px-5 py-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-800">{book.name}</span>
                  <span className="text-xs text-gray-400">
                    {book.current} / {book.total} {book.unit}
                    <span className="ml-2 font-semibold text-gray-600">{pct}%</span>
                  </span>
                </div>
                <ProgressBar value={pct} color="bg-indigo-400" height="h-1.5" />
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 模試の記録 ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          模試の記録
        </h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm min-w-[420px]">
            <thead>
              <tr className="bg-gray-50 text-xs">
                <th className="text-left px-4 py-3 font-semibold text-gray-400">日付</th>
                <th className="text-center px-3 py-3 font-semibold text-blue-500">R</th>
                <th className="text-center px-3 py-3 font-semibold text-amber-500">W</th>
                <th className="text-center px-3 py-3 font-semibold text-emerald-500">L</th>
                <th className="text-center px-3 py-3 font-semibold text-violet-500">S</th>
                <th className="text-center px-3 py-3 font-semibold text-gray-500">Overall</th>
                <th className="text-center px-3 py-3 font-semibold text-gray-400">伸び</th>
              </tr>
            </thead>
            <tbody>
              {mockTests.map((test: any, i: number) => {
                const ov = calcOverall(test)
                const prevOv = i < mockTests.length - 1 ? calcOverall(mockTests[i + 1]) : null
                const diff = prevOv !== null ? ov - prevOv : null
                return (
                  <tr key={test.date} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-500 text-xs">{test.date}</td>
                    <td className="text-center px-3 py-3 font-semibold text-blue-600">{test.reading.toFixed(1)}</td>
                    <td className="text-center px-3 py-3 font-semibold text-amber-600">{test.writing.toFixed(1)}</td>
                    <td className="text-center px-3 py-3 font-semibold text-emerald-600">{test.listening.toFixed(1)}</td>
                    <td className="text-center px-3 py-3 font-semibold text-violet-600">{test.speaking.toFixed(1)}</td>
                    <td className="text-center px-3 py-3 font-bold text-gray-800">{ov.toFixed(1)}</td>
                    <td className="text-center px-3 py-3 text-sm font-semibold">
                      {diff !== null ? (
                        <span className={diff > 0 ? 'text-emerald-500' : diff < 0 ? 'text-rose-500' : 'text-gray-400'}>
                          {diff > 0 ? '+' : ''}{diff.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
