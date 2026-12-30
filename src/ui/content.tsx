import { useEffect, useState } from 'preact/hooks'
import { applyImport, parseContent, planImport, type ImportItem, type Parsed } from '../core/content.ts'
import { buildAssessmentPrompt, buildPrompt } from '../core/prompt.ts'
import { CATEGORIES, SEASON, SEASON_START, perspectiveOf } from '../core/config.ts'
import { addDays, formatDay, isDay, monthKey, type Day } from '../core/time.ts'
import type { CategoryId } from '../core/types.ts'
import { act, copy, go, notify, useApp, useDraft } from '../app.ts'
import { Icon } from './icons.tsx'
import { Tabs, Top, plural } from './kit.tsx'
import { nextFreeDay } from './quests.tsx'

const LABEL: Record<ImportItem['action'], string> = { new: 'Nova', same: 'Já existe', replace: 'Substitui', done: 'Já concluída, fica como está' }

export function ContentScreen({ arg }: { arg: string }) {
  const { p, c, today } = useApp(), [tab0, day0] = arg.split('/')
  const free = isDay(day0) ? day0 : nextFreeDay(new Set(Object.values(c.lessons).map(l => l.date)), today)
  const [tab, setTab] = useState<'colar' | 'prompt' | 'manual'>(tab0 === 'prompt' ? 'prompt' : 'colar')
  return <main><Top title="Conteúdo" to="profile" /><Tabs label="Secção" value={tab} onChange={setTab} items={[['colar', 'Importar'], ['prompt', 'Prompt'], ['manual', 'Escrever']]} />
    {tab === 'colar' ? <Importer free={free} shared={tab0 === 'shared'} /> : tab === 'prompt' ? <PromptMaker free={free} /> : <Manual free={free} />}
    {tab === 'colar' && <p class="note">{Object.values(c.lessons).filter(l => l.date >= SEASON_START).length} aulas guardadas, {Object.keys(p.completions).length} concluídas.</p>}</main>
}
function Importer({ free, shared }: { free: Day; shared: boolean }) {
  const { p, c } = useApp(), draft = useDraft('importar', ''), text = draft.v, setText = draft.set, [parsed, setParsed] = useState<Parsed | null>(null), [replace, setReplace] = useState(true)
  const read = (t: string) => { setText(t.length > 200_000 ? '' : t); setParsed(parseContent(t, free)) }
  useEffect(() => { if (shared && 'caches' in window) void caches.open('l31-shared').then(async k => { const r = await k.match('./shared'); if (r) { await k.delete('./shared'); read(await r.text()) } }).catch(() => notify('Não consegui ler o que partilhaste. Cola o texto aqui.')) }, [])
  const paste = async () => { try { read(await navigator.clipboard.readText()) } catch { notify('Toca na caixa de texto e escolhe Colar.') } }
  const items = parsed ? planImport(parsed, c, p) : [], will = items.filter(i => i.action === 'new' || (i.action === 'replace' && replace)).length, ok = parsed && !parsed.errors.length && (will > 0 || parsed.assessments.length > 0)
  const run = async () => {
    if (await act(d => ({ ...d, content: applyImport(d.content, planImport(parsed!, d.content, d.progress), parsed!.assessments, replace) }), { snapshot: 'antes de importar' })) {
      notify(will ? `${plural(will, 'aula importada', 'aulas importadas')}` : 'Avaliação importada')
      const one = will === 1 ? items.find(i => i.action === 'new' || i.action === 'replace') : null
      draft.clear()
      if (one) location.replace(`#/lesson/${one.lesson.id}`); else setParsed(null)
    }
  }
  if (parsed) return <>
    {parsed.errors.length > 0 && <div class="alert" role="alert"><b>Não importei nada. {plural(parsed.errors.length, 'problema', 'problemas')} por corrigir:</b><ul>{parsed.errors.slice(0, 8).map((e, i) => <li key={i}>{e.where}: {e.message}</li>)}</ul><button class="btn quiet" onClick={() => copy(`O JSON que geraste tem estes problemas. Corrige-os e devolve o JSON completo:\n${parsed.errors.map(e => `- ${e.where}: ${e.message}`).join('\n')}`, 'Pedido de correção copiado')}><Icon name="copy" size={20} />Copiar pedido de correção</button></div>}
    {parsed.warnings.length > 0 && <details class="warn"><summary>{plural(parsed.warnings.length, 'aviso', 'avisos')}</summary><ul>{parsed.warnings.slice(0, 20).map((e, i) => <li key={i}>{e.where}: {e.message}</li>)}</ul></details>}
    {items.length > 0 && <><h2>{plural(items.length, 'aula', 'aulas')}</h2><div class="list">{items.slice(0, 60).map(i => <div class="row" key={i.lesson.id}><span class="row-main"><b>{i.lesson.title}</b><small>{formatDay(i.lesson.date, { day: 'numeric', month: 'long' })}. {LABEL[i.action]}{i.action === 'replace' && `: ${i.replaces}`}</small></span></div>)}{items.length > 60 && <p class="note">E mais {items.length - 60}.</p>}</div></>}
    {parsed.assessments.map(a => <p key={a.month}><b>Avaliação de {formatDay(`${a.month}-01`, { month: 'long' })}</b>, {a.questions.length} perguntas</p>)}
    {items.some(i => i.action === 'replace') && <label class="switch"><input type="checkbox" checked={replace} onChange={e => setReplace(e.currentTarget.checked)} /><span>Substituir aulas que ainda não concluí</span></label>}
    <div class="stack">{!parsed.errors.length && <button class="btn" disabled={!ok} onClick={run}>{ok ? 'Importar' : 'Nada novo para importar'}</button>}<button class="btn quiet" onClick={() => setParsed(null)}>Voltar ao texto</button></div></>
  return <><p class="lead">Cola a resposta do ChatGPT tal como veio. Aceita JSON, Markdown ou texto.</p>
    <label class="field"><span>Texto da aula</span><textarea rows={8} value={text} onInput={e => setText(e.currentTarget.value)} spellcheck={false} /></label>
    <div class="stack">{text.trim() ? <button class="btn" onClick={() => read(text)}>Verificar</button> : <button class="btn" onClick={paste}><Icon name="copy" size={20} />Colar</button>}
      <label class="btn quiet"><Icon name="upload" size={20} />Escolher ficheiro<input type="file" class="sr" accept=".json,.md,.txt,application/json,text/markdown,text/plain" onChange={async e => { const f = e.currentTarget.files?.[0]; if (f) read(await f.text()) }} /></label>{text.trim() && <button class="btn quiet" onClick={draft.clear}>Limpar</button>}</div>
    <p class="note">Com a app instalada no Android, também podes usar Partilhar no ChatGPT e escolher Level 31.</p></>
}
function PromptMaker({ free }: { free: Day }) {
  const { p, c } = useApp(), [from, setFrom] = useState(free), [n, setN] = useState(7), [kind, setKind] = useState<'aulas' | 'avaliacao'>('aulas')
  const count = isDay(from) ? Math.min(n, Math.max(1, 366 - Math.round((Date.parse(from) - Date.parse(SEASON_START)) / 864e5 + 1))) : 1
  const lessons = Object.values(c.lessons).filter(l => l.date >= SEASON_START).sort((a, b) => a.date.localeCompare(b.date))
  const text = !isDay(from) ? '' : kind === 'aulas' ? buildPrompt(from, count, lessons.filter(l => l.date < from).slice(-20).map(l => l.title), p.settings.about) : buildAssessmentPrompt(monthKey(from), lessons.filter(l => l.date.startsWith(monthKey(from))).map(l => l.title))
  return <><p class="lead">Copia, cola no ChatGPT e importa a resposta aqui.</p>
    <Tabs label="Tipo de prompt" value={kind} onChange={setKind} items={[['aulas', 'Aulas'], ['avaliacao', 'Avaliação mensal']]} />
    <label class="field"><span>{kind === 'aulas' ? 'A partir de' : 'Um dia do mês a avaliar'}</span><input type="date" min={SEASON_START} max={`${SEASON}-12-31`} value={from} onInput={e => setFrom(e.currentTarget.value)} /></label>
    {kind === 'aulas' && <div class="times wide" role="group" aria-label="Quantas aulas">{[1, 3, 7, 14].map(x => <button key={x} aria-pressed={x === n} onClick={() => setN(x)}>{x}<span> {x === 1 ? 'aula' : 'aulas'}</span></button>)}</div>}
    {n > 7 && kind === 'aulas' && <p class="note">Com 14 aulas, a resposta pode vir cortada. Se acontecer, pede 7 de cada vez.</p>}
    <button class="btn" disabled={!text} onClick={() => copy(text, 'Prompt copiado')}><Icon name="copy" size={20} />Copiar prompt</button>
    <details><summary>Ver o prompt</summary><pre>{text}</pre></details>{!p.settings.about && <p class="note">Em <a href="#/settings">Definições</a> podes dizer quem és e o que já sabes, para as aulas virem ao teu nível.</p>}</>
}
const FIELDS = [['title', 'Título', 0], ['concept', 'Conceito principal', 2], ['explanation', 'Explicação', 7], ['example', 'Exemplo', 3], ['application', 'Aplicação no mundo real', 3], ['question', 'Pergunta', 2], ['answer', 'Resposta', 2]] as const
function Manual({ free }: { free: Day }) {
  const { p, c } = useApp(), [date, setDate] = useState(free), [cat, setCat] = useState<CategoryId>(perspectiveOf(free)), draft = useDraft<Record<string, string>>('aula', {}), v = draft.v, set = draft.set
  const save = async () => {
    const r = parseContent(JSON.stringify([{ ...v, date, category: cat, questions: v.question?.trim() ? [{ type: 'open', prompt: v.question, answer: v.answer }] : [] }]), date)
    if (r.errors.length) return notify(r.errors[0].message)
    const l = { ...r.lessons[0], origin: 'manual' as const }, plan = planImport({ ...r, lessons: [l] }, c, p)
    if (plan[0].action === 'done') return notify('Já concluíste a aula desse dia. Escolhe outra data.')
    if (plan[0].action === 'replace' && Object.values(c.lessons).find(x => x.date === date)?.origin !== 'starter') return notify('Já tens uma aula tua nesse dia. Escolhe outra data.')
    if (await act(d => ({ ...d, content: applyImport(d.content, plan, [], true) }), { snapshot: 'antes de escrever aula' })) { draft.clear(); go(`lesson/${l.id}`) }
  }
  return <><label class="field"><span>Dia</span><input type="date" min={SEASON_START} max={`${SEASON}-12-31`} value={date} onInput={e => { const d = e.currentTarget.value; setDate(d); if (isDay(d)) setCat(perspectiveOf(d)) }} /></label>
    <label class="field"><span>Categoria</span><select value={cat} onChange={e => setCat(e.currentTarget.value as CategoryId)}>{CATEGORIES.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
    {FIELDS.map(([k, n, rows]) => <label class="field" key={k}><span>{n}</span>{rows ? <textarea rows={rows} value={v[k] ?? ''} onInput={e => set({ ...v, [k]: e.currentTarget.value })} /> : <input value={v[k] ?? ''} onInput={e => set({ ...v, [k]: e.currentTarget.value })} />}</label>)}
    <button class="btn" disabled={!v.title?.trim() || !v.explanation?.trim()} onClick={save}>Guardar aula</button></>
}
export const tomorrow = (d: Day) => addDays(d, 1)
