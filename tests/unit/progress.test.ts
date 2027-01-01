import { describe, expect, it } from 'vitest'
import * as P from '../../src/core/progress.ts'
import { ACHIEVEMENTS, achievementProgress, nextAchievement, unlockAchievements } from '../../src/core/achievements.ts'
import { plannedXp, planSoFar, strengths, minutes, xpSeries } from '../../src/core/analytics.ts'
import { INTERVALS, RANKS, RETAINED_BOX } from '../../src/core/config.ts'
import { MISSIONS, MAJORS } from '../../src/data/missions.ts'
import { NODES, TREES } from '../../src/data/skills.ts'
import { DETAILS } from '../../src/data/details.ts'
import { STARTER, PROLOGUE } from '../../src/data/starter.ts'
import { addDays, diffDays } from '../../src/core/time.ts'
import { at, content, doDays, finish, lesson, start } from './helpers.ts'

const LONG = 'Fiz o exercício completo, registei os resultados e percebi onde falhei e o que vou mudar na próxima vez que repetir.'

describe('XP e níveis', () => {
  it('começa no nível 1 com 0 XP', () => { expect(P.totalXp(start())).toBe(0); expect(P.levelInfo(0)).toMatchObject({ level: 1, into: 0, missing: 250 }) })
  it('sobe de nível a cada 250 XP', () => { expect([0, 249, 250, 499, 500, 7499, 7500].map(P.levelOf)).toEqual([1, 1, 2, 2, 3, 30, 31]) })
  it('os ranks são alcançáveis e o último chega no nível 31', () => {
    expect(plannedXp('2027-12-31')).toBe(8470)
    expect(P.levelOf(8470)).toBe(34)
    expect(RANKS.at(-1)!.from).toBe(31)
    expect(P.rankOf(1).name).toBe('Apprentice'); expect(P.rankOf(31).name).toBe('Polymath'); expect(P.rankOf(60).name).toBe('Polymath')
  })
  it('uma aula dá 10 XP uma única vez', () => {
    const l = lesson('2027-01-01'); let p = finish(start(), l)
    expect(P.totalXp(p)).toBe(10); p = finish(p, l); p = finish(p, l, '2027-01-05'); expect(P.totalXp(p)).toBe(10); expect(p.ledger).toHaveLength(1)
  })
  it('outra aula para o mesmo dia não duplica XP', () => {
    const p = finish(finish(start(), lesson('2027-01-01')), lesson('2027-01-01', { id: 'outra' }))
    expect(P.totalXp(p)).toBe(10)
  })
  it('recusa um registo com id repetido', () => {
    const p = start(), tx = { id: 'x', kind: 'lesson' as const, xp: 10, at: '', day: '2027-01-01', label: '' }
    expect(P.addXp(p, tx)).toBe(true); expect(P.addXp(p, { ...tx, xp: 99 })).toBe(false); expect(P.totalXp(p)).toBe(10)
  })
  it('não dá XP por passar o tempo nem por aulas futuras, incompletas ou do prólogo', () => {
    expect(P.totalXp(finish(start(), lesson('2027-01-02'), '2027-01-01'))).toBe(0)
    const l = lesson('2027-01-01'); expect(P.completeLesson(start(), l, [], 10, at('2027-01-01')).completions).toEqual({})
    const p = finish(start('2026-12-30'), PROLOGUE, '2026-12-30'); expect(Object.keys(p.completions)).toHaveLength(1); expect(P.totalXp(p)).toBe(0)
  })
  it('último dia do ano pode ser concluído já em 2028', () => { expect(P.totalXp(finish(start(), lesson('2027-12-31'), '2028-01-02'))).toBe(10) })
})

