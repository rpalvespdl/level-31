import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { applyImport, parseContent, planImport, toDay, withStarter } from '../../src/core/content.ts'
import { buildPrompt } from '../../src/core/prompt.ts'
import { checksum, knowledgeMarkdown, ledgerCsv, makeBackup, migrate, readBackup, reminderIcs, reopen, validateProgress } from '../../src/core/backup.ts'
import { Store, KEEP_DAILY, KEEP_OTHER } from '../../src/core/db.ts'
import { STARTER } from '../../src/data/starter.ts'
import { totalXp } from '../../src/core/progress.ts'
import { perspectiveOf } from '../../src/core/config.ts'
import { at, content, finish, lesson, start } from './helpers.ts'

const D = '2027-02-01'
const one = (over = {}) => ({ id: 'l31-x', date: D, title: 'T', category: 'psicologia', explanation: 'E', concept: 'C', questions: [{ type: 'choice', prompt: 'P', options: ['a', 'b'], answer: 1 }], ...over })
const env = (...lessons: unknown[]) => JSON.stringify({ format: 'level31-content', version: 1, lessons })

describe('importação', () => {
  it('lê JSON dentro de uma resposta do ChatGPT', () => {
    const r = parseContent('Aqui tens:\n```json\n' + env(one()) + '\n```\nBons estudos!', D); expect(r.errors).toEqual([]); expect(r.lessons[0]).toMatchObject({ id: 'l31-x', category: 'psicologia', questions: [{ id: 'q1', answer: 1 }] })
  })
  it('aceita o exemplo do próprio prompt', () => {
    const p = buildPrompt('2027-01-15', 1), json = p.slice(p.indexOf('\n{\n') + 1, p.indexOf('\n}\n') + 2), r = parseContent(json, D); expect(r.errors).toEqual([]); expect(r.lessons[0].date).toBe('2027-01-15')
  })
  it.each([
    ['json cortado', '{"format":"level31-content","lessons":[{"title":"x"', /JSON/], ['sem título', env(one({ title: '' })), /title/], ['data impossível', env(one({ date: '2027-02-30' })), /data válida/],
    ['fora da época', env(one({ date: '2026-02-01' })), /2027/], ['índice errado', env(one({ questions: [{ type: 'choice', prompt: 'P', options: ['a', 'b'], answer: 2 }] })), /índice/],
    ['versão futura', '{"format":"level31-content","version":9,"lessons":[{}]}', /Versão 9/], ['formato errado', '{"format":"outro","lessons":[{}]}', /format/], ['backup', '{"format":"level31-backup"}', /backup/], ['vazio', '  ', /nada/],
    ['duas aulas no mesmo dia', env(one(), one({ id: 'y' })), /duas aulas/], ['id repetido', env(one(), one({ date: '2027-02-02' })), /mais de uma vez/], ['tipos errados', env(null, 3, 'x'), /objeto/],
  ])('recusa %s', (_, raw, msg) => { expect(parseContent(raw, D).errors.map(e => e.where + e.message).join()).toMatch(msg) })
  it('lê Markdown com secções em português, várias aulas e respostas', () => {
    const md = `# Um\nData: 2027-02-03\nCategoria: História\n\n## Conceito principal\nIdeia\n\n## Explicação intuitiva\nTexto **forte**\n\n## Exemplo concreto\nEx\n\n## Pergunta\nPorquê?\n\n## Resposta\nPorque sim\n\n## Fontes\n- Livro A\n\n---\n\n# Dois\n**Explicação**\nOutro`
    const r = parseContent(md, D); expect(r.errors).toEqual([]); expect(r.lessons).toHaveLength(2)
    expect(r.lessons[0]).toMatchObject({ title: 'Um', date: '2027-02-03', category: 'historia', concept: 'Ideia', example: 'Ex', sources: [{ title: 'Livro A' }], questions: [{ prompt: 'Porquê?', answer: 'Porque sim' }] })
    expect(r.lessons[1]).toMatchObject({ title: 'Dois', date: '2027-02-04', explanation: 'Outro' })
  })
  it.each([['1 de fevereiro de 2027', '2027-02-01'], ['segunda-feira, 1 fev 2027', '2027-02-01'], ['01/02/2027', '2027-02-01'], ['3 de março', '2027-03-03'], ['2027-02-01', '2027-02-01'], ['ontem', 'ontem'], ['31/02/2027', '2027-02-31']])('entende a data %s', (a, b) => { expect(toDay(a)).toBe(b) })
  it('aceita cabeçalhos com emojis, títulos em ## e código com #', () => {
    const emoji = parseContent('## 🧠 Dia 32\n\n**📅 Data:** 1 de fevereiro de 2027\n**🏷️ Categoria:** Ciência\n**Tempo estimado:** 12 minutos\n\n### 💡 Conceito\nC\n\n### Explicação\nE\n\n### Pergunta\nQ?\n\n### Resposta\nR', '2027-05-01')
    expect(emoji.errors).toEqual([]); expect(emoji.lessons).toHaveLength(1)
    expect(emoji.lessons[0]).toMatchObject({ title: 'Dia 32', date: D, category: 'ciencia', minutes: 12, concept: 'C', explanation: 'E', questions: [{ prompt: 'Q?', answer: 'R' }] })
    const plain = parseContent('O esquecimento\nData: 01/02/2027\n\n## Conceito\nC\n\n## Explicação\nE', '2027-05-01'); expect(plain.lessons[0]).toMatchObject({ title: 'O esquecimento', date: D, concept: 'C', explanation: 'E' })
    const code = parseContent('# Git\n\n## Explicação\nCorre:\n\n```bash\n# instala\nnpm i\n```\n\nFim.', D); expect(code.lessons).toHaveLength(1); expect(code.lessons[0].explanation).toContain('\n# instala\nnpm i')
  })
  it('texto simples vira aula com uma pergunta de recordação', () => { const r = parseContent('Título\n\nCorpo do texto', D); expect(r.lessons[0]).toMatchObject({ title: 'Título', date: D, explanation: 'Corpo do texto', questions: [{ id: 'recall' }] }) })
  it('ignora endereços perigosos nas fontes', () => { expect(parseContent(env(one({ sources: [{ title: 'x', url: 'javascript:alert(1)' }] })), D).lessons[0].sources[0].url).toBeUndefined() })
  it('importar duas vezes não duplica nada', () => {
    const p = start(), r = parseContent(env(one()), D); let c = applyImport(content(), planImport(r, content(), p), [], true)
    const again = planImport(r, c, p); expect(again[0].action).toBe('same'); c = applyImport(c, again, [], true); expect(Object.keys(c.lessons)).toHaveLength(1)
  })
  it('substitui aulas por concluir, nunca as concluídas', () => {
    const old = lesson(D), r = parseContent(env(one()), D); expect(planImport(r, content(old), start())[0].action).toBe('replace')
    expect(Object.keys(applyImport(content(old), planImport(r, content(old), start()), [], false).lessons)).toEqual([old.id])
    expect(Object.keys(applyImport(content(old), planImport(r, content(old), start()), [], true).lessons)).toEqual(['l31-x'])
    const p = finish(start(), old), plan = planImport(r, content(old), p); expect(plan[0].action).toBe('done'); expect(Object.keys(applyImport(content(old), plan, [], true).lessons)).toEqual([old.id])
  })
  it('as aulas iniciais não ocupam dias já importados', () => { const mine = lesson('2027-01-01', { id: 'minha' }), c = withStarter(content(mine), STARTER); expect(c.lessons.minha).toBeTruthy(); expect(c.lessons['l31-2027-01-01']).toBeUndefined(); expect(STARTER.length).toBeGreaterThanOrEqual(15) })
  it('uma atualização acrescenta e corrige aulas da app, mas não toca nas concluídas nem nas importadas', () => {
    const v1 = lesson('2027-01-20', { origin: 'starter' }), v2 = { ...v1, title: 'Corrigida' }, extra = lesson('2027-01-21', { origin: 'starter' })
    expect(withStarter(content(v1), [v2, extra]).lessons).toMatchObject({ [v1.id]: { title: 'Corrigida' }, [extra.id]: {} })
    expect(withStarter(content(v1), [v2], { [v1.id]: {} }).lessons[v1.id].title).toBe(v1.title)
    const same = content(v1); expect(withStarter(same, [v1])).toBe(same)
  })
  it('as aulas que vêm com a app são coerentes', () => {
    const real = STARTER.filter(l => l.date >= '2027'); expect(new Set(real.map(l => l.date)).size).toBe(real.length)
    for (const l of real) { expect(l.id).toBe(`l31-${l.date}`); expect(l.questions.length).toBeGreaterThanOrEqual(2); expect(l.questions.some(q => q.type === 'choice')).toBe(true); expect(l.concept && l.example && l.application).toBeTruthy(); expect(l.category).toBe(perspectiveOf(l.date)) }
  })
  it('importa avaliações', () => { const r = parseContent(JSON.stringify({ format: 'level31-content', version: 1, assessments: [{ month: '2027-01', questions: [{ type: 'open', prompt: 'P', answer: 'R' }] }] }), D); expect(r.errors).toEqual([]); expect(r.assessments[0].questions).toHaveLength(1) })
  it('aguenta 365 aulas', () => { const t = performance.now(), days = Array.from({ length: 365 }, (_, i) => one({ id: `d${i}`, date: undefined, day: i + 1 })); expect(parseContent(env(...days), D).lessons).toHaveLength(365); expect(performance.now() - t).toBeLessThan(1000) })
})

