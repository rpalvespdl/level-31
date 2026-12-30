import { describe, expect, it } from 'vitest'
import { addDays, dayOf, dayOfYear, daysInMonth, daysInYear, diffDays, isDay, msToNextDay, weekday } from '../../src/core/time.ts'
import { blockOfDay, blockOfWeek, phaseOf, weekEnd, weekOf, weekStart, WEEKS, perspectiveOf } from '../../src/core/config.ts'

describe('fuso dos Açores', () => {
  it('usa UTC-1 no inverno e UTC+0 no verão', () => {
    expect(dayOf(new Date('2027-01-01T00:59:59Z'))).toBe('2026-12-31')
    expect(dayOf(new Date('2027-01-01T01:00:00Z'))).toBe('2027-01-01')
    expect(dayOf(new Date('2027-07-15T00:00:00Z'))).toBe('2027-07-15')
    expect(dayOf(new Date('2027-07-14T23:59:59Z'))).toBe('2027-07-14')
  })
  it('primeiro e último instante de 2027', () => {
    expect(phaseOf(dayOf(new Date('2027-01-01T00:59:59Z')))).toBe('before')
    expect(phaseOf(dayOf(new Date('2028-01-01T00:59:59Z')))).toBe('during')
    expect(phaseOf(dayOf(new Date('2028-01-01T01:00:00Z')))).toBe('after')
  })
  it('a mudança de hora não salta nem repete dias', () => {
    for (const [a, b] of [['2027-03-27T12:00:00Z', '2027-03-30T12:00:00Z'], ['2027-10-30T12:00:00Z', '2027-11-02T12:00:00Z']]) {
      const seen: string[] = []
      for (let t = +new Date(a); t <= +new Date(b); t += 15 * 60e3) { const d = dayOf(new Date(t)); if (seen.at(-1) !== d) seen.push(d) }
      expect(seen).toHaveLength(4)
      seen.slice(1).forEach((d, i) => expect(d).toBe(addDays(seen[i], 1)))
    }
  })
  it('sabe quanto falta para a meia-noite nos dias de 23 e 25 horas', () => {
    const h = (s: string) => msToNextDay(new Date(s)) / 36e5
    expect(h('2027-03-28T01:00:00Z')).toBeCloseTo(23, 2)
    expect(h('2027-10-31T00:00:00Z')).toBeCloseTo(25, 2)
    expect(h('2027-06-01T00:00:00Z')).toBeCloseTo(24, 2)
  })
})
describe('calendário da época', () => {
  it('2027 tem 365 dias e começa a uma sexta', () => {
    expect(daysInYear(2027)).toBe(365); expect(dayOfYear('2027-12-31')).toBe(365); expect(weekday('2027-01-01')).toBe(5); expect(perspectiveOf('2027-01-01')).toBe('tecnologia')
    expect(daysInMonth('2027-02')).toBe(28); expect(diffDays('2027-01-01', '2027-12-31')).toBe(364)
  })
  it('valida datas', () => { expect(isDay('2027-02-29')).toBe(false); expect(isDay('2028-02-29')).toBe(true); expect(isDay('2027-1-1')).toBe(false) })
  it('as 52 semanas cobrem o ano sem buracos', () => {
    let d = '2027-01-01'
    for (let w = 1; w <= WEEKS; w++) { expect(weekStart(w)).toBe(d); for (; d <= weekEnd(w); d = addDays(d, 1)) expect(weekOf(d)).toBe(w) }
    expect(d).toBe('2028-01-01')
  })
  it('muda de quadrimestre nas datas certas', () => {
    expect(['2027-04-30', '2027-05-01', '2027-08-31', '2027-09-01'].map(d => blockOfDay(d).id)).toEqual(['com', 'tec', 'tec', 'fr'])
    expect([17, 18, 35, 36].map(w => blockOfWeek(w).id)).toEqual(['com', 'tec', 'tec', 'fr'])
  })
})
