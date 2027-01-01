import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { SEASON_START, XP } from '../core/config.ts'
import { diffDays, formatDay } from '../core/time.ts'
import { NODES, TREES } from '../data/skills.ts'
import type { Lesson } from '../core/types.ts'
import { drafts, go, now, progress, useApp, useDraft, useOnce } from '../app.ts'
import { Icon } from './icons.tsx'
import { Ask, Cat, Empty, Prose, Top, plural, useTimer } from './kit.tsx'
import { blankNote, noteDraft } from './journal.tsx'

/** `at`: início desta sessão. `y`: até onde leste. */
interface Draft { answers: P.Answer[]; seconds: number; step: number; at: number; y: number }
const load = (id: string): Draft => {
  const t = +now(), d: Draft = { answers: [], seconds: 0, step: 0, at: t, y: 0, ...drafts.get<Partial<Draft>>(id) }
  return t - d.at < P.SITTING ? d : { ...d, at: t }
}

export function LessonScreen({ id }: { id: string }) {
  const { c } = useApp(), l = c.lessons[id]
  if (!l) return <main><Top title="Aula" /><Empty title="Esta aula já não existe"><p>Pode ter sido substituída por uma importação.</p><a class="btn" href="#/calendar">Abrir o calendário</a></Empty></main>
  return <Reader l={l} key={l.id} />
}
const LEVELS = { 1: 'Introdução', 2: 'Intermédio', 3: 'Avançado' }
function Reader({ l }: { l: Lesson }) {
  const { p, today } = useApp()
  const draft = useMemo(() => load(l.id), []), done = p.completions[l.id], can = P.canComplete(p, l, today)
  const [step, setStep] = useState(done ? 0 : draft.step), [answers, setAnswers] = useState(draft.answers), [finished, finish] = useState(false)
  const secs = useTimer(draft.seconds), busy = useRef(false), y = useRef(draft.y), over = useRef(false)
  useEffect(() => {
    if (done || finished) return
    const keep = () => { if (!over.current) drafts.set(l.id, { answers, seconds: secs.current, step, at: draft.at, y: y.current }) }
    const t = setInterval(keep, 4000)
    keep(); document.addEventListener('visibilitychange', keep); addEventListener('pagehide', keep)
    return () => { keep(); clearInterval(t); document.removeEventListener('visibilitychange', keep); removeEventListener('pagehide', keep) }
  }, [answers, step, done, finished])
  useEffect(() => {
    if (step || finished || done) return scrollTo(0, 0)
    scrollTo(0, y.current)
    const f = () => { y.current = scrollY }
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [step, finished])

  /** Número da primeira pergunta por responder; 0 quando não falta nenhuma. */
  const todo = (given: P.Answer[]) => l.questions.findIndex(q => !given.some(a => a.q === q.id)) + 1
  const answer = async (a: P.Answer) => {
    if (busy.current) return
    const all = [...answers.filter(x => x.q !== a.q), a]; setAnswers(all)
    const next = todo(all)
    if (next) return setStep(next)
    busy.current = true
    if (await progress((x, t) => P.completeLesson(x, l, all, secs.current / 60, t, new Date(draft.at)))) { over.current = true; drafts.set(l.id, undefined); finish(true) }
    busy.current = false
  }
  if (finished) return <Finished l={l} answers={answers} />
  const fav = p.favorites.includes(l.id), q = step > 0 ? l.questions[Math.min(step, l.questions.length) - 1] : null
  if (q) return (
    <main class="focus"><header class="top"><button class="round" aria-label="Voltar ao texto" onClick={() => setStep(0)}><Icon name="back" /></button><h1>Pergunta {step} de {l.questions.length}</h1></header>
      <Ask key={q.id} id={P.cardId(l.id, q.id)} q={q} onDone={answer} last={l.questions.every(x => x.id === q.id || answers.some(a => a.q === x.id)) ? 'Concluir a aula' : undefined} />
    </main>)
  return (
    <main class="lesson" style={{ '--q': `var(--c-${l.category})` }}>
      <header class="top"><button class="round" aria-label="Voltar" onClick={() => history.length > 1 ? history.back() : go('today')}><Icon name="back" /></button><h1 class="top-soft">{l.date < SEASON_START ? 'Prólogo' : `Dia ${diffDays(SEASON_START, l.date) + 1}, ${formatDay(l.date, { day: 'numeric', month: 'long' })}`}</h1>
        <button class={`round ${fav ? 'fav' : ''}`} aria-pressed={fav} aria-label="Favorita" onClick={() => progress(x => P.toggleFavorite(x, l.id))}><Icon name="star" fill={fav} /></button></header>
      <article>
        <p class="quest-meta"><Cat id={l.category} /><span><Icon name="clock" size={17} />{l.minutes} min</span><span>{LEVELS[l.difficulty]}</span></p>
        <h1 class="lesson-title">{l.title}</h1>
        {l.concept && <p class="concept">{l.concept}</p>}
        {l.objectives.length > 0 && <details><summary>O que vais conseguir</summary><ul>{l.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul></details>}
        <div class="prose"><Prose text={l.explanation} />
          {l.example && <><h2>Um exemplo</h2><Prose text={l.example} /></>}
          {l.application && <><h2>No mundo real</h2><Prose text={l.application} /></>}
        </div>
        {l.extra && <details><summary>Para saber mais</summary><div class="prose"><Prose text={l.extra} /></div></details>}
        {done && l.flashcards.length > 0 && <details><summary>Para fixar</summary><dl class="cards-qa">{l.flashcards.map(f => <div key={f.id}><dt>{f.front}</dt><dd>{f.back}</dd></div>)}</dl></details>}
        {l.sources.length > 0 && <details><summary>{plural(l.sources.length, 'fonte', 'fontes')}</summary><ul class="sources">{l.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : <cite>{s.title}</cite>}{(s.author || s.year) && <small>{[s.author, s.year].filter(Boolean).join(', ')}</small>}</li>)}</ul></details>}
        {l.skills.length > 0 && <p class="note">Contribui para {l.skills.map((s, i) => <span key={s}>{i > 0 && ', '}<a href={`#/tree/${NODES[s].tree}/${s}`}>{NODES[s].name}</a></span>)} em {TREES.find(t => t.id === NODES[l.skills[0]].tree)!.name}.</p>}
      </article>
      {done && <Notes l={l} />}
      <div class="dock">{done
        ? <a class="btn" href={`#/note/new/${l.id}`}><Icon name="edit" size={20} />Escrever uma nota</a>
        : can.ok ? <button class="btn" onClick={() => setStep(todo(answers) || l.questions.length)}>{answers.length ? 'Continuar as perguntas' : `Responder a ${plural(l.questions.length, 'pergunta', 'perguntas')}`}</button> : <p class="note">{can.why}</p>}</div>
    </main>
  )
}
function Notes({ l }: { l: Lesson }) {
  const { p } = useApp(), notes = p.notes.filter(n => n.lessonId === l.id)
  return notes.length ? <section><h2>As tuas notas</h2><div class="list">{notes.map(n => <a class="row" key={n.id} href={`#/note/${n.id}`}><span class="row-main"><b>{n.title}</b><small>{n.body.slice(0, 120)}</small></span></a>)}</div></section> : null
}
function Finished({ l, answers }: { l: Lesson; answers: P.Answer[] }) {
  const { p, today } = useApp(), [saved, setSaved] = useState(false), once = useOnce()
  // O mesmo rascunho de "Escrever uma nota": se a app fechar aqui, o texto aparece lá.
  const note = useDraft(noteDraft(l.id), blankNote(l)), text = note.v.body
  const s = P.streaks(p, today), again = answers.filter(a => P.effectiveGrade(a.grade, a.correct) <= 1).length, xp = l.date >= SEASON_START
  const keep = async () => {
    if (!await progress((x, t) => P.saveNote(x, { ...note.v, title: note.v.title || l.title, body: text.trim() }, t))) return false
    note.clear(); setSaved(true); return true
  }
  const leave = () => once(async () => { if (saved || !text.trim() || await keep()) location.replace('#/today') })
  return (
    <main class="focus finished" style={{ '--q': `var(--c-${l.category})` }}>
      <div class="stamp" aria-hidden="true"><svg viewBox="0 0 120 120"><path d="M60 8c30-3 52 20 50 51s-22 54-52 52S6 88 9 57 30 11 60 8Z" /><path d="M60 22c21-2 37 14 36 37S80 97 59 96 22 80 24 58 39 24 60 22Z" /><path d="M42 61l12 12 25-27" /></svg></div>
      <h1>{xp ? `+${XP.lesson} XP` : 'Prólogo concluído'}</h1>
      <p>{again ? `${plural(again, 'pergunta volta', 'perguntas voltam')} dentro de dois dias.` : 'Acertaste em tudo. Uma das perguntas volta daqui a uns dias, para confirmar.'}</p>
      {xp && <p class="note">Sequência de {plural(s.current, 'dia', 'dias')}.</p>}
      {saved ? <p class="quest-done"><Icon name="check" size={20} />Nota guardada no Journal</p> : <><label class="field"><span>O que queres guardar desta aula? Opcional.</span><textarea rows={3} value={text} onInput={e => note.set({ ...note.v, body: e.currentTarget.value })} placeholder="Um exemplo teu, uma dúvida, uma ligação" /></label>{text.trim() && <p class="note">Fica guardada no Journal quando saíres.</p>}</>}
      <div class="dock"><button class="btn" onClick={leave}>{text.trim() && !saved ? 'Guardar e voltar ao Today' : 'Voltar ao Today'}</button></div>
    </main>
  )
}