describe('backup', () => {
  const l = lesson('2027-01-01'), p = finish(start(), l), c = content(l), now = at('2027-01-02')
  it('ida e volta sem perdas', () => { const b = readBackup(makeBackup(p, c, now)); expect(b.progress).toEqual(p); expect(b.content).toEqual(c) })
  it('recusa ficheiros cortados, alterados ou de outro tipo', () => {
    const s = makeBackup(p, c, now); expect(() => readBackup(s.slice(0, -40))).toThrow(/incompleto/); expect(() => readBackup(s.replace('"xp": 10', '"xp": 500'))).toThrow(/alterado/); expect(() => readBackup('{}')).toThrow(/não é um backup/)
  })
  it('recusa XP duplicado e versões futuras', () => {
    expect(() => validateProgress({ ...p, ledger: [...p.ledger, ...p.ledger] })).toThrow(/duplicados/); expect(() => validateProgress({ ...p, version: 99 })).toThrow(/mais recente/)
  })
  it('reabrir dados antigos junta as aulas que a app já traz e respeita as concluídas', () => {
    const v1 = { ...l, origin: 'starter' as const }, extra = lesson('2027-02-01', { origin: 'starter' }), d = reopen({ progress: p, content: content(v1) }, [{ ...v1, title: 'Nova' }, extra])
    expect(d.content.lessons[extra.id]).toBeTruthy(); expect(d.content.lessons[v1.id].title).toBe(v1.title); expect(d.progress).toEqual(p)
    expect(() => reopen({ progress: { ...p, version: 99 }, content: c }, [])).toThrow(/mais recente/)
  })
  it('migra passo a passo', () => { expect(migrate({ version: 1, a: 1 }, 3, { 1: x => ({ ...x, b: 2 }), 2: x => ({ ...x, c: 3 }) })).toEqual({ version: 3, a: 1, b: 2, c: 3 }); expect(() => migrate({ version: 1 }, 2, {})).toThrow() })
  it('exporta CSV, Markdown e calendário', () => {
    expect(ledgerCsv(p).split('\n')).toHaveLength(2); expect(knowledgeMarkdown(p, c)).toContain('Aula 1'); expect(reminderIcs('20:30', now)).toContain('TZID=Atlantic/Azores:20270101T203000'); expect(checksum('a')).not.toBe(checksum('b'))
  })
})

