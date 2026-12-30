/** Capturas para revisão visual: node scripts/shots.mjs <pasta> [dark|light] [ecrã...] */
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const [dir = '/tmp/shots', theme = 'dark', ...only] = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME }), c = await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, locale: 'pt-PT' })
await c.addInitScript(t => { localStorage.setItem('l31-demo', '1'); localStorage.setItem('l31-theme', t) }, theme)
const p = await c.newPage(); await p.goto('http://localhost:4173/level-31/'); await p.waitForSelector('nav')
for (const r of only.length ? only : ['today', 'skills', 'tree/com', 'quests', 'mission/T2:W20', 'journal', 'profile', 'stats', 'calendar', 'achievements', 'content', 'settings']) {
  await p.goto(`http://localhost:4173/level-31/#/${r}`); await p.waitForTimeout(900)
  await p.screenshot({ path: `${dir}/${theme}-${r.replaceAll(/[/:]/g, '_')}.png`, fullPage: ['stats', 'today'].includes(r) })
}
await b.close()
