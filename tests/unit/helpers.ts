import { completeLesson, newProgress } from '../../src/core/progress.ts'
import type { Content, Lesson, Progress } from '../../src/core/types.ts'
import { fallbackQuestion } from '../../src/core/content.ts'
import { perspectiveOf } from '../../src/core/config.ts'
import { addDays, dayOfYear } from '../../src/core/time.ts'
import type { Grade } from '../../src/core/types.ts'

export const at = (day: string, time = '12:00') => new Date(`${day}T${time}:00Z`)
export const lesson = (date: string, over: Partial<Lesson> = {}): Lesson => ({
  id: `l-${date}`, date, title: `Aula ${dayOfYear(date)}`, theme: 't', category: perspectiveOf(date), difficulty: 1, minutes: 10, objectives: [], concept: 'c', explanation: 'e', example: '', application: '',
  sources: [], skills: [], questions: [fallbackQuestion('c')], flashcards: [], origin: 'import', ...over,
})
export const start = (day = '2027-01-01'): Progress => newProgress(at(day))
export const content = (...ls: Lesson[]): Content => ({ lessons: Object.fromEntries(ls.map(l => [l.id, l])), assessments: {} })
export const finish = (p: Progress, l: Lesson, day = l.date, grade: Grade = 2) =>
  completeLesson(p, l, l.questions.map(q => ({ q: q.id, grade, correct: null })), 10, at(day))
export function doDays(p: Progress, from: string, n: number) { for (let i = 0; i < n; i++) p = finish(p, lesson(addDays(from, i))); return p }
