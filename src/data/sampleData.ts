export const defaultSettings = {
  targetScore: 7.0,
  currentScore: { reading: 6.0, writing: 5.0, listening: 6.5, speaking: 5.5 },
  dailyGoalMinutes: 120,
}

export const defaultWeaknesses = {
  weaknesses: {
    reading: [
      { level: '高', title: 'スキャニング速度が遅い', desc: '問いを先読みせずに本文を読み始めているため、情報探索に時間がかかっている' },
      { level: '中', title: 'パラフレーズの認識不足', desc: '同義語・言い換え表現を正確に対応させる練習が必要' },
      { level: '低', title: '語彙力の強化', desc: 'アカデミック頻出語彙を広げると安定したスコアにつながる' },
    ],
    writing: [
      { level: '高', title: 'Task2のBody構成が弱い', desc: '論点を2つ挙げても、それぞれの具体例・説明が薄く、説得力が出ていない' },
      { level: '高', title: 'Cohesion（つなぎ語）が不足', desc: '段落間・文間のつながりが弱く、論理の流れが読み取りにくい' },
      { level: '中', title: 'Task1の図表説明の精度', desc: '数値の比較や変化の表現が単調になりがち' },
    ],
    listening: [
      { level: '中', title: 'Section 3・4での聞き取り落とし', desc: '会話形式での話者交代時に内容を追いきれないことがある' },
      { level: '低', title: '数字・固有名詞の書き取り', desc: 'スペルミスに注意。特に住所・名前・数値' },
    ],
    speaking: [
      { level: '高', title: 'Fluency（流暢さ）の向上', desc: '考えながら話すと詰まりが増えスコアに直結する。フィラーと言い直しを減らす' },
      { level: '中', title: 'Vocabulary（語彙の多様性）', desc: '同じ単語を繰り返しがち。言い換え表現・高度な語彙を意識的に使う' },
      { level: '低', title: '発音の明瞭さ', desc: '特定の音（th, v/b）の区別を練習する' },
    ],
  },
  studyTasks: {
    reading: [
      { priority: '今日', title: '設問先読み練習 × 2パッセージ', desc: '問いを全て読んでからキーワードをマーク→本文へ', minutes: 40 },
      { priority: '今週', title: 'パラフレーズ練習', desc: '模試解説のパラフレーズ部分をノートにまとめる', minutes: 30 },
      { priority: '今月', title: '語彙リスト作成', desc: 'Cambridge Academic Word Listから週20語ずつ暗記', minutes: 20 },
    ],
    writing: [
      { priority: '今日', title: 'Task2 アウトライン × 3題', desc: '導入・Body1・Body2・結論の構成を素早く組む練習', minutes: 30 },
      { priority: '今日', title: 'Cohesion 表現集の暗記', desc: 'Furthermore / Nevertheless / In contrast など15フレーズ', minutes: 20 },
      { priority: '今週', title: 'Task1 フルライティング × 2題', desc: '棒グラフ・折れ線グラフを200語で記述', minutes: 60 },
    ],
    listening: [
      { priority: '今日', title: 'Section 4 × 1セット', desc: '講義形式を集中して聞き、1回で全問トライ', minutes: 30 },
      { priority: '今週', title: 'ディクテーション × 3回', desc: '聞き取れなかった箇所をスクリプトで確認', minutes: 45 },
    ],
    speaking: [
      { priority: '今日', title: 'Part2 スピーチ × 3題', desc: 'トピックカードを引いて1分準備→2分スピーチを録音', minutes: 30 },
      { priority: '今週', title: 'フィラー排除練習', desc: '「えー」「あの」を使わず話す意識で音読を繰り返す', minutes: 20 },
    ],
  },
}

export const defaultBooks = [
  { id: 1, name: 'Cambridge IELTS 18', current: 3, total: 4, unit: 'テスト' },
  { id: 2, name: 'Writing Task2 テンプレ集', current: 8, total: 20, unit: 'トピック' },
  { id: 3, name: 'Collins Listening for IELTS', current: 5, total: 12, unit: 'ユニット' },
]

export const defaultMockTests = [
  { date: '2026-05-08', reading: 6.0, writing: 5.0, listening: 6.5, speaking: 5.5 },
  { date: '2026-04-24', reading: 5.5, writing: 4.5, listening: 6.0, speaking: 5.0 },
  { date: '2026-04-10', reading: 5.0, writing: 4.5, listening: 5.5, speaking: 5.0 },
]

export const defaultWeeklyPlan = {
  weekOf: '2026-05-11',
  confirmed: true,
  tasks: [
    { day: '月', skill: 'Writing', task: 'Task2 アウトライン × 3題', plannedMinutes: 30 },
    { day: '月', skill: 'Listening', task: 'Section 4 × 1セット', plannedMinutes: 30 },
    { day: '火', skill: 'Reading', task: '設問先読み練習 × 2パッセージ', plannedMinutes: 40 },
    { day: '火', skill: 'Speaking', task: 'Part2 スピーチ × 3題', plannedMinutes: 30 },
    { day: '水', skill: 'Writing', task: 'Task1 フルライティング × 1題', plannedMinutes: 40 },
    { day: '水', skill: 'Listening', task: 'ディクテーション × 2回', plannedMinutes: 30 },
    { day: '木', skill: 'Reading', task: 'パラフレーズ練習', plannedMinutes: 30 },
    { day: '木', skill: 'Speaking', task: 'フィラー排除練習', plannedMinutes: 20 },
    { day: '金', skill: 'Writing', task: 'Cohesion 表現集の暗記', plannedMinutes: 20 },
    { day: '金', skill: 'Reading', task: '模試 Reading セクション', plannedMinutes: 60 },
    { day: '土', skill: 'Writing', task: 'Task2 フルライティング × 1題', plannedMinutes: 60 },
    { day: '土', skill: 'Speaking', task: 'Mock Speaking 全パート', plannedMinutes: 30 },
    { day: '日', skill: 'Listening', task: 'Cambridge 模試 Listening', plannedMinutes: 40 },
    { day: '日', skill: 'Reading', task: '語彙リスト復習', plannedMinutes: 20 },
  ],
}
