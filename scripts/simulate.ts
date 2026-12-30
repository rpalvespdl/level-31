import { RANKS, XP, XP_PER_LEVEL } from '../src/core/config.ts'
const max = { lesson: 365, practice: 104, assessment: 12, major: 3, annual: 1 }
const run = (f: { lesson: number; practice: number; assessment: number; major: number; annual: number }) =>
  Math.round(max.lesson * f.lesson) * XP.lesson + Math.round(max.practice * f.practice) * XP.practice + Math.round(max.assessment * f.assessment) * XP.assessment + f.major * XP.major + f.annual * XP.annual
const cases = {
  'Máximo teórico': { lesson: 1, practice: 1, assessment: 1, major: 3, annual: 1 },
  'Excelente (90/85%)': { lesson: .9, practice: .85, assessment: 1, major: 3, annual: 1 },
  'Forte (80/70%)': { lesson: .8, practice: .7, assessment: .9, major: 3, annual: 1 },
  'Realista com turnos (65/50%)': { lesson: .65, practice: .5, assessment: .75, major: 2, annual: 1 },
  'Só aulas, todas': { lesson: 1, practice: 0, assessment: 0, major: 0, annual: 0 },
  'Irregular (35/20%)': { lesson: .35, practice: .2, assessment: .4, major: 1, annual: 0 },
}
for (const [n, f] of Object.entries(cases)) {
  const xp = run(f), lvl = Math.floor(xp / XP_PER_LEVEL) + 1
  console.log(n.padEnd(32), String(xp).padStart(5), 'XP  nível', String(lvl).padStart(2), ' ', RANKS.findLast(r => lvl >= r.from)!.name)
}
