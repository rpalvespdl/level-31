# Prompt para o ChatGPT

Versão pronta para sete dias. A app gera uma igual, com as datas que escolheres, em Profile, Conteúdo, Prompt.

```text
Gera 7 microaulas da minha app Level 31. Responde só com um bloco JSON válido, sem texto antes ou depois.

Dias a preencher (usa exatamente estas datas e categorias):
- 2027-02-01 (dia 32, segunda): tema "Cérebro e comportamento humano", category "economia"
- 2027-02-02 (dia 33, terça): tema "Cérebro e comportamento humano", category "ciencia"
- 2027-02-03 (dia 34, quarta): tema "Cérebro e comportamento humano", category "historia"
- 2027-02-04 (dia 35, quinta): tema "Cérebro e comportamento humano", category "psicologia"
- 2027-02-05 (dia 36, sexta): tema "Cérebro e comportamento humano", category "tecnologia"
- 2027-02-06 (dia 37, sábado): tema "Cérebro e comportamento humano", category "pratica"
- 2027-02-07 (dia 38, domingo): tema "Cérebro e comportamento humano", category "filosofia"

Quem aprende: adulto curioso, com bases técnicas. Escreve em português de Portugal.

Regras de conteúdo:
- Cada aula ensina uma ideia que valha a pena recordar daqui a um ano. Nada de curiosidades soltas, pseudociência ou enchimento.
- Cruza o tema do mês com a perspetiva do dia (category) quando fizer sentido.
- Progride: cada aula pode apoiar-se nas anteriores.
- Leitura total de cerca de 10 minutos: "explanation" com 250 a 450 palavras, em parágrafos separados por \n\n.
- 2 ou 3 perguntas que avaliem compreensão ou aplicação, não memorização de frases. Pelo menos uma "choice" com erros plausíveis.
- Fontes: inclui só obras ou páginas que tens a certeza de que existem. Se não tiveres a certeza, deixa "sources": []. Nunca inventes títulos, autores, números ou endereços.

Formato exato:
{
  "format": "level31-content",
  "version": 1,
  "lessons": [
    {
      "id": "l31-2027-02-01",
      "date": "2027-02-01",
      "title": "Título curto e concreto",
      "theme": "Cérebro e comportamento humano",
      "category": "economia",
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
Categorias possíveis: historia, ciencia, tecnologia, economia, filosofia, psicologia, pratica.
"skills" é opcional. Usa apenas ids desta lista quando a aula os treinar diretamente: com.verbal (Comunicação verbal), com.naoverbal (Não verbal), com.publico (Falar em público), com.argumentacao (Argumentação), com.pitch (Apresentar ideias), com.objecoes (Gerir objeções), com.persuasao (Persuasão ética), com.negociacao (Negociação), com.vendas (Vendas), se.terminal (Terminal), se.git (Git e GitHub), se.linux (Linux), se.redes (Redes), se.servidores (Servidores), se.apis (APIs), se.integracoes (Integrações), se.bd (Bases de dados), se.backend (Back-end), se.frontend (Front-end), se.testes (Testes), se.cicd (Entrega contínua), se.monitorizacao (Monitorização), se.seguranca (Segurança), se.ux (UX), se.arquitetura (Arquitetura), ia.llm (LLMs), ia.embeddings (Embeddings), ia.rag (RAG), ia.tools (Uso de ferramentas), ia.agentes (Agentes), ia.orquestracao (Orquestração), ia.avaliacao (Avaliação), ia.workflows (Workflows), ent.oportunidade (Oportunidade), ent.validacao (Validação), ent.modelo (Modelo de negócio), ent.precos (Preço), ent.mvp (MVP), ent.publicacao (Publicação), ent.tracao (Tração).
```
