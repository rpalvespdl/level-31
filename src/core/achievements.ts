import { CATEGORIES, RETAINED_BOX, SEASON_START } from './config.ts'
import { hadComeback, skillMap, streaks, totalXp, levelOf, activeDays } from './progress.ts'
import { TREES } from '../data/skills.ts'
import { dayOf } from './time.ts'
import type { Progress } from './types.ts'

export type Rarity = 'bronze' | 'silver' | 'gold' | 'legendary'
export interface Achievement { id: string; name: string; desc: string; rarity: Rarity; measure: (p: Progress, ctx: Ctx) => [number, number]; base?: number }
interface Ctx { lessons: number; skills: ReturnType<typeof skillMap>; best: number }

const flag = (b: unknown): [number, number] => [b ? 1 : 0, 1]
const passed = (p: Progress) => Object.values(p.assessments).filter(t => t.some(x => x.passed)).length
const practices = (p: Progress) => Object.values(p.practices).filter(x => x.doneAt).length
const mastered = (c: Ctx) => Object.values(c.skills).filter(s => s.state === 'mastered').length

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', name: 'First Steps', rarity: 'bronze', desc: 'Conclui a primeira aula da época.', measure: (_, c) => [c.lessons, 1] },
  { id: 'own-words', name: 'Own Words', rarity: 'bronze', desc: 'Escreve a primeira nota no diário.', measure: p => [p.notes.length, 1] },
  { id: 'hands-on', name: 'Hands On', rarity: 'bronze', desc: 'Conclui a primeira prática semanal.', measure: p => [practices(p), 1] },
  { id: 'knowledge-seeker', name: 'Knowledge Seeker', rarity: 'bronze', desc: 'Conclui 10 aulas.', measure: (_, c) => [c.lessons, 10] },
  { id: 'comeback', name: 'The Comeback', rarity: 'bronze', desc: 'Regressa depois de cinco ou mais dias parado. Voltar é a parte difícil.', measure: p => flag(hadComeback(p)) },
  { id: 'steady', name: 'Steady Rhythm', rarity: 'bronze', desc: 'Chega a uma sequência de 7 dias. Os dias de descanso não a quebram.', measure: (_, c) => [c.best, 7] },
  { id: 'curious-mind', name: 'The Curious Mind', rarity: 'silver', desc: 'Conclui aulas em todas as categorias.', measure: p => [new Set(Object.values(p.completions).filter(x => x.date >= SEASON_START).map(x => x.category)).size, CATEGORIES.length] },
  { id: 'scholar', name: 'Scholar', rarity: 'silver', desc: 'Passa a primeira avaliação mensal.', measure: p => [passed(p), 1] },
  { id: 'recall', name: 'Total Recall', rarity: 'silver', desc: 'Responde a 100 revisões.', measure: p => [p.attempts.filter(a => a.source === 'review').length, 100] },
  { id: 'long-memory', name: 'Long Memory', rarity: 'silver', desc: 'Retém 25 perguntas durante três semanas ou mais.', measure: p => [Object.values(p.cards).filter(c => c.box >= RETAINED_BOX).length, 25] },
  { id: 'journal', name: 'Field Notes', rarity: 'silver', desc: 'Guarda 30 notas no diário.', measure: p => [p.notes.length, 30] },
  { id: 'field-work', name: 'Field Work', rarity: 'silver', desc: 'Conclui 6 desafios práticos mensais.', measure: p => [Object.keys(p.challenges).length, 6] },
  { id: 'first-mastery', name: 'Proof of Skill', rarity: 'silver', desc: 'Domina a primeira competência, com prova.', measure: (_, c) => [mastered(c), 1] },
  { id: 'centurion', name: 'Centurion', rarity: 'gold', desc: 'Conclui 100 aulas.', measure: (_, c) => [c.lessons, 100] },
  { id: 'negotiator', name: 'The Negotiator', rarity: 'gold', desc: 'Conclui o desafio do primeiro quadrimestre.', measure: p => flag(p.major.negotiator?.doneAt) },
  { id: 'engineer', name: 'The Engineer', rarity: 'gold', desc: 'Conclui o desafio do segundo quadrimestre.', measure: p => flag(p.major.engineer?.doneAt) },
  { id: 'polyglotte', name: 'Le Polyglotte', rarity: 'gold', desc: 'Conversa 15 minutos em francês.', measure: p => flag(p.major.polyglotte?.doneAt) },
  { id: 'craftsman', name: 'Craftsman', rarity: 'gold', desc: 'Conclui 50 práticas semanais.', measure: p => [practices(p), 50] },
  { id: 'reflective', name: 'The Reflective', rarity: 'gold', desc: 'Escreve a reflexão de 10 meses.', measure: p => [new Set(p.notes.filter(n => n.kind === 'reflexao' && n.month).map(n => n.month)).size, 10] },
  { id: 'founder', name: 'The Founder', rarity: 'legendary', desc: 'Publica o projeto anual e testa o interesse comercial.', measure: p => flag(p.major.founder?.doneAt) },
  { id: 'polymath', name: 'The Polymath', rarity: 'legendary', desc: 'Domina pelo menos uma competência em cinco árvores diferentes.', measure: (_, c) => [TREES.filter(t => t.nodes.some(n => c.skills[n.id].state === 'mastered')).length, 5] },
  { id: 'level-31', name: 'Level 31', rarity: 'legendary', desc: 'Chega ao nível 31.', base: 1, measure: p => [levelOf(totalXp(p)), 31] },
  { id: 'year-of-growth', name: 'Year of Growth', rarity: 'legendary', desc: 'Conclui 300 aulas e está ativo em 200 dias da época.', measure: (p, c) => [Math.floor(Math.min(c.lessons / 300, activeDays(p).size / 200) * 100), 100] },
]

export function achievementProgress(p: Progress, today = p.firstDay) {
  const ctx: Ctx = { lessons: Object.values(p.completions).filter(x => x.date >= SEASON_START).length, skills: skillMap(p), best: streaks(p, today).best }
  return ACHIEVEMENTS.map(a => {
    const [cur, max] = a.measure(p, ctx)
    return { a, cur: Math.min(cur, max), max, unlocked: p.achievements[a.id], reached: cur >= max }
  })
}
/** Regista os feitos alcançados. Uma vez ganho, um achievement nunca se perde. */
export function unlockAchievements(p: Progress, now: Date): { progress: Progress; fresh: Achievement[] } {
  const day = dayOf(now), hit = achievementProgress(p, day).filter(x => x.reached && !x.unlocked)
  if (!hit.length) return { progress: p, fresh: [] }
  const d = structuredClone(p)
  for (const h of hit) d.achievements[h.a.id] = { day, at: now.toISOString() }
  return { progress: d, fresh: hit.map(h => h.a) }
}
/** O mais próximo de desbloquear, sem sugerir marcos a que ainda falta quase tudo. */
export function nextAchievement(p: Progress, today: string) {
  // O nível começa em 1, por isso desconta-se o ponto de partida.
  const part = (x: { a: Achievement; cur: number; max: number }) => (x.cur - (x.a.base ?? 0)) / (x.max - (x.a.base ?? 0))
  return achievementProgress(p, today).filter(x => !x.unlocked && x.a.id !== 'comeback').sort((a, b) => part(b) - part(a) || a.max - b.max)[0]
}
