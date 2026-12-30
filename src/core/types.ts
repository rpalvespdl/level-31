import type { Day } from './time.ts'

export type CategoryId = 'economia' | 'ciencia' | 'historia' | 'psicologia' | 'tecnologia' | 'pratica' | 'filosofia'
export type DayMode = 'trabalho' | 'folga' | 'descanso'
/** 0 não sabia · 1 parcialmente · 2 sabia · 3 consigo explicar */
export type Grade = 0 | 1 | 2 | 3

export interface Question {
  id: string
  type: 'choice' | 'open'
  prompt: string
  options?: string[]
  /** Índice da opção correta (choice) ou resposta-modelo (open). */
  answer: number | string
  explanation?: string
}
export interface Source { title: string; author?: string; year?: number; url?: string }
export interface Lesson {
  id: string
  date: Day
  title: string
  theme: string
  category: CategoryId
  difficulty: 1 | 2 | 3
  minutes: number
  objectives: string[]
  concept: string
  explanation: string
  example: string
  application: string
  extra?: string
  sources: Source[]
  skills: string[]
  questions: Question[]
  flashcards: { id: string; front: string; back: string }[]
  origin: 'starter' | 'import' | 'manual'
}
export interface AssessmentPack { month: string; questions: Question[] }

export interface XpTx { id: string; kind: 'lesson' | 'practice' | 'assessment' | 'major' | 'annual'; xp: number; at: string; day: Day; label: string }
export interface Completion { lessonId: string; date: Day; at: string; day: Day; minutes: number; category: CategoryId; skills: string[]; title: string }
export interface Card { id: string; lessonId: string; box: number; due: Day; reps: number; lapses: number; last: Day }
export interface Attempt { card: string; day: Day; grade: Grade; correct: boolean | null; source: 'lesson' | 'review' | 'assessment'; category: CategoryId }
export interface PracticeSession { at: string; day: Day; minutes: number; note: string }
export interface Practice { key: string; sessions: PracticeSession[]; doneAt?: string; doneDay?: Day }
export interface AssessmentResult { at: string; day: Day; score: number; total: number; passed: boolean }
export interface MajorState { checks: boolean[]; evidence: string; doneAt?: string; doneDay?: Day }
export interface Note {
  id: string; kind: 'nota' | 'ideia' | 'conceito' | 'exemplo' | 'reflexao'
  title: string; body: string; category?: CategoryId; lessonId?: string; skillId?: string; month?: string
  createdAt: string; updatedAt: string; day: Day
}
export interface Progress {
  version: number
  rev: number
  season: number
  createdAt: string
  firstDay: Day
  onboarded: boolean
  name: string
  settings: { theme: 'dark' | 'light' | 'auto'; shift: { on: boolean; anchor: Day; work: number; off: number }; lastExport?: string; reminder: string; about: string }
  ledger: XpTx[]
  completions: Record<string, Completion>
  favorites: string[]
  cards: Record<string, Card>
  attempts: Attempt[]
  reviewSessions: { day: Day; minutes: number; count: number }[]
  practices: Record<string, Practice>
  assessments: Record<string, AssessmentResult[]>
  challenges: Record<string, { day: Day; at: string; evidence: string }>
  major: Record<string, MajorState>
  skills: Record<string, { started?: Day; demo?: { day: Day; text: string } }>
  achievements: Record<string, { day: Day; at: string }>
  dayModes: Record<Day, DayMode>
  notes: Note[]
}
export interface Content { lessons: Record<string, Lesson>; assessments: Record<string, Question[]> }
