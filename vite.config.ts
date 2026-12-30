import preact from '@preact/preset-vite'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/** Gera dist/sw.js com a lista exata de ficheiros do build, sem dependências extra. */
const serviceWorker = (): Plugin => ({
  name: 'level31-sw', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    const page = bundle['index.html']
    if (page?.type !== 'asset') throw new Error('Falta index.html no build.')
    const files = [...Object.keys(bundle).filter(f => f !== 'index.html' && !f.endsWith('.woff')).map(f => `./${f}`), ...readdirSync('public').map(f => `./${f}`)]
    const h = createHash('sha256')
    for (const [k, v] of Object.entries(bundle)) h.update(k).update(v.type === 'chunk' ? v.code : v.source)
    for (const f of readdirSync('public')) h.update(readFileSync(`public/${f}`))
    const version = h.digest('hex').slice(0, 10)
    page.source = String(page.source).replace('__BUILD__', version)
    const source = readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files))
    this.emitFile({ type: 'asset', fileName: 'sw.js', source })
  },
})
export default defineConfig({
  base: './',
  plugins: [preact(), serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync('package.json', 'utf8')).version) },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  // @ts-expect-error opções do Vitest
  test: { include: ['tests/unit/**/*.test.ts'] },
})
