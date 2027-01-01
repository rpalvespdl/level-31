/**
 * Motor de progressão. Tudo aqui são funções puras sobre `Progress`:
 * recebem o estado e o instante, devolvem um estado novo. Sem DOM, sem armazenamento.
 */
import { ASSESSMENT, BACKUP_DAYS, INTERVALS, PRACTICE, RANKS, RETAINED_BOX, REVIEW_CAP, SEASON, SEASON_START, XP, XP_PER_LEVEL, weekEnd, weekStart } from './config.ts'
import { addDays, dayOf, diffDays, monthKey, monthOf, type Day } from './time.ts'
import type { Attempt, Card, Content, DayMode, Grade, Lesson, Note, Progress, Question, XpTx } from './types.ts'
import { MAJORS, missionByKey, MISSIONS } from '../data/missions.ts'
import { NODES, TREES, type SkillNode } from '../data/skills.ts'

export const DATA_VERSION = 1

export function newProgress(now: Date): Progress {
  const day = dayOf(now)
  return {
    version: DATA_VERSION, rev: 0, season: SEASON, createdAt: now.toISOString(), firstDay: day, onboarded: false, name: '',
    settings: { theme: 'dark', shift: { on: false, anchor: SEASON_START, work: 4, off: 2 }, reminder: '20:30', about: '' },
    ledger: [], completions: {}, favorites: [], cards: {}, attempts: [], reviewSessions: [], practices: {},
    assessments: {}, challenges: {}, major: {}, skills: {}, achievements: {}, dayModes: {}, notes: [],
  }
}
const edit = (p: Progress, fn: (d: Progress) => void): Progress => { const d = structuredClone(p); fn(d); return d }

/* ---------- XP ---------- */

/** O identificador descreve o feito (não o clique), por isso repetir nunca dá XP outra vez. */
export function addXp(d: Progress, tx: XpTx): boolean {
  if (d.ledger.some(t => t.id === tx.id)) return false
  d.ledger.push(tx)
  return true
}
export const totalXp = (p: Progress) => p.ledger.reduce((s, t) => s + t.xp, 0)
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1
export const rankOf = (level: number) => RANKS.findLast(r => level >= r.from)!
export function levelInfo(xp: number) {
  const level = levelOf(xp), into = xp % XP_PER_LEVEL
  return { level, into, missing: XP_PER_LEVEL - into, pct: into / XP_PER_LEVEL, rank: rankOf(level), nextRank: RANKS.find(r => r.from > level) }
}

/* ---------- Aulas ---------- */

export type Answer = { q: string; grade: Grade; correct: boolean | null }

/** Uma aula conclui-se uma vez, a partir do seu dia, e só com todas as perguntas respondidas. */
export function canComplete(p: Progress, l: Lesson, today: Day): { ok: boolean; why?: string } {
  if (p.completions[l.id]) return { ok: false, why: 'Já concluíste esta aula.' }
  if (l.date > today) return { ok: false, why: 'Podes ler já. A conclusão abre no dia da aula.' }
  return { ok: true }
}
/** Quem começa antes da meia-noite e acaba pouco depois estudou no dia em que começou. */
export const SITTING = 3 * 36e5
export function studyDay(l: Lesson, now: Date, startedAt?: Date): Day {
  const since = startedAt ? now.getTime() - startedAt.getTime() : -1, day = startedAt && dayOf(startedAt)
  return day && since >= 0 && since < SITTING && day >= l.date ? day : dayOf(now)
}
/**
 * Entram na fila as perguntas falhadas ou sabidas em parte e uma das que soubeste. As outras contam para as
 * estatísticas e para a avaliação mensal: se entrassem todas, a fila crescia mais depressa do que se revê.
 */
