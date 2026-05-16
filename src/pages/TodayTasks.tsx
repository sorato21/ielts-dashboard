import { useState } from 'react'
import { getTodayRecord, saveTodayRecord, getSettings, getWeaknesses, getApiKey } from '../utils/storage'
import { SKILL_COLORS } from '../utils/constants'
import { callAI, parseJsonArray, buildTomorrowTasksPrompt } from '../utils/anthropic'
import ProgressBar from '../components/ProgressBar'

export default function TodayTasks() {
  const [record, setRecord] = useState(getTodayRecord())
  const [settings] = useState(getSettings())
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiResult, setAiResult] = useState<any[] | null>(null)

  const today = new Date()
  const dateLabel = today.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })

  const goalMinutes = settings.dailyGoalMinutes
  const totalPlanned = record.tasks.reduce((s: number, t: any) => s + (t.plannedMinutes || 0), 0)
  const totalActual = record.tasks.reduce((s: number, t: any) => s + (t.actualMinutes || 0), 0)
  const progress = Math.min(100, Math.round((totalActual / goalMinutes) * 100))
  const diff = totalActual - totalPlanned

  function update(next: any) {
    setRecord(next)
    saveTodayRecord(next)
  }

  function toggleDone(i: number) {
    const task = record.tasks[i]
    const done = !task.done
    const actualMinutes = done && !task.actualMinutes ? task.plannedMinutes : task.actualMinutes
    const tasks = record.tasks.map((t: any, idx: number) =>
      idx === i ? { ...t, done, actualMinutes } : t
    )
    update({ ...record, tasks })
  }

  function setActual(i: number, raw: string) {
    const actualMinutes = parseInt(raw) || 0
    const tasks = record.tasks.map((t: any, idx: number) =>
      idx === i ? { ...t, actualMinutes } : t
    )
    update({ ...record, tasks })
  }

  function setMemo(memo: string) {
    update({ ...record, memo })
    setAiResult(null)
  }

  async function analyzeForTomorrow() {
    setAiError(null)
    setAiLoading(true)
    try {
      const weaknesses = getWeaknesses()
      const prompt = buildTomorrowTasksPrompt(record.memo, record.tasks, weaknesses)
      const text = await callAI(prompt, getApiKey())
      const items = parseJsonArray(text)
      setAiResult(items)
    } catch (e: any) {
      setAiError(e.message)
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* ── ヘッダー ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">{dateLabel}</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              目標：{goalMinutes}分　実績：{totalActual}分
            </p>
          </div>
          <div className="sm:w-56">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>本日の進捗</span>
              <span className="font-semibold text-gray-600">{progress}%</span>
            </div>
            <ProgressBar
              value={progress}
              color={progress >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'}
              height="h-3"
            />
          </div>
        </div>
      </div>

      {/* ── サマリーカード ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">予定合計</p>
          <p className="text-2xl font-bold text-gray-700">
            {totalPlanned}
            <span className="text-xs font-normal text-gray-400 ml-0.5">分</span>
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">実績合計</p>
          <p className="text-2xl font-bold text-indigo-600">
            {totalActual}
            <span className="text-xs font-normal text-gray-400 ml-0.5">分</span>
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">差分</p>
          <p className={`text-2xl font-bold ${diff > 0 ? 'text-emerald-500' : diff < 0 ? 'text-rose-500' : 'text-gray-400'}`}>
            {diff > 0 ? '+' : ''}{diff}
            <span className="text-xs font-normal text-gray-400 ml-0.5">分</span>
          </p>
        </div>
      </div>

      {/* ── タスクリスト ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          タスクリスト
        </h2>
        {record.tasks.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
            <p className="text-gray-300 text-sm">今日のタスクはありません</p>
            <p className="text-gray-300 text-xs mt-1">週間計画を設定するとタスクが表示されます</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
            {record.tasks.map((task: any, i: number) => {
              const c = SKILL_COLORS[task.skill] ?? SKILL_COLORS.Reading
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${task.done ? 'bg-gray-50/60' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleDone(i)}
                    className="w-4 h-4 rounded accent-indigo-500 cursor-pointer flex-shrink-0"
                  />
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${c.tagClass}`}>
                    {task.skill}
                  </span>
                  <span
                    className={`flex-1 text-sm text-gray-800 min-w-0 ${task.done ? 'line-through text-gray-400' : ''}`}
                  >
                    {task.task}
                  </span>
                  <div className="flex items-center gap-1.5 flex-shrink-0 text-xs text-gray-400">
                    <span>予定</span>
                    <span className="font-medium text-gray-600 w-8 text-right">{task.plannedMinutes}</span>
                    <span>分</span>
                    <span className="mx-1 text-gray-200">|</span>
                    <span>実績</span>
                    <input
                      type="number"
                      value={task.actualMinutes || ''}
                      onChange={e => setActual(i, e.target.value)}
                      className="w-14 border border-gray-200 rounded-lg px-2 py-1 text-center text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-200 text-xs"
                      placeholder="0"
                      min="0"
                    />
                    <span>分</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── 復習メモ ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          復習メモ
        </h2>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
          <textarea
            value={record.memo}
            onChange={e => setMemo(e.target.value)}
            rows={4}
            className="w-full text-sm text-gray-800 resize-none focus:outline-none placeholder-gray-300 leading-relaxed"
            placeholder="今日の気づき・つまずいたポイント・次回への引き継ぎ..."
          />

          {aiError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {aiError}
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-gray-50">
            <button
              onClick={analyzeForTomorrow}
              disabled={aiLoading || !record.memo?.trim()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-200 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              {aiLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  分析中...
                </>
              ) : (
                '✦ 明日のタスクに反映させる'
              )}
            </button>
          </div>

          {/* AI提案結果 */}
          {aiResult && aiResult.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                明日の推奨タスク（AI提案）
              </p>
              {aiResult.map((item: any, i: number) => {
                const c = SKILL_COLORS[item.skill] ?? SKILL_COLORS.Reading
                return (
                  <div key={i} className="border border-gray-100 rounded-xl p-3 bg-gray-50/50">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.tagClass}`}>
                        {item.skill}
                      </span>
                      <span className="text-xs text-gray-400">{item.minutes}分</span>
                    </div>
                    <p className="text-sm font-medium text-gray-800">{item.task}</p>
                    {item.reason && (
                      <p className="text-xs text-gray-500 mt-0.5">{item.reason}</p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