describe('práticas, avaliações e desafios', () => {
  it('a prática exige tempo e descrição, e só dá XP uma vez', () => {
    let p = P.logPractice(start(), 'T3:W01', 40, LONG, at('2027-01-02'))
    expect(P.canFinishPractice(p, 'T3:W01')).toBe(false)
    p = P.logPractice(p, 'T3:W01', 40, '', at('2027-01-03'))
    p = P.finishPractice(p, 'T3:W01', at('2027-01-03')); p = P.finishPractice(p, 'T3:W01', at('2027-01-04'))
    expect(P.totalXp(p)).toBe(30)
  })
  it('semanas futuras estão fechadas e as antigas podem ser recuperadas', () => {
    expect(P.logPractice(start(), 'T2:W05', 60, LONG, at('2027-01-02')).practices).toEqual({})
    const p = P.finishPractice(P.logPractice(start(), 'T2:W01', 60, LONG, at('2027-02-20')), 'T2:W01', at('2027-02-20')); expect(P.totalXp(p)).toBe(30)
  })
  it('uma sessão enganada pode ser apagada até a prática estar concluída', () => {
    let p = P.logPractice(P.logPractice(start(), 'T2:W01', 30, LONG, at('2027-01-02')), 'T2:W01', 30, '', at('2027-01-03')); const s = p.practices['T2:W01'].sessions
    expect(P.removeSession(p, 'T2:W01', 1, s[0].at)).toBe(p); expect(P.practiceMinutes(P.removeSession(p, 'T2:W01', 1, s[1].at), 'T2:W01')).toBe(30)
    expect(P.removeSession(P.removeSession(p, 'T2:W01', 1, s[1].at), 'T2:W01', 0, s[0].at).practices).toEqual({})
    p = P.finishPractice(p, 'T2:W01', at('2027-01-03')); expect(P.removeSession(p, 'T2:W01', 0, s[0].at)).toBe(p)
  })
  const month = () => { let p = start(); const ls = Array.from({ length: 8 }, (_, i) => lesson(addDays('2027-01-01', i))); ls.forEach(l => { p = finish(p, l) }); return { p, c: content(...ls) } }
  it('a avaliação abre no dia 25, pede matéria suficiente e permite repetir no dia seguinte', () => {
    const { p, c } = month()
    expect(P.assessmentStatus(p, c, '2027-01', '2027-01-24').state).toBe('closed')
    expect(P.assessmentStatus(p, c, '2027-01', '2027-01-25').state).toBe('open')
    expect(P.assessmentStatus(p, c, '2027-02', '2027-02-25').state).toBe('few')
    const pick = P.pickAssessment(p, c, '2027-01'), ans = (g: 0 | 2) => pick.map(x => ({ id: x.id, q: x.q.id, grade: g, correct: null }))
    let r = P.submitAssessment(p, c, '2027-01', ans(0), at('2027-01-25')); expect(P.totalXp(r)).toBe(80)
    expect(P.assessmentStatus(r, c, '2027-01', '2027-01-25').state).toBe('wait')
    r = P.submitAssessment(r, c, '2027-01', ans(2), at('2027-01-26')); expect(P.totalXp(r)).toBe(130)
    r = P.submitAssessment(r, c, '2027-01', ans(2), at('2027-01-27')); expect(P.totalXp(r)).toBe(130)
  })
  it('passar com menos de 80% deixa repetir até dominar, sem XP extra', () => {
    const { p, c } = month(), pick = P.pickAssessment(p, c, '2027-01'), ans = (bad: number) => pick.map((x, i) => ({ id: x.id, q: x.q.id, grade: (i < bad ? 0 : 2) as 0, correct: null }))
    let r = P.submitAssessment(p, c, '2027-01', ans(3), at('2027-01-25')); expect(P.totalXp(r)).toBe(130); expect(P.assessmentStatus(r, c, '2027-01', '2027-01-25').state).toBe('wait')
    expect(P.assessmentStatus(r, c, '2027-01', '2027-01-26').state).toBe('open'); expect(P.skillMap(r)['gk.m1'].state).toBe('completed')
    r = P.submitAssessment(r, c, '2027-01', ans(0), at('2027-01-26')); expect(P.totalXp(r)).toBe(130); expect(P.skillMap(r)['gk.m1'].state).toBe('mastered'); expect(P.assessmentStatus(r, c, '2027-01', '2027-01-27').state).toBe('passed')
  })
  it('os grandes desafios exigem todos os critérios e uma descrição', () => {
    let p = P.saveMajor(start(), 'negotiator', [true, true, true, false], LONG); expect(P.canFinishMajor(p, 'negotiator', '2027-04-30')).toBe(false)
    p = P.finishMajor(P.saveMajor(p, 'negotiator', [true, true, true, true], LONG), 'negotiator', at('2027-04-30')); expect(P.totalXp(p)).toBe(200)
    p = P.finishMajor(p, 'negotiator', at('2027-05-01')); expect(P.totalXp(p)).toBe(200)
    p = P.finishMajor(P.saveMajor(p, 'founder', MAJORS[3].criteria.map(() => true), LONG), 'founder', at('2027-12-31')); expect(P.totalXp(p)).toBe(700)
  })
})

