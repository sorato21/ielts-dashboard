import { useState } from 'react'
import {
  getSettings, saveSettings,
  getBooks, saveBooks,
  getMockTests, saveMockTests,
  getWeaknesses, saveWeaknesses,
} from '../utils/storage'
import { SKILL_COLORS, SKILL_KEYS, SKILLS } from '../utils/constants'

// ── 型 ──────────────────────────────────────────────────────────
type Section = 'score' | 'books' | 'mock' | 'weakness'

// ── 定数 ────────────────────────────────────────────────────────
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'score',    label: 'スコア設定' },
  { id: 'books',    label: '参考書' },
  { id: 'mock',     label: '模試記録' },
  { id: 'weakness', label: '弱点・タスク' },
]

const SCORE_OPTIONS = Array.from({ length: 17 }, (_, i) => 1 + i * 0.5) // 1.0 〜 9.0

const TODAY = new Date().toLocaleDateString('sv-SE')

function calcOverall(r: number, w: number, l: number, s: number) {
  return Math.round(((r + w + l + s) / 4) * 2) / 2
}

// ── 共通スタイル ─────────────────────────────────────────────────
const inputCls =
  'text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200 w-full bg-white'
const xsCls =
  'text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white'

// ────────────────────────────────────────────────────────────────
export default function Settings() {
  const [section, setSection] = useState<Section>('score')
  const [toast, setToast]     = useState<string | null>(null)

  // ── データ ──
  const [settings,    setSettings]    = useState(getSettings())
  const [books,       setBooks]       = useState(getBooks())
  const [mockTests,   setMockTests]   = useState(getMockTests())
  const [weaknesses,  setWeaknesses]  = useState(getWeaknesses())

  // 弱点タブの選択中スキル
  const [activeSkill, setActiveSkill] = useState('Reading')
  const skillKey = SKILL_KEYS[activeSkill]

  // 参考書追加フォーム
  const [addingBook, setAddingBook] = useState(false)
  const [newBook, setNewBook] = useState({ name: '', current: 1, total: 10, unit: 'ページ' })

  // 模試追加フォーム
  const [newTest, setNewTest] = useState({
    date: TODAY,
    reading: 6.0, writing: 5.5, listening: 6.5, speaking: 5.5,
  })

  // ── トースト ──────────────────────────────────────────────────
  function toast_(msg = '保存しました') {
    setToast(msg)
    setTimeout(() => setToast(null), 1800)
  }

  // ── スコア ────────────────────────────────────────────────────
  function saveScore() {
    saveSettings(settings)
    toast_()
  }

  // ── 参考書 ───────────────────────────────────────────────────
  function updateBook(id: number, field: string, value: any) {
    const next = books.map((b: any) => b.id === id ? { ...b, [field]: value } : b)
    setBooks(next); saveBooks(next)
  }
  function deleteBook(id: number) {
    const next = books.filter((b: any) => b.id !== id)
    setBooks(next); saveBooks(next); toast_('削除しました')
  }
  function addBook() {
    if (!newBook.name.trim()) return
    const maxId = books.length > 0 ? Math.max(...books.map((b: any) => b.id)) : 0
    const next = [...books, { ...newBook, id: maxId + 1 }]
    setBooks(next); saveBooks(next)
    setNewBook({ name: '', current: 1, total: 10, unit: 'ページ' })
    setAddingBook(false); toast_('追加しました')
  }

  // ── 模試 ─────────────────────────────────────────────────────
  function addTest() {
    const next = [...mockTests, { ...newTest }]
      .sort((a: any, b: any) => b.date.localeCompare(a.date))
    setMockTests(next); saveMockTests(next)
    setNewTest({ date: TODAY, reading: 6.0, writing: 5.5, listening: 6.5, speaking: 5.5 })
    toast_('記録を追加しました')
  }
  function deleteTest(i: number) {
    const next = mockTests.filter((_: any, idx: number) => idx !== i)
    setMockTests(next); saveMockTests(next); toast_('削除しました')
  }

  // ── 弱点 ─────────────────────────────────────────────────────
  function setW(next: any) { setWeaknesses(next); saveWeaknesses(next) }

  function updateWeakness(idx: number, field: string, value: string) {
    const n = JSON.parse(JSON.stringify(weaknesses))
    n.weaknesses[skillKey][idx][field] = value
    setW(n)
  }
  function addWeakness() {
    const n = JSON.parse(JSON.stringify(weaknesses))
    if (!n.weaknesses[skillKey]) n.weaknesses[skillKey] = []
    n.weaknesses[skillKey].push({ level: '中', title: '', desc: '' })
    setW(n)
  }
  function deleteWeakness(idx: number) {
    const n = JSON.parse(JSON.stringify(weaknesses))
    n.weaknesses[skillKey].splice(idx, 1)
    setW(n); toast_('削除しました')
  }

  function updateTask(idx: number, field: string, value: any) {
    const n = JSON.parse(JSON.stringify(weaknesses))
    n.studyTasks[skillKey][idx][field] = value
    setW(n)
  }
  function addTask() {
    const n = JSON.parse(JSON.stringify(weaknesses))
    if (!n.studyTasks[skillKey]) n.studyTasks[skillKey] = []
    n.studyTasks[skillKey].push({ priority: '今週', title: '', desc: '', minutes: 30 })
    setW(n)
  }
  function deleteTask(idx: number) {
    const n = JSON.parse(JSON.stringify(weaknesses))
    n.studyTasks[skillKey].splice(idx, 1)
    setW(n); toast_('削除しました')
  }

  // ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">

      {/* ── ページヘッダー ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-bold text-gray-800">設定</h2>
        <p className="text-xs text-gray-400 mt-1">スコア・参考書・模試・弱点の管理</p>
      </div>

      {/* ── セクションタブ ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-1.5 flex gap-1 overflow-x-auto">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`flex-1 text-sm py-2 rounded-lg transition-colors whitespace-nowrap ${
              section === s.id
                ? 'bg-indigo-500 text-white font-semibold'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ── トースト ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800/90 text-white text-sm px-5 py-2.5 rounded-full shadow-xl z-50">
          ✓ {toast}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          Section 1: スコア設定
          ════════════════════════════════════════════════════════ */}
      {section === 'score' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-6">

          {/* 目標スコア・日標時間 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-4">目標・日標</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Overall 目標スコア</label>
                <select
                  value={settings.targetScore}
                  onChange={e => setSettings({ ...settings, targetScore: parseFloat(e.target.value) })}
                  className={inputCls}
                >
                  {SCORE_OPTIONS.map(v => (
                    <option key={v} value={v}>{v.toFixed(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">1日の目標学習時間（分）</label>
                <input
                  type="number"
                  value={settings.dailyGoalMinutes}
                  onChange={e => setSettings({ ...settings, dailyGoalMinutes: Math.max(1, parseInt(e.target.value) || 0) })}
                  min={1}
                  max={720}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* 各技能の現在スコア */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-4">現在のスコア（各技能）</h3>
            <div className="grid grid-cols-2 gap-4">
              {SKILLS.map(skill => {
                const key = SKILL_KEYS[skill]
                const c   = SKILL_COLORS[skill]
                return (
                  <div key={skill}>
                    <label className={`block text-xs font-semibold mb-1.5 ${c.lightText}`}>{skill}</label>
                    <select
                      value={settings.currentScore[key]}
                      onChange={e => setSettings({
                        ...settings,
                        currentScore: { ...settings.currentScore, [key]: parseFloat(e.target.value) },
                      })}
                      className={inputCls}
                    >
                      {SCORE_OPTIONS.map(v => (
                        <option key={v} value={v}>{v.toFixed(1)}</option>
                      ))}
                    </select>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 現在のOverallプレビュー */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex justify-between items-center">
            <span className="text-sm text-indigo-700">現在の推定 Overall</span>
            <span className="text-2xl font-bold text-indigo-600">
              {calcOverall(
                settings.currentScore.reading,
                settings.currentScore.writing,
                settings.currentScore.listening,
                settings.currentScore.speaking,
              ).toFixed(1)}
            </span>
          </div>

          <div className="flex justify-end">
            <button
              onClick={saveScore}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          Section 2: 参考書
          ════════════════════════════════════════════════════════ */}
      {section === 'books' && (
        <div className="space-y-3">
          {books.length === 0 && !addingBook && (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-300 text-sm">
              参考書が登録されていません
            </div>
          )}

          {books.map((book: any) => {
            const pct = Math.min(100, Math.round((book.current / Math.max(book.total, 1)) * 100))
            return (
              <div key={book.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                {/* 参考書名 + 削除 */}
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-400 mb-1">参考書名</label>
                    <input
                      type="text"
                      value={book.name}
                      onChange={e => updateBook(book.id, 'name', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <button
                    onClick={() => deleteBook(book.id)}
                    className="mt-6 text-gray-300 hover:text-rose-400 text-lg transition-colors leading-none"
                  >
                    ✕
                  </button>
                </div>

                {/* 現在・合計・単位 */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">現在</label>
                    <input
                      type="number"
                      value={book.current}
                      onChange={e => updateBook(book.id, 'current', Math.max(0, parseInt(e.target.value) || 0))}
                      min={0}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">合計</label>
                    <input
                      type="number"
                      value={book.total}
                      onChange={e => updateBook(book.id, 'total', Math.max(1, parseInt(e.target.value) || 1))}
                      min={1}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">単位</label>
                    <input
                      type="text"
                      value={book.unit}
                      onChange={e => updateBook(book.id, 'unit', e.target.value)}
                      placeholder="ページ"
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* 進捗バー */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                    <div className="bg-indigo-400 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-9 text-right">{pct}%</span>
                </div>
              </div>
            )
          })}

          {/* 追加フォーム */}
          {addingBook ? (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-indigo-800">参考書を追加</h3>
              <div>
                <label className="block text-xs text-gray-500 mb-1">参考書名</label>
                <input
                  type="text"
                  value={newBook.name}
                  onChange={e => setNewBook({ ...newBook, name: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && addBook()}
                  placeholder="Cambridge IELTS 19"
                  className={inputCls}
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">現在</label>
                  <input type="number" value={newBook.current}
                    onChange={e => setNewBook({ ...newBook, current: Math.max(0, parseInt(e.target.value) || 0) })}
                    min={0} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">合計</label>
                  <input type="number" value={newBook.total}
                    onChange={e => setNewBook({ ...newBook, total: Math.max(1, parseInt(e.target.value) || 1) })}
                    min={1} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">単位</label>
                  <input type="text" value={newBook.unit}
                    onChange={e => setNewBook({ ...newBook, unit: e.target.value })}
                    placeholder="テスト" className={inputCls} />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setAddingBook(false)}
                  className="text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-4 py-2 rounded-xl bg-white">
                  キャンセル
                </button>
                <button onClick={addBook}
                  className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl">
                  追加
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAddingBook(true)}
              className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors"
            >
              ＋ 参考書を追加
            </button>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          Section 3: 模試記録
          ════════════════════════════════════════════════════════ */}
      {section === 'mock' && (
        <div className="space-y-4">

          {/* 追加フォーム */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">模試を記録する</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">日付</label>
                <input
                  type="date"
                  value={newTest.date}
                  onChange={e => setNewTest({ ...newTest, date: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {([ ['reading','Reading','text-blue-600'],
                    ['writing','Writing','text-amber-600'],
                    ['listening','Listening','text-emerald-600'],
                    ['speaking','Speaking','text-violet-600'],
                ] as const).map(([key, label, color]) => (
                  <div key={key}>
                    <label className={`block text-xs font-semibold mb-1.5 ${color}`}>{label}</label>
                    <select
                      value={(newTest as any)[key]}
                      onChange={e => setNewTest({ ...newTest, [key]: parseFloat(e.target.value) })}
                      className={inputCls}
                    >
                      {SCORE_OPTIONS.map(v => <option key={v} value={v}>{v.toFixed(1)}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                <div className="bg-gray-50 rounded-lg px-3 py-1.5">
                  <span className="text-xs text-gray-500">推定 Overall：</span>
                  <span className="text-sm font-bold text-gray-800 ml-1">
                    {calcOverall(newTest.reading, newTest.writing, newTest.listening, newTest.speaking).toFixed(1)}
                  </span>
                </div>
                <button
                  onClick={addTest}
                  className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl transition-colors"
                >
                  記録を追加
                </button>
              </div>
            </div>
          </div>

          {/* 記録一覧 */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              記録一覧（{mockTests.length} 件）
            </h3>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
              {mockTests.length === 0 ? (
                <div className="p-8 text-center text-gray-300 text-sm">記録がありません</div>
              ) : (
                <table className="w-full text-sm min-w-[460px]">
                  <thead>
                    <tr className="bg-gray-50 text-xs border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-semibold text-gray-400">日付</th>
                      <th className="text-center px-3 py-3 font-semibold text-blue-500">R</th>
                      <th className="text-center px-3 py-3 font-semibold text-amber-500">W</th>
                      <th className="text-center px-3 py-3 font-semibold text-emerald-500">L</th>
                      <th className="text-center px-3 py-3 font-semibold text-violet-500">S</th>
                      <th className="text-center px-3 py-3 font-semibold text-gray-500">Overall</th>
                      <th className="w-10" />
                    </tr>
                  </thead>
                  <tbody>
                    {mockTests.map((t: any, i: number) => {
                      const ov = calcOverall(t.reading, t.writing, t.listening, t.speaking)
                      return (
                        <tr key={i} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-xs text-gray-600">{t.date}</td>
                          <td className="text-center px-3 py-3 font-semibold text-blue-600">{t.reading.toFixed(1)}</td>
                          <td className="text-center px-3 py-3 font-semibold text-amber-600">{t.writing.toFixed(1)}</td>
                          <td className="text-center px-3 py-3 font-semibold text-emerald-600">{t.listening.toFixed(1)}</td>
                          <td className="text-center px-3 py-3 font-semibold text-violet-600">{t.speaking.toFixed(1)}</td>
                          <td className="text-center px-3 py-3 font-bold text-gray-800">{ov.toFixed(1)}</td>
                          <td className="px-3 py-3 text-center">
                            <button
                              onClick={() => deleteTest(i)}
                              className="text-gray-300 hover:text-rose-400 text-sm font-bold transition-colors"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          Section 4: 弱点・タスク
          ════════════════════════════════════════════════════════ */}
      {section === 'weakness' && (
        <div className="space-y-4">

          {/* スキルセレクター */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-1.5 flex gap-1">
            {SKILLS.map(skill => {
              const c = SKILL_COLORS[skill]
              return (
                <button
                  key={skill}
                  onClick={() => setActiveSkill(skill)}
                  className={`flex-1 text-sm py-2 rounded-lg transition-colors font-medium ${
                    activeSkill === skill
                      ? `${c.badgeBg} ${c.badgeText}`
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {skill}
                </button>
              )
            })}
          </div>

          {/* 弱点リスト */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">弱点リスト</h3>
            <div className="space-y-2">
              {(weaknesses.weaknesses?.[skillKey] ?? []).map((item: any, idx: number) => (
                <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-2">
                  <div className="flex gap-2 items-center">
                    {/* 優先度 */}
                    <select
                      value={item.level}
                      onChange={e => updateWeakness(idx, 'level', e.target.value)}
                      className={`${xsCls} w-16 flex-shrink-0 text-center font-semibold ${
                        item.level === '高' ? 'text-rose-600 bg-rose-50 border-rose-200' :
                        item.level === '中' ? 'text-amber-600 bg-amber-50 border-amber-200' :
                        'text-emerald-600 bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <option value="高">高</option>
                      <option value="中">中</option>
                      <option value="低">低</option>
                    </select>
                    {/* タイトル */}
                    <input
                      type="text"
                      value={item.title}
                      onChange={e => updateWeakness(idx, 'title', e.target.value)}
                      placeholder="弱点のタイトル"
                      className={`${xsCls} flex-1 min-w-0`}
                    />
                    {/* 削除 */}
                    <button
                      onClick={() => deleteWeakness(idx)}
                      className="text-gray-300 hover:text-rose-400 transition-colors flex-shrink-0 text-base leading-none"
                    >
                      ✕
                    </button>
                  </div>
                  {/* 説明 */}
                  <textarea
                    value={item.desc}
                    onChange={e => updateWeakness(idx, 'desc', e.target.value)}
                    placeholder="詳細な説明..."
                    rows={2}
                    className={`${xsCls} w-full resize-none`}
                  />
                </div>
              ))}
              <button
                onClick={addWeakness}
                className="w-full py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-xs text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors"
              >
                ＋ 弱点を追加
              </button>
            </div>
          </div>

          {/* やるべき勉強 */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">やるべき勉強</h3>
            <div className="space-y-2">
              {(weaknesses.studyTasks?.[skillKey] ?? []).map((task: any, idx: number) => (
                <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-2">
                  <div className="flex gap-2 items-center flex-wrap">
                    {/* 時間軸 */}
                    <select
                      value={task.priority}
                      onChange={e => updateTask(idx, 'priority', e.target.value)}
                      className={`${xsCls} w-16 flex-shrink-0 text-center font-semibold ${
                        task.priority === '今日' ? 'text-rose-600 bg-rose-50 border-rose-200' :
                        task.priority === '今週' ? 'text-amber-600 bg-amber-50 border-amber-200' :
                        'text-gray-600 bg-gray-50 border-gray-200'
                      }`}
                    >
                      <option value="今日">今日</option>
                      <option value="今週">今週</option>
                      <option value="今月">今月</option>
                    </select>
                    {/* タイトル */}
                    <input
                      type="text"
                      value={task.title}
                      onChange={e => updateTask(idx, 'title', e.target.value)}
                      placeholder="タスクのタイトル"
                      className={`${xsCls} flex-1 min-w-0`}
                    />
                    {/* 分数 */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <input
                        type="number"
                        value={task.minutes}
                        onChange={e => updateTask(idx, 'minutes', Math.max(1, parseInt(e.target.value) || 1))}
                        min={1}
                        className={`${xsCls} w-16 text-center`}
                      />
                      <span className="text-xs text-gray-400">分</span>
                    </div>
                    {/* 削除 */}
                    <button
                      onClick={() => deleteTask(idx)}
                      className="text-gray-300 hover:text-rose-400 transition-colors flex-shrink-0 text-base leading-none"
                    >
                      ✕
                    </button>
                  </div>
                  {/* 説明 */}
                  <textarea
                    value={task.desc}
                    onChange={e => updateTask(idx, 'desc', e.target.value)}
                    placeholder="タスクの詳細・やり方..."
                    rows={2}
                    className={`${xsCls} w-full resize-none`}
                  />
                </div>
              ))}
              <button
                onClick={addTask}
                className="w-full py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-xs text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors"
              >
                ＋ タスクを追加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
