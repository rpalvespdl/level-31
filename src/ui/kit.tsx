import type { ComponentChildren, VNode } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { categoryName } from '../core/config.ts'
import type { CategoryId, Grade, Question } from '../core/types.ts'
import type { Answer } from '../core/progress.ts'
import { back, useDraft } from '../app.ts'
import { Icon, type IconName } from './icons.tsx'

export const Bar = ({ value, label, tone = '' }: { value: number; label: string; tone?: string }) =>
  <div class={`bar ${tone}`} role="progressbar" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }} /></div>

export const Cat = ({ id }: { id: CategoryId }) => <span class="cat"><i style={{ background: `var(--c-${id})` }} />{categoryName(id)}</span>
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
export const hm = (m: number) => m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h${Math.round(m % 60) ? ` ${Math.round(m % 60)} min` : ''}`

export function Top({ title, children, to }: { title: string; children?: ComponentChildren; to?: string }) {
  return <header class="top"><button class="round" aria-label="Voltar" onClick={() => back(to)}><Icon name="back" /></button><h1>{title}</h1><div class="top-end">{children}</div></header>
}
export function Row({ href, icon, title, sub, end, children }: { href?: string; icon?: IconName | VNode; title: string; sub?: ComponentChildren; end?: ComponentChildren; children?: ComponentChildren }) {
  const body = <>{icon && <span class="row-icon">{typeof icon === 'string' ? <Icon name={icon} /> : icon}</span>}<span class="row-main"><b>{title}</b>{sub && <small>{sub}</small>}{children}</span>{end ?? (href && <Icon name="next" size={18} />)}</>
  return href ? <a class="row" href={`#/${href}`}>{body}</a> : <div class="row">{body}</div>
}
export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: [T, string][]; label: string }) {
  return <div class="tabs" role="group" aria-label={label}>{items.map(([v, n]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{n}</button>)}</div>
}
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} class="sheet" aria-label={title} onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current?.close() }}>
      <div class="sheet-in"><div class="sheet-top"><h2>{title}</h2><button class="round" aria-label="Fechar" onClick={() => ref.current?.close()}><Icon name="close" /></button></div>{children}</div>
    </dialog>
  )
}
/** Confirmação para tudo o que apaga ou substitui dados. */
export function Confirm({ title, text, action, onYes, onClose }: { title: string; text: string; action: string; onYes: () => void; onClose: () => void }) {
  return <Sheet title={title} onClose={onClose}><p>{text}</p><div class="stack"><button class="btn danger" onClick={() => { onYes(); onClose() }}>{action}</button><button class="btn quiet" onClick={onClose}>Cancelar</button></div></Sheet>
}

const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map((x, i) => i % 2 ? <strong key={i}>{x.slice(2, -2)}</strong> : x)
/** Texto de aulas: parágrafos, listas, subtítulos e negrito. Nunca interpreta HTML. */
export function Prose({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((b, i) => {
    if (/^#{2,}\s/.test(b)) { const [h, ...r] = b.split('\n'); return <div key={i}><h3>{h.replace(/^#+\s*/, '')}</h3>{r.length > 0 && <p>{inline(r.join('\n'))}</p>}</div> }
    const ls = b.split('\n')
    if (ls.every(l => /^\s*[-*•]\s+/.test(l))) return <ul key={i}>{ls.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ''))}</li>)}</ul>
    if (ls.every(l => /^\s*\d+[.)]\s+/.test(l))) return <ol key={i}>{ls.map((l, j) => <li key={j}>{inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>)}</ol>
    return <p key={i}>{ls.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l)}</span>)}</p>
  })}</>
}

const GRADES: [Grade, string][] = [[0, 'Não sabia'], [1, 'Sabia parcialmente'], [2, 'Sabia'], [3, 'Consigo explicar']]

/** Uma pergunta: tentar primeiro, ver a resposta depois, e só então avaliar a confiança. */
/** Se a explicação fala em "a terceira", mudar a ordem tornava-a errada. */
const ORDERED = /primeir[ao]|segund[ao]|terceir[ao]|quart[ao]|últim[ao]|anterior|acima|todas as|nenhuma d/i
function order(q: Question, shuffle?: boolean): number[] {
  const o = q.options!.map((_, i) => i)
  if (!shuffle || ORDERED.test([q.explanation, ...q.options!].join(' '))) return o
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
  return o
}
/** `shuffle`: nas revisões, para não se decorar a posição da resposta. */
export function Ask({ q, id, shuffle, onDone, last }: { q: Question; id: string; shuffle?: boolean; onDone: (a: Answer) => void; last?: string }) {
  const [picked, pick] = useState<number | null>(null), [open, reveal] = useState(false), draft = useDraft(`resposta-${id}`, '')
  const done = (a: Answer) => { draft.clear(); onDone(a) }
  const [seq] = useState(() => q.type === 'choice' ? order(q, shuffle) : [])
  const answered = useRef<HTMLDivElement>(null)
  useEffect(() => { if (picked !== null || open) answered.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [picked, open])
  const right = q.type === 'choice' && picked === q.answer, shown = q.type === 'choice' ? picked !== null : open
  return (
    <div class="ask">
      <h2 class="ask-q">{q.prompt}</h2>
      {q.type === 'choice'
        ? <div class="options">{seq.map(i => <button key={i} disabled={picked !== null} class={picked === null ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'} onClick={() => pick(i)}><span>{q.options![i]}</span>{picked !== null && (i === q.answer ? <Icon name="check" size={20} /> : i === picked && <Icon name="close" size={20} />)}</button>)}</div>
        : <><label class="field"><span>A tua resposta, escrita ou em voz alta</span><textarea rows={4} value={draft.v} readOnly={open} onInput={e => draft.set(e.currentTarget.value)} /></label>{!open && <button class="btn" onClick={() => reveal(true)}>Comparar com a resposta</button>}</>}
      {shown && <div class="feedback" ref={answered} aria-live="polite">
        {q.type === 'choice' ? <b>{right ? 'Certo.' : 'Ainda não. Esta volta em breve.'}</b> : <><b>Resposta-modelo</b><p>{q.answer}</p></>}
        {q.explanation && <p>{q.explanation}</p>}
        {q.type === 'choice' && !right
          ? <button class="btn" onClick={() => done({ q: q.id, grade: 0, correct: false })}>{last ?? 'Continuar'}</button>
          : <fieldset class="grades"><legend>{right ? 'Com que confiança?' : 'Como te saíste, com honestidade?'}</legend>{GRADES.filter(([g]) => !(right && g === 0)).map(([g, n]) => <button key={g} onClick={() => done({ q: q.id, grade: g, correct: right ? true : null })}>{right && g === 1 ? 'Adivinhei em parte' : n}</button>)}</fieldset>}
      </div>}
    </div>
  )
}
/** Cronómetro que só conta com o ecrã visível e pára após 3 minutos sem interação. */
export function useTimer(startAt = 0) {
  const s = useRef(startAt)
  useEffect(() => {
    let last = Date.now()
    const touch = () => { last = Date.now() }
    const t = setInterval(() => { if (!document.hidden && Date.now() - last < 180e3) s.current++ }, 1000)
    const ev = ['pointerdown', 'scroll', 'keydown'] as const
    ev.forEach(e => addEventListener(e, touch, { passive: true }))
    return () => { clearInterval(t); ev.forEach(e => removeEventListener(e, touch)) }
  }, [])
  return s
}
export const Empty = ({ title, children }: { title: string; children?: ComponentChildren }) => <div class="empty"><h2>{title}</h2>{children}</div>