export function completeLesson(p: Progress, l: Lesson, answers: Answer[], minutes: number, now: Date, startedAt?: Date): Progress {
  const day = studyDay(l, now, startedAt)
  if (!canComplete(p, l, day).ok) return p
  if (l.questions.some(q => !answers.find(a => a.q === q.id))) return p
  return edit(p, d => {
    d.completions[l.id] = { lessonId: l.id, date: l.date, at: now.toISOString(), day, minutes: clampMin(minutes), category: l.category, skills: l.skills, title: l.title }
    // A chave é a data: várias aulas para o mesmo dia não multiplicam XP. O prólogo não dá XP.
    if (l.date >= SEASON_START) addXp(d, { id: `lesson:${l.date}`, kind: 'lesson', xp: XP.lesson, at: now.toISOString(), day, label: l.title })
    let known = false
    for (const q of l.questions) {
      const a = answers.find(x => x.q === q.id)!, ok = effectiveGrade(a.grade, a.correct) >= 2
      gradeCard(d, cardId(l.id, q.id), l, a, day, 'lesson', !ok || !known)
      known ||= ok
    }
  })
}
const clampMin = (m: number) => Math.max(1, Math.min(240, Math.round(m)))
export const cardId = (lesson: string, q: string) => `${lesson}#${q}`

export function toggleFavorite(p: Progress, id: string) {
  return edit(p, d => { d.favorites = d.favorites.includes(id) ? d.favorites.filter(x => x !== id) : [...d.favorites, id] })
}

/* ---------- Revisão espaçada (Leitner) ---------- */

/** Um erro objetivo prevalece sempre sobre a autoavaliação. */
export const effectiveGrade = (grade: Grade, correct: boolean | null): Grade => correct === false ? 0 : grade
/** 0 volta ao início · 1 mantém · 2 sobe uma caixa · 3 sobe duas. Só fica "retido" quem passou pela espera de 21 dias. */
export function nextBox(box: number, grade: Grade): number {
  if (grade === 0) return 0
  const cap = box < RETAINED_BOX - 1 ? RETAINED_BOX - 1 : INTERVALS.length - 1
  return Math.min(cap, box + grade - 1)
}
function gradeCard(d: Progress, id: string, l: { id: string; category: Lesson['category'] }, a: Answer, day: Day, source: Attempt['source'], queue = true) {
  const g = effectiveGrade(a.grade, a.correct)
  d.attempts.push({ card: id, day, grade: g, correct: a.correct, source, category: l.category })
  if (!queue) return
  const prev: Card = d.cards[id] ?? { id, lessonId: l.id, box: 0, due: day, reps: 0, lapses: 0, last: day }
  const box = nextBox(prev.box, g)
  d.cards[id] = { ...prev, box, due: addDays(day, INTERVALS[box]), reps: prev.reps + 1, lapses: prev.lapses + (g === 0 ? 1 : 0), last: day }
}
export function reviewCard(p: Progress, id: string, lesson: Lesson, a: Answer, now: Date): Progress {
  const day = dayOf(now), c = p.cards[id]
  if (!c || c.due > day) return p // rever antes do tempo não altera o intervalo
  return edit(p, d => gradeCard(d, id, lesson, a, day, 'review'))
}
/** Soma ao registo do dia. Chamada a cada resposta, para que sair a meio não perca o tempo. */
export function addReviewTime(p: Progress, minutes: number, count: number, now: Date): Progress {
  const day = dayOf(now)
  return count ? edit(p, d => {
    const s = d.reviewSessions.at(-1)
    if (s?.day === day) { s.minutes += minutes; s.count += count } else d.reviewSessions.push({ day, minutes, count })
  }) : p
}
/** A que espera há mais tempo vem primeiro: assim nenhuma fica esquecida, mesmo quando o limite do dia não chega. */
export function dueCards(p: Progress, today: Day, content?: Content): Card[] {
  return Object.values(p.cards).filter(c => c.due <= today && (!content || findPrompt(content, c.id)))
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || a.id.localeCompare(b.id))
}
export type Prompt = { lesson: Lesson; question?: Question; flash?: { id: string; front: string; back: string } }
export function findPrompt(c: Content, id: string): Prompt | undefined {
  const i = id.lastIndexOf('#'), lesson = c.lessons[id.slice(0, i)], q = id.slice(i + 1)
  if (!lesson) return
  const question = lesson.questions.find(x => x.id === q), flash = lesson.flashcards.find(x => x.id === q)
  return question || flash ? { lesson, question, flash } : undefined
}