describe('revisão espaçada', () => {
  it('move entre caixas de forma previsível', () => {
    expect([0, 1, 2, 3].map(g => P.nextBox(1, g as 0))).toEqual([0, 1, 2, 2]); expect(P.nextBox(0, 3)).toBe(2); expect(P.nextBox(2, 3)).toBe(4); expect(P.nextBox(6, 3)).toBe(INTERVALS.length - 1)
  })
  it('um erro objetivo vale mais do que a confiança', () => { expect(P.effectiveGrade(3, false)).toBe(0); expect(P.effectiveGrade(1, true)).toBe(1) })
  it('agenda, respeita a data e não deixa rever antes do tempo', () => {
    const l = lesson('2027-01-01'); let p = finish(start(), l); const id = P.cardId(l.id, 'recall')
    expect(p.cards[id]).toMatchObject({ box: 1, due: '2027-01-08' })
    expect(P.reviewCard(p, id, l, { q: 'recall', grade: 3, correct: null }, at('2027-01-02'))).toBe(p)
    p = P.reviewCard(p, id, l, { q: 'recall', grade: 0, correct: null }, at('2027-01-08')); expect(p.cards[id]).toMatchObject({ box: 0, due: '2027-01-10', lapses: 1 }); expect(P.totalXp(p)).toBe(10)
  })
  it('depois de uma ausência mostra só algumas revisões', () => {
    let p = start(); const ls = Array.from({ length: 30 }, (_, i) => lesson(addDays('2027-01-01', i))); ls.forEach(l => { p = finish(p, l) })
    p = P.patch(p, d => { d.settings.shift.on = true })
    expect(P.dueCards(p, '2027-04-01', content(...ls))).toHaveLength(30)
    expect(P.reviewsToday(P.setMode(p, '2027-04-01', 'trabalho'), '2027-04-01', content(...ls))).toHaveLength(8)
    expect(P.reviewsToday(P.setMode(p, '2027-04-01', 'folga'), '2027-04-01', content(...ls))).toHaveLength(16)
  })
  it('de cada aula entra uma pergunta sabida e todas as falhadas; as flashcards ficam na aula', () => {
    const q = (id: string) => ({ id, type: 'open' as const, prompt: id, answer: 'r' }), l = lesson('2027-01-01', { questions: ['a', 'b', 'c', 'd'].map(q), flashcards: [{ id: 'f', front: 'x', back: 'y' }] })
    const p = P.completeLesson(start(), l, [['a', 2], ['b', 3], ['c', 0], ['d', 1]].map(([q, grade]) => ({ q: q as string, grade: grade as 0, correct: null })), 10, at('2027-01-01'))
    expect(Object.keys(p.cards).map(k => k.split('#')[1]).sort()).toEqual(['a', 'c', 'd']); expect(p.attempts).toHaveLength(4)
  })
  it.each([['bom', .1, 0, 7], ['difícil', .2, .15, 14]])('a fila aguenta o ano: %s', (_, fail, skip, worst) => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const grade = () => { const r = rnd(); return (r < fail ? 0 : r < fail + .1 ? 1 : r < .8 ? 2 : 3) as 0 }
    const q = (id: string) => ({ id, type: 'open' as const, prompt: id, answer: 'r' })
    let p = P.patch(start(), d => { d.settings.shift = { on: true, anchor: '2027-01-02', work: 4, off: 2 } })
    let late = 0
    for (let i = 0; i < 365; i++) {
      const day = addDays('2027-01-01', i); if (rnd() < skip) continue
      const l = lesson(day, { questions: (i % 7 ? ['a', 'b'] : ['a', 'b', 'c', 'd']).map(q) })
      late = Math.max(late, ...P.dueCards(p, day).slice(P.reviewsToday(p, day).length).map(c => diffDays(c.due, day)))
      for (const c of P.reviewsToday(p, day)) p = P.reviewCard(p, c.id, lesson(c.lessonId.slice(2)), { q: '', grade: grade(), correct: null }, at(day))
      p = P.completeLesson(p, l, l.questions.map(x => ({ q: x.id, grade: grade(), correct: null })), 10, at(day))
      // Só as cartas importam aqui; limpar o resto mantém a simulação rápida.
      p = { ...p, attempts: p.attempts.filter(a => a.day === day), completions: {}, ledger: [] }
    }
    const old = Object.values(p.cards).filter(c => c.lessonId < 'l-2027-10-01')
    expect(late).toBeLessThanOrEqual(worst); expect(old.filter(c => c.box >= RETAINED_BOX).length / old.length).toBeGreaterThan(.75)
  })
  it('uma falha na avaliação entra nas revisões, mesmo que a pergunta não estivesse lá', () => {
    let p = start(); const ls = Array.from({ length: 6 }, (_, i) => lesson(addDays('2027-01-01', i))); ls.forEach(l => { p = finish(p, l) }); p = P.patch(p, d => { d.cards = {} })
    p = P.submitAssessment(p, content(...ls), '2027-01', ls.map(l => ({ id: P.cardId(l.id, 'recall'), q: 'recall', grade: 0 as const, correct: null })), at('2027-01-25'))
    expect(Object.values(p.cards)).toHaveLength(6); expect(Object.values(p.cards)[0]).toMatchObject({ box: 0, due: '2027-01-27' })
  })
})

