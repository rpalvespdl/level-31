/** Gera os PNG a partir de public/icon.svg. Só é preciso correr quando o ícone muda. */
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
const svg = readFileSync('public/icon.svg', 'utf8'), b = await chromium.launch({ executablePath: process.env.CHROME })
for (const [name, size, full] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-180', 180, 1], ['icon-maskable', 512, 1]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } })
  const s = full ? svg.replace('rx="112"', '').replace('<g fill', '<g transform="translate(51 51) scale(.8)"><g fill').replace('</svg>', '</g></svg>') : svg
  await p.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${s}`)
  await p.screenshot({ path: `public/${name}.png`, omitBackground: true }); await p.close()
}
await b.close()
