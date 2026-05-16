import {
  defaultSettings,
  defaultWeaknesses,
  defaultBooks,
  defaultMockTests,
  defaultWeeklyPlan,
} from '../data/sampleData'
import { DAY_NAMES } from './constants'

const KEYS = {
  SETTINGS: 'ielts_settings',
  WEAKNESSES: 'ielts_weaknesses',
  BOOKS: 'ielts_books',
  MOCK_TESTS: 'ielts_mock_tests',
  WEEKLY_PLAN: 'ielts_weekly_plan',
  TODAY_RECORD: 'ielts_today_record',
}

function load(key: string, fallback: any) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const getSettings = () => load(KEYS.SETTINGS, defaultSettings)
export const saveSettings = (v: any) => save(KEYS.SETTINGS, v)

export const getWeaknesses = () => load(KEYS.WEAKNESSES, defaultWeaknesses)
export const saveWeaknesses = (v: any) => save(KEYS.WEAKNESSES, v)

export const getBooks = () => load(KEYS.BOOKS, defaultBooks)
export const saveBooks = (v: any) => save(KEYS.BOOKS, v)

export const getMockTests = () => load(KEYS.MOCK_TESTS, defaultMockTests)
export const saveMockTests = (v: any) => save(KEYS.MOCK_TESTS, v)

export const getWeeklyPlan = () => load(KEYS.WEEKLY_PLAN, defaultWeeklyPlan)
export const saveWeeklyPlan = (v: any) => save(KEYS.WEEKLY_PLAN, v)

export const getTodayRecord = () => {
  const today = new Date().toLocaleDateString('sv-SE')
  const stored = load(KEYS.TODAY_RECORD, null)
  if (stored && stored.date === today) return stored

  const weeklyPlan = getWeeklyPlan()
  const dayOfWeek = DAY_NAMES[new Date().getDay()]
  const todayTasks = (weeklyPlan.tasks || []).filter((t: any) => t.day === dayOfWeek)

  const record = {
    date: today,
    tasks: todayTasks.map((t: any) => ({
      skill: t.skill,
      task: t.task,
      plannedMinutes: t.plannedMinutes,
      actualMinutes: 0,
      done: false,
    })),
    memo: '',
  }
  save(KEYS.TODAY_RECORD, record)
  return record
}
export const saveTodayRecord = (v: any) => save(KEYS.TODAY_RECORD, v)

const API_KEY = 'ielts_api_key'
export const getApiKey = (): string => localStorage.getItem(API_KEY) || ''
export const saveApiKey = (key: string) => localStorage.setItem(API_KEY, key)

export const initializeData = () => {
  if (!localStorage.getItem(KEYS.SETTINGS)) save(KEYS.SETTINGS, defaultSettings)
  if (!localStorage.getItem(KEYS.WEAKNESSES)) save(KEYS.WEAKNESSES, defaultWeaknesses)
  if (!localStorage.getItem(KEYS.BOOKS)) save(KEYS.BOOKS, defaultBooks)
  if (!localStorage.getItem(KEYS.MOCK_TESTS)) save(KEYS.MOCK_TESTS, defaultMockTests)
  if (!localStorage.getItem(KEYS.WEEKLY_PLAN)) save(KEYS.WEEKLY_PLAN, defaultWeeklyPlan)
}