describe('persistência', () => {
  const init = () => ({ progress: start(), content: content() })
  it('mantém o progresso depois de fechar e reabrir', async () => {
    let s = await Store.open('t1'); await s.update(init(), d => d); await s.update(init(), d => ({ ...d, progress: finish(d.progress, lesson('2027-01-01')) })); s.close()
    s = await Store.open('t1'); expect(totalXp((await s.load())!.progress)).toBe(10); s.close()
  })
  it('dois separadores não se apagam nem duplicam XP', async () => {
    const a = await Store.open('t2'), b = await Store.open('t2'); await a.update(init(), d => d)
    const go = (day: string) => (d: ReturnType<typeof init>) => ({ ...d, progress: finish(d.progress, lesson(day)) })
    await Promise.all([a.update(init(), go('2027-01-01')), b.update(init(), go('2027-01-02')), b.update(init(), go('2027-01-01'))])
    expect(totalXp((await a.load())!.progress)).toBe(20); a.close(); b.close()
  })
  it('um erro a meio não altera nada', async () => {
    const s = await Store.open('t3'); await s.update(init(), d => d); await expect(s.update(init(), () => { throw new Error('x') })).rejects.toThrow('x'); expect((await s.load())!.progress.ledger).toEqual([]); s.close()
  })
  it('guarda cópias automáticas e limita o número', async () => {
    const s = await Store.open('t4'); await s.update(init(), d => d)
    for (let i = 1; i <= 12; i++) await s.update(init(), d => d, { day: `2027-01-${String(i).padStart(2, '0')}`, at: `2027-01-${String(i).padStart(2, '0')}T12:00:00Z`, reason: 'diário' })
    const l = await s.snapshots(); expect(l).toHaveLength(KEEP_DAILY); expect(l[0].day).toBe('2027-01-12')
    for (let i = 10; i < 20; i++) await s.update(init(), d => d, { day: '2027-01-12', at: `2027-01-12T13:${i}:00Z`, reason: 'antes de importar' })
    const m = await s.snapshots(); expect(m.filter(x => x.reason === 'diário')).toHaveLength(KEEP_DAILY); expect(m.filter(x => x.reason !== 'diário')).toHaveLength(KEEP_OTHER); s.close()
  })
})