/* ---------- Modo do dia e plano ---------- */

export function modeOf(p: Progress, day: Day): DayMode {
  if (p.dayModes[day]) return p.dayModes[day]
  const s = p.settings.shift
  if (!s.on) return 'folga'
  const cycle = s.work + s.off, pos = ((diffDays(s.anchor, day) % cycle) + cycle) % cycle
  return pos < s.work ? 'trabalho' : 'folga'
}
export const setMode = (p: Progress, day: Day, mode: DayMode | null) => edit(p, d => { if (mode) d.dayModes[day] = mode; else delete d.dayModes[day] })
/** Quantas revisões sugerir hoje. O resto fica para depois, sem acumular dívida visível. */
export function reviewsToday(p: Progress, today: Day, content?: Content) {
  const done = p.attempts.filter(a => a.day === today && a.source === 'review').length
  return dueCards(p, today, content).slice(0, Math.max(0, REVIEW_CAP[modeOf(p, today)] - done))
}

/* ---------- Práticas semanais ---------- */

export const practiceRule = (key: string) => PRACTICE[key.slice(0, 2) as 'T2' | 'T3']
export const practiceMinutes = (p: Progress, key: string) => (p.practices[key]?.sessions ?? []).reduce((s, x) => s + x.minutes, 0)
export function logPractice(p: Progress, key: string, minutes: number, note: string, now: Date): Progress {
  const m = missionByKey(key), day = dayOf(now)
  if (!m || weekStart(m.week) > day) return p
  return edit(p, d => {
    const pr = d.practices[key] ??= { key, sessions: [] }
    pr.sessions.push({ at: now.toISOString(), day, minutes: clampMin(minutes), note: note.trim() })
  })
}
/** Corrige um engano. Depois de concluída, a prática já deu XP e fica como está. */
export function removeSession(p: Progress, key: string, index: number, at: string): Progress {
  const pr = p.practices[key]
  if (!pr || pr.doneAt || pr.sessions[index]?.at !== at) return p
  return edit(p, d => { d.practices[key].sessions.splice(index, 1); if (!d.practices[key].sessions.length) delete d.practices[key] })
}
export const EVIDENCE_MIN = 40
export function canFinishPractice(p: Progress, key: string): boolean {
  const pr = p.practices[key]
  return !!pr && !pr.doneAt && practiceMinutes(p, key) >= practiceRule(key).min && pr.sessions.reduce((s, x) => s + x.note.length, 0) >= EVIDENCE_MIN
}
export function finishPractice(p: Progress, key: string, now: Date): Progress {
  if (!canFinishPractice(p, key)) return p
  const day = dayOf(now), m = missionByKey(key)!
  return edit(p, d => {
    d.practices[key].doneAt = now.toISOString(); d.practices[key].doneDay = day
    addXp(d, { id: `practice:${SEASON}:${key}`, kind: 'practice', xp: XP.practice, at: now.toISOString(), day, label: m.title })
  })
}
export const isLate = (week: number, today: Day) => weekEnd(week) < today

/* ---------- Avaliação mensal ---------- */

