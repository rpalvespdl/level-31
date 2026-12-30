import { useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { NODES, TREES, type SkillNode } from '../data/skills.ts'
import { MISSIONS } from '../data/missions.ts'
import { formatDay } from '../core/time.ts'
import { weekOf } from '../core/config.ts'
import { notify, progress, useApp, useDraft } from '../app.ts'
import { Bar, Row, Sheet, Tabs, Top, plural } from './kit.tsx'

const STATE: Record<P.NodeState, string> = { locked: 'Bloqueada', available: 'Disponível', learning: 'Em aprendizagem', completed: 'Concluída', mastered: 'Dominada' }

/** Cada nó é um pequeno relevo: mais curvas de nível, mais conhecimento. O cume marca domínio. */
function Glyph({ state, pct }: { state: P.NodeState; pct: number }) {
  const len = 2 * Math.PI * 25
  return <g class={`glyph ${state}`}>
    <circle r="25" class="g-base" />
    {state === 'learning' && <circle r="25" class="g-arc" stroke-dasharray={`${Math.max(.08, pct) * len} ${len}`} transform="rotate(-90)" />}
    {(state === 'completed' || state === 'mastered') && <><circle r="18" class="g-fill" /></>}
    {state === 'mastered' && <circle r="31" class="g-ring" />}
    {state === 'locked' ? <path d="M-5 -1V-4a5 5 0 0 1 10 0v3M-7 -1h14v9h-14Z" class="g-icon" />
      : state === 'mastered' ? <path d="M-11 8 -2 -8 3 1 6 -3 12 8Z" class="g-peak" />
      : state === 'completed' ? <path d="M-7 0l5 5 9-10" class="g-icon" />
      : <circle r={state === 'learning' ? 6 : 3.500} class="g-dot" />}
  </g>
}
export function Skills() {
  const { p } = useApp(), map = P.skillMap(p)
  return <main><h1 class="page">Skills</h1><p class="lead">Concluir é ter feito. Dominar é conseguir provar.</p>
    <div class="trees">{TREES.map(t => { const x = P.treeProgress(map, t.id)
      return <a key={t.id} href={`#/tree/${t.id}`} class="tree-card"><svg viewBox="0 0 96 60" aria-hidden="true">{t.nodes.map(n => { const max = Math.max(...t.nodes.map(k => k.row)) || 1; return <circle key={n.id} cx={16 + n.branch * 32} cy={7 + n.row / max * 46} r={map[n.id].state === 'mastered' ? 5 : 3.600} class={`mini ${map[n.id].state}`} /> })}</svg>
        <span class="row-main"><b>{t.name}</b><small>{t.tagline}</small><Bar value={x.pct} label={`Conclusão de ${t.name}`} /><small>{x.completed} de {x.total} concluídas{x.mastered > 0 && `, ${plural(x.mastered, 'dominada', 'dominadas')}`}</small></span></a> })}</div>
  </main>
}
const W = 360, ROW = 118
const pos = (n: SkillNode) => [60 + n.branch * 120, 48 + n.row * ROW] as const
const wrap = (s: string) => { const w = s.split(' '), out = ['']; for (const x of w) { if ((out.at(-1) + ' ' + x).trim().length > 15) out.push(x); else out[out.length - 1] = `${out.at(-1)} ${x}`.trim() } return out.slice(0, 2) }

export function Tree({ arg }: { arg: string }) {
  const [id, pre] = arg.split('/'), { p } = useApp(), map = P.skillMap(p), t = TREES.find(x => x.id === id) ?? TREES[0]
  const [sel, select] = useState<string | null>(pre && NODES[pre] ? pre : null), [view, setView] = useState<'mapa' | 'lista'>('mapa')
  const x = P.treeProgress(map, t.id), h = 48 + Math.max(...t.nodes.map(n => n.row)) * ROW + 78
  return <main><Top title={t.name} to="skills" />
    <p class="lead">{t.tagline}</p>
    <div class="tree-stats"><Bar value={x.pct} label="Conclusão" /><small>{Math.round(x.pct * 100)}% concluída, {plural(x.mastered, 'competência dominada', 'competências dominadas')}</small></div>
    <Tabs label="Vista" value={view} onChange={setView} items={[['mapa', 'Árvore'], ['lista', 'Lista']]} />
    {view === 'mapa' ? <>
      <div class="branches" aria-hidden="true">{t.branches.map(b => <span key={b}>{b}</span>)}</div>
      <svg class="tree" viewBox={`0 0 ${W} ${h}`} role="group" aria-label={`Árvore de ${t.name}`}>
        {t.nodes.flatMap(n => { const [bx, by] = pos(n), from = n.requires.length ? n.requires : t.open && n.row > 0 ? [t.nodes.find(m => m.branch === n.branch && m.row === n.row - 1)!.id] : []
          return from.map(r => { const [ax, ay] = pos(NODES[r]), on = ['completed', 'mastered'].includes(map[r].state); return <path key={r + n.id} class={`edge ${on ? 'on' : ''}`} d={ax === bx ? `M${ax} ${ay + 27}V${by - 27}` : `M${ax} ${ay + 27}C${ax} ${ay + 88} ${bx} ${by - 84} ${bx} ${by - 27}`} /> }) })}
        {t.nodes.map(n => { const [cx, cy] = pos(n), i = map[n.id]
          return <g key={n.id} class="node" transform={`translate(${cx} ${cy})`} role="button" tabIndex={0} aria-label={`${n.name}: ${STATE[i.state]}`} onClick={() => select(n.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.id) } }}>
            <rect x="-58" y="-34" width="116" height="106" fill="transparent" /><rect class="label-bg" x="-54" y="35" width="108" height={wrap(n.name).length * 16 + 4} rx="4" /><Glyph state={i.state} pct={i.done / i.need} />
            {wrap(n.name).map((l, j) => <text key={j} y={48 + j * 16} text-anchor="middle">{l}</text>)}</g> })}
      </svg></>
      : <div class="list">{t.nodes.map(n => <button key={n.id} class="row" onClick={() => select(n.id)}><svg viewBox="-34 -34 68 68" width="44" height="44" aria-hidden="true"><Glyph state={map[n.id].state} pct={map[n.id].done / n.need} /></svg><span class="row-main"><b>{n.name}</b><small>{STATE[map[n.id].state]}, {t.branches[n.branch]}</small></span></button>)}</div>}
    {sel && <NodeSheet n={NODES[sel]} info={map[sel]} onClose={() => select(null)} />}
  </main>
}
function NodeSheet({ n, info, onClose }: { n: SkillNode; info: P.NodeInfo; onClose: () => void }) {
  const { p, today } = useApp(), draft = useDraft(`prova-${n.id}`, ''), text = draft.v, week = today < '2027-01-01' ? 0 : weekOf(today)
  const missions = MISSIONS.filter(m => m.skill === n.id), lessons = Object.values(p.completions).filter(x => n.month ? +x.date.slice(5, 7) === n.month && x.date >= '2027' : x.skills.includes(n.id))
  const demo = p.skills[n.id]?.demo, missing = n.requires.filter(r => !['completed', 'mastered'].includes(P.skillMap(p)[r].state))
  const prove = async () => { if (await progress((x, t) => P.demonstrateSkill(x, n.id, text, t))) { draft.clear(); notify(`${n.name}: dominada`) } }
  return <Sheet title={n.name} onClose={onClose}>
    <p class={`state ${info.state}`}>{STATE[info.state]}{n.advanced ? ', nível avançado' : ', fundamentos'}</p><p>{n.desc}</p>
    {info.state === 'locked' && <><p class="note">Fica mais fácil depois de {missing.map(r => NODES[r].name).join(' e ')}. Se já tens bases, podes começar por aqui.</p><button class="btn quiet" onClick={() => progress((x, t) => P.startSkill(x, n.id, t))}>Já tenho bases, começar</button></>}
    <h3>Conclusão</h3><Bar value={info.done / info.need} label="Atividades feitas" /><p class="note">{Math.min(info.done, info.need)} de {info.need} {n.month ? 'aulas do tema' : 'atividades'}</p>
    <h3>Prova de domínio</h3><p>{n.mastery}</p>
    {n.month && n.advanced && <p class="note">{info.retained} {info.retained === 1 ? 'pergunta retida' : 'perguntas retidas'} de {info.cards} revistas.</p>}
    {demo ? <blockquote>{demo.text}<small>{formatDay(demo.day, { day: 'numeric', month: 'long', year: 'numeric' })}</small></blockquote>
      : !n.month && (info.state === 'completed' ? <><label class="field"><span>Descreve a tua demonstração: o que fizeste, com quem e que resultado teve</span><textarea rows={4} value={text} onInput={e => draft.set(e.currentTarget.value)} /></label><button class="btn" disabled={text.trim().length < 80} onClick={prove}>Registar demonstração</button>{text.trim().length < 80 && <p class="note">Faltam {80 - text.trim().length} caracteres.</p>}</> : <p class="note">Podes registar a prova quando concluíres as atividades.</p>)}
    {(missions.length > 0 || lessons.length > 0) && <><h3>Atividades</h3><div class="list">{missions.map(m => <Row key={m.key} href={m.week <= week ? `mission/${m.key}` : undefined} icon={p.practices[m.key]?.doneAt ? 'check' : 'quests'} title={m.title} sub={`Semana ${m.week}`} />)}{lessons.slice(-5).map(x => <Row key={x.lessonId} href={`lesson/${x.lessonId}`} icon="journal" title={x.title} sub={formatDay(x.date, { day: 'numeric', month: 'long' })} />)}</div></>}
  </Sheet>
}
