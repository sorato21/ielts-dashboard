import { useState } from 'react'
import {
  getWeeklyPlan, saveWeeklyPlan,
  getSettings, getMockTests, getWeaknesses, getApiKey,
} from '../utils/storage'
import { SKILL_COLORS } from '../utils/constants'
import { callAI, parseJsonArray, buildWeeklyPlanPrompt } from '../utils/anthropic'
import ProgressBar from '../components/ProgressBar'

const DAY_ORDER = ['月', '火', '水', '木', '金', '土', '日']
const SKILL_LIST = ['Reading', 'Writing', 'Listening', 'Speaking']

function getMonday(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toLocaleDateString('sv-SE')
}

export default function WeeklyPlan() {
  const [confirmed, setConfirmed] = useState(getWeeklyPlan())
  const [draft, setDraft] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inDraftMode = draft !== null

  // ── AI 提案 ─────────────────────────────────────────────
  async function proposePlan() {
    setError(null)
    setLoading(true)
    try {
      const settings = getSettings()
      const weaknesses = getWeaknesses()
      const mockTests = getMockTests()
      const prompt = buildWeeklyPlanPrompt(settings, weaknesses, mockTests)
      const text = await callAI(prompt, getApiKey())
      const tasks = parseJsonArray(text)
      // plannedMinutes に正規化
      const normalized = tasks.map((t: any) => ({
        day: t.day ?? '月',
        skill: t.skill ?? 'Reading',
        task: t.task ?? '',
        plannedMinutes: Number(t.minutes ?? t.plannedMinutes ?? 30),
      }))
      setDraft(normalized)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // ── ドラフト編集 ─────────────────────────────────────────
  function updateDraftRow(i: number, field: string, value: string | number) {
    setDraft(prev => prev!.map((row, idx) => idx === i ? { ...row, [field]: value } : row))
  }

  function addDraftRow() {
    setDraft(prev => [...(prev!), { day: '月', skill: 'Reading', task: '', plannedMinutes: 30 }])
  }

  function deleteDraftRow(i: number) {
    setDraft(prev => prev!.filter((_, idx) => idx !== i))
  }

  // ── 確定 ──────────────────────────────────────────────────
  function confirmPlan() {
    const plan = {
      weekOf: getMonday(),
      confirmed: true,
      tasks: draft!,
    }
    saveWeeklyPlan(plan)
    setConfirmed(plan)
    setDraft(null)
  }

  function cancelDraft() {
    setDraft(null)
    setError(null)
  }

  // ── 確定済み計画の集計 ────────────────────────────────────
  const grouped = DAY_ORDER
    .map(day => ({
      day,
      tasks: (confirmed?.tasks ?? []).filter((t: any) => t.day === day),
    }))
    .filter(g => g.tasks.length > 0)

  const totalConfirmed = (confirmed?.tasks ?? []).reduce(
    (s: number, t: any) => s + (t.plannedMinutes || 0), 0
  )

  // 技能別合計（確定済みから）
  const skillTotals = SKILL_LIST.map(skill => ({
    skill,
    minutes: (confirmed?.tasks ?? [])
      .filter((t: any) => t.skill === skill)
      .reduce((s: number, t: any) => s + t.plannedMinutes, 0),
  }))

  return (
    <div className="space-y-6">

      {/* ── ヘッダー ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">週間学習計画</h2>
            {confirmed?.weekOf && (
              <p className="text-xs text-gray-400 mt-0.5">
                確定済み計画: {confirmed.weekOf} 週　計 {totalConfirmed} 分
              </p>
            )}
          </div>

          {!inDraftMode && (
            <button
              onClick={proposePlan}
              disabled={loading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  AI が考えています...
                </>
              ) : (
                <>✦ AIに今週の計画を提案させる</>
              )}
            </button>
          )}
        </div>

        {/* エラー */}
        {error && (
          <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
            {error}
          </div>
        )}
      </div>

      {/* 技能別配分バー（確定済みがあれば表示） */}
      {!inDraftMode && confirmed?.tasks?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">技能別計画時間</h3>
          <div className="space-y-2.5">
            {skillTotals.map(({ skill, minutes }) => {
              const c = SKILL_COLORS[skill]
              const pct = totalConfirmed > 0 ? Math.round((minutes / totalConfirmed) * 100) : 0
              return (
                <div key={skill}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={`font-semibold ${c.lightText}`}>{skill}</span>
                    <span className="text-gray-500">{minutes}分 ({pct}%)</span>
                  </div>
                  <ProgressBar value={pct} color={c.bar} height="h-2" />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── ドラフト編集モード ── */}
      {inDraftMode && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2">
            <span className="text-amber-500 text-sm mt-0.5">✦</span>
            <p className="text-sm text-amber-800">
              AIが提案した計画です。各行を自由に編集してから「この計画で進む」で確定してください。
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {/* テーブルヘッダー */}
            <div className="grid grid-cols-[56px_120px_1fr_72px_40px] gap-2 px-4 py-2.5 bg-gray-50 text-xs font-semibold text-gray-400 border-b border-gray-100">
              <span>曜日</span>
              <span>技能</span>
              <span>タスク内容</span>
              <span className="text-center">時間(分)</span>
              <span />
            </div>

            {/* 行 */}
            {draft!.map((row, i) => {
              const c = SKILL_COLORS[row.skill] ?? SKILL_COLORS.Reading
              return (
                <div
                  key={i}
                  className="grid grid-cols-[56px_120px_1fr_72px_40px] gap-2 items-center px-4 py-2 border-b border-gray-50 hover:bg-gray-50/50"
                >
                  {/* 曜日 */}
                  <select
                    value={row.day}
                    onChange={e => updateDraftRow(i, 'day', e.target.value)}
                    className="text-xs border border-gray-200 rounded-lg px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
                  >
                    {DAY_ORDER.map(d => <option key={d} value={d}>{d}曜</option>)}
                  </select>

                  {/* 技能 */}
                  <select
                    value={row.skill}
                    onChange={e => updateDraftRow(i, 'skill', e.target.value)}
                    className={`text-xs font-semibold border rounded-lg px-1.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-200 ${c.tagClass} border-transparent`}
                  >
                    {SKILL_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>

                  {/* タスク */}
                  <input
                    type="text"
                    value={row.task}
                    onChange={e => updateDraftRow(i, 'task', e.target.value)}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-200 w-full"
                  />

                  {/* 分数 */}
                  <input
                    type="number"
                    value={row.plannedMinutes}
                    onChange={e => updateDraftRow(i, 'plannedMinutes', parseInt(e.target.value) || 0)}
                    min={5}
                    step={5}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />

                  {/* 削除 */}
                  <button
                    onClick={() => deleteDraftRow(i)}
                    className="text-gray-300 hover:text-rose-400 text-sm font-bold transition-colors text-center"
                  >
                    ✕
                  </button>
                </div>
              )
            })}

            {/* 行追加 */}
            <button
              onClick={addDraftRow}
              className="w-full py-2.5 text-xs text-indigo-500 hover:bg-indigo-50 transition-colors border-t border-gray-50"
            >
              ＋ 行を追加
            </button>
          </div>

          {/* 合計 */}
          <div className="flex justify-between items-center px-1 text-sm">
            <span className="text-gray-500">
              合計: <span className="font-bold text-gray-800">
                {draft!.reduce((s, r) => s + (r.plannedMinutes || 0), 0)}分
              </span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={cancelDraft}
                className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 px-4 py-2 rounded-xl transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={confirmPlan}
                disabled={draft!.length === 0}
                className="text-sm bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold px-5 py-2 rounded-xl transition-colors"
              >
                この計画で進む →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 確定済み計画（ビューモード） ── */}
      {!inDraftMode && grouped.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            確定済みの計画
          </h2>
          <div className="space-y-3">
            {grouped.map(({ day, tasks }) => {
              const dayTotal = tasks.reduce((s: number, t: any) => s + t.plannedMinutes, 0)
              return (
                <div key={day} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <span className="text-sm font-bold text-gray-700">{day}曜日</span>
                    <span className="text-xs text-gray-400">計 {dayTotal} 分</span>
                  </div>
                  {tasks.map((task: any, i: number) => {
                    const c = SKILL_COLORS[task.skill] ?? SKILL_COLORS.Reading
                    return (
                      <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-b-0">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${c.tagClass}`}>
                          {task.skill}
                        </span>
                        <span className="flex-1 text-sm text-gray-700">{task.task}</span>
                        <span className="text-xs text-gray-400 flex-shrink-0">{task.plannedMinutes}分</span>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 計画未設定のプレースホルダー */}
      {!inDraftMode && grouped.length === 0 && !loading && (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-300 text-sm">まだ計画が設定されていません</p>
          <p className="text-gray-300 text-xs mt-1">「AIに提案させる」ボタンで今週の計画を作成しましょう</p>
        </div>
      )}
    </div>
  )
}
