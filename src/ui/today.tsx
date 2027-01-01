import { useState } from 'preact/hooks'
import { BLOCKS, MONTHS, REVIEW_CAP, SEASON_DAYS, SEASON_START, XP, blockOfWeek, phaseOf, weekOf } from '../core/config.ts'
import { achievementProgress, nextAchievement } from '../core/achievements.ts'
import * as P from '../core/progress.ts'
import { seasonLessons } from '../core/analytics.ts'
import { dayOfYear, diffDays, formatDay, monthOf } from '../core/time.ts'
import type { DayMode, Lesson } from '../core/types.ts'
import { missionsOfWeek } from '../data/missions.ts'
import { NODES } from '../data/skills.ts'
import { PROLOGUE } from '../data/starter.ts'
import { checkUpdate, go, isDemo, progress, useApp } from '../app.ts'
import { Icon } from './icons.tsx'
import { Island } from './island.tsx'
import { Bar, Cat, Row, Sheet, plural } from './kit.tsx'

export const MODES: Record<DayMode, { name: string; short: string; hint: string; minutes: number }> = {
  trabalho: { name: 'Dia de trabalho', short: 'Trabalho', hint: `Aula curta e até ${REVIEW_CAP.trabalho} revisões.`, minutes: 10 },
  folga: { name: 'Folga', short: 'Folga', hint: `Mais tempo para praticar, até ${REVIEW_CAP.folga} revisões.`, minutes: 45 },
  descanso: { name: 'Descanso', short: 'Descanso', hint: 'Nada pedido. A sequência fica protegida.', minutes: 0 },
}
const TIMES = [5, 10, 25, 45]
/** Minutos por revisão, em média. */
const REVIEW_MIN = .8

