import { useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import * as A from '../core/analytics.ts'
import { ACHIEVEMENTS, achievementProgress, type Achievement, type Rarity } from '../core/achievements.ts'
import { BACKUP_DAYS, CATEGORIES, MONTHS, RANKS, SEASON, SEASON_START, phaseOf } from '../core/config.ts'
import { addDays, dayOfYear, daysInMonth, formatDay, monthKey, monthOf, weekday, type Day } from '../core/time.ts'
import { useApp } from '../app.ts'
import { Icon } from './icons.tsx'
import { Bar, Cat, Empty, Row, Sheet, Top, hm, plural } from './kit.tsx'
import { Line, Heat } from './charts.tsx'
import { MODES, ModeSheet } from './today.tsx'
import { Stepper, monthKeyOf } from './quests.tsx'

export function Profile() {
  const { p, today } = useApp(), info = P.levelInfo(P.totalXp(p)), s = P.streaks(p, today), k = P.consistency(p, today), un = Object.keys(p.achievements).length
  return <main><h1 class="page">{p.name || 'Profile'}</h1>
    <section class="profile-head"><div><p class="rank">{info.rank.name}</p><p class="hero-level">Nível {info.level}</p></div><p class="hero-xp">{P.totalXp(p)} XP no total</p><Bar value={info.pct} label="XP até ao próximo nível" tone="xp" /><p class="note">Faltam {info.missing} XP para o nível {info.level + 1}.{info.nextRank && ` ${info.nextRank.name} chega no nível ${info.nextRank.from}.`}</p></section>
    <dl class="facts"><div><dt>Sequência atual</dt><dd>{plural(s.current, 'dia', 'dias')}</dd></div><div><dt>Melhor sequência</dt><dd>{plural(s.best, 'dia', 'dias')}</dd></div><div><dt>Consistência, 30 dias</dt><dd>{k.days ? `${Math.round(k.pct * 100)}%` : 'Sem dados'}</dd></div></dl>
    <div class="list">
      <Row href="stats" icon="chart" title="Estatísticas" sub="Progresso, tempo e pontos fortes" />
      <Row href="calendar" icon="calendar" title="Calendário" sub="Aulas, atividade e modo de cada dia" />
      <Row href="achievements" icon="medal" title="Achievements" sub={`${un} de ${ACHIEVEMENTS.length} desbloqueados`} />
      <Row href="xp" icon="bolt" title="Histórico de XP" sub={plural(p.ledger.length, 'registo', 'registos')} />
      <Row href="content" icon="upload" title="Conteúdo" sub="Importar aulas e gerar o prompt" />
      <Row href="settings" icon="gear" title="Definições e backup" sub={backupAge(p.settings.lastExport, today)} />
    </div>
    <h2>Ranks</h2><ol class="ranks">{RANKS.map((r, i) => <li key={r.name} class={info.level >= r.from ? 'on' : ''}><b>{r.name}</b><small>Nível {r.from}{RANKS[i + 1] ? ` a ${RANKS[i + 1].from - 1}` : ' ou mais'}</small></li>)}</ol>
  </main>
}
export const backupAge = (last: string | undefined, today: Day) => last ? `Último backup exportado a ${formatDay(last.slice(0, 10), { day: 'numeric', month: 'long' })}${addDays(last.slice(0, 10), BACKUP_DAYS) < today ? '. Convém fazer outro' : ''}` : 'Ainda não exportaste nenhum backup'

/** Medalha: um relevo cujo número de curvas cresce com a raridade. */
const RINGS: Record<Rarity, number> = { bronze: 1, silver: 2, gold: 3, legendary: 4 }
export const RARITY: Record<Rarity, string> = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', legendary: 'Legendary' }
export const Medal = ({ a, on = true, size = 64 }: { a: Achievement; on?: boolean; size?: number }) => {
  const h = [...a.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7)
  const ring = (r: number) => `M${Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2, q = r * (1 + .07 * Math.sin(2 * t + h) + .05 * Math.sin(3 * t + h * 2)); return `${(40 + q * Math.cos(t)).toFixed(1)} ${(40 + q * Math.sin(t)).toFixed(1)}` }).join('L')}Z`
  return <svg class={`medal ${on ? a.rarity : 'off'}`} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"><path class="m-base" d={ring(34)} />{Array.from({ length: RINGS[a.rarity] }, (_, i) => <path key={i} class="m-ring" d={ring(28 - i * 6)} />)}<circle class="m-core" cx="40" cy="40" r="3.500" /></svg>
}
export function Achievements() {
  const { p, today } = useApp(), all = achievementProgress(p, today), [sel, select] = useState<(typeof all)[0] | null>(null)
  return <main><Top title="Achievements" to="profile" /><p class="lead">{all.filter(x => x.unlocked).length} de {all.length}. Depois de ganhos, ficam teus para sempre.</p>
    {(['bronze', 'silver', 'gold', 'legendary'] as const).map(r => <section key={r}><h2>{RARITY[r]}</h2><div class="medals">{all.filter(x => x.a.rarity === r).map(x => <button key={x.a.id} onClick={() => select(x)}><Medal a={x.a} on={!!x.unlocked} /><b>{x.a.name}</b><small>{x.unlocked ? formatDay(x.unlocked.day, { day: 'numeric', month: 'short' }) : x.max > 1 ? `${x.cur} de ${x.max}` : 'Por desbloquear'}</small></button>)}</div></section>)}
    {sel && <Sheet title={sel.a.name} onClose={() => select(null)}><div class="medal-big"><Medal a={sel.a} on={!!sel.unlocked} size={120} /></div><p>{sel.a.desc}</p><p class="note">{RARITY[sel.a.rarity]}{sel.unlocked && `, desbloqueado a ${formatDay(sel.unlocked.day, { day: 'numeric', month: 'long' })}`}</p>{!sel.unlocked && <><Bar value={sel.cur / sel.max} label="Progresso" tone="xp" /><p class="note">{sel.cur} de {sel.max}</p></>}</Sheet>}
  </main>
}
export function XpHistory() {
  const { p } = useApp(), [n, more] = useState(60), l = [...p.ledger].reverse()
  return <main><Top title="Histórico de XP" to="profile" />{l.length ? <><p class="lead">Cada feito conta uma vez, mesmo que o repitas.</p><div class="list">{l.slice(0, n).map(t => <Row key={t.id} title={t.label} sub={formatDay(t.day, { day: 'numeric', month: 'long' })} end={<b class="xp-n">+{t.xp}</b>} />)}</div>{l.length > n && <button class="btn quiet" onClick={() => more(n + 60)}>Mostrar mais</button>}</> : <Empty title="Ainda sem XP"><p>A primeira aula vale 10.</p></Empty>}</main>
}

export function Calendar({ arg }: { arg: string }) {
  const { p, c, today } = useApp(), now = today.startsWith(String(SEASON)) ? monthOf(today) : today < SEASON_START ? 1 : 12
  const [m, setM] = useState(/^\d{4}-\d{2}$/.test(arg) ? +arg.slice(5) : now), [day, open] = useState<Day | null>(null), [mode, setMode] = useState(false)
  const key = monthKeyOf(m), act = A.activityByDay(p), pad = (weekday(`${key}-01`) + 6) % 7, byDate = new Map(Object.values(c.lessons).map(l => [l.date, l]))
  const l = day ? byDate.get(day) : undefined
  return <main><Top title="Calendário" to="profile" />
    <Stepper label={`${MONTHS[m - 1].name} de ${SEASON}`} sub={MONTHS[m - 1].theme} prev={m > 1 ? () => setM(m - 1) : undefined} next={m < 12 ? () => setM(m + 1) : undefined} />
    <div class="cal-head" aria-hidden="true">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((x, i) => <span key={i}>{x}</span>)}</div>
    <div class="cal">{Array.from({ length: pad }, (_, i) => <span key={`p${i}`} />)}{Array.from({ length: daysInMonth(key) }, (_, i) => { const d = `${key}-${String(i + 1).padStart(2, '0')}`, x = byDate.get(d), done = x && p.completions[x.id], md = P.modeOf(p, d)
      return <button key={d} class={`${done ? 'done' : x ? 'has' : ''} ${d === today ? 'today' : ''}`} style={x ? { '--q': `var(--c-${x.category})` } : undefined} aria-label={`${formatDay(d, { day: 'numeric', month: 'long' })}: ${done ? 'aula concluída' : x ? 'aula por fazer' : 'sem aula'}${act.has(d) ? ', com atividade' : ''}`} onClick={() => open(d)}><b>{i + 1}</b><i class={act.has(d) ? 'act' : ''} />{p.settings.shift.on && md !== 'trabalho' && <em aria-hidden="true">{md === 'folga' ? 'F' : 'D'}</em>}</button> })}</div>
    <p class="legend"><span class="k done" />Concluída<span class="k has" />Por fazer{p.settings.shift.on && <><em>F</em>Folga<em>D</em>Descanso</>}</p>
    <h2>Atividade em {SEASON}</h2><Heat act={act} today={today} />
    {day && !mode && <Sheet title={formatDay(day)} onClose={() => open(null)}>
      {l ? <><p><Cat id={l.category} /></p><p><b>{l.title}</b></p><a class="btn" href={`#/lesson/${l.id}`}>{p.completions[l.id] ? 'Reler' : day <= today ? 'Fazer esta aula' : 'Espreitar a aula'}</a></> : <><p>Ainda não há aula para este dia.</p><a class="btn" href={`#/content//${day}`}>Colar uma aula</a></>}
      <p class="note">{act.has(day) ? `${hm(act.get(day)!.minutes)} registados neste dia. ` : ''}Dia {dayOfYear(day)}. {MODES[P.modeOf(p, day)].name}.</p><button class="btn quiet" onClick={() => setMode(true)}>Mudar o modo deste dia</button></Sheet>}
    {day && mode && <ModeSheet day={day} onClose={() => { setMode(false); open(null) }} />}
  </main>
}

