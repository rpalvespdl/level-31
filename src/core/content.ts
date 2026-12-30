/** Importação de conteúdos: JSON (level31-content v1), Markdown e texto simples. Ver docs/CONTENT_SCHEMA.md. */
import { CATEGORIES, MONTHS, SEASON, SEASON_END, SEASON_START, perspectiveOf, themeOf } from './config.ts'
import { NODES } from '../data/skills.ts'
import { addDays, dayOfYear, isDay, type Day } from './time.ts'
import { fold } from './progress.ts'
import type { AssessmentPack, CategoryId, Content, Lesson, Progress, Question, Source } from './types.ts'

export const CONTENT_FORMAT = 'level31-content'
export const CONTENT_VERSION = 1
export const MAX_IMPORT = 8_000_000

export interface Issue { where: string; message: string }
export interface Parsed { kind: 'json' | 'markdown' | 'texto'; lessons: Lesson[]; assessments: AssessmentPack[]; errors: Issue[]; warnings: Issue[] }

const ALIAS: Record<string, CategoryId> = {
  economia: 'economia', economics: 'economia', negocios: 'economia', empresas: 'economia', financas: 'economia', investimentos: 'economia',
  ciencia: 'ciencia', science: 'ciencia', biologia: 'ciencia', fisica: 'ciencia', matematica: 'ciencia', universo: 'ciencia', saude: 'ciencia',
  historia: 'historia', history: 'historia', geopolitica: 'historia', civilizacoes: 'historia',
  psicologia: 'psicologia', psychology: 'psicologia', cerebro: 'psicologia', comportamento: 'psicologia', neurociencia: 'psicologia',
  tecnologia: 'tecnologia', technology: 'tecnologia', engenharia: 'tecnologia', energia: 'tecnologia', computacao: 'tecnologia', ia: 'tecnologia',
  pratica: 'pratica', 'competencias praticas': 'pratica', practical: 'pratica', competencias: 'pratica',
  filosofia: 'filosofia', philosophy: 'filosofia', sociedade: 'filosofia', 'pensamento critico': 'filosofia', 'filosofia e sociedade': 'filosofia', revisao: 'filosofia',
}
export function toCategory(v: unknown): CategoryId | undefined {
  if (typeof v !== 'string') return
  const f = fold(v.trim())
  return ALIAS[f] ?? CATEGORIES.find(c => c.id === f)?.id
}
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown) => typeof v === 'string' ? v.trim() : ''
const strs = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map(x => x.trim()) : str(v) ? [str(v)] : []
const safeId = (s: string) => fold(s).replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
export const safeUrl = (u: unknown) => { try { const x = new URL(String(u)); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : undefined } catch { return undefined } }

/** Pergunta de recurso quando a aula não traz nenhuma: há sempre recuperação ativa. */
export const fallbackQuestion = (concept: string): Question => ({
  id: 'recall', type: 'open', prompt: 'Sem voltar atrás: qual é a ideia principal desta aula e onde a podes aplicar?', answer: concept || 'Compara a tua resposta com o texto da aula.',
})

const MONTH_NAMES = MONTHS.map(m => fold(m.name))
/** Aceita AAAA-MM-DD, "1 de fevereiro de 2027" e 01/02/2027 (dia primeiro). O que não reconhece segue igual, para dar erro. */
export function toDay(v: unknown): unknown {
  if (typeof v !== 'string') return v
  const s = fold(v), iso = s.match(/\b\d{4}-\d{2}-\d{2}\b/)
  if (iso) return iso[0]
  const w = s.match(/(\d{1,2})[.ºo]?\s+(?:de\s+)?([a-z]{3,9})\.?(?:\s+(?:de\s+)?(\d{4}))?/), n = s.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?\b/)
  const month = w ? MONTH_NAMES.findIndex(m => m === w[2] || m.slice(0, 3) === w[2]) + 1 : n ? +n[2] : 0, m = w && month ? w : n
  return m && month ? `${m[3] ?? SEASON}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}` : v
}
function parseQuestion(v: unknown, i: number, where: string, errors: Issue[]): Question | undefined {
  const at = `${where}, pergunta ${i + 1}`
  if (!isObj(v)) { errors.push({ where: at, message: 'Tem de ser um objeto.' }); return }
  const prompt = str(v.prompt) || str(v.question)
  if (!prompt) { errors.push({ where: at, message: 'Falta "prompt".' }); return }
  const id = safeId(str(v.id)) || `q${i + 1}`, explanation = str(v.explanation) || undefined, options = strs(v.options)
  if (v.type === 'choice' || (v.type === undefined && options.length)) {
    if (options.length < 2 || options.length > 6 || new Set(options).size !== options.length) { errors.push({ where: at, message: '"options" precisa de 2 a 6 opções diferentes.' }); return }
    const answer = typeof v.answer === 'string' ? options.indexOf(v.answer.trim()) : v.answer
    if (!Number.isInteger(answer) || (answer as number) < 0 || (answer as number) >= options.length) { errors.push({ where: at, message: '"answer" tem de ser o índice da opção certa, a começar em 0.' }); return }
    return { id, type: 'choice', prompt, options, answer: answer as number, explanation }
  }
  if (v.type !== undefined && v.type !== 'open') { errors.push({ where: at, message: '"type" tem de ser "choice" ou "open".' }); return }
  const answer = str(v.answer)
  if (!answer) { errors.push({ where: at, message: 'Falta "answer".' }); return }
  return { id, type: 'open', prompt, answer, explanation }
}
function unique(list: { id: string }[], where: string, errors: Issue[]) {
  if (new Set(list.map(x => x.id)).size !== list.length) errors.push({ where, message: 'Há perguntas ou flashcards com o mesmo "id".' })
}

