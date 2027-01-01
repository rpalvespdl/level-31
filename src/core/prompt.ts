import { CATEGORIES, MONTHS, blockOfDay, perspectiveOf, themeOf } from './config.ts'
import { addDays, dayOfYear, formatDay, monthOf, type Day } from './time.ts'
import { TREES } from '../data/skills.ts'

/** O prompt que o utilizador cola no ChatGPT. Inclui datas, temas e perspetivas já calculados. */
export function buildPrompt(from: Day, count: number, previous: string[] = [], about = ''): string {
  const days = Array.from({ length: count }, (_, i) => addDays(from, i))
  const plan = days.map(d => `- ${d} (dia ${dayOfYear(d)}, ${formatDay(d, { weekday: 'long' })}): tema "${themeOf(d)}", category "${perspectiveOf(d)}"`).join('\n')
  const trees = new Set([blockOfDay(from).id, 'se', 'ia', 'ent'])
  const skills = TREES.filter(t => trees.has(t.id)).flatMap(t => t.nodes.map(n => `${n.id} (${n.name})`)).join(', ')
  return `Gera ${count === 1 ? 'a microaula' : `${count} microaulas`} da minha app Level 31. Responde só com um bloco JSON válido, sem texto antes ou depois.

Dias a preencher (usa exatamente estas datas e categorias):
${plan}

Quem aprende: ${about.trim() || 'adulto curioso, com bases técnicas'}. Escreve em português de Portugal.

Regras de conteúdo:
- Cada aula ensina uma ideia que valha a pena recordar daqui a um ano. Nada de curiosidades soltas, pseudociência ou enchimento.
- Cruza o tema do mês com a perspetiva do dia (category) quando fizer sentido.
- Progride: cada aula pode apoiar-se nas anteriores.
- Leitura total de cerca de 10 minutos: "explanation" com 250 a 450 palavras, em parágrafos separados por \\n\\n.
- 2 ou 3 perguntas que avaliem compreensão ou aplicação, não memorização de frases. Pelo menos uma "choice" com erros plausíveis.
- Fontes: inclui só obras ou páginas que tens a certeza de que existem. Se não tiveres a certeza, deixa "sources": []. Nunca inventes títulos, autores, números ou endereços.
${previous.length ? `- Não repitas estas aulas recentes: ${previous.join('; ')}.\n` : ''}
Formato exato:
{
  "format": "level31-content",
  "version": 1,
  "lessons": [
    {
      "id": "l31-${from}",
      "date": "${from}",
      "title": "Título curto e concreto",
      "theme": "${MONTHS[monthOf(from) - 1].theme}",
      "category": "${perspectiveOf(from)}",
      "difficulty": 1,
      "minutes": 10,
      "objectives": ["O que vou conseguir explicar ou fazer"],
      "concept": "A ideia principal numa ou duas frases.",
      "explanation": "Explicação intuitiva.",
      "example": "Exemplo concreto, com números quando ajudarem.",
      "application": "Onde uso isto na vida real.",
      "extra": "Opcional: uma ligação ou nuance para quem quer mais.",
      "sources": [{ "title": "Título", "author": "Autor", "year": 2011, "url": "https://..." }],
      "skills": [],
      "questions": [
        { "id": "q1", "type": "choice", "prompt": "Pergunta", "options": ["A", "B", "C", "D"], "answer": 0, "explanation": "Porque é esta e não as outras." },
        { "id": "q2", "type": "open", "prompt": "Pergunta de aplicação", "answer": "Resposta-modelo", "explanation": "O que não pode faltar." }
      ],
      "flashcards": [{ "id": "f1", "front": "Frente", "back": "Verso" }]
    }
  ]
}

Notas: "answer" numa pergunta "choice" é o índice da opção certa, a começar em 0; varia a posição da opção certa. "id" é sempre "l31-" seguido da data. "difficulty" vai de 1 a 3.
Categorias possíveis: ${CATEGORIES.map(c => c.id).join(', ')}.
"skills" é opcional. Usa apenas ids desta lista quando a aula os treinar diretamente: ${skills}.`
}
export function buildAssessmentPrompt(month: string, titles: string[]): string {
  return `Gera a avaliação mensal de ${month} da minha app Level 31. Responde só com um bloco JSON válido.

Aulas do mês: ${titles.length ? titles.join('; ') : themeOf(`${month}-01`)}.

Cria 10 perguntas em português de Portugal que obriguem a relacionar e aplicar ideias: 7 "choice" com quatro opções plausíveis e 3 "open" com resposta-modelo. Baseia-te só nestes temas e não inventes factos.

{
  "format": "level31-content",
  "version": 1,
  "assessments": [
    { "month": "${month}", "questions": [
      { "id": "a1", "type": "choice", "prompt": "Pergunta", "options": ["A", "B", "C", "D"], "answer": 2, "explanation": "Porquê" },
      { "id": "a2", "type": "open", "prompt": "Pergunta", "answer": "Resposta-modelo" }
    ] }
  ]
}`
}
