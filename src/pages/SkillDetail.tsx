import { useState } from 'react'
import { getSettings, getWeaknesses, getWeeklyPlan, getApiKey } from '../utils/storage'
import { SKILL_COLORS, SKILL_KEYS } from '../utils/constants'
import { callAI, parseJsonArray, buildMemoAnalysisPrompt } from '../utils/anthropic'
import ProgressBar from '../components/ProgressBar'

type Props = {
  skill: string
  onBack: () => void
}

const PRIORITY_STYLE: Record<string, { border: string; bg: string; badge: string }> = {
  '高': { border: 'border-rose-200', bg: 'bg-rose-50', badge: 'bg-rose-100 text-rose-700' },
  '中': { border: 'border-amber-200', bg: 'bg-amber-50', badge: 'bg-amber-100 text-amber-700' },
  '低': { border: 'border-emerald-200', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-700' },
}

const TIME_ORDER = ['今日', '今週', '今月']

export default function SkillDetail({ skill, onBack }: Props) {
  const settings = getSettings()
  const weaknesses = getWeaknesses()
  const weeklyPlan = getWeeklyPlan()

  const key = SKILL_KEYS[skill]
  const c = SKILL_COLORS[skill]
  const current = settings.currentScore[key]
  const target = settings.targetScore

  // 今週の計画時間（週間計画のこの技能のタスク合計）
  const weeklyMinutes = (weeklyPlan.tasks ?? [])
    .filter((t: any) => t.skill === skill)
    .reduce((s: number, t: any) => s + t.plannedMinutes, 0)

  const skillWeaknesses: any[] = weaknesses.weaknesses?.[key] ?? []
  const studyTasks: any[] = weaknesses.studyTasks?.[key] ?? []

  // 優先度別に grouping
  const byPriority = (['高', '中', '低'] as const).map(level => ({
    level,
    items: skillWeaknesses.filter(w => w.level === level),
  })).filter(g => g.items.length > 0)

  // 時間軸別に grouping
  const byTime = TIME_ORDER.map(priority => ({
    priority,
    items: studyTasks.filter(t => t.priority === priority),
  })).filter(g => g.items.length > 0)

  // ── AI 分析 ──────────────────────────────────────────────
  const [memo, setMemo] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiResult, setAiResult] = useState<any[] | null>(null)

  async function analyzeWithAI() {
    setAiError(null)
    setAiLoading(true)
    try {
      const prompt = buildMemoAnalysisPrompt(skill, memo, skillWeaknesses)
      const text = await callAI(prompt, getApiKey())
      const items = parseJsonArray(text)
      setAiResult(items)
    } catch (e: any) {
      setAiError(e.message)
    } finally {
      setAiLoading(false)
    }
  }

  const progress = Math.round((current / target) * 100)

  return (
    <div className="space-y-6">

      {/* ── 戻るボタン ── */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        ← ダッシュボードへ
      </button>

      {/* ── スキル名ヘッダー ── */}
      <div className={`${c.bg} border ${c.border} rounded-2xl p-5`}>
        <div className="flex items-center gap-3 mb-4">
          <span className={`text-lg font-bold px-3 py-1 rounded-xl ${c.badgeBg} ${c.badgeText}`}>
            {skill}
          </span>
          <span className="text-sm text-gray-500">スコア詳細</span>
        </div>

        {/* スコアサマリー 3カード */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/80 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-400 mb-1">現在のスコア</p>
            <p className={`text-2xl font-bold ${c.lightText}`}>{current.toFixed(1)}</p>
          </div>
          <div className="bg-white/80 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-400 mb-1">目標スコア</p>
            <p className="text-2xl font-bold text-gray-700">{target.toFixed(1)}</p>
          </div>
          <div className="bg-white/80 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-400 mb-1">今週の計画時間</p>
            <p className="text-2xl font-bold text-gray-700">
              {weeklyMinutes}
              <span className="text-xs font-normal text-gray-400 ml-0.5">分</span>
            </p>
          </div>
        </div>

        {/* 進捗バー */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>目標達成度</span>
            <span>{progress}%（{current.toFixed(1)} / {target.toFixed(1)}）</span>
          </div>
          <ProgressBar value={progress} color={c.bar} height="h-2.5" />
        </div>
      </div>

      {/* ── 弱点の詳細 ── */}
      {byPriority.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            不足している能力
          </h2>
          <div className="space-y-3">
            {byPriority.map(({ level, items }) => {
              const ps = PRIORITY_STYLE[level]
              return (
                <div key={level} className={`border ${ps.border} ${ps.bg} rounded-xl p-4`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ps.badge}`}>
                      優先度 {level}
                    </span>
                    <span className="text-xs text-gray-500">
                      {level === '高' ? '今すぐ取り組むべき弱点' : level === '中' ? '次に取り組む弱点' : '維持・確認でOK'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((w: any, i: number) => (
                      <div key={i} className="bg-white/70 rounded-lg p-3">
                        <p className="text-sm font-semibold text-gray-800">{w.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{w.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── やるべき勉強 ── */}
      {byTime.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            やるべき勉強・優先順位
          </h2>
          <div className="space-y-4">
            {byTime.map(({ priority, items }) => (
              <div key={priority}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    priority === '今日' ? 'bg-rose-100 text-rose-700' :
                    priority === '今週' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {priority}
                  </span>
                </div>
                <div className="space-y-2">
                  {items.map((task: any, i: number) => (
                    <div key={i} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                      <div className="flex justify-between items-start gap-2">
                        <p className="text-sm font-semibold text-gray-800">{task.title}</p>
                        <span className="text-xs text-gray-400 flex-shrink-0">{task.minutes}分</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{task.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 復習メモ + AI分析 ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          復習メモ・AI分析
        </h2>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-4">
          <textarea
            value={memo}
            onChange={e => setMemo(e.target.value)}
            rows={4}
            className="w-full text-sm text-gray-800 resize-none focus:outline-none placeholder-gray-300 leading-relaxed"
            placeholder={`${skill}の今日の気づき・つまずいたポイントを入力...`}
          />

          {aiError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {aiError}
            </div>
          )}

          <div className="flex justify-end pt-3 border-t border-gray-50">
            <button
              onClick={analyzeWithAI}
              disabled={aiLoading || !memo.trim()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-200 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              {aiLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  分析中...
                </>
              ) : (
                '✦ AIに優先項目を分析させる'
              )}
            </button>
          </div>

          {/* AI分析結果 */}
          {aiResult && aiResult.length > 0 && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">AI からの提案</p>
              {aiResult.map((item: any, i: number) => {
                const ps = PRIORITY_STYLE[item.priority] ?? PRIORITY_STYLE['中']
                return (
                  <div key={i} className={`border ${ps.border} ${ps.bg} rounded-xl p-4`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ps.badge}`}>
                        優先度 {item.priority}
                      </span>
                      <span className="text-xs text-gray-500">{item.minutes}分</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{item.desc}</p>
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
