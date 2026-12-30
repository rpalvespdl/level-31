/** Dados fictícios do modo de demonstração. Vivem numa base de dados separada e nunca tocam no progresso real. */
import type { Data } from './core/db.ts'
import * as P from './core/progress.ts'
import { unlockAchievements } from './core/achievements.ts'
import { STARTER } from './data/starter.ts'
import { MAJORS, missionsOfWeek } from './data/missions.ts'
import { perspectiveOf, themeOf } from './core/config.ts'
import { addDays, dayOfYear, weekday } from './core/time.ts'
import { fallbackQuestion, withStarter } from './core/content.ts'
import type { Grade, Lesson } from './core/types.ts'

export const DEMO_NOW = new Date('2027-05-14T19:10:00Z')
const TODAY = '2027-05-14', TEXT = 'Exemplo de demonstração: descrição do que foi feito, do resultado observado e do que mudaria na próxima vez.'

export function demoData(): Data {
  let seed = 31
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const at = (d: string) => new Date(`${d}T20:00:00Z`)
  const fake = (d: string): Lesson => ({ id: `demo-${d}`, date: d, title: `Aula de demonstração ${dayOfYear(d)}`, theme: themeOf(d), category: perspectiveOf(d), difficulty: 1, minutes: 10, objectives: [], concept: 'Conteúdo fictício para mostrar a app.', explanation: 'Esta aula existe só no modo de demonstração.', example: '', application: '', sources: [], skills: [], flashcards: [], questions: [fallbackQuestion('Conteúdo fictício.')], origin: 'manual' })
  let c = withStarter({ lessons: {}, assessments: {} }, STARTER)
  for (let d = '2027-01-15'; d <= TODAY; d = addDays(d, 1)) { const l = d === TODAY ? { ...STARTER[8], id: `demo-${d}`, date: d, theme: themeOf(d) } : fake(d); c.lessons[l.id] = l }
  let p = P.newProgress(at('2027-01-01'))
  p = { ...p, onboarded: true, name: 'Demo', settings: { ...p.settings, shift: { on: true, anchor: '2027-01-02', work: 4, off: 2 } } }
  for (let d = '2027-01-01'; d < TODAY; d = addDays(d, 1)) {
    const l = P.lessonOn(c, d)!, away = d >= '2027-03-10' && d <= '2027-03-17'
    if (!away && (rnd() < .84 || d >= '2027-05-04')) {
      const bad = l.category === 'economia' ? .45 : .12
      p = P.completeLesson(p, l, l.questions.map(q => { const ok = rnd() > bad; return { q: q.id, grade: (ok ? 2 + +(rnd() > .7) : 0) as Grade, correct: q.type === 'choice' ? ok : null } }), 7 + rnd() * 9, at(d))
      const due = P.reviewsToday(p, d, c).slice(0, 8)
      for (const x of due) p = P.reviewCard(p, x.id, c.lessons[x.lessonId], { q: '', grade: (rnd() > bad ? 2 : 0) as Grade, correct: null }, at(d))
      p = P.endReviewSession(p, due.length * .8, due.length, at(d))
    }
    const w = Math.min(52, Math.floor((dayOfYear(d) - 1) / 7) + 1)
    if (weekday(d) === 3 && !away) for (const m of missionsOfWeek(w)) if (rnd() < .78) { p = P.logPractice(p, m.key, 80 + rnd() * 60, TEXT, at(d)); if (d < '2027-05-08') p = P.finishPractice(p, m.key, at(d)) }
    if (/-(28)$/.test(d)) { const k = d.slice(0, 7), pick = P.pickAssessment(p, c, k, rnd); p = P.submitAssessment(p, c, k, pick.map(x => { const ok = rnd() > .15; return { id: x.id, q: x.q.id, grade: (ok ? 2 : 0) as Grade, correct: x.q.type === 'choice' ? ok : null } }), at(d)) }
    p = unlockAchievements(p, at(d)).progress
  }
  p = P.finishMajor(P.saveMajor(p, 'negotiator', MAJORS[0].criteria.map(() => true), TEXT), 'negotiator', at('2027-04-29'))
  for (const s of ['com.verbal', 'com.argumentacao']) p = P.demonstrateSkill(p, s, TEXT, at('2027-05-01'))
  p = P.saveNote(p, { kind: 'ideia', title: 'Nota de demonstração', body: 'As notas ficam ligadas às aulas e aparecem na pesquisa.', lessonId: 'l31-2027-01-04', category: 'economia' }, at('2027-01-04'))
  p = P.completeChallenge(p, 2, TEXT, at('2027-02-20'))
  return { progress: unlockAchievements(p, at('2027-05-13')).progress, content: c }
}