export function assessmentPool(p: Progress, c: Content, month: string): { id: string; q: Question; lesson?: Lesson }[] {
  const own = Object.values(p.completions).filter(x => monthKey(x.date) === month && c.lessons[x.lessonId])
    .flatMap(x => c.lessons[x.lessonId].questions.map(q => ({ id: cardId(x.lessonId, q.id), q, lesson: c.lessons[x.lessonId] })))
  return [...(c.assessments[month] ?? []).map(q => ({ id: `assessment-${month}#${q.id}`, q })), ...own]
}
export type AssessmentStatus = { state: 'closed' | 'few' | 'open' | 'wait' | 'passed'; pool: number; best?: number }
export function assessmentStatus(p: Progress, c: Content, month: string, today: Day): AssessmentStatus {
  const tries = p.assessments[month] ?? [], pool = assessmentPool(p, c, month).length
  const best = tries.length ? Math.max(...tries.map(t => t.score / t.total)) : undefined
  // Passar dá o XP; dominar o tema pede mais. Por isso pode repetir-se até lá, sem XP extra.
  if (best !== undefined && best >= ASSESSMENT.strong) return { state: 'passed', pool, best }
  const opens = `${month}-${ASSESSMENT.opensOnDay}`
  if (today < opens) return { state: 'closed', pool, best }
  if (pool < ASSESSMENT.min) return { state: 'few', pool, best }
  if (tries.some(t => t.day === today)) return { state: 'wait', pool, best }
  return { state: 'open', pool, best }
}
/** Dá prioridade a perguntas objetivas e às que mais falhaste. */
export function pickAssessment(p: Progress, c: Content, month: string, rnd = Math.random) {
  return assessmentPool(p, c, month)
    .map(x => ({ x, w: (x.lesson ? 0 : 3) + (x.q.type === 'choice' ? 2 : 0) + Math.min(2, p.cards[x.id]?.lapses ?? 0) + rnd() }))
    .sort((a, b) => b.w - a.w).slice(0, ASSESSMENT.questions).map(e => e.x)
}
export const scoreOf = (a: Answer) => a.correct === null ? [0, 0.5, 1, 1][a.grade] : a.correct ? 1 : 0
export function submitAssessment(p: Progress, c: Content, month: string, answers: (Answer & { id: string })[], now: Date): Progress {
  const day = dayOf(now)
  if (assessmentStatus(p, c, month, day).state !== 'open' || new Set(answers.map(a => a.id)).size < ASSESSMENT.min) return p
  const score = answers.reduce((s, a) => s + scoreOf(a), 0), passed = score / answers.length >= ASSESSMENT.pass
  return edit(p, d => {
    (d.assessments[month] ??= []).push({ at: now.toISOString(), day, score, total: answers.length, passed })
    for (const a of answers) {
      const f = findPrompt(c, a.id)
      if (f) d.attempts.push({ card: a.id, day, grade: effectiveGrade(a.grade, a.correct), correct: a.correct, source: 'assessment', category: f.lesson.category })
      if (f && scoreOf(a) === 0) {
        const card = d.cards[a.id] ??= { id: a.id, lessonId: f.lesson.id, box: 0, due: day, reps: 1, lapses: 0, last: day }
        Object.assign(card, { box: 0, due: addDays(day, INTERVALS[0]), last: day, lapses: card.lapses + 1 })
      }
    }
    if (passed) addXp(d, { id: `assessment:${month}`, kind: 'assessment', xp: XP.assessment, at: now.toISOString(), day, label: 'Avaliação mensal' })
  })
}

/* ---------- Desafios ---------- */

export function completeChallenge(p: Progress, month: number, evidence: string, now: Date): Progress {
  const day = dayOf(now), key = `${SEASON}-${String(month).padStart(2, '0')}`
  if (p.challenges[key] || evidence.trim().length < EVIDENCE_MIN || day < `${key}-01`) return p
  return edit(p, d => { d.challenges[key] = { day, at: now.toISOString(), evidence: evidence.trim() } })
}
export function saveMajor(p: Progress, id: string, checks: boolean[], evidence: string): Progress {
  if (p.major[id]?.doneAt) return p
  return edit(p, d => { d.major[id] = { checks, evidence } })
}
export function canFinishMajor(p: Progress, id: string, today: Day) {
  const m = MAJORS.find(x => x.id === id)!, s = p.major[id]
  return !!s && !s.doneAt && today >= SEASON_START && m.criteria.every((_, i) => s.checks[i]) && s.evidence.trim().length >= EVIDENCE_MIN * 2
}
export function finishMajor(p: Progress, id: string, now: Date): Progress {
  const day = dayOf(now), m = MAJORS.find(x => x.id === id)!
  if (!canFinishMajor(p, id, day)) return p
  return edit(p, d => {
    Object.assign(d.major[id], { doneAt: now.toISOString(), doneDay: day })
    addXp(d, { id: `${m.kind}:${SEASON}:${id}`, kind: m.kind, xp: m.xp, at: now.toISOString(), day, label: m.name })
  })
}