export function Stats() {
  const { p, today } = useApp(), series = A.xpSeries(p, today), min = A.minutes(p), cats = A.categoryStats(p), str = A.strengths(p), mon = A.monthly(p), xp = P.totalXp(p), info = P.levelInfo(xp)
  const map = P.skillMap(p), done = Object.values(map).filter(x => x.state === 'completed' || x.state === 'mastered').length, mast = Object.values(map).filter(x => x.state === 'mastered').length
  const k = P.consistency(p, today), act = A.activityByDay(p), maxMin = Math.max(1, ...cats.map(c => c.minutes)), name = (id: string) => CATEGORIES.find(c => c.id === id)!.name
  const obj = p.attempts.filter(a => a.correct !== null), quests = Object.values(p.practices).filter(x => x.doneAt).length + Object.keys(p.challenges).length + Object.values(p.assessments).filter(t => t.some(x => x.passed)).length + Object.values(p.major).filter(x => x.doneAt).length
  const plan = series.at(-1)?.plan ?? 0
  if (!p.attempts.length && !p.ledger.length && !min.total) return <main><Top title="Estatísticas" to="profile" /><Empty title="Ainda não há nada para medir"><p>{phaseOf(today) === 'before' ? 'Depois da primeira aula, os números aparecem aqui.' : 'Conclui uma aula e volta cá.'}</p><a class="btn" href="#/today">Ir para o Today</a></Empty></main>
  return <main><Top title="Estatísticas" to="profile" />
    <dl class="facts wide"><div><dt>Nível {info.level}, {info.rank.name}</dt><dd>{xp} XP</dd></div><div><dt>Aulas da época</dt><dd>{A.seasonLessons(p)} ({(A.seasonPct(p) * 100).toFixed(0)}%)</dd></div><div><dt>Tempo registado</dt><dd>{hm(min.total)}</dd></div><div><dt>Consistência, 30 dias</dt><dd>{Math.round(k.pct * 100)}%</dd></div><div><dt>Quests concluídas</dt><dd>{quests}</dd></div><div><dt>Achievements</dt><dd>{Object.keys(p.achievements).length} de {ACHIEVEMENTS.length}</dd></div><div><dt>Competências concluídas</dt><dd>{done}</dd></div><div><dt>Competências dominadas</dt><dd>{mast}</dd></div></dl>
    {series.length > 1 && <section><h2>{xp >= plan ? 'Estás a par do plano completo' : `${Math.round(xp / plan * 100)}% do XP do plano completo`}</h2><p class="note">O plano supõe tudo feito, todos os dias. Ficar abaixo é normal: 89% dele chega ao nível 31.</p><Line series={series} /></section>}
    <section><h2>Dias ativos</h2><Heat act={act} today={today} /></section>
    <section><h2>O que recordas</h2>
      <p class="note">{obj.length ? `${Math.round(obj.filter(a => a.correct).length / obj.length * 100)}% de respostas certas em ${obj.length} perguntas corrigidas pela app. ` : ''}O valor por categoria junta essas respostas à tua autoavaliação.</p>
      <table class="cats"><thead><tr><th>Categoria</th><th>Aulas</th><th>Recordação</th></tr></thead><tbody>{cats.map(x => <tr key={x.id}><td><Cat id={x.id} /></td><td>{x.lessons}</td><td>{x.answers >= A.MIN_SAMPLE ? `${Math.round(x.recall! * 100)}%` : <span class="soft">Poucos dados</span>}</td></tr>)}</tbody></table>
      {(str.strong.length > 0 || str.weak.length > 0) && <div class="insight">{str.strong.length > 0 && <p><Icon name="peak" size={20} /><span><b>Pontos fortes:</b> {str.strong.slice(0, 3).map(name).join(', ')}.</span></p>}{str.weak.length > 0 && <p><Icon name="repeat" size={20} /><span><b>Precisam de revisão:</b> {str.weak.map(name).join(', ')}.</span></p>}</div>}</section>
    <section><h2>Tempo por categoria</h2><p class="note">Medido durante as aulas.</p><div class="hbars">{cats.map(x => <div key={x.id}><span>{x.name}</span><b>{hm(x.minutes)}</b><i style={{ width: `${x.minutes / maxMin * 100}%`, background: `var(--c-${x.id})` }} /></div>)}</div>
      <p class="note">Aulas {hm(min.lessons)}, revisões {hm(min.reviews)}, práticas {hm(min.practice)} (registadas por ti).</p></section>
    <section><h2>Mês a mês</h2><table><thead><tr><th>Mês</th><th>Aulas</th><th>XP</th><th>Avaliação</th></tr></thead><tbody>{mon.filter(x => x.key <= monthKey(today)).map(x => <tr key={x.key}><td>{x.name}</td><td>{x.lessons} de {x.days}</td><td>{x.xp}</td><td>{x.assessment === null ? <span class="soft">Por fazer</span> : `${Math.round(x.assessment * 100)}%`}</td></tr>)}</tbody></table></section>
  </main>
}
