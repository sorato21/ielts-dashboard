import { useState } from 'react'
import { getApiKey, saveApiKey } from '../utils/storage'

type Page = 'dashboard' | 'today' | 'weekly' | 'settings'

const TABS: { id: Page; label: string }[] = [
  { id: 'dashboard', label: 'ホーム' },
  { id: 'today',     label: '今日' },
  { id: 'weekly',    label: '週間計画' },
  { id: 'settings',  label: '設定' },
]

type Props = {
  currentPage: string
  onNavigate: (page: Page) => void
}

export default function Nav({ currentPage, onNavigate }: Props) {
  const [showSettings, setShowSettings] = useState(false)
  const [inputKey, setInputKey] = useState(getApiKey())
  const [saved, setSaved] = useState(false)
  const hasKey = !!getApiKey()

  function handleSave() {
    saveApiKey(inputKey.trim())
    setSaved(true)
    setTimeout(() => { setSaved(false); setShowSettings(false) }, 1000)
  }

  // 'skill' ページのときは 'dashboard' タブをアクティブに
  const activeTab = currentPage === 'skill' ? 'dashboard' : currentPage

  return (
    <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center gap-2 sm:gap-4 h-14">

          {/* ロゴ */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">IL</span>
            </div>
            <span className="text-sm font-bold text-gray-800 hidden sm:block">IELTS</span>
          </div>

          {/* ナビタブ */}
          <nav className="flex gap-0.5 overflow-x-auto flex-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className={`px-2.5 sm:px-3 py-1.5 text-sm rounded-lg whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-50 text-indigo-600 font-semibold'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* API設定ボタン */}
          <button
            onClick={() => setShowSettings(s => !s)}
            title="Anthropic API キー設定"
            className={`flex-shrink-0 flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
              hasKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <span>{hasKey ? '●' : '!'}</span>
            <span className="hidden sm:inline">API</span>
          </button>
        </div>
      </div>

      {/* APIキー入力パネル */}
      {showSettings && (
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 font-medium whitespace-nowrap">Anthropic API キー</span>
            <input
              type="password"
              value={inputKey}
              onChange={e => setInputKey(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              placeholder="sk-ant-..."
              className="flex-1 min-w-40 text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
            />
            <button
              onClick={handleSave}
              className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
            >
              {saved ? '保存済み ✓' : '保存'}
            </button>
            <button onClick={() => setShowSettings(false)} className="text-xs text-gray-400 hover:text-gray-600 px-1">✕</button>
            <p className="w-full text-xs text-gray-400">
              キーはこのブラウザにのみ保存されます。
              <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer"
                className="text-indigo-500 hover:underline ml-1">APIキーを取得 →</a>
            </p>
          </div>
        </div>
      )}
    </header>
  )
}