/* ---------- Atividade, streaks, consistência ---------- */

export function activeDays(p: Progress): Set<Day> {
  const s = new Set<Day>()
  Object.values(p.completions).forEach(x => s.add(x.day))
  p.reviewSessions.forEach(x => s.add(x.day))
  p.attempts.forEach(x => s.add(x.day))
  Object.values(p.practices).forEach(x => x.sessions.forEach(y => s.add(y.day)))
  Object.values(p.challenges).forEach(x => s.add(x.day))
  Object.values(p.major).forEach(x => x.doneDay && s.add(x.doneDay))
  return s
}
/** Dias de descanso são neutros: não contam nem quebram. Hoje sem atividade ainda não quebra nada. */
export function streaks(p: Progress, today: Day): { current: number; best: number } {
  const act = activeDays(p), days = [...act].filter(d => d <= today).sort()
  if (!days.length) return { current: 0, best: 0 }
  let run = 0, best = 0
  for (let d = days[0]; d <= today; d = addDays(d, 1)) {
    if (act.has(d)) best = Math.max(best, ++run)
    else if (d !== today && p.dayModes[d] !== 'descanso') run = 0
  }
  return { current: run, best }
}
export function consistency(p: Progress, today: Day, window = 30): { active: number; days: number; pct: number } {
  // Os dias entre instalar e o começo da época não contam contra ninguém.
  const act = activeDays(p), start = [addDays(today, 1 - window), p.firstDay, today >= SEASON_START ? SEASON_START : p.firstDay].sort()[2]
  let active = 0, days = 0
  for (let d = start; d <= today; d = addDays(d, 1)) {
    if (act.has(d)) { active++; days++ } else if (d !== today && p.dayModes[d] !== 'descanso') days++
  }
  return { active, days, pct: days ? active / days : 0 }
}
/** Houve uma pausa de 5 ou mais dias, seguida de regresso? */
export function hadComeback(p: Progress): boolean {
  const days = [...activeDays(p)].sort()
  return days.some((d, i) => i > 0 && diffDays(days[i - 1], d) >= 6)
}
export function missedLessons(p: Progress, c: Content, today: Day): Lesson[] {
  return Object.values(c.lessons).filter(l => l.date < today && l.date >= SEASON_START && !p.completions[l.id]).sort((a, b) => b.date.localeCompare(a.date))
}
export const lessonOn = (c: Content, day: Day) => Object.values(c.lessons).find(l => l.date === day)

/** Há trabalho para proteger e já passou tempo a mais desde o último backup exportado? */
export function needsBackup(p: Progress, today: Day): boolean {
  const first = [...activeDays(p)].sort()[0]
  return !!first && addDays(p.settings.lastExport?.slice(0, 10) ?? first, BACKUP_DAYS) < today
}

/* ---------- Competências ---------- */

export type NodeState = 'locked' | 'available' | 'learning' | 'completed' | 'mastered'
export interface NodeInfo { state: NodeState; done: number; need: number; retained: number; cards: number }

