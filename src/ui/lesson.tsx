import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { SEASON_START, XP } from '../core/config.ts'
import { diffDays, formatDay } from '../core/time.ts'
import { NODES, TREES } from '../data/skills.ts'
import type { Lesson } from '../core/types.ts'
import { go, progress, useApp } from '../app.ts'
import { Icon } from './icons.tsx'
import { Ask, Cat, Empty, Prose, Top, plural, useTimer } from './kit.tsx'

interface Draft { answers: P.Answer[]; seconds: number; step: number }
const key = (id: string) => `l31-draft-${id}`
const load = (id: string): Draft => { try { return JSON.parse(localStorage.getItem(key(id)) ?? '') } catch { return { answers: [], seconds: 0, step: 0 } } }
const save = (id: string, d: Draft | null) => { try { if (d) localStorage.setItem(key(id), JSON.stringify(d)); else localStorage.removeItem(key(id)) } catch { /* o rascunho é só conforto */ } }

export function LessonScreen({ id }: { id: string }) {
  const { c } = useApp(), l = c.lessons[id]
  if (!l) return <main><Top title="Aula" /><Empty title="Esta aula já não existe"><p>Pode ter sido substituída por uma importação.</p><a class="btn" href="#/calendar">Abrir o calendário</a></Empty></main>
  return <Reader l={l} key={l.id} />
}
function Reader({ l }: { l: Lesson }) {
  const { p, today } = useApp()
  const draft = useMemo(() => load(l.id), []), done = p.completions[l.id], can = P.canComplete(p, l, today)
  const [step, setStep] = useState(done ? 0 : draft.step), [answers, setAnswers] = useState(draft.answers), [finished, finish] = useState(false)
  const secs = useTimer(draft.seconds), busy = useRef(false)
  useEffect(() => {
    if (done || finished) return
    const t = setInterval(() => save(l.id, { answers, seconds: secs.current, step }), 4000)
    save(l.id, { answers, seconds: secs.current, step })
    return () => clearInterval(t)
  }, [answers, step, done, finished])
  useEffect(() => scrollTo(0, 0), [step, finished])

  const answer = async (a: P.Answer) => {
    if (busy.current) return
    const all = [...answers.filter(x => x.q !== a.q), a]; setAnswers(all)
    if (step < l.questions.length) return setStep(step + 1)
    busy.current = true
    if (await progress((x, t) => P.completeLesson(x, l, all, secs.current / 60, t))) { save(l.id, null); finish(true) }
    busy.current = false
  }
  if (finished) return <Finished l={l} answers={answers} />
  const fav = p.favorites.includes(l.id), q = step > 0 ? l.questions[Math.min(step, l.questions.length) - 1] : null
  if (q) return (
    <main class="focus"><header class="top"><button class="round" aria-label="Voltar ao texto" onClick={() => setStep(0)}><Icon name="back" /></button><h1>Pergunta {step} de {l.questions.length}</h1></header>
      <Ask key={q.id} q={q} onDone={answer} last={step === l.questions.length ? 'Concluir a aula' : undefined} />
    </main>)
  return (
    <main class="lesson" style={{ '--q': `var(--c-${l.category})` }}>
      <header class="top"><button class="round" aria-label="Voltar" onClick={() => history.length > 1 ? history.back() : go('today')}><Icon name="back" /></button><h1 class="top-soft">{l.date < SEASON_START ? 'Prólogo' : `Dia ${diffDays(SEASON_START, l.date) + 1}, ${formatDay(l.date, { day: 'numeric', month: 'long' })}`}</h1>
        <button class={`round ${fav ? 'fav' : ''}`} aria-pressed={fav} aria-label="Favorita" onClick={() => progress(x => P.toggleFavorite(x, l.id))}><Icon name="star" fill={fav} /></button></header>
      <article>
        <p class="quest-meta"><Cat id={l.category} /><span><Icon name="clock" size={17} />{l.minutes} min</span></p>
        <h1 class="lesson-title">{l.title}</h1>
        {l.concept && <p class="concept">{l.concept}</p>}
        <div class="prose"><Prose text={l.explanation} />
          {l.example && <><h2>Um exemplo</h2><Prose text={l.example} /></>}
          {l.application && <><h2>No mundo real</h2><Prose text={l.application} /></>}
        </div>
        {l.extra && <details><summary>Para saber mais</summary><div class="prose"><Prose text={l.extra} /></div></details>}
        {l.sources.length > 0 && <details><summary>{plural(l.sources.length, 'fonte', 'fontes')}</summary><ul class="sources">{l.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : <cite>{s.title}</cite>}{(s.author || s.year) && <small>{[s.author, s.year].filter(Boolean).join(', ')}</small>}</li>)}</ul></details>}
        {l.skills.length > 0 && <p class="note">Contribui para {l.skills.map((s, i) => <span key={s}>{i > 0 && ', '}<a href={`#/tree/${NODES[s].tree}/${s}`}>{NODES[s].name}</a></span>)} em {TREES.find(t => t.id === NODES[l.skills[0]].tree)!.name}.</p>}
      </article>
      {done && <Notes l={l} />}
      <div class="dock">{done
        ? <a class="btn" href={`#/note/new/${l.id}`}><Icon name="edit" size={20} />Escrever uma nota</a>
        : can.ok ? <button class="btn" onClick={() => setStep(1)}>{answers.length ? 'Continuar as perguntas' : `Responder a ${plural(l.questions.length, 'pergunta', 'perguntas')}`}</button> : <p class="note">{can.why}</p>}</div>
    </main>
  )
}
function Notes({ l }: { l: Lesson }) {
  const { p } = useApp(), notes = p.notes.filter(n => n.lessonId === l.id)
  return notes.length ? <section><h2>As tuas notas</h2><div class="list">{notes.map(n => <a class="row" key={n.id} href={`#/note/${n.id}`}><span class="row-main"><b>{n.title}</b><small>{n.body.slice(0, 120)}</small></span></a>)}</div></section> : null
}
function Finished({ l, answers }: { l: Lesson; answers: P.Answer[] }) {
  const { p, today } = useApp(), [text, write] = useState(''), [saved, setSaved] = useState(false)
  const s = P.streaks(p, today), again = answers.filter(a => P.effectiveGrade(a.grade, a.correct) <= 1).length, xp = l.date >= SEASON_START
  const keep = async () => { if (await progress((x, t) => P.saveNote(x, { kind: 'nota', title: l.title, body: text.trim(), category: l.category, lessonId: l.id }, t))) setSaved(true) }
  return (
    <main class="focus finished" style={{ '--q': `var(--c-${l.category})` }}>
      <div class="stamp" aria-hidden="true"><svg viewBox="0 0 120 120"><path d="M60 8c30-3 52 20 50 51s-22 54-52 52S6 88 9 57 30 11 60 8Z" /><path d="M60 22c21-2 37 14 36 37S80 97 59 96 22 80 24 58 39 24 60 22Z" /><path d="M42 61l12 12 25-27" /></svg></div>
      <h1>{xp ? `+${XP.lesson} XP` : 'Prólogo concluído'}</h1>
      <p>{again ? `${plural(again, 'pergunta volta', 'perguntas voltam')} já amanhã. As outras voltam mais tarde.` : 'Acertaste em tudo. As perguntas voltam daqui a uns dias, para confirmar.'}</p>
      {xp && <p class="note">Sequência de {plural(s.current, 'dia', 'dias')}.</p>}
      {saved ? <p class="quest-done"><Icon name="check" size={20} />Nota guardada no Journal</p> : <><label class="field"><span>O que queres guardar desta aula? Opcional.</span><textarea rows={3} value={text} onInput={e => write(e.currentTarget.value)} placeholder="Um exemplo teu, uma dúvida, uma ligação" /></label>{text.trim() && <button class="btn quiet" onClick={keep}>Guardar nota</button>}</>}
      <div class="dock"><button class="btn" onClick={() => location.replace('#/today')}>Voltar ao Today</button></div>
    </main>
  )
}