function parseLesson(v: unknown, i: number, errors: Issue[], warnings: Issue[], origin: Lesson['origin']): Lesson | undefined {
  let where = `Aula ${i + 1}`
  if (!isObj(v)) { errors.push({ where, message: 'Tem de ser um objeto.' }); return }
  const title = str(v.title)
  if (title) where += ` (${title.slice(0, 40)})`
  const before = errors.length
  const need = (k: string, val: string) => { if (!val) errors.push({ where, message: `Falta "${k}".` }) }
  need('title', title)
  let date = toDay(v.date) as Day
  if (v.date === undefined && Number.isInteger(v.day) && (v.day as number) >= 1 && (v.day as number) <= 365) date = addDays(SEASON_START, (v.day as number) - 1)
  if (!isDay(date)) errors.push({ where, message: '"date" tem de ser uma data válida AAAA-MM-DD.' })
  else {
    if (date < SEASON_START || date > SEASON_END) errors.push({ where, message: `"date" tem de estar em ${SEASON}.` })
    if (v.day !== undefined && v.day !== dayOfYear(date)) warnings.push({ where, message: `"day" não corresponde à data; usei o dia ${dayOfYear(date)}.` })
  }
  const explanation = str(v.explanation) || str(v.content)
  need('explanation', explanation)
  let category = toCategory(v.category)
  if (!category && isDay(date)) {
    category = perspectiveOf(date)
    warnings.push({ where, message: `Categoria "${str(v.category) || 'em falta'}" desconhecida; usei "${category}".` })
  }
  const questions = (Array.isArray(v.questions) ? v.questions : []).map((q, j) => parseQuestion(q, j, where, errors)).filter(q => !!q)
  const flashcards = (Array.isArray(v.flashcards) ? v.flashcards : Array.isArray(v.reviews) ? v.reviews : []).flatMap((f, j) => {
    if (isObj(f) && str(f.front) && str(f.back)) return [{ id: safeId(str(f.id)) || `f${j + 1}`, front: str(f.front), back: str(f.back) }]
    errors.push({ where: `${where}, flashcard ${j + 1}`, message: 'Precisa de "front" e "back".' }); return []
  })
  unique([...questions, ...flashcards], where, errors)
  const sources = (Array.isArray(v.sources) ? v.sources : []).flatMap((s): Source[] => {
    if (typeof s === 'string' && s.trim()) return [safeUrl(s) ? { title: s.trim(), url: safeUrl(s) } : { title: s.trim() }]
    if (!isObj(s) || !str(s.title)) return []
    if (s.url && !safeUrl(s.url)) warnings.push({ where, message: 'Ignorei um endereço de fonte inválido.' })
    return [{ title: str(s.title), author: str(s.author) || undefined, year: Number.isInteger(s.year) ? s.year as number : undefined, url: safeUrl(s.url) }]
  })
  const asked = strs(v.skills), skills = asked.filter(s => NODES[s])
  if (skills.length < asked.length) warnings.push({ where, message: `Ignorei competências desconhecidas: ${asked.filter(s => !NODES[s]).join(', ')}.` })
  if (errors.length > before) return
  const concept = str(v.concept)
  if (!questions.length) { questions.push(fallbackQuestion(concept)); warnings.push({ where, message: 'Sem perguntas; acrescentei uma de recordação livre.' }) }
  const num = (x: unknown, lo: number, hi: number, def: number) => typeof x === 'number' && x >= lo && x <= hi ? Math.round(x) : def
  return {
    id: safeId(str(v.id)) || `l31-${date}`, date, title, theme: str(v.theme) || themeOf(date), category: category!,
    difficulty: num(v.difficulty, 1, 3, 1) as 1 | 2 | 3, minutes: num(v.minutes ?? v.duration, 1, 120, 10),
    objectives: strs(v.objectives), concept, explanation, example: str(v.example) || strs(v.examples).join('\n\n'), application: str(v.application),
    extra: str(v.extra) || undefined, sources, skills, questions, flashcards, origin,
  }
}

