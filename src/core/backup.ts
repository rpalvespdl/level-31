/** Backup, restauro, migrações e exportações em formatos abertos. */
import { categoryName } from './config.ts'
import { DATA_VERSION, newProgress } from './progress.ts'
import { isDay } from './time.ts'
import { withStarter } from './content.ts'
import type { Content, Lesson, Progress } from './types.ts'

export const BACKUP_FORMAT = 'level31-backup'
export interface Backup { format: string; version: number; exportedAt: string; progress: Progress; content: Content; checksum: string }

/** FNV-1a: deteta ficheiros truncados ou alterados por acidente. Não é segurança. */
export function checksum(s: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}
export function makeBackup(progress: Progress, content: Content, now: Date): string {
  const body = { progress, content }
  return JSON.stringify({ format: BACKUP_FORMAT, version: DATA_VERSION, exportedAt: now.toISOString(), checksum: checksum(JSON.stringify(body)), ...body }, null, 1)
}

/** migrations[n] leva dados da versão n para a n+1. Nunca apagar entradas antigas. */
type Raw = Record<string, unknown>
export const migrations: Record<number, (p: Raw) => Raw> = {
  // Exemplo para a próxima versão: 1: p => ({ ...p, novoCampo: [], version: 2 }),
}
export function migrate(raw: Raw, target = DATA_VERSION, steps = migrations): Raw {
  let p = raw
  for (let v = Number(p.version); v < target; v++) {
    if (!steps[v]) throw new Error(`Sem migração da versão ${v}.`)
    p = { ...steps[v](p), version: v + 1 }
  }
  return p
}
const isObj = (v: unknown): v is Raw => !!v && typeof v === 'object' && !Array.isArray(v)

/** Recusa dados que não façam sentido em vez de os carregar e estragar o que existe. */
export function validateProgress(raw: unknown): Progress {
  if (!isObj(raw) || !Number.isInteger(raw.version) || Number(raw.version) < 1) throw new Error('Não reconheço os dados de progresso.')
  if (Number(raw.version) > DATA_VERSION) throw new Error('Este backup foi feito numa versão mais recente da app. Atualiza a app primeiro.')
  const p = { ...newProgress(new Date()), ...migrate(raw) } as Progress
  for (const k of ['ledger', 'attempts', 'notes', 'favorites', 'reviewSessions'] as const) if (!Array.isArray(p[k])) throw new Error(`Dados inválidos em "${k}".`)
  for (const k of ['completions', 'cards', 'practices', 'assessments', 'challenges', 'major', 'skills', 'achievements', 'dayModes', 'settings'] as const) if (!isObj(p[k])) throw new Error(`Dados inválidos em "${k}".`)
  if (!isDay(p.firstDay) || !isObj(p.settings.shift) || !isDay(p.settings.shift.anchor)) throw new Error('Datas inválidas.')
  const ids = new Set<string>()
  for (const t of p.ledger) {
    if (!t || typeof t.id !== 'string' || !Number.isFinite(t.xp) || t.xp <= 0 || t.xp > 500 || !isDay(t.day)) throw new Error('Há registos de XP inválidos.')
    if (ids.has(t.id)) throw new Error('Há registos de XP duplicados.')
    ids.add(t.id)
  }
  return p
}
/** Única entrada para dados guardados noutra altura (backup, cópia automática, versão anterior): valida, migra e junta as aulas da app. */
export function reopen(d: { progress: unknown; content: Content }, starter: Lesson[]): { progress: Progress; content: Content } {
  const progress = validateProgress(d.progress)
  return { progress, content: withStarter(d.content, starter, progress.completions) }
}
export function readBackup(text: string): Backup {
  let b: unknown
  try { b = JSON.parse(text) } catch { throw new Error('O ficheiro está incompleto ou não é um backup.') }
  if (!isObj(b) || b.format !== BACKUP_FORMAT) throw new Error('Este ficheiro não é um backup do Level 31.')
  const c = b.content as Content
  if (!isObj(c) || !isObj(c.lessons) || !isObj(c.assessments)) throw new Error('Faltam as aulas no backup.')
  if (b.checksum !== checksum(JSON.stringify({ progress: b.progress, content: b.content }))) throw new Error('O backup foi alterado ou está danificado.')
  return { ...(b as unknown as Backup), progress: validateProgress(b.progress), content: c }
}

const csvCell = (v: unknown) => { let s = String(v); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
export const ledgerCsv = (p: Progress) => [['id', 'tipo', 'xp', 'dia', 'instante', 'descricao'], ...p.ledger.map(t => [t.id, t.kind, t.xp, t.day, t.at, t.label])].map(r => r.map(csvCell).join(',')).join('\n')
export function knowledgeMarkdown(p: Progress, c: Content): string {
  const out = ['# Biblioteca Level 31', '']
  for (const x of Object.values(p.completions).sort((a, b) => a.date.localeCompare(b.date))) {
    const l = c.lessons[x.lessonId]
    if (!l) continue
    out.push(`## ${l.date} ${l.title}`, `${categoryName(l.category)}. ${l.theme}.`, '', l.concept, '', l.explanation, '', l.example && `**Exemplo.** ${l.example}`, '', l.application && `**Aplicação.** ${l.application}`, '')
    for (const n of p.notes.filter(n => n.lessonId === l.id)) out.push(`> **${n.title}** ${n.body.replaceAll('\n', '\n> ')}`, '')
  }
  const loose = p.notes.filter(n => !n.lessonId)
  if (loose.length) out.push('# Diário', '', ...loose.flatMap(n => [`## ${n.day} ${n.title}`, '', n.body, '']))
  return out.join('\n').replace(/\n{3,}/g, '\n\n')
}
/** Lembrete diário para o calendário do telemóvel: a PWA não consegue agendar notificações sem servidor. */
export function reminderIcs(time: string, now: Date): string {
  const t = time.replace(':', '') + '00', stamp = now.toISOString().replace(/[-:]|\.\d+/g, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Level 31//PT', 'BEGIN:VTIMEZONE', 'TZID:Atlantic/Azores',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0100', 'TZOFFSETTO:+0000', 'DTSTART:19960331T000000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0000', 'TZOFFSETTO:-0100', 'DTSTART:19961027T010000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:level31-season-2027-daily', `DTSTAMP:${stamp}`, `DTSTART;TZID=Atlantic/Azores:20270101T${t}`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=365',
    'SUMMARY:Level 31: microaula', 'DESCRIPTION:Dez minutos. Se hoje não der\\, amanhã continua lá.', 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:Level 31', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
}
