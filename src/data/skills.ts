import { MONTHS } from '../core/config.ts'
import { MISSIONS } from './missions.ts'

export interface SkillNode {
  id: string; tree: string; branch: number; row: number; name: string; desc: string
  requires: string[]; advanced: boolean
  /** Atividades ligadas necessárias para "Completed". */
  need: number
  /** O que prova domínio real. */
  mastery: string
  month?: number
}
export interface SkillTree { id: string; name: string; tagline: string; branches: string[]; open?: boolean; nodes: SkillNode[] }

/** Segurança volta em agosto, mas uma missão chega para abrir as ferramentas. */
const NEED: Record<string, number> = { 'tec.seguranca': 1 }
type Row = [id: string, branch: number, row: number, name: string, desc: string, requires: string, mastery: string]
const tree = (id: string, name: string, tagline: string, branches: string[], rows: Row[]): SkillTree => ({
  id, name, tagline, branches,
  nodes: rows.map(([nid, branch, row, n, desc, req, mastery]) => {
    const full = `${id}.${nid}`, missions = MISSIONS.filter(m => m.skill === full).length
    return { id: full, tree: id, branch, row, name: n, desc, mastery, advanced: row >= 2,
      requires: req ? req.split(' ').map(r => `${id}.${r}`) : [],
      need: NEED[full] ?? Math.max(1, Math.min(3, missions)) }
  }),
})

// Cultura geral: um tema por mês, nunca bloqueado.
const GK: [number, number, number][] = [ // mês, ramo, linha
  [1, 0, 0], [5, 0, 1], [9, 0, 2], [12, 0, 3],
  [3, 1, 0], [2, 1, 1], [7, 1, 2], [8, 1, 3],
  [4, 2, 0], [6, 2, 1], [10, 2, 2], [11, 2, 3],
]
const general: SkillTree = {
  id: 'gk', name: 'General Knowledge', tagline: 'Como funciona o mundo, um tema por mês', open: true,
  branches: ['Sociedade', 'Pessoas e ideias', 'Natureza e técnica'],
  nodes: GK.flatMap(([m, branch, row]) => [
    { id: `gk.m${m}`, tree: 'gk', branch, row: row * 2, name: MONTHS[m - 1].short, desc: `Fundamentos de ${MONTHS[m - 1].theme.toLowerCase()}.`, requires: [], advanced: false, need: 8, month: m,
      mastery: 'Pelo menos 80% na avaliação mensal deste tema.' },
    { id: `gk.m${m}x`, tree: 'gk', branch, row: row * 2 + 1, name: `${MONTHS[m - 1].short} II`, desc: `Visão aprofundada de ${MONTHS[m - 1].theme.toLowerCase()}: quase todas as aulas do mês.`, requires: [], advanced: true, need: 20, month: m,
      mastery: 'Pelo menos 8 perguntas deste tema retidas durante três semanas ou mais, em 80% ou mais das revistas.' },
  ]),
}

