import { useState } from 'preact/hooks'
import { SEASON, SEASON_DAYS, SEASON_START } from '../core/config.ts'
import { addDays, dayOfYear, formatDay, weekday, type Day } from '../core/time.ts'
import { hm } from './kit.tsx'

/** XP acumulado: linha cheia é o real, tracejada é o plano. Toca ou arrasta para ler valores. */
export function Line({ series }: { series: { day: Day; real: number; plan: number }[] }) {
  const [at, set] = useState<number | null>(null)
  const W = 340, H = 170, L = 38, B = 22, T = 10, n = series.length, max = Math.max(50, ...series.map(s => Math.max(s.plan, s.real)))
  const step = [50, 100, 250, 500, 1000, 2000].find(s => max / s <= 4) ?? 2500, top = Math.ceil(max / step) * step
  const x = (i: number) => L + i / Math.max(1, n - 1) * (W - L - 8), y = (v: number) => T + (1 - v / top) * (H - T - B), path = (k: 'real' | 'plan') => series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s[k]).toFixed(1)}`).join('')
  const s = series[at ?? n - 1], i = at ?? n - 1
  const move = (e: PointerEvent) => { const r = (e.currentTarget as Element).getBoundingClientRect(); set(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - 8) * (n - 1))))) }
  return <figure class="chart"><figcaption><span class="k-line" />Real <b>{s.real}</b><span class="k-line plan" />Plano <b>{s.plan}</b><small>{formatDay(s.day, { day: 'numeric', month: 'short' })}</small></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`XP acumulado: ${series[n - 1].real} de ${series[n - 1].plan} planeados`} onPointerDown={move} onPointerMove={move} onPointerLeave={() => set(null)}>
      {Array.from({ length: top / step + 1 }, (_, k) => <g key={k}><line x1={L} x2={W - 8} y1={y(k * step)} y2={y(k * step)} class="grid" /><text x={L - 6} y={y(k * step) + 4} text-anchor="end">{k * step}</text></g>)}
      <path d={path('plan')} class="l-plan" /><path d={path('real')} class="l-real" />
      <line x1={x(i)} x2={x(i)} y1={T} y2={H - B} class={at === null ? 'cross off' : 'cross'} /><circle cx={x(i)} cy={y(s.real)} r="4.500" class="dot" />
      <text x={L} y={H - 5}>{formatDay(series[0].day, { day: 'numeric', month: 'short' })}</text><text x={W - 8} y={H - 5} text-anchor="end">{formatDay(series[n - 1].day, { day: 'numeric', month: 'short' })}</text>
    </svg></figure>
}
/** Calendário anual de atividade, por minutos registados. */
export function Heat({ act, today }: { act: Map<Day, { minutes: number; lessons: number }>; today: Day }) {
  const [sel, set] = useState<Day | null>(null), off = (weekday(SEASON_START) + 6) % 7, level = (m: number) => m === 0 ? 0 : m < 10 ? 1 : m < 30 ? 2 : m < 75 ? 3 : 4
  const days = Array.from({ length: SEASON_DAYS }, (_, i) => addDays(SEASON_START, i)), g = 13
  const info = sel ?? (today.startsWith(String(SEASON)) ? today : null)
  return <figure class="heat"><div class="heat-scroll" tabIndex={0} role="group" aria-label="Mapa de atividade do ano" ref={el => { if (el && !el.dataset.set) { el.dataset.set = '1'; el.scrollLeft = (dayOfYear(today) / 7) * g - 200 } }}><svg width={54 * g} height={7 * g + 18} role="img" aria-label={`${[...act.keys()].filter(d => d >= SEASON_START).length} dias ativos na época`}>
    {days.map((d, i) => { const k = i + off, m = act.get(d)?.minutes ?? 0; return <rect key={d} x={Math.floor(k / 7) * g} y={16 + (k % 7) * g} width={g - 2} height={g - 2} rx="2.500" class={`h${level(m)} ${d > today ? 'future' : ''} ${d === sel ? 'sel' : ''}`} onClick={() => set(d)} /> })}
    {days.filter(d => d.endsWith('-01')).map(d => <text key={d} x={Math.floor((dayOfYear(d) - 1 + off) / 7) * g} y="10">{formatDay(d, { month: 'short' }).replace('.', '')}</text>)}
  </svg></div><figcaption>{info ? `${formatDay(info, { day: 'numeric', month: 'long' })}: ${act.has(info) ? hm(act.get(info)!.minutes) : 'sem atividade'}` : 'Toca num dia para ver o tempo.'}<span class="heat-key">0<i class="h0" /><i class="h1" /><i class="h2" /><i class="h3" /><i class="h4" />75+ min</span></figcaption></figure>
}
