import type { CategoryId } from './types.ts'
import { addDays, dayOfYear, monthOf, weekday, yearOf, daysInYear, type Day } from './time.ts'

export const SEASON = 2027
export const SEASON_START: Day = `${SEASON}-01-01`
export const SEASON_END: Day = `${SEASON}-12-31`

export const XP = { lesson: 10, practice: 30, assessment: 50, major: 200, annual: 500 } as const
export const XP_PER_LEVEL = 250

/** Calibrado com scripts/simulate.ts: máximo da época = 8470 XP = nível 34. Nível 31 pede 7500 XP (89%). */
export const RANKS = [
  { from: 1, name: 'Apprentice' },
  { from: 4, name: 'Explorer' },
  { from: 8, name: 'Scholar' },
  { from: 13, name: 'Specialist' },
  { from: 18, name: 'Strategist' },
  { from: 23, name: 'Architect' },
  { from: 27, name: 'Master' },
  { from: 31, name: 'Polymath' },
]

/** Ordem fixa: também é a ordem de cor dos gráficos, validada para daltonismo. */
export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: 'historia', name: 'História' },
  { id: 'ciencia', name: 'Ciência' },
  { id: 'tecnologia', name: 'Tecnologia' },
  { id: 'economia', name: 'Economia' },
  { id: 'filosofia', name: 'Filosofia e sociedade' },
  { id: 'psicologia', name: 'Psicologia' },
  { id: 'pratica', name: 'Competências práticas' },
]
export const categoryName = (id: CategoryId) => CATEGORIES.find(c => c.id === id)!.name

export const MONTHS = [
  { name: 'Janeiro', theme: 'Economia e funcionamento do mundo', short: 'Economia', spec: 'Git, GitHub e terminal' },
  { name: 'Fevereiro', theme: 'Cérebro e comportamento humano', short: 'Cérebro', spec: 'Linux, redes, servidores e infraestrutura' },
  { name: 'Março', theme: 'História das civilizações', short: 'Civilizações', spec: 'APIs e integrações' },
  { name: 'Abril', theme: 'Energia e engenharia', short: 'Energia', spec: 'Bases de dados, back-end e front-end' },
  { name: 'Maio', theme: 'Geopolítica', short: 'Geopolítica', spec: 'LLMs, embeddings e RAG' },
  { name: 'Junho', theme: 'Biologia e corpo humano', short: 'Biologia', spec: 'Agentes de inteligência artificial' },
  { name: 'Julho', theme: 'Filosofia e pensamento crítico', short: 'Filosofia', spec: 'Workflows e integrações' },
  { name: 'Agosto', theme: 'Competências práticas', short: 'Prática', spec: 'Automação, testes e monitorização' },
  { name: 'Setembro', theme: 'Empresas e modelos de negócio', short: 'Empresas', spec: 'SaaS e arquitetura de produto' },
  { name: 'Outubro', theme: 'Computação e tecnologia', short: 'Computação', spec: 'UX, segurança e validação' },
  { name: 'Novembro', theme: 'Universo, física e matemática', short: 'Universo', spec: 'Desenvolvimento do projeto final' },
  { name: 'Dezembro', theme: 'Sociedade e futuro da humanidade', short: 'Futuro', spec: 'Publicação e validação comercial' },
]
const PERSPECTIVE: CategoryId[] = ['filosofia', 'economia', 'ciencia', 'historia', 'psicologia', 'tecnologia', 'pratica']
export const perspectiveOf = (d: Day) => PERSPECTIVE[weekday(d)]
export const themeOf = (d: Day) => MONTHS[monthOf(d) - 1].theme

export const BLOCKS = [
  { id: 'com', name: 'Communication & Negotiation', from: 1, to: 17, end: `${SEASON}-04-30`, major: 'negotiator' },
  { id: 'tec', name: 'Technical Independence', from: 18, to: 35, end: `${SEASON}-08-31`, major: 'engineer' },
  { id: 'fr', name: 'French Language', from: 36, to: 52, end: SEASON_END, major: 'polyglotte' },
]
export const WEEKS = 52
/** Semanas da época: blocos de 7 dias desde 1 de janeiro, independentes de segunda ou domingo. A 52 tem 8 dias. */
export const weekOf = (d: Day) => Math.min(WEEKS, Math.floor((dayOfYear(d) - 1) / 7) + 1)
export const isWeek = (w?: number): w is number => !!w && w >= 1 && w <= WEEKS
export const weekStart = (w: number): Day => addDays(SEASON_START, (w - 1) * 7)
export const weekEnd = (w: number): Day => w === WEEKS ? SEASON_END : addDays(weekStart(w), 6)
export const blockOfWeek = (w: number) => BLOCKS.find(b => w >= b.from && w <= b.to)!
/** Bloco quadrimestral pelo mês do dia (é isto que a Home mostra). */
export const blockOfDay = (d: Day) => BLOCKS[Math.floor((monthOf(d) - 1) / 4)]

export type Phase = 'before' | 'during' | 'after'
export const phaseOf = (d: Day): Phase => yearOf(d) < SEASON ? 'before' : yearOf(d) > SEASON ? 'after' : 'during'
export const SEASON_DAYS = daysInYear(SEASON)

export const PRACTICE = { T2: { target: 120, min: 60 }, T3: { target: 150, min: 75 } } as const
export const ASSESSMENT = { questions: 10, min: 5, pass: 0.6, strong: 0.8, opensOnDay: 25 }
export const REVIEW_CAP = { trabalho: 8, folga: 16, descanso: 3 } as const
/**
 * Caixas de Leitner: dias até à próxima revisão. Com o que entra por aula (ver completeLesson) e os limites
 * diários acima, a fila aguenta o ano: há um teste que simula os 365 dias. Mudar um obriga a rever os outros.
 */
export const INTERVALS = [2, 7, 21, 60, 150]
/** Caixa a partir da qual consideramos o conhecimento retido (sobreviveu a 21 dias). */
export const RETAINED_BOX = 3
/** Lembrar o backup quando há atividade e passaram estes dias sem exportar. */
export const BACKUP_DAYS = 14