export const TREES: SkillTree[] = [
  general,
  tree('com', 'Communication', 'Fazer-te entender e chegar a acordo', ['Expressão', 'Argumento', 'Influência'], [
    ['verbal', 0, 0, 'Comunicação verbal', 'Dizer uma ideia com clareza, no nível certo para quem ouve.', '', 'Explica um tema complexo a um leigo que o consiga repetir corretamente.'],
    ['naoverbal', 0, 1, 'Não verbal', 'Postura, olhar, ritmo e pausas que apoiam a mensagem.', 'verbal', 'Grava duas apresentações com pelo menos um mês de intervalo e mostra a melhoria.'],
    ['publico', 0, 2, 'Falar em público', 'Apresentar a um grupo com estrutura e presença.', 'naoverbal pitch', 'Apresenta dez minutos a cinco ou mais pessoas e responde a perguntas.'],
    ['argumentacao', 1, 0, 'Argumentação', 'Construir razões com provas e reconhecer limites.', '', 'Defende por escrito uma posição e a contrária, ambas convincentes para outra pessoa.'],
    ['pitch', 1, 1, 'Apresentar ideias', 'Transformar uma ideia num problema, numa solução e num pedido.', 'argumentacao', 'Obtém um próximo passo concreto de alguém a quem apresentaste uma ideia.'],
    ['objecoes', 1, 2, 'Gerir objeções', 'Tratar o não como informação e responder com honestidade.', 'pitch', 'Responde a cinco objeções não preparadas numa conversa real ou simulada.'],
    ['persuasao', 2, 0, 'Persuasão ética', 'Influenciar com verdade, respeitando a escolha do outro.', '', 'Descreve um pedido aceite em que os dois lados ficaram melhor, e porquê.'],
    ['negociacao', 2, 1, 'Negociação', 'Interesses, alternativas, limites e criação de valor.', 'persuasao', 'Conclui uma negociação real com preparação escrita e balanço final.'],
    ['vendas', 2, 2, 'Vendas', 'Descobrir um problema, propor valor e pedir a decisão.', 'negociacao', 'Faz uma proposta real, com preço, a um potencial cliente.'],
  ]),
  tree('tec', 'Technical Independence', 'Perceber, manter e reparar o que usas', ['Mãos', 'Método', 'Sistemas'], [
    ['seguranca', 0, 0, 'Segurança', 'Reconhecer perigos, proteger-te e saber quando chamar um técnico certificado.', '', 'Faz uma análise de risco completa de um trabalho real.'],
    ['ferramentas', 0, 1, 'Ferramentas', 'Escolher e usar a ferramenta certa, e medir com rigor.', 'seguranca', 'Conclui um trabalho com três ferramentas diferentes dentro das medidas previstas.'],
    ['reparacoes', 0, 2, 'Reparações', 'Pequenas reparações domésticas sem risco.', 'ferramentas', 'Uma reparação tua continua funcional ao fim de 30 dias.'],
    ['raciocinio', 1, 0, 'Raciocínio técnico', 'Decompor sistemas, formular hipóteses e procurar provas.', '', 'Explica um sistema desconhecido por blocos e prevê o efeito de uma falha.'],
    ['diagnostico', 1, 1, 'Diagnóstico', 'Localizar a causa de uma avaria com o mínimo de testes.', 'raciocinio', 'Diagnostica uma avaria real com registo de testes e causa confirmada.'],
    ['projeto', 1, 2, 'Projeto autónomo', 'Levar um equipamento do problema ao funcionamento.', 'diagnostico ferramentas', 'Conclui a quest The Engineer.'],
    ['eletricidade', 2, 0, 'Baixa tensão', 'Tensão, corrente e resistência em circuitos a pilhas ou USB.', '', 'Prevê e confirma por medição os valores de um circuito de baixa tensão.'],
    ['hardware', 2, 1, 'Hardware', 'Componentes de um computador, compatibilidade e desempenho.', 'eletricidade', 'Monta, melhora ou recupera um computador.'],
    ['manutencao', 2, 2, 'Manutenção', 'Prevenir avarias com planos simples e sinais de alerta.', 'seguranca', 'Cumpre um plano de manutenção durante três meses.'],
  ]),
  tree('fr', 'French', 'Da primeira frase a 15 minutos de conversa', ['Som', 'Língua', 'Uso'], [
    ['pronuncia', 0, 0, 'Pronúncia', 'Vogais nasais, r, ligações e ritmo.', '', 'Um falante de francês compreende uma leitura tua sem pedir repetição.'],
    ['escuta', 0, 1, 'Compreensão oral', 'Seguir fala clara e apanhar o essencial.', 'pronuncia', 'Resume corretamente um áudio novo de cinco minutos.'],
    ['natural', 0, 2, 'Fala natural', 'Compreender francês à velocidade normal.', 'escuta', 'Resume dez minutos de conteúdo para nativos.'],
    ['vocab', 1, 0, 'Vocabulário', 'As palavras mais frequentes e as do teu mundo.', '', 'Acerta 90% de 150 palavras ao fim de um mês.'],
    ['gramatica', 1, 1, 'Gramática funcional', 'Presente, perguntas e negação para falar já.', '', 'Escreve 150 palavras com menos de cinco erros assinalados.'],
    ['tempos', 1, 2, 'Passado e futuro', 'Contar o que fizeste e o que vais fazer.', 'gramatica', 'Conta uma história de três minutos no passado.'],
    ['situacoes', 2, 0, 'Situações reais', 'Apresentar-te, pedir, perguntar e agradecer.', '', 'Resolve uma situação real inteiramente em francês.'],
    ['conversa', 2, 1, 'Conversação', 'Manter diálogo, pedir ajuda e contornar palavras.', 'situacoes', 'Conversa dez minutos sem mudar de língua.'],
    ['confianca', 2, 2, 'Confiança', 'Falar com desconhecidos sem esperar pela perfeição.', 'conversa gramatica', 'Conclui a quest Le Polyglotte.'],
  ]),
  tree('se', 'Software Engineering', 'Como os produtos digitais são construídos', ['Fundações', 'Construção', 'Qualidade'], [
    ['terminal', 0, 0, 'Terminal', 'Comandos, pipes e automatização no dia a dia.', '', 'Resolve um problema real com um comando composto por ti.'],
    ['git', 0, 1, 'Git e GitHub', 'História, ramos, conflitos e revisão de código.', 'terminal', 'Recupera um repositório com um erro propositado e explica cada passo.'],
    ['linux', 0, 2, 'Linux', 'Utilizadores, processos, permissões e registos.', 'terminal', 'Configura de raiz um ambiente Linux e documenta-o.'],
    ['redes', 0, 3, 'Redes', 'DNS, TCP, TLS e HTTP, da pergunta à resposta.', 'linux', 'Diagnostica uma falha de rede indicando a camada responsável.'],
    ['servidores', 0, 4, 'Servidores', 'Pôr um serviço a correr e mantê-lo vivo.', 'redes', 'Mantém um serviço ativo durante uma semana com registos.'],
    ['apis', 1, 0, 'APIs', 'Contratos, pedidos, erros e autenticação.', '', 'Publica a documentação de uma API tua e outra pessoa consegue usá-la.'],
    ['integracoes', 1, 1, 'Integrações', 'Ligar sistemas sem perder nem duplicar dados.', 'apis', 'Uma integração tua corre dez vezes sem duplicados.'],
    ['bd', 1, 2, 'Bases de dados', 'Modelação, SQL, índices e transações.', '', 'Justifica o modelo de dados do teu projeto e as suas restrições.'],
    ['backend', 1, 3, 'Back-end', 'Regras de negócio, validação e persistência.', 'apis bd', 'Entrega um serviço com testes e tratamento de erros.'],
    ['frontend', 1, 4, 'Front-end', 'Interfaces com estado, acessíveis e resistentes.', 'apis', 'Entrega uma interface utilizável num telemóvel por outra pessoa.'],
    ['testes', 2, 0, 'Testes', 'Provar comportamento e apanhar regressões.', '', 'Um teste teu falha com um erro que não planeaste, ou com três erros introduzidos por outra pessoa ou agente.'],
    ['cicd', 2, 1, 'Entrega contínua', 'Testar e publicar automaticamente.', 'testes git', 'Publica e reverte uma versão sem passos manuais.'],
    ['monitorizacao', 2, 2, 'Monitorização', 'Registos, métricas e alertas úteis.', 'servidores', 'Um alerta teu deteta uma falha provocada por outra pessoa e encontras a causa só pelos registos.'],
    ['seguranca', 2, 3, 'Segurança', 'Ameaças, segredos, permissões e dados pessoais.', 'backend', 'Faz uma análise de ameaças e corrige os três riscos principais.'],
    ['ux', 2, 4, 'UX', 'Observar pessoas e reduzir a hesitação.', '', 'Mostra uma melhoria medida entre dois testes com utilizadores.'],
    ['arquitetura', 1, 5, 'Arquitetura', 'Fronteiras, compromissos e decisões registadas.', 'backend frontend', 'Defende a arquitetura do projeto final perante perguntas críticas.'],
  ]),
  tree('ia', 'Artificial Intelligence', 'Compreender, avaliar e coordenar sistemas de IA', ['Modelos', 'Agentes', 'Aplicação'], [
    ['llm', 0, 0, 'LLMs', 'Tokens, contexto, amostragem e limites.', '', 'Explica porque um modelo falhou num caso e prevê outro.'],
    ['embeddings', 0, 1, 'Embeddings', 'Representar significado como distância.', 'llm', 'Mostra um caso em que a pesquisa semântica ganha e outro em que perde.'],
    ['rag', 0, 2, 'RAG', 'Recuperar informação e responder com fontes.', 'embeddings', 'O teu sistema responde a 20 perguntas com avaliação registada.'],
    ['tools', 1, 0, 'Uso de ferramentas', 'Dar capacidades a um modelo com limites claros.', '', 'Define ferramentas que resistem a argumentos inválidos.'],
    ['agentes', 1, 1, 'Agentes', 'Ciclos de decisão, limites e supervisão.', 'tools llm', 'Um agente teu conclui uma tarefa real e sabes explicar cada passo.'],
    ['orquestracao', 1, 2, 'Orquestração', 'Dividir trabalho, retomar e controlar custos.', 'agentes', 'Um fluxo interrompido a meio termina sem repetir ações.'],
    ['avaliacao', 2, 0, 'Avaliação', 'Medir qualidade com casos e critérios.', '', 'Uma avaliação tua muda uma decisão que ias tomar.'],
    ['workflows', 2, 1, 'Workflows', 'Automatizar processos com exceções e aprovação.', '', 'Um processo automatizado poupa tempo real durante um mês.'],
  ]),
  tree('ent', 'Entrepreneurship', 'Da oportunidade à prova de mercado', ['Problema', 'Modelo', 'Mercado'], [
    ['oportunidade', 0, 0, 'Oportunidade', 'Encontrar problemas frequentes, caros e mal resolvidos.', '', 'Cinco pessoas descrevem o mesmo problema sem o sugerires.'],
    ['validacao', 0, 1, 'Validação', 'Procurar compromissos em vez de elogios.', 'oportunidade', 'Obtém um compromisso verificável de um potencial cliente.'],
    ['modelo', 1, 0, 'Modelo de negócio', 'Quem paga, quanto custa servir e porque fica.', '', 'Explica as contas de um negócio com números verificáveis.'],
    ['precos', 1, 1, 'Preço', 'Ligar o preço ao valor e testá-lo.', 'modelo', 'Testa dois preços reais e justifica a escolha.'],
    ['mvp', 2, 0, 'MVP', 'O mínimo que resolve o problema de alguém.', 'oportunidade', 'Alguém fora do teu círculo resolve um problema com o teu produto.'],
    ['publicacao', 2, 1, 'Publicação', 'Pôr o produto nas mãos de outras pessoas.', 'mvp', 'O produto está público e uma pessoa usa-o sem a tua ajuda.'],
    ['tracao', 2, 2, 'Tração', 'Conversas, pedidos comerciais e aprendizagem.', 'publicacao validacao', 'Conclui a quest The Founder.'],
  ]),
]
export const NODES: Record<string, SkillNode> = Object.fromEntries(TREES.flatMap(t => t.nodes).map(n => [n.id, n]))
