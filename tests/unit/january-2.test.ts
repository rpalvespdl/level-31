import { expect, it } from 'vitest'
import raw from '../../src/data/january-2.json'
import { parseContent } from '../../src/core/content.ts'
import { perspectiveOf } from '../../src/core/config.ts'
import { addDays } from '../../src/core/time.ts'

it('as aulas de 15 a 31 de janeiro são válidas, seguidas e na categoria do dia', () => {
  const r = parseContent(JSON.stringify(raw), '2027-01-15')
  expect(r.errors).toEqual([]); expect(r.warnings).toEqual([])
  expect(r.lessons.map(l => l.date)).toEqual(Array.from({ length: 17 }, (_, i) => addDays('2027-01-15', i)))
  for (const l of r.lessons) {
    expect(l.category).toBe(perspectiveOf(l.date))
    expect(l.sources.length && l.sources.every(s => s.url)).toBeTruthy()
    expect(new Set(l.questions.map(q => q.type))).toEqual(new Set(['choice', 'open']))
  }
})
