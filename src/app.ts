/** Estado da app: liga o motor puro (src/core) ao armazenamento, ao relógio e ao ecrã. */
import { useEffect, useState } from 'preact/hooks'
import { Store, type Data } from './core/db.ts'
import { validateProgress } from './core/backup.ts'
import { DATA_VERSION, newProgress, totalXp, levelInfo } from './core/progress.ts'
import { unlockAchievements, type Achievement } from './core/achievements.ts'
import { withStarter } from './core/content.ts'
import { STARTER } from './data/starter.ts'
import { dayOf, msToNextDay, type Day } from './core/time.ts'
import { demoData, DEMO_NOW } from './demo.ts'

/* Relógio. Em demonstração corre a partir de uma data simulada. */
const flag = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
export const isDemo = flag('l31-demo') === '1'
const started = Date.now()
export const now = () => isDemo ? new Date(+DEMO_NOW + Date.now() - started) : new Date()
export function setDemo(on: boolean) { if (on) localStorage.setItem('l31-demo', '1'); else localStorage.removeItem('l31-demo'); location.hash = '#/today'; location.reload() }

export type Celebration = { type: 'level'; level: number; rank?: string } | { type: 'achievement'; a: Achievement }
export type Toast = { id: number; text: string; action?: { label: string; run: () => void } }

let data: Data, store: Store, today: Day
let celebrations: Celebration[] = [], toast: Toast | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const channel = 'BroadcastChannel' in globalThis ? new BroadcastChannel(isDemo ? 'l31-demo' : 'l31') : null

export function useApp() {
  const [, tick] = useState(0)
  useEffect(() => { const l = () => tick(n => n + 1); listeners.add(l); l(); return () => { listeners.delete(l) } }, [])
  return { p: data.progress, c: data.content, today, celebrations, toast }
}
export const getStore = () => store

let toastTimer = 0
export function notify(text: string, action?: Toast['action']) {
  clearTimeout(toastTimer); toast = { id: Date.now(), text, action }; emit()
  toastTimer = window.setTimeout(() => { toast = null; emit() }, action ? 12000 : 3500)
}
export const dismissToast = () => { toast = null; emit() }
export const nextCelebration = () => { celebrations = celebrations.slice(1); emit() }

/** Única porta de escrita. Grava primeiro, mostra depois. */
export async function act(fn: (d: Data, now: Date) => Data, opts: { snapshot?: string; quiet?: boolean } = {}): Promise<boolean> {
  const t = now(), before = data.progress
  let fresh: Achievement[] = []
  try {
    data = await store.update(data, d => {
      const next = fn(d, t)
      if (next === d || opts.quiet) return next
      const u = unlockAchievements(next.progress, t); fresh = u.fresh
      return { ...next, progress: u.progress }
    }, opts.snapshot ? { day: dayOf(t), at: t.toISOString(), reason: opts.snapshot } : undefined)
  } catch (e) {
    console.error(e)
    notify('Não consegui gravar. Verifica o espaço livre do telemóvel e tenta outra vez.')
    return false
  }
  if (!opts.quiet) {
    const a = levelInfo(totalXp(before)), b = levelInfo(totalXp(data.progress))
    if (b.level > a.level) celebrations = [...celebrations, { type: 'level', level: b.level, rank: b.rank.name !== a.rank.name ? b.rank.name : undefined }]
    celebrations = [...celebrations, ...fresh.map(x => ({ type: 'achievement' as const, a: x }))]
  }
  emit(); channel?.postMessage('changed')
  return true
}
/** Atalho para alterações só ao progresso. */
export const progress = (fn: (p: Data['progress'], now: Date) => Data['progress']) => act((d, t) => { const p = fn(d.progress, t); return p === d.progress ? d : { ...d, progress: p } })

function watchDay() {
  let timer = 0
  const check = () => {
    const d = dayOf(now())
    if (d !== today) { today = d; emit(); void dailySnapshot() }
    clearTimeout(timer); timer = window.setTimeout(check, Math.min(msToNextDay(now()) + 1000, 36e5))
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
  check()
}
async function dailySnapshot() {
  const last = (await store.snapshots()).find(s => s.reason === 'diário')
  if (last?.day !== today) await act(d => d, { snapshot: 'diário', quiet: true })
}
export async function boot() {
  today = dayOf(now())
  store = await Store.open(isDemo ? 'level31-demo' : 'level31')
  const initial: Data = isDemo ? demoData() : { progress: newProgress(now()), content: withStarter({ lessons: {}, assessments: {} }, STARTER) }
  const saved = await store.load(), migrating = saved && saved.progress.version !== DATA_VERSION
  data = await store.update(initial, stored => {
    const d = stored.progress.version === DATA_VERSION ? stored : { ...stored, progress: validateProgress(stored.progress) }
    const c = withStarter(d.content, STARTER, d.progress.completions); return c === d.content ? d : { ...d, content: c }
  }, migrating ? { day: today, at: now().toISOString(), reason: 'antes de atualizar' } : undefined)
  channel?.addEventListener('message', async () => { const d = await store.load(); if (d) { data = d; emit() } })
  watchDay()
  if (!isDemo) { void dailySnapshot(); navigator.storage?.persist?.().catch(() => {}) }
}

/* Rotas: #/ecrã/argumento */
const parse = () => { const [, name = 'today', ...rest] = location.hash.split('/'); return { name: name || 'today', arg: decodeURIComponent(rest.join('/')) } }
export function useRoute() {
  const [r, set] = useState(parse)
  useEffect(() => { const f = () => { set(parse()); scrollTo(0, 0) }; set(parse()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}
export const go = (path: string) => { location.hash = `#/${path}` }
export const back = (fallback = 'today') => { if (history.length > 1) history.back(); else go(fallback) }

/* Ficheiros */
export async function saveFile(name: string, text: string, type: string): Promise<boolean> {
  const file = new File([text], name, { type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return true } catch (e) { if ((e as Error).name === 'AbortError') return false }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4)
  return true
}
export async function copy(text: string, ok: string) {
  try { await navigator.clipboard.writeText(text); notify(ok) } catch { notify('O browser não deixou copiar. Seleciona o texto e copia à mão.') }
}
export function applyTheme(t: 'dark' | 'light' | 'auto') {
  try { localStorage.setItem('l31-theme', t) } catch { /* sem armazenamento, fica o tema da sessão */ }
  const v = t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t
  document.documentElement.dataset.theme = v
  document.querySelector('meta[name=theme-color]')!.setAttribute('content', v === 'light' ? '#e9efec' : '#10252d')
}
