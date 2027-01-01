import { render, type ComponentChildren } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-500.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/alegreya-sans/latin-800.css'
import '@fontsource/alegreya/latin-400.css'
import '@fontsource/alegreya/latin-400-italic.css'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya/latin-800.css'
import './styles.css'
import * as P from './core/progress.ts'
import { boot, dismissToast, getStore, isDemo, nextCelebration, offerUpdate, progress, setDemo, useApp, useRoute, type Celebration } from './app.ts'
import { Icon, type IconName } from './ui/icons.tsx'
import { Roadmap, Today } from './ui/today.tsx'
import { LessonScreen, Review } from './ui/lesson.tsx'
import { Skills, Tree } from './ui/skills.tsx'
import { Assessment, Challenge, MajorQuest, Mission, Quests, Reflect } from './ui/quests.tsx'
import { Journal, NoteEditor } from './ui/journal.tsx'
import { Achievements, Calendar, Medal, Profile, RARITY, Stats, XpHistory } from './ui/profile.tsx'
import { ContentScreen } from './ui/content.tsx'
import { RestoreButton, Settings, ShiftForm } from './ui/settings.tsx'
import { Island } from './ui/island.tsx'
import './ui/install.ts'

const NAV: [string, string, IconName][] = [['today', 'Today', 'today'], ['skills', 'Skills', 'skills'], ['quests', 'Quests', 'quests'], ['journal', 'Journal', 'journal'], ['profile', 'Profile', 'profile']]
const PARENT: Record<string, string> = { tree: 'skills', mission: 'quests', assessment: 'quests', challenge: 'quests', major: 'quests', reflect: 'quests', roadmap: 'quests', note: 'journal', stats: 'profile', calendar: 'profile', achievements: 'profile', xp: 'profile', content: 'profile', settings: 'profile' }
const FOCUS = new Set(['lesson', 'review', 'assessment'])

function Screen({ name, arg }: { name: string; arg: string }): ComponentChildren {
  switch (name) {
    case 'lesson': return <LessonScreen id={arg} />
    case 'review': return <Review limit={+arg || undefined} />
    case 'skills': return <Skills />
    case 'tree': return <Tree arg={arg} key={arg} />
    case 'quests': return <Quests arg={arg} />
    case 'mission': return <Mission id={arg} key={arg} />
    case 'assessment': return <Assessment id={arg} key={arg} />
    case 'challenge': return <Challenge id={arg} key={arg} />
    case 'major': return <MajorQuest id={arg} key={arg} />
    case 'reflect': return <Reflect id={arg} key={arg} />
    case 'roadmap': return <Roadmap />
    case 'journal': return <Journal />
    case 'note': return <NoteEditor arg={arg} key={arg} />
    case 'profile': return <Profile />
    case 'stats': return <Stats />
    case 'calendar': return <Calendar arg={arg} key={arg} />
    case 'achievements': return <Achievements />
    case 'xp': return <XpHistory />
    case 'content': return <ContentScreen arg={arg} key={arg} />
    case 'settings': return <Settings />
    default: return <Today />
  }
}
function Welcome() {
  const { p, today } = useApp(), [step, next] = useState(0), [name, setName] = useState('')
  const end = () => progress(x => P.patch(x, d => { d.onboarded = true; if (name.trim()) d.name = name.trim() }))
  return <main class="welcome">
    {step === 0 ? <><Island p={p} today={today} label="1" /><h1>365 dias até ao cume</h1><p>Cada traço desta ilha é um dia de 2027. Aprendes dez minutos, respondes de memória e o traço acende.</p><label class="field"><span>Como te chamas?</span><input value={name} autoComplete="given-name" onInput={e => setName(e.currentTarget.value)} /></label><button class="btn" onClick={() => next(1)}>Continuar</button><RestoreButton /></>
      : <><h1>Os teus dias não são todos iguais</h1><p>Em dias de trabalho sugiro menos. Nas folgas, há espaço para praticar. Podes mudar qualquer dia.</p><ShiftForm /><button class="btn" onClick={end}>Entrar no Level 31</button></>}
    <p class="note">Tudo fica guardado neste dispositivo. Sem contas.</p></main>
}
function Celebrate({ c }: { c: Celebration }) {
  useEffect(() => { document.querySelector<HTMLButtonElement>('.celebrate .btn')?.focus() }, [c])
  return <div class={`celebrate ${c.type === 'achievement' ? c.a.rarity : 'legendary'}`} role="dialog" aria-modal="true" aria-label="Conquista" onClick={nextCelebration} onKeyDown={e => { if (e.key === 'Escape') nextCelebration() }}><div>
    <svg class="contours" viewBox="0 0 300 300" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx="150" cy="150" r={50 + i * 19} style={{ animationDelay: `${i * 70}ms` }} />)}</svg>
    {c.type === 'level' ? <><p class="big-level">{c.level}</p><h1>Nível {c.level}</h1><p>{c.rank ? `Novo rank: ${c.rank}.` : '250 XP de trabalho teu.'}</p></> : <><Medal a={c.a} size={132} /><h1>{c.a.name}</h1><p>{c.a.desc}</p><p class="note">{RARITY[c.a.rarity]}</p></>}
    <button class="btn">Continuar</button></div></div>
}
function App() {
  const { p, celebrations, toast } = useApp(), r = useRoute(), cur = PARENT[r.name] ?? r.name
  if (!p.onboarded) return <><Welcome />{toast && <p class="toast" role="status">{toast.text}</p>}</>
  return <>
    {isDemo && <div class="demo">Demonstração com dados fictícios<button onClick={() => setDemo(false)}>Sair</button></div>}
    <Screen {...r} />
    {!FOCUS.has(r.name) && <nav aria-label="Principal">{NAV.map(([id, label, icon]) => <a key={id} href={`#/${id}`} aria-current={cur === id ? 'page' : undefined}><Icon name={icon} /><span>{label}</span></a>)}</nav>}
    <div class="toasts" role="status" aria-live="polite">{toast && <div class="toast" key={toast.id}><span>{toast.text}</span>{toast.action && <button onClick={() => { toast.action!.run(); dismissToast() }}>{toast.action.label}</button>}</div>}</div>
    {celebrations[0] && <Celebrate c={celebrations[0]} key={celebrations.length} />}
  </>
}
/** `force`: a app não arrancou, por isso a versão nova entra sem perguntar. */
async function registerWorker(force = false) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const reg = await navigator.serviceWorker.register('./sw.js')
  const offer = (w: ServiceWorker) => { if (force) w.postMessage('update'); else if (navigator.serviceWorker.controller) offerUpdate(w) }
  if (reg.waiting) offer(reg.waiting)
  reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(w) }) })
  let had = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); had = true })
  document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) void reg.update().catch(() => {}) })
}
const root = document.getElementById('app')!
boot().then(() => { render(<App />, root); void registerWorker().catch(console.error) })
  .catch(e => {
    console.error(e)
    // Se a base de dados abriu, o problema está nos dados ou na versão, não no browser.
    const why = getStore() ? `${(e as Error).message} O teu progresso continua guardado neste dispositivo.` : 'O browser está a bloquear o armazenamento local, talvez por estares em modo privado. Abre a app numa janela normal.'
    render(<main class="empty"><h1>Não consegui abrir os teus dados</h1><p>{why}</p><button class="btn" onClick={() => location.reload()}>Tentar outra vez</button></main>, root)
    void registerWorker(true).catch(console.error)
  })
