/**
 * A ilha da época: 12 curvas de nível, uma por mês, da costa (janeiro) ao cume (dezembro).
 * Cada traço é um dia. Uma aula concluída acende o seu traço com a cor da categoria.
 */
import { CATEGORIES, SEASON, SEASON_START } from '../core/config.ts'
import { addDays, dayOfYear, daysInMonth } from '../core/time.ts'
import type { Progress } from '../core/types.ts'

const C = 100
function point(ring: number, t: number): [number, number] {
  const a = t * Math.PI * 2 - Math.PI / 2, k = 1 - ring / 13
  const wobble = 1 + k * (.1 * Math.sin(2 * a + .6) + .06 * Math.sin(3 * a + 2.1) + .03 * Math.sin(5 * a + .4))
  const r = (92 - ring * 5.6) * wobble * .9
  return [C + r * Math.cos(a) + ring * .35, C + r * Math.sin(a) - ring * .3]
}
interface Seg { doy: number; d: string; mid: [number, number] }
const SEGS: Seg[] = Array.from({ length: 12 }, (_, m) => {
  const key = `${SEASON}-${String(m + 1).padStart(2, '0')}`, n = daysInMonth(key)
  return Array.from({ length: n }, (_, i) => {
    const gap = .16 + m * .012, pts = [gap, .5, 1 - gap].map(o => point(m, (i + o) / n))
    return { doy: dayOfYear(`${key}-${String(i + 1).padStart(2, '0')}`), d: `M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}`, mid: pts[1] }
  })
}).flat()

export function Island({ p, today, label, size }: { p: Progress; today: string; label?: string; size?: number }) {
  const done = new Map(Object.values(p.completions).filter(x => x.date >= SEASON_START).map(x => [dayOfYear(x.date), x.category]))
  const doy = today.startsWith(String(SEASON)) ? dayOfYear(today) : 0, now = SEGS[doy - 1]
  const rest = SEGS.filter(s => !done.has(s.doy)).map(s => s.d).join('')
  return (
    <svg class="island" viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`Mapa da época: ${done.size} de 365 aulas concluídas`}>
      <path d={rest} class="island-rest" />
      {CATEGORIES.map(c => <path key={c.id} d={SEGS.filter(s => done.get(s.doy) === c.id).map(s => s.d).join('')} style={{ stroke: `var(--c-${c.id})` }} />)}
      {now && <circle cx={now.mid[0]} cy={now.mid[1]} r="4.600" class="island-now" />}
      {label && <text x="104" y="97" text-anchor="middle" dominant-baseline="central" class="island-label">{label}</text>}
    </svg>
  )
}
export const seasonDay = (n: number) => addDays(SEASON_START, n - 1)
