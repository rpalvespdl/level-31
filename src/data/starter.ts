import { parseContent } from '../core/content.ts'
import { SEASON_START } from '../core/config.ts'
import type { Lesson } from '../core/types.ts'

/** Lição zero: explica o método antes da época começar. Não dá XP nem conta para o ano. */
export const PROLOGUE: Lesson = {
  id: 'l31-prologo', date: '2026-12-30', title: 'Porque é que reler não chega', theme: 'Prólogo', category: 'psicologia', difficulty: 1, minutes: 5,
  objectives: ['Perceber como esta app te vai ajudar a recordar'],
  concept: 'Tentar recordar ensina mais do que voltar a ler, sobretudo quando já passou algum tempo.',
  explanation: `Lês um capítulo duas vezes e, à segunda, tudo parece familiar. O cérebro confunde essa facilidade com saber. No dia seguinte, sem o livro, sobra muito menos do que esperavas.

Agora experimenta o contrário: lês uma vez, fechas o livro e tentas explicar. É desconfortável e falham-te partes. É precisamente esse esforço de ir buscar a informação que a torna mais fácil de encontrar da próxima vez. Em experiências com estudantes, quem se testou recordou mais passados alguns dias do que quem passou o mesmo tempo a reler.

A segunda peça é o tempo. Rever quando ainda te lembras de tudo acrescenta pouco. Rever quando já esqueceste tudo é começar de novo. O melhor momento fica entre os dois, e afasta-se a cada vez que acertas: uma semana, três semanas, dois meses, cinco meses.

É assim que esta app funciona. Cada aula acaba com perguntas. As que falhares voltam dois dias depois. Das que souberes, uma volta para confirmar, cada vez mais tarde. Nunca verás uma pilha de revisões em atraso: em cada dia mostro só algumas, e as outras esperam.`,
  example: 'Pensa no teu primeiro número de telefone. Provavelmente ainda o sabes. Não foi por o teres lido muitas vezes, foi por o teres marcado muitas vezes ao longo de anos.',
  application: 'Quando leres algo que queiras guardar, fecha a página e diz em voz alta três frases sobre o assunto. O que faltar é o que tens de voltar a ver.',
  extra: 'Responde com honestidade. "Sabia parcialmente" é a resposta mais útil que podes dar, porque decide quando a pergunta volta.',
  sources: [{ title: 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention', author: 'Henry L. Roediger III e Jeffrey D. Karpicke', year: 2006 }],
  skills: [], flashcards: [], origin: 'starter',
  questions: [
    { id: 'q1', type: 'choice', prompt: 'Acabaste de ler um texto importante e tens cinco minutos. O que te ajuda mais a recordá-lo na próxima semana?', options: ['Relê-lo com atenção', 'Sublinhar as frases principais', 'Fechá-lo e tentar explicá-lo de memória', 'Copiar o resumo do autor'], answer: 2, explanation: 'As outras três mantêm a informação à vista. Só a terceira te obriga a ir buscá-la.' },
    { id: 'q2', type: 'open', prompt: 'Porque é que rever imediatamente a seguir a aprender ajuda menos do que rever uns dias depois?', answer: 'Porque ainda está tudo fresco e quase não há esforço de recuperação. É esse esforço, quando já começaste a esquecer, que fortalece a memória.', explanation: 'Procura na tua resposta a ideia de esforço de recuperação.' },
  ],
}
/**
 * Aulas que vêm com a app. Para acrescentar um mês, basta pôr mais um ficheiro em ./lessons no
 * formato de importação: chega ao telemóvel com a atualização e nunca toca no progresso.
 */
const packs = import.meta.glob<unknown>('./lessons/*.json', { eager: true, import: 'default' })
export const STARTER: Lesson[] = [PROLOGUE, ...Object.entries(packs).sort(([a], [b]) => a.localeCompare(b)).flatMap(([file, raw]) => {
  const parsed = parseContent(JSON.stringify(raw), SEASON_START)
  if (parsed.errors.length) throw new Error(`${file}: ${parsed.errors[0].where}: ${parsed.errors[0].message}`)
  return parsed.lessons.map(l => ({ ...l, origin: 'starter' as const }))
})]
