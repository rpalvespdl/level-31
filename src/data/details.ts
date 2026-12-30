/** Passos e critérios de cada missão semanal. Um ficheiro JSON por lote, com chaves "T2:W01". */
export interface Detail { steps: string[]; done: string[]; tip?: string }
const files = import.meta.glob<Record<string, Detail>>('./mission-details*.json', { eager: true, import: 'default' })
export const DETAILS: Record<string, Detail | undefined> = Object.assign({}, ...Object.values(files))
