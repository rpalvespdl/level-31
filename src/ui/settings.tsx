import { useEffect, useState } from 'preact/hooks'
import * as P from '../core/progress.ts'
import { knowledgeMarkdown, ledgerCsv, makeBackup, readBackup, reminderIcs, type Backup } from '../core/backup.ts'
import type { Snapshot } from '../core/db.ts'
import { withStarter } from '../core/content.ts'
import { STARTER } from '../data/starter.ts'
import { addDays, dayOf, formatDay, isDay } from '../core/time.ts'
import { act, applyTheme, checkUpdate, drafts, getStore, isDemo, notify, now, progress, restoreData, saveFile, setDemo, useApp } from '../app.ts'
import { Icon } from './icons.tsx'
import { Confirm, Sheet, Tabs, Top, plural } from './kit.tsx'
import { backupAge } from './profile.tsx'
import { canInstall, install, installed } from './install.ts'

declare const __APP_VERSION__: string
export function ShiftForm() {
  const { p, today } = useApp(), s = p.settings.shift, set = (x: Partial<typeof s>) => progress(y => P.patch(y, d => { Object.assign(d.settings.shift, x) }))
  return <><label class="switch"><input type="checkbox" checked={s.on} onChange={e => set({ on: e.currentTarget.checked })} /><span>Trabalho por turnos em rotação</span></label>
    {s.on && <><label class="field"><span>Primeiro dia de um bloco de trabalho</span><input type="date" value={s.anchor} onChange={e => { if (isDay(e.currentTarget.value)) void set({ anchor: e.currentTarget.value }) }} /></label>
      <div class="pair"><label class="field"><span>Dias de trabalho</span><input type="number" inputMode="numeric" min={1} max={14} value={s.work} onChange={e => set({ work: Math.max(1, Math.min(14, +e.currentTarget.value || 4)) })} /></label><label class="field"><span>Dias de folga</span><input type="number" inputMode="numeric" min={1} max={14} value={s.off} onChange={e => set({ off: Math.max(1, Math.min(14, +e.currentTarget.value || 2)) })} /></label></div>
      <p class="shift" aria-label="Próximos dias">{Array.from({ length: 12 }, (_, i) => { const d = addDays(today, i), f = P.modeOf(p, d) !== 'trabalho'; return <span key={d} class={f ? 'off' : ''}><small>{formatDay(d, { weekday: 'narrow' })}</small>{+d.slice(8)}</span> })}</p><p class="note">Os dias realçados são folgas.</p></>}</>
}
export function RestoreButton() {
  const { p } = useApp(), [b, set] = useState<Backup | null>(null)
  const pick = async (f?: File) => { if (f) try { set(readBackup(await f.text())) } catch (e) { notify((e as Error).message) } }
  return <><label class="btn quiet"><Icon name="upload" size={20} />Restaurar backup<input type="file" class="sr" accept=".json,application/json" onChange={e => { void pick(e.currentTarget.files?.[0]); e.currentTarget.value = '' }} /></label>
    {b && <Confirm title="Restaurar este backup?" text={`De ${formatDay(dayOf(new Date(b.exportedAt)), { day: 'numeric', month: 'long', year: 'numeric' })}, com ${P.totalXp(b.progress)} XP e ${plural(Object.keys(b.progress.completions).length, 'aula concluída', 'aulas concluídas')}. Substitui o que está aqui (${P.totalXp(p)} XP). Guardo antes uma cópia do estado atual.`} action="Restaurar" onClose={() => set(null)} onYes={async () => { if (await restoreData(b)) notify('Backup restaurado') }} />}</>
}
export function Settings() {
  const { p, c, today } = useApp(), [ask, setAsk] = useState<'wipe' | null>(null), [snaps, setSnaps] = useState<Snapshot[] | null>(null), [snap, setSnap] = useState<Snapshot | null>(null), [safe, setSafe] = useState<boolean | null>(null)
  useEffect(() => { void navigator.storage?.persisted?.().then(setSafe) }, [])
  const setS = (fn: (s: typeof p.settings) => void) => progress(x => P.patch(x, d => fn(d.settings))), t = now(), stamp = dayOf(t)
  const backup = async () => { if (await saveFile(`level31-backup-${stamp}.json`, makeBackup(p, c, now()), 'application/json')) { await setS(s => { s.lastExport = dayOf(now()) }); notify('Backup exportado. Guarda-o fora do telemóvel.') } }
  return <main><Top title="Definições" to="profile" />
    <h2>Tu</h2><label class="field"><span>Nome</span><input value={p.name} autoComplete="given-name" onChange={e => { const v = e.currentTarget.value.trim(); void progress(x => P.patch(x, d => { d.name = v })) }} /></label>
    <label class="field"><span>Sobre ti, para o prompt das aulas</span><textarea rows={2} value={p.settings.about} placeholder="Formação, interesses, o que já dominas" onChange={e => { const v = e.currentTarget.value; void setS(s => { s.about = v }) }} /></label>
    <h2>Turnos</h2><ShiftForm />
    <h2>Aspeto</h2><Tabs label="Tema" value={p.settings.theme} onChange={v => { applyTheme(v); void setS(s => { s.theme = v }) }} items={[['dark', 'Escuro'], ['light', 'Claro'], ['auto', 'Do sistema']]} />
    <h2>Lembrete diário</h2><p>Uma app web não consegue agendar notificações sem um servidor. O lembrete vai para o calendário do telemóvel, que avisa mesmo sem rede.</p>
    <div class="pair"><label class="field"><span>Hora</span><input type="time" value={p.settings.reminder} onChange={e => { const v = e.currentTarget.value; if (v) void setS(s => { s.reminder = v }) }} /></label><button class="btn quiet" onClick={() => saveFile('level31-lembrete.ics', reminderIcs(p.settings.reminder, now()), 'text/calendar')}><Icon name="calendar" size={20} />Criar evento</button></div>
    <h2>Backup</h2><p>{backupAge(p.settings.lastExport, today)}. O progresso existe só neste dispositivo{safe === false && ' e o browser ainda não garantiu que o mantém. Instalar a app ajuda'}.</p>
    <div class="stack"><button class="btn" onClick={backup}><Icon name="download" size={20} />Exportar backup</button>
      <RestoreButton />
      <button class="btn quiet" onClick={async () => setSnaps(await getStore().snapshots())}>Cópias automáticas</button></div>
    <h2>Exportar</h2><div class="stack"><button class="btn quiet" onClick={() => saveFile(`level31-biblioteca-${stamp}.md`, knowledgeMarkdown(p, c), 'text/markdown')}>Biblioteca em Markdown</button><button class="btn quiet" onClick={() => saveFile(`level31-xp-${stamp}.csv`, ledgerCsv(p), 'text/csv')}>Histórico de XP em CSV</button></div>
    <h2>Atualizações</h2><p>As aulas novas chegam com as atualizações da app.</p><button class="btn quiet" onClick={checkUpdate}>Procurar atualização</button>
    <h2>Instalação</h2>{installed() ? <p>A app está instalada e funciona sem rede.</p> : canInstall() ? <button class="btn quiet" onClick={install}>Instalar no telemóvel</button> : <p>No Chrome, abre o menu e escolhe "Adicionar ao ecrã principal". No iPhone, usa Partilhar no Safari.</p>}
    <h2>Demonstração</h2><p>{isDemo ? 'Estás a ver dados fictícios. O teu progresso real está intacto.' : 'Vê a app com cinco meses de dados fictícios. Ficam separados do teu progresso.'}</p><button class="btn quiet" onClick={() => setDemo(!isDemo)}>{isDemo ? 'Sair da demonstração' : 'Abrir demonstração'}</button>
    <h2>Apagar tudo</h2><p>Remove progresso, notas e aulas deste dispositivo.</p><button class="btn danger" onClick={() => setAsk('wipe')}>Apagar os meus dados</button>
    <p class="note">Level 31, versão {__APP_VERSION__}. Sem contas, sem telemetria: nada sai do teu dispositivo.</p>
    {ask && <Confirm title="Apagar tudo?" text="Guardo primeiro uma cópia automática, que podes recuperar aqui enquanto não limpares os dados do browser." action="Apagar tudo" onClose={() => setAsk(null)} onYes={async () => { await act((d, t2) => ({ content: withStarter({ lessons: {}, assessments: {} }, STARTER), progress: { ...P.newProgress(t2), rev: d.progress.rev } }), { snapshot: 'antes de apagar', quiet: true }); drafts.clear(); location.hash = '#/today' }} />}
    {snaps && !snap && <Sheet title="Cópias automáticas" onClose={() => setSnaps(null)}><p class="note">Uma por dia e antes de cada operação arriscada. Guardo as sete últimas diárias e as cinco últimas das outras.</p>{snaps.length ? <div class="list">{snaps.map(s => <button class="row" key={s.id} onClick={() => setSnap(s)}><span class="row-main"><b>{formatDay(s.day, { day: 'numeric', month: 'long' })}, {s.reason}</b><small>{P.totalXp(s.data.progress)} XP, {plural(Object.keys(s.data.progress.completions).length, 'aula', 'aulas')}</small></span><Icon name="next" size={18} /></button>)}</div> : <p>Ainda não há cópias.</p>}</Sheet>}
    {snap && <Confirm title="Voltar a esta cópia?" text={`${formatDay(snap.day, { day: 'numeric', month: 'long' })}, ${P.totalXp(snap.data.progress)} XP. Guardo antes uma cópia do estado atual.`} action="Restaurar cópia" onClose={() => { setSnap(null); setSnaps(null) }} onYes={async () => { if (await restoreData(snap.data)) notify('Cópia restaurada') }} />}
  </main>
}
