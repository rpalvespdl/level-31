import { useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { ASSESSMENT, MONTHS, SEASON, SEASON_START, WEEKS, XP, isWeek, weekEnd, weekOf, weekStart } from '../core/config.ts'
import { diffDays, formatDay, monthOf, addDays, type Day } from '../core/time.ts'
import { CHALLENGES, MAJORS, missionByKey, missionProgram, missionsOfWeek } from '../data/missions.ts'
import { DETAILS } from '../data/details.ts'
import { NODES } from '../data/skills.ts'
import { drafts, go, notify, progress, useApp, useDraft, useOnce } from '../app.ts'
import { Icon } from './icons.tsx'
import { Ask, Bar, Confirm, Empty, Row, Tabs, Top, hm, plural } from './kit.tsx'

const short = (d: Day) => formatDay(d, { day: 'numeric', month: 'short' })
const seasonDay = (today: Day) => today < SEASON_START ? SEASON_START : today > `${SEASON}-12-31` ? `${SEASON}-12-31` : today
export const monthKeyOf = (m: number) => `${SEASON}-${String(m).padStart(2, '0')}`

export function Quests({ arg }: { arg: string }) {
  const { p, c, today } = useApp(), now = seasonDay(today), tab = (arg || 'semana') as 'semana' | 'mes' | 'grandes'
  const [week, setWeek] = useState(weekOf(now)), [month, setMonth] = useState(monthOf(now))
  const key = monthKeyOf(month), st = P.assessmentStatus(p, c, key, today), cur = weekOf(now)
  const old = Array.from({ length: cur - 1 }, (_, i) => missionsOfWeek(i + 1)).flat().filter(m => p.practices[m.key]?.sessions.length && !p.practices[m.key].doneAt)
  const from = weekStart(week) < today ? weekStart(week) : today, reviews = p.attempts.filter(a => a.source === 'review' && a.day >= weekStart(week) && a.day <= weekEnd(week)).length
  return <main><h1 class="page">Quests</h1>
    <Tabs label="Tipo de quest" value={tab} onChange={v => location.replace(`#/quests/${v}`)} items={[['semana', 'Semana'], ['mes', 'Mês'], ['grandes', 'Grandes']]} />
    {tab === 'semana' && <>
      <Stepper label={`Semana ${week}`} sub={`${short(weekStart(week))} a ${short(weekEnd(week))}`} prev={week > 1 ? () => setWeek(week - 1) : undefined} next={week < WEEKS ? () => setWeek(week + 1) : undefined} />
      <p class="note">Usa os dias que quiseres. As semanas passadas continuam abertas.</p>
      <div class="cards">{missionsOfWeek(week).map(m => { const pr = p.practices[m.key], min = P.practiceMinutes(p, m.key)
        return <a class="card" key={m.key} href={`#/mission/${m.key}`}><small>{missionProgram(m)}</small><h2>{m.title}</h2><p>{m.brief}</p><Bar value={pr?.doneAt ? 1 : min / P.practiceRule(m.key).target} label="Tempo praticado" /><p class="card-foot">{pr?.doneAt ? <><Icon name="check" size={18} />Concluída</> : <span>{min} de {P.practiceRule(m.key).target} min</span>}<span>{XP.practice} XP</span></p></a> })}</div>
      <div class="list"><Row href="review" icon="repeat" title="Revisão da semana" sub={reviews ? `${plural(reviews, 'resposta', 'respostas')} nesta semana` : from > today ? 'Ainda por começar' : 'As revisões do dia contam para aqui'} />{old.length > 0 && <Row href={`mission/${old[0].key}`} icon="quests" title={`Retomar: ${old[0].title}`} sub={`Semana ${old[0].week}, já começada`} />}</div>
    </>}
    {tab === 'mes' && <>
      <Stepper label={MONTHS[month - 1].name} sub={MONTHS[month - 1].theme} prev={month > 1 ? () => setMonth(month - 1) : undefined} next={month < 12 ? () => setMonth(month + 1) : undefined} />
      <div class="cards">
        <a class="card" href={`#/assessment/${key}`}><small>Avaliação</small><h2>O que ficou de {MONTHS[month - 1].name.toLowerCase()}</h2><p>{STATUS(st, key)}</p><p class="card-foot">{passedOnce(st) ? <><Icon name="check" size={18} />Passaste com {Math.round(st.best! * 100)}%</> : <span>{st.best !== undefined ? `Melhor resultado: ${Math.round(st.best * 100)}%` : `${ASSESSMENT.questions} perguntas`}</span>}<span>{XP.assessment} XP</span></p></a>
        <a class="card" href={`#/challenge/${month}`}><small>Desafio prático</small><h2>{CHALLENGES[month - 1].title}</h2><p>{CHALLENGES[month - 1].brief}</p>{p.challenges[key] && <p class="card-foot"><Icon name="check" size={18} />Concluído</p>}</a>
        <a class="card" href={`#/reflect/${key}`}><small>Reflexão</small><h2>Olhar para trás</h2><p>Cinco perguntas para fechar o mês. Ficam no teu Journal.</p>{p.notes.some(n => n.kind === 'reflexao' && n.month === key) && <p class="card-foot"><Icon name="check" size={18} />Escrita</p>}</a>
      </div></>}
    {tab === 'grandes' && <><p class="lead">Quatro provas no mundo real. As datas são metas, não prazos: podes concluir depois, com o mesmo XP.</p>
      <div class="cards">{MAJORS.map(m => { const s = p.major[m.id], n = s?.checks.filter(Boolean).length ?? 0, left = diffDays(today, m.deadline)
        return <a class="card major" key={m.id} href={`#/major/${m.id}`}><small>{formatDay(m.deadline, { day: 'numeric', month: 'long' })}{!s?.doneAt && left >= 0 && `, faltam ${plural(left, 'dia', 'dias')}`}</small><h2>{m.name}</h2><p>{m.brief}</p><Bar value={s?.doneAt ? 1 : n / m.criteria.length} label="Critérios cumpridos" tone="xp" /><p class="card-foot">{s?.doneAt ? <><Icon name="check" size={18} />Concluída a {short(s.doneDay!)}</> : <span>{n} de {m.criteria.length} critérios</span>}<span>{m.xp} XP</span></p></a> })}</div></>}
    <div class="list"><Row href="roadmap" icon="route" title="Roteiro do ano" sub="Temas, competências e especialização, mês a mês" /></div>
  </main>
}
const passedOnce = (s: P.AssessmentStatus) => (s.best ?? 0) >= ASSESSMENT.pass
const STATUS = (s: P.AssessmentStatus, key: string) => ({
  closed: `Abre a ${formatDay(`${key}-${ASSESSMENT.opensOnDay}`, { day: 'numeric', month: 'long' })}, com perguntas das aulas que concluíste.`,
  few: `Precisa de pelo menos ${ASSESSMENT.min} perguntas de aulas concluídas neste mês. Tens ${s.pool}.`,
  open: passedOnce(s) ? 'Já passaste. Podes repetir para chegar aos 80%, que dominam os fundamentos do tema. O XP conta uma só vez.' : 'Está aberta. Precisas de 60% para passar e de 80% para dominar os fundamentos do tema.',
  wait: passedOnce(s) ? 'Passaste. Podes repetir amanhã para chegar aos 80%.' : 'Já tentaste hoje. Revê as falhas e volta amanhã.', passed: 'As perguntas continuam nas revisões.',
})[s.state]

export function Stepper({ label, sub, prev, next }: { label: string; sub: string; prev?: () => void; next?: () => void }) {
  return <div class="stepper"><button class="round" aria-label="Anterior" disabled={!prev} onClick={prev}><Icon name="back" /></button><div aria-live="polite"><b>{label}</b><small>{sub}</small></div><button class="round" aria-label="Seguinte" disabled={!next} onClick={next}><Icon name="next" /></button></div>
}

export function Mission({ id }: { id: string }) {
  const { p, today } = useApp(), m = missionByKey(id), [min, setMin] = useState(30), draft = useDraft(`sessao-${id}`, ''), once = useOnce(), [drop, setDrop] = useState<{ i: number; at: string } | null>(null)
  if (!isWeek(m?.week)) return <main><Top title="Quest" /><Empty title="Quest não encontrada" /></main>
  const pr = p.practices[m!.key], rule = P.practiceRule(m!.key), total = P.practiceMinutes(p, m!.key), chars = pr?.sessions.reduce((s, x) => s + x.note.length, 0) ?? 0
  const d = DETAILS[m!.key], open = weekStart(m!.week) <= today, node = NODES[m!.skill], ready = P.canFinishPractice(p, m!.key)
  const log = () => once(async () => {
    const text = draft.v
    draft.clear() // já, e não depois de gravar: senão apagava o que se escreva entretanto
    if (await progress((x, t) => P.logPractice(x, m!.key, min, text, t))) notify(`${min} minutos registados`); else draft.set(text)
  })
  const finish = async () => { if (await progress((x, t) => P.finishPractice(x, m!.key, t))) notify(`Prática concluída, +${XP.practice} XP`) }
  return <main><Top title={`Semana ${m!.week}`} to="quests" />
    <p class="note">{missionProgram(m!)}</p><h1 class="lesson-title">{m!.title}</h1><p class="concept">{m!.brief}</p>
    {d && <><h2>Passos</h2><ol class="steps">{d.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>{d.tip && <p class="tip">{d.tip}</p>}</>}
    <h2>Concluída quando</h2><ul class="checks">
      {d?.done.map((s, i) => <li key={i}><Icon name="peak" size={20} />{s}</li>)}
      <li class={total >= rule.min ? 'ok' : ''}><Icon name={total >= rule.min ? 'check' : 'clock'} size={20} />Praticaste pelo menos {rule.min} minutos</li><li class={chars >= P.EVIDENCE_MIN ? 'ok' : ''}><Icon name={chars >= P.EVIDENCE_MIN ? 'check' : 'edit'} size={20} />Escreveste o que fizeste e o que aprendeste</li></ul>
    <Bar value={total / rule.target} label="Tempo praticado" /><p class="note">{total} min registados. Meta da semana: {hm(rule.target)}.</p>
    {pr?.doneAt ? <p class="quest-done"><Icon name="check" size={20} />Concluída a {short(pr.doneDay!)}</p> : ready && <button class="btn" onClick={finish}>Concluir prática, +{XP.practice} XP</button>}
    {open ? <section class="panel"><h2>Registar uma sessão</h2>
      <div class="times wide" role="group" aria-label="Duração">{[15, 30, 45, 60, 90].map(x => <button key={x} aria-pressed={x === min} onClick={() => setMin(x)}>{x}<span> min</span></button>)}</div>
      <label class="field"><span>O que fizeste e o que aprendeste</span><textarea rows={3} value={draft.v} onInput={e => { once.free(); draft.set(e.currentTarget.value) }} /></label>
      <button class={`btn ${ready ? 'quiet' : ''}`} onClick={log}>Registar {min} min</button></section> : <p class="note">Podes registar sessões a partir de {short(weekStart(m!.week))}.</p>}
    {pr?.sessions.length ? <section><h2>Sessões</h2><div class="list">{pr.sessions.map((s, i) => <Row key={i} title={`${s.minutes} min, ${short(s.day)}`} sub={s.note || 'Sem notas'} end={pr.doneAt ? undefined : <button class="round" aria-label={`Apagar a sessão de ${s.minutes} min, ${short(s.day)}`} onClick={() => setDrop({ i, at: s.at })}><Icon name="trash" size={20} /></button>} />)}</div></section> : null}
    {drop && <Confirm title="Apagar esta sessão?" text="O tempo e o texto desta sessão deixam de contar." action="Apagar sessão" onClose={() => setDrop(null)} onYes={() => progress(x => P.removeSession(x, m!.key, drop.i, drop.at))} />}
    <div class="list"><Row href={`tree/${node.tree}/${node.id}`} icon="skills" title={node.name} sub="Competência que estás a treinar" /></div>
  </main>
}

export function Assessment({ id }: { id: string }) {
  const { p, c, today } = useApp(), st = P.assessmentStatus(p, c, id, today), [on, enter] = useState(false), [over, end] = useState(false)
  const draft = useDraft<{ ids: string[]; ans: (P.Answer & { id: string })[] }>(`avaliacao-${id}`, { ids: [], ans: [] }), pool = P.assessmentPool(p, c, id)
  // Uma atualização pode ter mudado as perguntas: nesse caso começa-se de novo.
  const found = draft.v.ids.map(x => pool.find(q => q.id === x)), half = found.length > 0 && found.every(q => !!q), set = found.filter(q => !!q), ans = draft.v.ans
  const name = MONTHS[+id.slice(5) - 1]?.name
  if (!name) return <main><Top title="Avaliação" /></main>
  if (over) { const r = p.assessments[id].at(-1)!
    return <main class="focus finished"><h1>{Math.round(r.score / r.total * 100)}%</h1><p>{r.passed ? `Passaste. ${r.score / r.total >= ASSESSMENT.strong ? 'Com este resultado, dominas os fundamentos do tema.' : 'Com 80% dominas os fundamentos do tema, e podes repetir amanhã.'}` : 'Ainda não chega aos 60%. As perguntas que falhaste vão para as revisões e podes tentar outra vez amanhã.'}</p>
      <div class="dock"><button class="btn quiet" onClick={() => location.replace(`#/reflect/${id}`)}>Escrever a reflexão do mês</button><button class="btn" onClick={() => location.replace('#/quests/mes')}>Voltar às quests</button></div></main> }
  if (!on || !half) return <main><Top title={`Avaliação de ${name.toLowerCase()}`} to="quests/mes" /><p class="concept">{STATUS(st, id)}</p>
    <p>As perguntas vêm das aulas que concluíste e dão prioridade ao que mais falhaste. As de escolha múltipla são corrigidas pela app.</p>
    {p.assessments[id]?.length > 0 && <><h2>Tentativas</h2><div class="list">{p.assessments[id].map((r, i) => <Row key={i} title={`${Math.round(r.score / r.total * 100)}%`} sub={short(r.day)} />)}</div></>}
    <div class="dock"><button class="btn" disabled={st.state !== 'open'} onClick={() => { if (!half) draft.set({ ids: P.pickAssessment(p, c, id).map(x => x.id), ans: [] }); enter(true) }}>{half && ans.length ? `Continuar na pergunta ${ans.length + 1} de ${set.length}` : 'Começar'}</button></div></main>
  const cur = set[ans.length]
  return <main class="focus"><header class="top"><button class="round" aria-label="Sair da avaliação" onClick={() => enter(false)}><Icon name="close" /></button><h1>{ans.length + 1} de {set.length}</h1></header>
    <Ask key={cur.id} id={`avaliacao-${cur.id}`} q={cur.q} shuffle last={ans.length === set.length - 1 ? 'Ver resultado' : undefined} onDone={async a => { const all = [...ans, { ...a, id: cur.id }], ids = draft.v.ids; if (all.length < set.length) { draft.set({ ids, ans: all }); return scrollTo(0, 0) } if (await progress((x, t) => P.submitAssessment(x, c, id, all, t))) { end(true); draft.clear(); scrollTo(0, 0) } }} /></main>
}

export function Challenge({ id }: { id: string }) {
  const { p, today } = useApp(), m = +id, ch = CHALLENGES[m - 1], key = monthKeyOf(m), done = p.challenges[key], draft = useDraft(`desafio-${id}`, ''), text = draft.v, open = today >= `${key}-01`
  if (!ch) return <main><Top title="Desafio" /></main>
  return <main><Top title={ch.title} to="quests/mes" /><p class="concept">{ch.brief}</p>
    {done ? <><p class="quest-done"><Icon name="check" size={20} />Concluído a {short(done.day)}</p><blockquote>{done.evidence}</blockquote></>
      : open ? <><label class="field"><span>O que fizeste e que resultado teve</span><textarea rows={5} value={text} onInput={e => draft.set(e.currentTarget.value)} /></label><button class="btn" disabled={text.trim().length < P.EVIDENCE_MIN} onClick={async () => { if (await progress((x, t) => P.completeChallenge(x, m, text, t))) draft.clear() }}>Concluir desafio</button><p class="note">Este desafio não dá XP. Conta para o achievement Field Work.</p></>
        : <p class="note">Abre a {formatDay(`${key}-01`, { day: 'numeric', month: 'long' })}. Podes ir preparando.</p>}</main>
}

export function MajorQuest({ id }: { id: string }) {
  const { p, today } = useApp(), m = MAJORS.find(x => x.id === id), s = p.major[id], [checks, setChecks] = useState(s?.checks ?? []), draft = useDraft(`grande-${id}`, s?.evidence ?? ''), text = draft.v
  if (!m) return <main><Top title="Quest" /></main>
  const store = (c: boolean[], t: string) => progress(x => P.saveMajor(x, id, m.criteria.map((_, i) => !!c[i]), t)), need = P.EVIDENCE_MIN * 2
  const finish = async () => { await store(checks, text); if (await progress((x, t) => P.finishMajor(x, id, t))) { drafts.set(`grande-${id}`, undefined); scrollTo(0, 0) } }
  return <main><Top title={m.name} to="quests/grandes" /><p class="note">Meta: {formatDay(m.deadline, { day: 'numeric', month: 'long' })}. {m.xp} XP.</p><p class="concept">{m.brief}</p>
    {s?.doneAt ? <><p class="quest-done"><Icon name="check" size={20} />Concluída a {short(s.doneDay!)}</p><blockquote>{s.evidence}</blockquote></> : <>
      <h2>Critérios</h2><div class="criteria">{m.criteria.map((c, i) => <label key={i}><input type="checkbox" checked={!!checks[i]} onChange={e => { const n = [...checks]; n[i] = e.currentTarget.checked; setChecks(n); void store(n, text) }} /><span>{c}</span></label>)}</div>
      <label class="field"><span>O que aconteceu? Quem, como correu e o que aprendeste</span><textarea rows={6} value={text} onInput={e => draft.set(e.currentTarget.value)} onBlur={() => store(checks, text)} /></label>
      <button class="btn" disabled={today < SEASON_START || !m.criteria.every((_, i) => checks[i]) || text.trim().length < need} onClick={finish}>Concluir {m.name}</button>
      <p class="note">{today < SEASON_START ? 'Podes concluir a partir de 1 de janeiro.' : text.trim().length < need ? `A descrição precisa de mais ${need - text.trim().length} caracteres.` : 'Marca todos os critérios para concluir.'}</p></>}
  </main>
}

const ASKS = ['O que aprendi', 'O que me surpreendeu', 'O que consigo aplicar', 'O que ainda não compreendo', 'O que quero aprofundar']
export function Reflect({ id }: { id: string }) {
  const { p } = useApp(), m = +id.slice(5), old = p.notes.find(n => n.kind === 'reflexao' && n.month === id)
  const draft = useDraft(`reflexao-${id}`, ASKS.map(a => old?.body.split(/^## /m).find(b => b.startsWith(a))?.slice(a.length).trim() ?? '')), v = draft.v, set = draft.set, once = useOnce()
  const done = Object.values(p.completions).filter(x => x.date.startsWith(id)), cards = Object.values(p.cards).filter(k => k.lapses > 0 && done.some(d => d.lessonId === k.lessonId)), hard = [...new Set(cards.map(k => k.lessonId))].slice(0, 4)
  if (!MONTHS[m - 1]) return <main><Top title="Reflexão" /></main>
  const save = () => once(async () => { if (await progress((x, t) => P.saveNote(x, { id: old?.id, kind: 'reflexao', month: id, title: `Reflexão de ${MONTHS[m - 1].name.toLowerCase()}`, body: ASKS.map((a, i) => v[i].trim() && `## ${a}\n${v[i].trim()}`).filter(Boolean).join('\n\n') }, t))) { drafts.set(`reflexao-${id}`, undefined); notify('Reflexão guardada no Journal'); go('journal') } })
  return <main><Top title={`Reflexão de ${MONTHS[m - 1].name.toLowerCase()}`} to="quests/mes" />
    {done.length > 0 && <details open><summary>O teu mês em {plural(done.length, 'aula', 'aulas')}</summary><p class="note">{done.map(d => d.title).slice(-8).join('. ')}.</p>{hard.length > 0 && <p class="note">Onde falhaste perguntas: {hard.map(h => p.completions[h].title).join(', ')}.</p>}</details>}
    {ASKS.map((a, i) => <label class="field" key={a}><span>{a}</span><textarea rows={3} value={v[i]} onInput={e => { const n = [...v]; n[i] = e.currentTarget.value; set(n) }} /></label>)}
    <button class="btn" disabled={!v.some(x => x.trim())} onClick={save}>Guardar reflexão</button></main>
}
export const nextFreeDay = (taken: Set<string>, today: Day) => { let d = seasonDay(today); while (taken.has(d) && d < `${SEASON}-12-31`) d = addDays(d, 1); return d }