describe('streaks, turnos e ausência', () => {
  it('conta dias seguidos e não quebra hoje', () => {
    const p = doDays(start(), '2027-01-01', 5)
    expect(P.streaks(p, '2027-01-05')).toEqual({ current: 5, best: 5 }); expect(P.streaks(p, '2027-01-06').current).toBe(5); expect(P.streaks(p, '2027-01-07')).toEqual({ current: 0, best: 5 })
  })
  it('uma aula começada antes da meia-noite conta para esse dia, mas não dias depois', () => {
    const l = lesson('2027-01-02'), a = l.questions.map(q => ({ q: q.id, grade: 2 as const, correct: null })), go = (end: Date, begin: Date) => P.completeLesson(start(), l, a, 10, end, begin).completions[l.id]?.day
    expect(go(at('2027-01-03', '01:05'), at('2027-01-03', '00:50'))).toBe('2027-01-02'); expect(go(at('2027-01-05'), at('2027-01-02'))).toBe('2027-01-05')
    expect(go(at('2027-01-02', '01:05'), at('2027-01-02', '00:50'))).toBe('2027-01-02')
  })
  it('a consistência conta desde o início da época e o backup é lembrado ao fim de duas semanas', () => {
    let p = finish(start('2026-12-30'), lesson('2027-01-01')); expect(P.consistency(p, '2027-01-01')).toMatchObject({ days: 1, pct: 1 })
    expect(P.needsBackup(start(), '2027-06-01')).toBe(false); expect(P.needsBackup(p, '2027-01-15')).toBe(false); expect(P.needsBackup(p, '2027-01-16')).toBe(true)
    p = P.patch(p, d => { d.settings.lastExport = '2027-01-16' }); expect(P.needsBackup(p, '2027-01-17')).toBe(false)
  })
  it('o descanso é neutro', () => {
    let p = P.setMode(P.setMode(doDays(start(), '2027-01-01', 3), '2027-01-04', 'descanso'), '2027-01-05', 'descanso'); p = finish(p, lesson('2027-01-06'))
    expect(P.streaks(p, '2027-01-06').current).toBe(4); expect(P.consistency(p, '2027-01-06')).toMatchObject({ active: 4, days: 4, pct: 1 })
  })
  it('atravessa mudanças de mês e de hora', () => { expect(P.streaks(doDays(start('2027-03-20'), '2027-03-20', 20), '2027-04-08').current).toBe(20) })
  it('depois de cinco dias parado mantém XP, permite recuperar e celebra o regresso', () => {
    let p = doDays(start(), '2027-01-01', 3); const c = content(...Array.from({ length: 12 }, (_, i) => lesson(addDays('2027-01-01', i))))
    expect(P.missedLessons(p, c, '2027-01-09')).toHaveLength(5); expect(P.totalXp(p)).toBe(30); expect(P.hadComeback(p)).toBe(false)
    p = finish(p, lesson('2027-01-04'), '2027-01-09'); expect(P.totalXp(p)).toBe(40); expect(P.hadComeback(p)).toBe(true); expect(P.streaks(p, '2027-01-09')).toEqual({ current: 1, best: 3 })
  })
  it('a rotação 4+2 funciona para a frente e para trás', () => {
    const p = P.patch(start(), d => { d.settings.shift = { on: true, anchor: '2027-01-03', work: 4, off: 2 } })
    expect(Array.from({ length: 8 }, (_, i) => P.modeOf(p, addDays('2027-01-01', i))[0]).join('')).toBe('ffttttff')
  })
})

