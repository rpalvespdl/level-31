# Formato de conteúdos: `level31-content`, versão 1

JSON que qualquer agente pode gerar. O validador é `parseContent` em `src/core/content.ts`; há também um JSON Schema em [`content.schema.json`](content.schema.json) e um exemplo em [`../examples/uma-aula.json`](../examples/uma-aula.json).

```json
{ "format": "level31-content", "version": 1, "lessons": [], "assessments": [] }
```

## Aula

| Campo | Obrigatório | Notas |
|---|---|---|
| `date` | sim | `AAAA-MM-DD`, em 2027. Em alternativa, `day` de 1 a 365 |
| `title` | sim | |
| `explanation` | sim | 250 a 450 palavras, parágrafos separados por `\n\n`. Aceita `**negrito**` e listas com `- ` |
| `id` | recomendado | `l31-AAAA-MM-DD`. Identifica a aula; não mudar depois de publicada |
| `category` | recomendado | `historia`, `ciencia`, `tecnologia`, `economia`, `filosofia`, `psicologia`, `pratica`. Na falta, usa a do dia da semana |
| `theme` | não | Na falta, usa o tema do mês |
| `difficulty` | não | 1 a 3 |
| `minutes` | não | Duração estimada, 10 por defeito |
| `objectives` | não | Lista de textos |
| `concept`, `example`, `application`, `extra` | recomendado | Textos |
| `questions` | recomendado | Ver abaixo. Sem perguntas, a app acrescenta uma de recordação livre |
| `flashcards` | não | `{ "id", "front", "back" }`. Aparecem na aula concluída, em "Para fixar"; não entram nas revisões. Também aceita o nome `reviews` |
| `sources` | não | `{ "title", "author", "year", "url" }`. Só obras que existem |
| `skills` | não | Ids de `src/data/skills.ts`. Os desconhecidos são ignorados com aviso |

## Pergunta

```json
{ "id": "q1", "type": "choice", "prompt": "…", "options": ["A", "B"], "answer": 1, "explanation": "…" }
{ "id": "q2", "type": "open", "prompt": "…", "answer": "Resposta-modelo", "explanation": "…" }
```

`answer` numa `choice` é o índice da opção certa, a começar em 0. De 2 a 6 opções diferentes, de tamanho parecido: se a certa for quase sempre a mais longa, adivinha-se sem saber a matéria. Ids únicos dentro da aula.

A avaliação mensal mostra a pergunta sem o título da aula, por isso o enunciado tem de se perceber sozinho ("a multa nos infantários de Haifa" e não "o estudo").

## Avaliação mensal

```json
{ "month": "2027-01", "questions": [] }
```

As perguntas juntam-se às das aulas concluídas nesse mês.

## Regras de importação

- Um erro impede a importação inteira; avisos não. A app oferece um pedido de correção para colar no ChatGPT.
- Uma aula por dia. Igual à existente: ignorada. Diferente e por concluir: substitui, se o utilizador deixar. Já concluída: nunca é tocada.
- O JSON pode vir dentro de um bloco de código com texto à volta.

## Markdown e texto

Cada `# Título` começa uma aula; se a resposta começar em `##`, os níveis são ajustados. A data pode vir como AAAA-MM-DD, dd/mm/aaaa ou por extenso. Reconhece linhas `Data:`, `Categoria:`, `Tema:`, `Duração:`, `Dificuldade:` e secções Conceito, Explicação, Exemplo, Aplicação, Pergunta, Resposta, Extra, Fontes e Objetivos. Texto sem título Markdown usa a primeira linha como título e a data livre seguinte.

## Prompt reutilizável

A app gera-o em Profile, Conteúdo, Prompt, já com datas, temas, categorias e aulas anteriores. O texto base está em `src/core/prompt.ts`; [`CHATGPT_PROMPT.md`](CHATGPT_PROMPT.md) tem uma versão pronta para sete dias.

## Versões

Campos novos opcionais mantêm a versão 1. Mudar ou retirar um campo sobe a versão, e o leitor continua a aceitar as antigas.