export function Today() {
  const { p, c, today } = useApp()
  const [mode, showMode] = useState(false)
  const m = P.modeOf(p, today), phase = phaseOf(today), info = P.levelInfo(P.totalXp(p))
  const lesson = phase === 'before' ? PROLOGUE : P.lessonOn(c, today)
  const done = lesson && !!p.completions[lesson.id], queue = P.reviewsToday(p, today, c)
  const [time, setTime] = useState<number | null>(null)
  const minutes = time ?? MODES[m].minutes
  // Só um tempo escolhido limita as revisões; sem escolha, vale o limite do dia.
  const due = time === null ? queue : queue.slice(0, Math.floor(time / REVIEW_MIN))
  const week = weekOf(phase === 'before' ? SEASON_START : today), missions = phase === 'after' ? [] : missionsOfWeek(week)
  const next = nextAchievement(p, today), missed = P.missedLessons(p, c, today)
  const open = missions.filter(x => !p.practices[x.key]?.doneAt).sort((a, b) => P.practiceMinutes(p, a.key) - P.practiceMinutes(p, b.key))[0]
  const practice = phase === 'during' && minutes >= 25 ? open : undefined, reviewMin = Math.max(1, Math.round(due.length * REVIEW_MIN))

  return (
    <main class="today">
      <header class="today-top">
        <a class="avatar" href="#/profile" aria-label="Perfil">{(p.name || '31').slice(0, 2)}</a>
        <div><b>Season 2027</b><small>{formatDay(today)}</small></div>
        <button class="chip" onClick={() => showMode(true)} aria-label={`Modo de hoje: ${MODES[m].name}. Mudar`}>{MODES[m].short}</button>
      </header>

      <section class="hero" aria-label="Progresso">
        <div class="hero-text">
          <p class="rank">{info.rank.name}</p>
          <p class="hero-level">Nível {info.level}</p>
          <Bar value={info.pct} label="XP até ao próximo nível" tone="xp" />
          <p class="hero-xp"><b>{info.into}</b> de 250 XP</p>
          <p class="hero-year">{phase === 'during' && <>Dia {dayOfYear(today)} de {SEASON_DAYS}<br /></>}{plural(seasonLessons(p), 'aula feita', 'aulas feitas')} ({Math.round(seasonLessons(p) / SEASON_DAYS * 100)}%)</p>
        </div>
        <a class="hero-map" href="#/calendar" aria-label="Abrir calendário"><Island p={p} today={today} label={String(info.level)} /></a>
      </section>

      {phase === 'after' ? <Ended /> : <Quest lesson={lesson} done={!!done} rest={m === 'descanso'} before={phase === 'before' ? diffDays(today, SEASON_START) : 0} />}

      {phase === 'during' && <section class="plan">
        <div class="plan-head"><h2>Quanto tempo tens?</h2><div class="times" role="group" aria-label="Tempo disponível">{TIMES.map(t => <button key={t} aria-pressed={t === minutes} onClick={() => setTime(t)}>{t}<span> min</span></button>)}</div></div>
        <div class="list">
          {due.length > 0 && <Row href={time === null ? 'review' : `review/${due.length}`} icon="repeat" title={plural(due.length, 'revisão', 'revisões')} sub={`Cerca de ${reviewMin} min`} />}
          {practice && <Row href={`mission/${practice.key}`} icon="quests" title={practice.title} sub={`Prática da semana, ${minutes >= 45 ? 30 : 15} min ou mais`} />}
          {!due.length && !practice && <p class="note">{done ? 'Está feito. Se quiseres mais, escolhe um tempo maior.' : minutes < 10 ? 'Começa a aula e pára quando precisares. O teu lugar fica guardado.' : 'Hoje basta a aula.'}</p>}
        </div>
      </section>}

      {phase !== 'after' && <section><h2>{phase === 'before' ? 'Primeira semana' : 'Em curso esta semana'}</h2><div class="list">
        {missions.map(x => { const min = P.practiceMinutes(p, x.key), d = !!p.practices[x.key]?.doneAt
          return <Row key={x.key} href={`mission/${x.key}`} icon={d ? 'check' : x.tier === 'T2' ? 'skills' : 'bolt'} title={x.tier === 'T2' ? blockOfWeek(week).name : NODES[x.skill].name} sub={d ? `${x.title}. Concluída` : `${x.title}. ${min} de ${P.practiceRule(x.key).target} min`}><Bar value={d ? 1 : min / P.practiceRule(x.key).target} label="Tempo praticado" /></Row> })}
      </div></section>}

      <section><h2>A seguir</h2><div class="list">
        {next && <Row href="achievements" icon="medal" title={next.a.name} sub={next.a.desc}><Bar value={next.cur / next.max} label="Progresso do achievement" tone="xp" /><small>{next.cur} de {next.max}</small></Row>}
        {!isDemo && P.needsBackup(p, today) && <Row href="settings" icon="download" title="Exportar um backup" sub="O teu progresso existe só neste dispositivo" />}
        {missed.length > 0 && <Row href={`lesson/${missed[0].id}`} icon="calendar" title={`Recuperar: ${missed[0].title}`} sub="Uma aula anterior, sem prazo e com o mesmo XP" />}
      </div></section>
      {mode && <ModeSheet day={today} onClose={() => showMode(false)} />}
    </main>
  )
}