function parseJson(data: unknown, out: Parsed) {
  let lessons: unknown[] = [], packs: unknown[] = []
  if (Array.isArray(data)) lessons = data
  else if (isObj(data)) {
    if (data.format === 'level31-backup') { out.errors.push({ where: 'Ficheiro', message: 'Isto é um backup. Restaura-o em Profile, Definições.' }); return }
    if (data.format !== undefined && data.format !== CONTENT_FORMAT) out.errors.push({ where: 'Ficheiro', message: `"format" tem de ser "${CONTENT_FORMAT}".` })
    if (typeof data.version === 'number' && data.version > CONTENT_VERSION) out.errors.push({ where: 'Ficheiro', message: `Versão ${data.version} do formato ainda não é suportada.` })
    if (out.errors.length) return
    if (Array.isArray(data.lessons)) lessons = data.lessons
    else if (data.title) lessons = [data]
    if (Array.isArray(data.assessments)) packs = data.assessments
  }
  if (!lessons.length && !packs.length) { out.errors.push({ where: 'Ficheiro', message: 'Não encontrei aulas nem avaliações.' }); return }
  out.lessons = lessons.map((l, i) => parseLesson(l, i, out.errors, out.warnings, 'import')).filter(l => !!l)
  packs.forEach((a, i) => {
    const where = `Avaliação ${i + 1}`
    if (!isObj(a) || !new RegExp(`^${SEASON}-(0[1-9]|1[0-2])$`).test(str(a.month))) { out.errors.push({ where, message: `"month" tem de ser ${SEASON}-MM.` }); return }
    const questions = (Array.isArray(a.questions) ? a.questions : []).map((q, j) => parseQuestion(q, j, where, out.errors)).filter(q => !!q)
    unique(questions, where, out.errors)
    if (questions.length) out.assessments.push({ month: str(a.month), questions }); else out.errors.push({ where, message: 'Sem perguntas válidas.' })
  })
}

/* ---------- Markdown e texto ---------- */