describe('achievements', () => {
  it('desbloqueia uma vez e fica guardado', () => {
    const r = unlockAchievements(finish(start(), lesson('2027-01-01')), at('2027-01-01')); expect(r.fresh.map(a => a.id)).toEqual(['first-steps'])
    expect(unlockAchievements(r.progress, at('2027-01-02')).fresh).toEqual([])
  })
  it('10 e 100 aulas, todas as categorias', () => {
    const r = unlockAchievements(doDays(start(), '2027-01-01', 100), at('2027-04-10')); const ids = r.fresh.map(a => a.id)
    expect(ids).toEqual(expect.arrayContaining(['knowledge-seeker', 'centurion', 'curious-mind', 'steady'])); expect(ids).not.toContain('comeback')
  })
  it('o prólogo não conta', () => { expect(unlockAchievements(finish(start('2026-12-30'), PROLOGUE, '2026-12-30'), at('2026-12-30')).fresh).toEqual([]) })
  it('tem ids únicos, começa a zero e sugere o próximo', () => {
    expect(new Set(ACHIEVEMENTS.map(a => a.id)).size).toBe(ACHIEVEMENTS.length); expect(achievementProgress(start()).filter(x => x.reached)).toEqual([]); expect(nextAchievement(start(), '2027-01-01').a.id).toBe('first-steps')
  })
})