function Quest({ lesson, done, before, rest }: { lesson?: Lesson; done: boolean; before: number; rest: boolean }) {
  const { p, c, today } = useApp(), old = lesson ? undefined : P.missedLessons(p, c, today)[0]
  if (!lesson) return (
    <section class="quest" aria-label="Today's Quest">
      <p class="quest-kind">Today's Quest</p><h2>Falta a aula de hoje</h2>
      <p>As aulas chegam com as atualizações da app. {old ? 'Entretanto, podes recuperar uma anterior.' : 'Também podes trazer a tua.'}</p>
      <button class="btn" onClick={checkUpdate}>Procurar atualização</button>
      {old && <button class="btn quiet" onClick={() => go(`lesson/${old.id}`)}>Recuperar: {old.title}</button>}
      <button class="btn quiet" onClick={() => go('content')}>Importar ou escrever uma aula</button>
    </section>)
  return (
    <section class="quest" aria-label="Today's Quest" style={{ '--q': `var(--c-${lesson.category})` }}>
      <p class="quest-kind">{before ? `A época começa ${before === 1 ? 'amanhã' : `daqui a ${before} dias`}` : "Today's Quest"}</p>
      <h2>{lesson.title}</h2>
      <p class="quest-meta"><Cat id={lesson.category} /><span><Icon name="clock" size={17} />{lesson.minutes} min</span>{!before && <span>{XP.lesson} XP</span>}</p>
      {done
        ? <><p class="quest-done"><Icon name="check" size={20} />{before ? 'Prólogo feito. Prepara o resto antes de dia 1.' : `Feito por hoje. Sequência de ${plural(P.streaks(p, today).current, 'dia', 'dias')}.`}</p><button class="btn quiet" onClick={() => go(`lesson/${lesson.id}`)}>Reler a aula</button></>
        : <><button class="btn" onClick={() => go(`lesson/${lesson.id}`)}>{before ? 'Fazer o prólogo' : 'Começar a aula'}</button>{rest && <p class="note">Hoje é dia de descanso. Só se te apetecer.</p>}</>}
      {before > 0 && <div class="list prep"><Row href="settings" icon="gear" title="Definir turnos e lembrete" /><Row href="calendar/2027-01" icon="calendar" title="Ver as aulas de janeiro" /><Row href="roadmap" icon="route" title="Ver o ano inteiro" /></div>}
    </section>
  )
}
function Ended() {
  const { p, today } = useApp()
  return <section class="quest"><p class="quest-kind">Season 2027 terminada</p><h2>{plural(seasonLessons(p), 'aula concluída', 'aulas concluídas')}, {achievementProgress(p, today).filter(x => x.unlocked).length} achievements</h2><p>Tudo o que aprendeste continua aqui para consultar e rever.</p><button class="btn" onClick={() => go('stats')}>Ver o meu ano</button></section>
}
export function ModeSheet({ day, onClose }: { day: string; onClose: () => void }) {
  const { p } = useApp(), cur = P.modeOf(p, day)
  return <Sheet title={`Como é ${formatDay(day, { weekday: 'long', day: 'numeric' })}?`} onClose={onClose}>
    <div class="options">{(Object.keys(MODES) as DayMode[]).map(k => <button key={k} class={k === cur ? 'on' : ''} aria-pressed={k === cur} onClick={() => { void progress(x => P.setMode(x, day, k)); onClose() }}><span><b>{MODES[k].name}</b><small>{MODES[k].hint}</small></span>{k === cur && <Icon name="check" size={20} />}</button>)}</div>
    {!p.settings.shift.on && <p class="note">Se definires a tua rotação de turnos, isto passa a ser automático. <a href="#/settings">Definir turnos</a></p>}
  </Sheet>
}

export function Roadmap() {
  const { p, today } = useApp(), now = today.startsWith('2027') ? monthOf(today) : 0
  return <main><header class="top"><button class="round" aria-label="Voltar" onClick={() => history.back()}><Icon name="back" /></button><h1>Roteiro do ano</h1></header>
    {BLOCKS.map((b, i) => <section key={b.id}><h2>{b.name}</h2><p class="note">Duas horas por semana. Desafio final a {formatDay(b.end, { day: 'numeric', month: 'long' })}.</p>
      <ol class="months">{MONTHS.slice(i * 4, i * 4 + 4).map((m, j) => { const n = i * 4 + j + 1, k = `2027-${String(n).padStart(2, '0')}`
        return <li key={m.name} class={n === now ? 'now' : ''}><a href={`#/calendar/${k}`}><b>{m.name}</b><span>{m.theme}</span><small>{m.spec}</small><Bar value={Object.values(p.completions).filter(x => x.date.startsWith(k)).length / 28} label={`Aulas de ${m.name}`} /></a></li> })}</ol></section>)}
  </main>
}
