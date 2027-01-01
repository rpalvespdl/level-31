import { CATEGORIES, MONTHS, SEASON, SEASON_DAYS, SEASON_END, SEASON_START, XP, WEEKS, weekEnd } from './config.ts'
import { addDays, dayOfYear, daysInMonth, monthKey, monthOf, type Day } from './time.ts'
import type { CategoryId, Progress } from './types.ts'

/** XP planeado até um dia: aulas diárias, duas práticas por semana, avaliações e grandes desafios nas suas datas. */
export function plannedXp(day: Day): number {
  if (day < SEASON_START) return 0
  const d = day > SEASON_END ? SEASON_END : day
  let xp = dayOfYear(d) * XP.lesson
  for (let w = 1; w <= WEEKS; w++) if (weekEnd(w) <= d) xp += 2 * XP.practice
  for (let m = 1; m <= 12; m++) { const k = `${SEASON}-${String(m).padStart(2, '0')}`; if (`${k}-${daysInMonth(k)}` <= d) xp += XP.assessment }
  if (d >= `${SEASON}-04-30`) xp += XP.major
  if (d >= `${SEASON}-08-31`) xp += XP.major
  if (d >= SEASON_END) xp += XP.major + XP.annual
  return xp
}
/** Plano para comparar: o de ontem até a aula de hoje estar feita, para ninguém começar o dia em atraso. */
export const planSoFar = (p: Progress, today: Day) => plannedXp(today <= SEASON_END && !Object.values(p.completions).some(x => x.date === today) ? addDays(today, -1) : today)
export function xpSeries(p: Progress, today: Day): { day: Day; real: number; plan: number }[] {
  const byDay = new Map<Day, number>()
  for (const t of p.ledger) byDay.set(t.day, (byDay.get(t.day) ?? 0) + t.xp)
  const end = today > SEASON_END ? SEASON_END : today, out = []
  let real = 0
  for (let d = SEASON_START; d <= end; d = addDays(d, 1)) { real += byDay.get(d) ?? 0; out.push({ day: d, real, plan: plannedXp(d) }) }
  return out
}
/** Tempo medido pela app (aulas e revisões) ou registado por ti (práticas). Nunca estimado. */
export function minutes(p: Progress) {
  const lessons = Object.values(p.completions).reduce((s, x) => s + x.minutes, 0)
  const reviews = p.reviewSessions.reduce((s, x) => s + x.minutes, 0)
  const practice = Object.values(p.practices).flatMap(x => x.sessions).reduce((s, x) => s + x.minutes, 0)
  return { lessons, reviews, practice, total: lessons + reviews + practice }
}
export function categoryStats(p: Progress) {
  return CATEGORIES.map(c => {
    const done = Object.values(p.completions).filter(x => x.category === c.id && x.date >= SEASON_START), at = p.attempts.filter(a => a.category === c.id)
    const obj = at.filter(a => a.correct !== null)
    return {
      ...c, lessons: done.length, minutes: done.reduce((s, x) => s + x.minutes, 0),
      answers: at.length, recall: at.length ? at.reduce((s, a) => s + [0, .5, 1, 1][a.grade], 0) / at.length : null,
      objective: obj.length ? obj.filter(a => a.correct).length / obj.length : null, objectiveCount: obj.length,
    }
  })
}
export const MIN_SAMPLE = 5
/** Só tira conclusões com amostra suficiente. */
export function strengths(p: Progress): { strong: CategoryId[]; weak: CategoryId[] } {
  const s = categoryStats(p).filter(c => c.answers >= MIN_SAMPLE)
  return {
    strong: s.filter(c => c.recall! >= .8).sort((a, b) => b.recall! - a.recall!).map(c => c.id),
    weak: s.filter(c => c.recall! < .65).sort((a, b) => a.recall! - b.recall!).map(c => c.id),
  }
}
export function monthly(p: Progress) {
  return MONTHS.map((m, i) => {
    const key = `${SEASON}-${String(i + 1).padStart(2, '0')}`
    return { key, name: m.name, lessons: Object.values(p.completions).filter(x => monthKey(x.date) === key).length, days: daysInMonth(key), xp: p.ledger.filter(t => t.day.startsWith(key)).reduce((s, t) => s + t.xp, 0), assessment: (p.assessments[key] ?? []).reduce<number | null>((b, t) => Math.max(b ?? 0, t.score / t.total), null) }
  })
}
export function activityByDay(p: Progress): Map<Day, { minutes: number; lessons: number }> {
  const m = new Map<Day, { minutes: number; lessons: number }>()
  const add = (d: Day, min: number, l = 0) => { const x = m.get(d) ?? { minutes: 0, lessons: 0 }; m.set(d, { minutes: x.minutes + min, lessons: x.lessons + l }) }
  Object.values(p.completions).forEach(x => add(x.day, x.minutes, 1))
  p.reviewSessions.forEach(x => add(x.day, x.minutes))
  Object.values(p.practices).forEach(x => x.sessions.forEach(s => add(s.day, s.minutes)))
  return m
}
export const seasonLessons = (p: Progress) => Object.values(p.completions).filter(x => x.date >= SEASON_START && x.date <= SEASON_END).length
export const seasonPct = (p: Progress) => seasonLessons(p) / SEASON_DAYS
export const currentMonth = (day: Day) => monthOf(day)