describe('competências', () => {
  it('missões e pré-requisitos apontam para nós que existem, sem ciclos', () => {
    for (const m of MISSIONS) expect(NODES[m.skill], m.skill).toBeTruthy()
    const depth = (id: string, seen: string[] = []): void => { expect(seen).not.toContain(id); expect(NODES[id], id).toBeTruthy(); NODES[id].requires.forEach(r => depth(r, [...seen, id])) }
    Object.keys(NODES).forEach(id => depth(id)); expect(TREES).toHaveLength(7)
    for (const l of STARTER) for (const s of l.skills) expect(NODES[s]).toBeTruthy()
  })
  it('quem segue o calendário nunca encontra uma missão bloqueada', () => {
    const weeks = (id: string) => MISSIONS.filter(m => m.skill === id).map(m => m.week)
    for (const n of Object.values(NODES).filter(n => !n.month)) for (const r of n.requires) expect(weeks(r)[NODES[r].need - 1], `${n.id} precisa de ${r}`).toBeLessThanOrEqual(weeks(n.id)[0])
  })
  it('todas as missões têm passos e critérios', () => { for (const m of MISSIONS) { expect(DETAILS[m.key]!.steps.length, m.key).toBeGreaterThanOrEqual(3); expect(DETAILS[m.key]!.done.length).toBeGreaterThanOrEqual(2) } })
  it('completar não é dominar; dominar exige prova', () => {
    let p = start()
    for (const w of ['01', '02']) p = P.finishPractice(P.logPractice(p, `T2:W${w}`, 60, LONG, at('2027-01-20')), `T2:W${w}`, at('2027-01-20'))
    expect(P.skillMap(p)['com.verbal'].state).toBe('completed'); expect(P.skillMap(p)['com.naoverbal'].state).toBe('available')
    expect(P.demonstrateSkill(p, 'com.verbal', 'curto', at('2027-01-21'))).toBe(p)
    p = P.demonstrateSkill(p, 'com.verbal', LONG, at('2027-01-21')); expect(P.skillMap(p)['com.verbal'].state).toBe('mastered')
    expect(P.demonstrateSkill(p, 'com.vendas', LONG, at('2027-01-21'))).toBe(p)
  })
  it('cultura geral nunca está bloqueada; as outras respeitam pré-requisitos', () => {
    const m = P.skillMap(start()); expect(TREES[0].nodes.every(n => m[n.id].state === 'available')).toBe(true); expect(m['com.vendas'].state).toBe('locked')
    expect(P.skillMap(P.startSkill(start(), 'com.vendas', at('2027-01-01')))['com.vendas'].state).toBe('learning')
  })
  it('8 aulas completam um tema; 80% na avaliação dominam-no', () => {
    let p = doDays(start(), '2027-01-01', 8); expect(P.skillMap(p)['gk.m1'].state).toBe('completed')
    p = P.patch(p, d => { d.assessments['2027-01'] = [{ at: '', day: '2027-01-28', score: 8, total: 10, passed: true }] }); expect(P.skillMap(p)['gk.m1'].state).toBe('mastered')
  })
})

describe('análise e diário', () => {
  it('não tira conclusões com poucos dados', () => {
    expect(strengths(finish(start(), lesson('2027-01-01')))).toEqual({ strong: [], weak: [] })
    expect(strengths(P.patch(start(), d => { d.attempts = Array(6).fill({ card: 'x', day: '2027-01-01', grade: 0, correct: false, source: 'review', category: 'ciencia' }) })).weak).toEqual(['ciencia'])
  })
  it('o tempo de revisão soma-se resposta a resposta, um registo por dia', () => {
    let p = start(); for (let i = 0; i < 5; i++) p = P.addReviewTime(p, .5, 1, at('2027-01-08')); p = P.addReviewTime(p, 1, 1, at('2027-01-09'))
    expect(p.reviewSessions).toEqual([{ day: '2027-01-08', minutes: 2.5, count: 5 }, { day: '2027-01-09', minutes: 1, count: 1 }])
  })
  it('ninguém começa o dia em atraso', () => { const p = finish(start(), lesson('2027-01-01')); expect(planSoFar(p, '2027-01-02')).toBe(10); expect(planSoFar(finish(p, lesson('2027-01-02')), '2027-01-02')).toBe(20) })
  it('soma só tempo medido e compara com o plano', () => {
    const p = doDays(start(), '2027-01-01', 3); expect(minutes(p).total).toBe(30); expect(xpSeries(p, '2027-01-07').at(-1)).toEqual({ day: '2027-01-07', real: 30, plan: 130 }); expect(xpSeries(p, '2026-12-31')).toEqual([])
  })
  it('pesquisa sem acentos e em qualquer ordem', () => { expect(P.matches('inflacao juro', 'O Juro e a Inflação')).toBe(true); expect(P.matches('inflação ouro', 'O Juro e a Inflação')).toBe(false) })
})
