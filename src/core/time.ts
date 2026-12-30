/**
 * Datas. Regra única: um "dia" é uma string YYYY-MM-DD no fuso Atlantic/Azores.
 * A aritmética de dias é feita em UTC puro sobre essa string, por isso a mudança
 * de hora nunca cria nem elimina dias.
 */
export const TZ = 'Atlantic/Azores'
export type Day = string

const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })

export function dayOf(instant: Date): Day {
  const p = Object.fromEntries(fmt.formatToParts(instant).map(x => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}
const ms = (d: Day) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))
export function addDays(d: Day, n: number): Day {
  return new Date(ms(d) + n * 864e5).toISOString().slice(0, 10)
}
/** b - a, em dias. */
export const diffDays = (a: Day, b: Day) => Math.round((ms(b) - ms(a)) / 864e5)
export const yearOf = (d: Day) => +d.slice(0, 4)
export const monthOf = (d: Day) => +d.slice(5, 7)
export const monthKey = (d: Day) => d.slice(0, 7)
export const dayOfYear = (d: Day) => diffDays(`${d.slice(0, 4)}-01-01`, d) + 1
export const daysInYear = (y: number) => diffDays(`${y}-01-01`, `${y + 1}-01-01`)
export const daysInMonth = (key: string) => new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7), 0)).getUTCDate()
/** 0 = domingo … 6 = sábado */
export const weekday = (d: Day) => new Date(ms(d)).getUTCDay()
export function isDay(s: unknown): s is Day {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(ms(s)) && addDays(s, 0) === s
}
export function formatDay(d: Day, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-PT', { timeZone: 'UTC', ...o }).format(new Date(ms(d)))
  // O pt-PT abrevia "14 de maio" para "14/05"; preferimos "14 mai".
  if (opts.month === 'short') return [opts.day && +d.slice(8), f({ month: 'short' }).replace('.', '')].filter(Boolean).join(' ')
  return f(opts).replace('-feira', '')
}
/** Milissegundos até à próxima meia-noite dos Açores (procura binária: imune à mudança de hora). */
export function msToNextDay(now: Date): number {
  const today = dayOf(now)
  let lo = 0, hi = 26 * 36e5
  while (hi - lo > 500) {
    const mid = (lo + hi) / 2
    if (dayOf(new Date(now.getTime() + mid)) === today) lo = mid; else hi = mid
  }
  return hi
}