/** Um passe por todos os nós; a conclusão de uns depende da de outros. */
export function skillMap(p: Progress): Record<string, NodeInfo> {
  const lessons = Object.values(p.completions), out: Record<string, NodeInfo> = {}
  const doneMissions = new Map<string, number>(), openMissions = new Set<string>()
  for (const m of MISSIONS) {
    const pr = p.practices[m.key]
    if (pr?.doneAt) doneMissions.set(m.skill, (doneMissions.get(m.skill) ?? 0) + 1)
    else if (pr?.sessions.length) openMissions.add(m.skill)
  }
  const cards = Object.values(p.cards)
  for (const n of Object.values(NODES)) {
    const linked = lessons.filter(x => n.month ? x.date >= SEASON_START && monthOf(x.date) === n.month : x.skills.includes(n.id))
    const ids = new Set(linked.map(x => x.lessonId)), mine = cards.filter(x => ids.has(x.lessonId) && x.reps > 0)
    const done = linked.length + (doneMissions.get(n.id) ?? 0)
    const retained = mine.filter(x => x.box >= RETAINED_BOX).length
    const touched = done > 0 || openMissions.has(n.id) || !!p.skills[n.id]?.started
    let state: NodeState = done >= n.need ? 'completed' : touched ? 'learning' : 'available'
    if (state === 'completed' && isMastered(p, n, retained, mine.length)) state = 'mastered'
    out[n.id] = { state, done, need: n.need, retained, cards: mine.length }
  }
  const ok = (id: string) => out[id].state === 'completed' || out[id].state === 'mastered'
  for (const n of Object.values(NODES)) if (out[n.id].state === 'available' && !n.requires.every(ok)) out[n.id].state = 'locked'
  return out
}
function isMastered(p: Progress, n: SkillNode, retained: number, cards: number) {
  if (n.month && !n.advanced) return (p.assessments[`${SEASON}-${String(n.month).padStart(2, '0')}`] ?? []).some(t => t.score / t.total >= ASSESSMENT.strong)
  if (n.month) return retained >= 8 && retained / cards >= 0.8
  return !!p.skills[n.id]?.demo
}
export const startSkill = (p: Progress, id: string, now: Date) => edit(p, d => { (d.skills[id] ??= {}).started ??= dayOf(now) })
export function demonstrateSkill(p: Progress, id: string, text: string, now: Date): Progress {
  if (NODES[id].month || skillMap(p)[id].state !== 'completed' || text.trim().length < EVIDENCE_MIN * 2) return p
  return edit(p, d => { (d.skills[id] ??= {}).demo = { day: dayOf(now), text: text.trim() } })
}
export function treeProgress(map: Record<string, NodeInfo>, treeId: string) {
  const nodes = TREES.find(t => t.id === treeId)!.nodes
  const completed = nodes.filter(n => ['completed', 'mastered'].includes(map[n.id].state)).length
  const mastered = nodes.filter(n => map[n.id].state === 'mastered').length
  return { completed, mastered, total: nodes.length, pct: completed / nodes.length }
}

/* ---------- Diário ---------- */

export function saveNote(p: Progress, n: Partial<Note> & { title: string; body: string; kind: Note['kind'] }, now: Date, id = crypto.randomUUID()): Progress {
  return edit(p, d => {
    const old = d.notes.find(x => x.id === n.id)
    if (old) Object.assign(old, n, { updatedAt: now.toISOString() })
    else d.notes.unshift({ ...n, id: n.id ?? id, createdAt: now.toISOString(), updatedAt: now.toISOString(), day: dayOf(now) })
  })
}
export const deleteNote = (p: Progress, id: string) => edit(p, d => { d.notes = d.notes.filter(n => n.id !== id) })
export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Todas as palavras têm de aparecer; ignora acentos e maiúsculas. */
export function matches(query: string, ...fields: (string | undefined)[]) {
  const hay = fold(fields.filter(Boolean).join(' '))
  return fold(query).split(/\s+/).filter(Boolean).every(w => hay.includes(w))
}
export const patch = (p: Progress, fn: (d: Progress) => void) => edit(p, fn)