export function Review({ limit }: { limit?: number }) {
  const { p, c, today } = useApp()
  const pick = () => P.reviewsToday(p, today, c).slice(0, limit).map(x => x.id)
  const [ids, setIds] = useState(pick), [i, setI] = useState(0), [ok, setOk] = useState(0), secs = useTimer(), prev = useRef(0), busy = useRef(false)
  const card = ids[i], f = card ? P.findPrompt(c, card) : undefined
  const more = P.dueCards(p, today, c).slice(0, 5).map(x => x.id)
  const answer = async (a: P.Answer) => {
    if (busy.current || !f) return
    busy.current = true
    const at = secs.current
    if (await progress((x, t) => P.addReviewTime(P.reviewCard(x, card, f.lesson, a, t), (at - prev.current) / 60, 1, t))) {
      if (P.effectiveGrade(a.grade, a.correct) >= 2) setOk(ok + 1)
      prev.current = at
      setI(i + 1); scrollTo(0, 0)
    }
    busy.current = false
  }
  if (!ids.length) return <main><Top title="Revisões" /><Empty title="Nada para rever hoje"><p>As perguntas das aulas voltam aqui na altura certa.</p>{more.length > 0 && <button class="btn quiet" onClick={() => setIds(more)}>Rever mais {more.length}</button>}<a class="btn" href="#/today">Voltar ao Today</a></Empty></main>
  if (!f) return <main class="focus finished"><h1>{ok} de {ids.length}</h1><p>{ok === ids.length ? 'Tudo recordado. Estas perguntas voltam cada vez mais tarde.' : 'As que falharam voltam dentro de dois dias. É assim que ficam.'}</p>
    <div class="dock">{more.length > 0 && <button class="btn quiet" onClick={() => { setIds(more); setI(0); setOk(0) }}>Rever mais {more.length}</button>}<button class="btn" onClick={() => location.replace('#/today')}>Voltar ao Today</button></div></main>
  const q = f.question ?? { id: f.flash!.id, type: 'open' as const, prompt: f.flash!.front, answer: f.flash!.back }
  return <main class="focus"><Top title={`Revisão ${i + 1} de ${ids.length}`} /><p class="note">De <a href={`#/lesson/${f.lesson.id}`}>{f.lesson.title}</a></p><Ask key={card} id={card} q={q} shuffle onDone={answer} /></main>
}
