import { useMemo, useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { CATEGORIES } from '../core/config.ts'
import { formatDay } from '../core/time.ts'
import { TREES, NODES } from '../data/skills.ts'
import type { CategoryId, Lesson, Note } from '../core/types.ts'
import { drafts, go, notify, progress, useApp, useDraft, useOnce } from '../app.ts'
import { Icon } from './icons.tsx'
import { Cat, Confirm, Empty, Prose, Tabs, Top } from './kit.tsx'

export const KINDS: Record<Note['kind'], string> = { nota: 'Nota', ideia: 'Ideia', conceito: 'Conceito', exemplo: 'Exemplo meu', reflexao: 'Reflexão' }
let kept = { tab: 'tudo' as 'tudo' | 'notas' | 'aulas' | 'favoritas', q: '', cat: '' as CategoryId | '' }

export function Journal() {
  const { p, c } = useApp(), [s, set] = useState(kept)
  const upd = (x: Partial<typeof kept>) => set(kept = { ...s, ...x })
  const items = useMemo(() => {
    const notes = s.tab === 'aulas' || s.tab === 'favoritas' ? [] : p.notes.filter(n => (!s.cat || n.category === s.cat) && P.matches(s.q, n.title, n.body, KINDS[n.kind])).map(n => ({ day: n.day, el: <a class="entry" key={n.id} href={`#/note/${n.id}`}><small>{KINDS[n.kind]}, {formatDay(n.day, { day: 'numeric', month: 'short' })}</small><b>{n.title}</b><p>{n.body.replace(/^## /gm, '').slice(0, 160)}</p></a> }))
    const lessons = s.tab === 'notas' ? [] : (s.tab === 'favoritas' ? p.favorites : Object.keys(p.completions)).map(id => c.lessons[id]).filter(l => l && (!s.cat || l.category === s.cat) && P.matches(s.q, l.title, l.concept, l.explanation, l.example, l.application)).map(l => ({ day: p.completions[l.id]?.day ?? l.date, el: <a class="entry lesson-entry" key={l.id} style={{ '--q': `var(--c-${l.category})` }} href={`#/lesson/${l.id}`}><small><Cat id={l.category} /></small><b>{l.title}</b><p>{l.concept}</p></a> }))
    return [...notes, ...lessons].sort((a, b) => b.day.localeCompare(a.day))
  }, [p, c, s])
  const [n, more] = useState(40)
  return <main><h1 class="page">Journal</h1>
    <label class="search"><Icon name="search" size={20} /><input type="search" placeholder="Pesquisar aulas e notas" aria-label="Pesquisar aulas e notas" value={s.q} onInput={e => upd({ q: e.currentTarget.value })} /></label>
    <Tabs label="Mostrar" value={s.tab} onChange={tab => upd({ tab })} items={[['tudo', 'Tudo'], ['notas', 'Notas'], ['aulas', 'Aulas'], ['favoritas', 'Favoritas']]} />
    <div class="filter" role="group" aria-label="Categoria">{CATEGORIES.map(k => <button key={k.id} aria-pressed={s.cat === k.id} onClick={() => upd({ cat: s.cat === k.id ? '' : k.id })}><i style={{ background: `var(--c-${k.id})` }} />{k.name}</button>)}</div>
    {items.length ? <div class="entries">{items.slice(0, n).map(x => x.el)}{items.length > n && <button class="btn quiet" onClick={() => more(n + 40)}>Mostrar mais</button>}</div>
      : s.q || s.cat ? <Empty title="Nada encontrado"><p>Experimenta menos palavras ou outra categoria.</p></Empty> : <Empty title={s.tab === 'favoritas' ? 'Ainda sem favoritas' : 'A tua biblioteca começa aqui'}><p>{s.tab === 'favoritas' ? 'Toca na estrela de uma aula para a guardar aqui.' : 'As aulas que concluíres e as notas que escreveres ficam pesquisáveis neste ecrã.'}</p></Empty>}
    <button class="fab" onClick={() => go('note/new')} aria-label="Nova nota"><Icon name="plus" /></button>
  </main>
}
export type NoteForm = Partial<Note> & { title: string; body: string; kind: Note['kind'] }
export const noteDraft = (lessonId = '') => `nota-new/${lessonId}`
export const blankNote = (l?: Lesson, lessonId = l?.id): NoteForm => ({ kind: 'nota', title: '', body: '', lessonId, category: l?.category })
export function NoteEditor({ arg }: { arg: string }) {
  const { p, c } = useApp(), isNew = arg.startsWith('new'), old = p.notes.find(n => n.id === arg)
  const [edit, setEdit] = useState(() => isNew || !!drafts.get(`nota-${arg}`)), [ask, setAsk] = useState(false)
  if (!isNew && !old) return <main><Top title="Nota" to="journal" /><Empty title="Esta nota foi apagada" /></main>
  if (edit) return <NoteEdit old={old} lessonId={isNew ? arg.slice(4) : undefined} onEnd={() => setEdit(false)} />
  const linked = old!.lessonId ? c.lessons[old!.lessonId] : undefined
  return <main><Top title={KINDS[old!.kind]} to="journal"><button class="round" aria-label="Editar" onClick={() => old!.month ? go(`reflect/${old!.month}`) : setEdit(true)}><Icon name="edit" /></button><button class="round" aria-label="Apagar" onClick={() => setAsk(true)}><Icon name="trash" /></button></Top>
    <h1 class="lesson-title">{old!.title}</h1><p class="note">{formatDay(old!.day)}</p><div class="prose"><Prose text={old!.body} /></div>{linked && <p class="note">Da aula <a href={`#/lesson/${linked.id}`}>{linked.title}</a></p>}{old!.skillId && NODES[old!.skillId] && <p class="note">Competência: <a href={`#/tree/${NODES[old!.skillId].tree}/${old!.skillId}`}>{NODES[old!.skillId].name}</a></p>}
    {ask && <Confirm title="Apagar esta nota?" text="Não é possível desfazer." action="Apagar nota" onClose={() => setAsk(false)} onYes={() => { void progress(x => P.deleteNote(x, old!.id)); go('journal') }} />}</main>
}
/** Montado de novo em cada edição, para partir sempre do que está gravado. */
function NoteEdit({ old, lessonId, onEnd }: { old?: Note; lessonId?: string; onEnd: () => void }) {
  const { c } = useApp(), isNew = !old, key = old ? `nota-${old.id}` : noteDraft(lessonId), once = useOnce()
  const draft = useDraft<NoteForm>(key, old ?? blankNote(lessonId ? c.lessons[lessonId] : undefined, lessonId)), n = draft.v, set = draft.set
  const linked = n.lessonId ? c.lessons[n.lessonId] : undefined
  const save = () => once(async () => { if (await progress((x, t) => P.saveNote(x, { ...n, title: n.title.trim() || n.body.trim().split('\n')[0].slice(0, 60), body: n.body.trim() }, t))) { drafts.set(key, undefined); notify('Nota guardada'); if (isNew) location.replace(lessonId ? `#/lesson/${lessonId}` : '#/journal'); else onEnd() } })
  return <main><Top title={isNew ? 'Nova nota' : 'Editar nota'} to="journal" />{linked && <p class="note">Ligada a {linked.title}</p>}
    <div class="filter" role="group" aria-label="Tipo">{(['nota', 'ideia', 'conceito', 'exemplo'] as const).map(k => <button key={k} aria-pressed={n.kind === k} onClick={() => set({ ...n, kind: k })}>{KINDS[k]}</button>)}</div>
    <label class="field"><span>Título</span><input value={n.title} onInput={e => set({ ...n, title: e.currentTarget.value })} /></label>
    <label class="field"><span>Texto</span><textarea rows={9} value={n.body} onInput={e => set({ ...n, body: e.currentTarget.value })} /></label>
    <label class="field"><span>Categoria</span><select value={n.category ?? ''} onChange={e => set({ ...n, category: (e.currentTarget.value || undefined) as CategoryId })}><option value="">Sem categoria</option>{CATEGORIES.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
    <label class="field"><span>Competência</span><select value={n.skillId ?? ''} onChange={e => set({ ...n, skillId: e.currentTarget.value || undefined })}><option value="">Nenhuma</option>{TREES.map(t => <optgroup key={t.id} label={t.name}>{t.nodes.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</optgroup>)}</select></label>
    <button class="btn" disabled={!n.body.trim()} onClick={save}>Guardar nota</button>{draft.kept && <button class="btn quiet" onClick={() => { draft.clear(); if (!isNew) onEnd() }}>{isNew ? 'Descartar rascunho' : 'Descartar alterações'}</button>}</main>
}