const SECTION: [RegExp, string][] = [
  [/^(conceito|ideia|concept|main idea)/, 'concept'], [/^(explica|explanation|intui|conteudo|desenvolvimento)/, 'explanation'],
  [/^(exemplo|example)/, 'example'], [/^(aplica|no mundo real|mundo real|application|na pratica)/, 'application'],
  [/^(pergunta|question|recupera|active recall|quiz|exercicio)/, 'question'], [/^(resposta|answer|solucao)/, 'answer'],
  [/^(fonte|source|referencia)/, 'sources'], [/^(extra|informacao adicional|para saber mais|aprofundar|sabias)/, 'extra'], [/^(objetivo|objective)/, 'objectives'],
]
const META: Record<string, string> = { data: 'date', date: 'date', dia: 'day', day: 'day', categoria: 'category', category: 'category', tema: 'theme', theme: 'theme', id: 'id', dificuldade: 'difficulty', difficulty: 'difficulty', duracao: 'minutes', duration: 'minutes', minutos: 'minutes', tempo: 'minutes', 'tempo estimado': 'minutes', 'duracao estimada': 'minutes', 'tempo de leitura': 'minutes', competencias: 'skills', skills: 'skills' }
const bare = (s: string) => fold(s.replace(/[*_#:`]/g, '').replace(/^[^\p{L}\p{N}]+/u, '').trim())
const bullets = (s: string) => s.split('\n').map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean)

const CODE = '\u0001'
/** Marca as linhas "# …" dentro de blocos de código, para não parecerem títulos. */
function maskCode(text: string) {
  let on = false
  return text.split('\n').map(l => { if (/^\s*```/.test(l)) on = !on; return on && /^\s*[#*]/.test(l) ? CODE + l : l }).join('\n')
}
/** Faz com que cada aula comece em "# ", mesmo que a resposta comece em "##" ou tenha o título em texto simples. */
function liftHeadings(text: string): string | undefined {
  const heads = [...text.matchAll(/^(#{1,6})\s+(.+)/gm)], top = Math.min(...heads.map(h => h[1].length))
  if (!heads.length || top === 1) return heads.length ? text : undefined
  const first = heads.find(h => h[1].length === top)!
  if (!SECTION.some(([r]) => r.test(bare(first[2])))) return text.replace(/^#+(?=\s)/gm, h => h.slice(top - 1))
  const before = text.slice(0, heads[0].index).split('\n'), i = before.findIndex(l => bare(l) && !META[bare(l.split(':')[0])])
  const title = i < 0 ? 'Aula importada' : before.splice(i, 1)[0].replace(/[*_]/g, '').trim()
  return `# ${title}\n${before.join('\n')}\n${text.slice(heads[0].index)}`
}
function parseMarkdown(text: string, fallbackDate: Day, out: Parsed) {
  const chunks = text.split(/^(?=#\s+\S)/m).filter(c => /^#\s+\S/.test(c))
  let next = fallbackDate
  out.lessons = chunks.map((chunk, i) => {
    const lines = chunk.split('\n'), o: Record<string, unknown> = { title: lines[0].replace(/^#\s+/, '').replace(/[*_]/g, '').replace(/^[^\p{L}\p{N}"“«(¿]+/u, '').trim() }
    const sec: Record<string, string> = {}, qa: { prompt: string; answer: string }[] = []
    let cur = 'intro', buf: string[] = []
    const flush = () => {
      const body = buf.join('\n').replace(/^\s*---+\s*$/gm, '').replaceAll(CODE, '').trim(); buf = []
      if (!body) return
      if (cur === 'question') { const [q, ...a] = body.split(/^\**\s*(?:Resposta|Answer)\s*:?\**\s*:?/im); qa.push({ prompt: q.trim(), answer: a.join('').trim() }) }
      else if (cur === 'answer' && qa.length) qa[qa.length - 1].answer = body
      else sec[cur] = sec[cur] ? `${sec[cur]}\n\n${body}` : body
    }
    for (const line of lines.slice(1)) {
      const h = line.match(/^#{2,6}\s+(.+)/) ?? line.match(/^\*\*([^*]{3,60})\*\*:?\s*$/)
      if (h) {
        flush()
        const name = SECTION.find(([r]) => r.test(bare(h[1])))?.[1]
        if (name) cur = name; else { cur = 'explanation'; buf.push(`## ${h[1].replace(/\*/g, '')}`) }
        continue
      }
      const m = cur === 'intro' && line.match(/^[^\p{L}\p{N}]*(\p{L}[\p{L} ]{0,24}?)\**\s*:\s*\**\s*(.+?)\**\s*$/u), key = m && META[fold(m[1])]
      if (m && key) { o[key] = key === 'skills' ? m[2].split(',').map(s => s.trim()) : ['day', 'difficulty', 'minutes'].includes(key) ? parseInt(m[2]) || undefined : m[2]; continue }
      buf.push(line)
    }
    flush()
    if (!o.date && !o.day) { o.date = next; out.warnings.push({ where: `Aula ${i + 1}`, message: `Sem data; usei ${next}.` }) }
    const { intro, sources, objectives, ...rest } = sec
    Object.assign(o, rest, { explanation: [intro, sec.explanation].filter(Boolean).join('\n\n') || [sec.concept, sec.example].filter(Boolean).join('\n\n') })
    if (sources) o.sources = bullets(sources)
    if (objectives) o.objectives = bullets(objectives)
    o.questions = qa.map((q, j) => ({ id: `q${j + 1}`, type: 'open', prompt: q.prompt, answer: q.answer || sec.concept || 'A mensagem não trazia resposta. Confirma no texto da aula.' }))
    const l = parseLesson(o, i, out.errors, out.warnings, 'import')
    if (l) next = addDays(l.date, 1)
    return l
  }).filter(l => !!l)
}

/** Deteta o formato sozinho. `fallbackDate` é usada quando o texto não traz data. */
export function parseContent(raw: string, fallbackDate: Day): Parsed {
  const out: Parsed = { kind: 'json', lessons: [], assessments: [], errors: [], warnings: [] }
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim()
  if (!text) { out.errors.push({ where: 'Texto', message: 'Não há nada para importar.' }); return out }
  if (text.length > MAX_IMPORT) { out.errors.push({ where: 'Ficheiro', message: 'Ficheiro demasiado grande (máximo 8 MB).' }); return out }
  const fence = text.match(/```(?:json)?\s*\n([\s\S]*?)\n\s*```/), jsonish = fence && /^\s*[[{]/.test(fence[1]) && /"(?:format|lessons|title|assessments)"/.test(fence[1]) ? fence[1] : text
  const md = liftHeadings(maskCode(text))
  const first = jsonish.search(/[[{]/), last = Math.max(jsonish.lastIndexOf('}'), jsonish.lastIndexOf(']'))
  if (/^\s*[[{]/.test(jsonish) || jsonish.includes(`"${CONTENT_FORMAT}"`) || /"lessons"\s*:/.test(jsonish)) {
    try { parseJson(JSON.parse(jsonish.slice(first, last + 1)), out) }
    catch (e) { out.errors.push({ where: 'JSON', message: `Não consegui ler o JSON. Pede ao ChatGPT para o repetir completo. (${(e as Error).message.slice(0, 90)})` }) }
  } else if (md) { out.kind = 'markdown'; parseMarkdown(md.slice(md.search(/^#\s+\S/m)), fallbackDate, out) }
  else {
    out.kind = 'texto'
    const [title, ...rest] = text.split('\n')
    const l = parseLesson({ date: fallbackDate, title: title.replace(/[*_]/g, '').slice(0, 120), category: perspectiveOf(fallbackDate), explanation: rest.join('\n').trim() || title }, 0, out.errors, out.warnings, 'import')
    if (l) out.lessons = [l]
  }
  const seenId = new Set<string>(), seenDate = new Set<string>()
  for (const l of out.lessons) {
    if (seenId.has(l.id)) out.errors.push({ where: l.title, message: `O id "${l.id}" aparece mais de uma vez no ficheiro.` })
    else if (seenDate.has(l.date)) out.errors.push({ where: l.title, message: `Há duas aulas para ${l.date} no ficheiro.` })
    seenId.add(l.id); seenDate.add(l.date)
  }
  return out
}

/* ---------- Plano de importação ---------- */

export interface ImportItem { lesson: Lesson; action: 'new' | 'same' | 'replace' | 'done'; replaces?: string }
/**
 * new: lugar livre · same: já existe igual · replace: substitui uma aula por concluir · done: já concluída, nunca é tocada.
 */
export function planImport(parsed: Parsed, c: Content, p: Progress): ImportItem[] {
  return parsed.lessons.map(lesson => {
    const olds = Object.values(c.lessons).filter(l => l.id === lesson.id || l.date === lesson.date)
    if (olds.some(o => p.completions[o.id])) return { lesson, action: 'done' }
    if (!olds.length) return { lesson, action: 'new' }
    if (olds.length === 1 && JSON.stringify({ ...olds[0], origin: 0 }) === JSON.stringify({ ...lesson, origin: 0 })) return { lesson, action: 'same' }
    return { lesson, action: 'replace', replaces: olds[0].title }
  })
}
export function applyImport(c: Content, items: ImportItem[], packs: AssessmentPack[], replace: boolean): Content {
  const lessons = { ...c.lessons }, assessments = { ...c.assessments }
  for (const it of items) {
    if (it.action === 'same' || it.action === 'done' || (it.action === 'replace' && !replace)) continue
    for (const o of Object.values(lessons)) if (o.id === it.lesson.id || o.date === it.lesson.date) delete lessons[o.id]
    lessons[it.lesson.id] = it.lesson
  }
  for (const k of packs) assessments[k.month] = k.questions
  return { lessons, assessments }
}
/**
 * Junta as aulas que vêm com a app. Nunca ocupa um dia que já tenha outra aula, e só corrige
 * o texto de uma aula da app se ainda não estiver concluída.
 */
export function withStarter(c: Content, starter: Lesson[], completed: Record<string, unknown> = {}): Content {
  const lessons = { ...c.lessons }, taken = new Set(Object.values(lessons).map(l => l.date))
  let changed = false
  for (const l of starter) {
    const old = lessons[l.id]
    if (old ? old.origin === 'starter' && !completed[l.id] && JSON.stringify(old) !== JSON.stringify(l) : !taken.has(l.date)) { lessons[l.id] = l; changed = true }
  }
  return changed ? { ...c, lessons } : c
}