export function Review() {
  const { p, c, today } = useApp()
  const pick = () => P.reviewsToday(p, today, c).map(x => x.id)
  const [ids, setIds] = useState(pick), [i, setI] = useState(0), [ok, setOk] = useState(0), secs = useTimer(), prev = useRef(0), busy = useRef(false)
  const card = ids[i], f = card ? P.findPrompt(c, card) : undefined
  const more = P.dueCards(p, today, c).slice(0, 5).map(x => x.id)
  const answer = async (a: P.Answer) => {
    if (busy.current || !f) return
    busy.current = true
    const last = i === ids.length - 1, spent = (secs.current - prev.current) / 60
    // Regista o tempo no fim de cada bloco, na mesma gravação da última resposta.
    if (await progress((x, t) => { const y = P.reviewCard(x, card, f.lesson, a, t); return last ? P.endReviewSession(y, spent, ids.length, t) : y })) {
      if (P.effectiveGrade(a.grade, a.correct) >= 2) setOk(ok + 1)
      if (last) prev.current = secs.current
      setI(i + 1); scrollTo(0, 0)
    }
    busy.current = false
  }
  if (!ids.length) return <main><Top title="Revisões" /><Empty title="Nada para rever hoje"><p>As perguntas das aulas voltam aqui na altura certa.</p>{more.length > 0 && <button class="btn quiet" onClick={() => setIds(more)}>Rever mais {more.length}</button>}<a class="btn" href="#/today">Voltar ao Today</a></Empty></main>
  if (!f) return <main class="focus finished"><h1>{ok} de {ids.length}</h1><p>{ok === ids.length ? 'Tudo recordado. Estas perguntas voltam cada vez mais tarde.' : 'As que falharam voltam amanhã. É assim que ficam.'}</p>
    <div class="dock">{more.length > 0 && <button class="btn quiet" onClick={() => { setIds(more); setI(0); setOk(0) }}>Rever mais {more.length}</button>}<button class="btn" onClick={() => location.replace('#/today')}>Voltar ao Today</button></div></main>
  const q = f.question ?? { id: f.flash!.id, type: 'open' as const, prompt: f.flash!.front, answer: f.flash!.back }
  return <main class="focus"><Top title={`Revisão ${i + 1} de ${ids.length}`} /><p class="note">De <a href={`#/lesson/${f.lesson.id}`}>{f.lesson.title}</a></p><Ask key={card} q={q} onDone={answer} /></main>
}
