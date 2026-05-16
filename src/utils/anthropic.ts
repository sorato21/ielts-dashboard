const ENDPOINT = 'https://api.anthropic.com/v1/messages'

export async function callAI(prompt: string, apiKey: string): Promise<string> {
  if (!apiKey) throw new Error('APIキーが設定されていません。ヘッダーの「API設定」から入力してください。')

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-calls': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = (err as any)?.error?.message
    throw new Error(msg || `APIエラー (${res.status})`)
  }

  const data = await res.json()
  return (data as any).content[0].text as string
}

export function parseJsonArray(text: string): any[] {
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return parsed
  } catch { /* fall through */ }

  // JSONブロックが本文に混在している場合に抽出
  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(text.slice(start, end + 1))
      if (Array.isArray(parsed)) return parsed
    } catch { /* fall through */ }
  }

  throw new Error('AIの返答をJSON配列として解析できませんでした。もう一度試してください。')
}

// ── プロンプト生成ヘルパー ──────────────────────────────

export function buildWeeklyPlanPrompt(settings: any, weaknesses: any, mockTests: any[]): string {
  const { targetScore, currentScore, dailyGoalMinutes } = settings
  const weeklyGoal = dailyGoalMinutes * 7

  const skillLines = ['Reading', 'Writing', 'Listening', 'Speaking'].map(s => {
    const key = s.toLowerCase()
    const cur = currentScore[key]
    const gap = (targetScore - cur).toFixed(1)
    const ws = (weaknesses.weaknesses?.[key] ?? [])
      .map((w: any) => `${w.level}:${w.title}`)
      .join(' / ')
    return `- ${s}: ${cur} (目標まで+${gap})　弱点→ ${ws || 'なし'}`
  }).join('\n')

  const testLines = mockTests.slice(0, 3).map((t: any) => {
    const ov = ((t.reading + t.writing + t.listening + t.speaking) / 4)
    return `${t.date} R${t.reading} W${t.writing} L${t.listening} S${t.speaking} Overall${ov.toFixed(1)}`
  }).join('\n')

  return `あなたはIELTS学習専門コーチです。以下のデータを元に今週（月〜日）の学習計画をJSON形式で提案してください。

【現在のスコアと弱点（目標Overall ${targetScore}）】
${skillLines}

【直近の模試記録】
${testLines || 'なし'}

【週間目標学習時間】合計${weeklyGoal}分（1日${dailyGoalMinutes}分）

以下のJSON配列のみを返してください。前後に説明文・\`\`\`は不要です。
[
  { "day": "月", "skill": "Writing", "task": "具体的なタスク説明", "minutes": 30 },
  ...
]
条件:
- dayは 月/火/水/木/金/土/日 のいずれか
- skillは Reading/Writing/Listening/Speaking のいずれか
- 合計${weeklyGoal}分程度・各日2〜4タスク
- スコアが低い技能（Writing・Speaking）を優先配分してください`
}

export function buildMemoAnalysisPrompt(skill: string, memo: string, weaknesses: any[]): string {
  const wList = weaknesses.map(w => `${w.level}: ${w.title}（${w.desc}）`).join('\n')

  return `あなたはIELTS ${skill}の専門コーチです。以下の復習メモを分析し、次に優先すべき学習タスクを3つ提案してください。

【復習メモ】
${memo || '（メモなし）'}

【現在の弱点リスト（${skill}）】
${wList || 'なし'}

以下のJSON配列のみを返してください。前後に説明文・\`\`\`は不要です。
[
  { "priority": "高", "title": "タスク名", "desc": "具体的な学習方法（1〜2文）", "minutes": 30 },
  { "priority": "中", "title": "タスク名", "desc": "具体的な学習方法（1〜2文）", "minutes": 20 },
  { "priority": "低", "title": "タスク名", "desc": "具体的な学習方法（1〜2文）", "minutes": 15 }
]
priorityは 高/中/低 のいずれか。`
}

export function buildTomorrowTasksPrompt(memo: string, tasks: any[], weaknesses: any): string {
  const taskLines = tasks.map((t: any) =>
    `[${t.skill}] ${t.task}　予定${t.plannedMinutes}分 実績${t.actualMinutes}分 ${t.done ? '✓完了' : '未完了'}`
  ).join('\n')

  const wLines = ['reading', 'writing', 'listening', 'speaking'].flatMap((k: string) =>
    (weaknesses.weaknesses?.[k] ?? [])
      .filter((w: any) => w.level === '高')
      .map((w: any) => `${k}: ${w.title}`)
  ).join('\n')

  return `あなたはIELTS学習コーチです。今日の振り返りメモと実績をもとに、明日やるべきタスクを3〜5個提案してください。

【今日の振り返りメモ】
${memo || '（メモなし）'}

【今日のタスク実績】
${taskLines || 'なし'}

【現在の高優先度弱点】
${wLines || 'なし'}

以下のJSON配列のみを返してください。前後に説明文・\`\`\`は不要です。
[
  { "skill": "Writing", "task": "具体的なタスク説明", "minutes": 30, "reason": "選んだ理由（1文）" },
  ...
]
skillは Reading/Writing/Listening/Speaking のいずれか。`
}
