import { MONTHS, WEEKS, blockOfWeek } from '../core/config.ts'

export interface Mission { key: string; tier: 'T2' | 'T3'; week: number; skill: string; title: string; brief: string }

/** Uma linha por semana da época: competência | título | o que fazer. */
const T2 = `
com.verbal|A ideia numa frase|Escolhe três temas que dominas. Explica cada um em 60 segundos, em voz alta e gravado. Ouve, corta metade das palavras e grava outra vez.
com.verbal|Do geral ao concreto|Explica um conceito de engenharia a alguém que não é da área. Pede à pessoa que o repita por palavras dela e regista onde se perdeu.
com.naoverbal|O que o corpo diz|Grava-te a falar dois minutos em vídeo. Vê primeiro sem som e anota postura, mãos e olhar. Repete, mudando só uma coisa.
com.naoverbal|Pausas e ritmo|Conta a mesma história três vezes: depressa, devagar e com pausas intencionais. Decide que versão funciona melhor e porquê.
com.argumentacao|Afirmação, razão, prova|Escreve três argumentos sobre decisões reais do teu trabalho, cada um com afirmação, razão, prova e limite.
com.argumentacao|O melhor argumento contrário|Escolhe uma opinião forte tua. Escreve a versão mais forte da posição oposta, que um defensor assinasse, e só depois responde.
com.persuasao|Persuadir sem manipular|Analisa dois anúncios ou discursos. Identifica as técnicas usadas e separa as que informam das que exploram.
com.persuasao|O interesse do outro|Reescreve um pedido real teu a partir do que a outra pessoa ganha. Faz o pedido e regista a resposta.
com.pitch|Problema antes da solução|Prepara a apresentação de uma ideia em cinco frases: quem, problema, consequência, solução, próximo passo. Testa-a com uma pessoa.
com.pitch|Três minutos, uma página|Faz uma página única que apoie a ideia. Apresenta-a em três minutos e recolhe as duas perguntas mais difíceis.
com.negociacao|Preparar a alternativa|Para uma negociação real, define a tua melhor alternativa, o teu limite e o que imaginas ser a alternativa do outro lado.
com.negociacao|Perguntar antes de propor|Conduz uma negociação pequena, em casa, no trabalho ou numa compra, com pelo menos cinco perguntas abertas antes da primeira proposta.
com.vendas|Entrevista de descoberta|Conversa 20 minutos com alguém que tenha um problema que te interessa. Não vendas nada: descobre custo, frequência e soluções atuais.
com.objecoes|O mapa das objeções|Lista as dez objeções mais prováveis à tua ideia. Para cada uma, escreve uma pergunta de clarificação e uma resposta honesta.
com.objecoes|Treino sob pressão|Pede a alguém que interrompa a tua apresentação com objeções durante dez minutos. Regista onde ficaste sem resposta.
com.publico|Falar para um grupo|Apresenta um tema a três ou mais pessoas, ao vivo ou por vídeo, durante cinco minutos. Recolhe uma crítica de cada uma.
com.vendas|Ensaio geral|Confirma a conversa com o potencial cliente do desafio final. Faz um ensaio completo e ajusta a proposta, o preço e o próximo passo.
tec.seguranca|Antes de tocar em algo|Faz a lista de verificação de segurança da tua casa: cortes de água e luz, extintor, proteção individual. Escreve o que é trabalho para um técnico certificado.
tec.ferramentas|Conhecer a caixa|Inventaria as tuas ferramentas. Para cinco delas, escreve o uso correto e o erro mais comum.
tec.raciocinio|Sistema em blocos|Escolhe um equipamento doméstico e desenha-o em blocos: entrada, transformação, saída e controlo.
tec.ferramentas|Medir bem|Pratica com fita, nível, paquímetro ou multímetro em objetos desligados. Mede cinco vezes a mesma coisa e regista a variação.
tec.raciocinio|Cinco porquês com provas|Pega numa avaria passada e percorre a cadeia de causas. Em cada passo, escreve a prova que a confirma ou elimina.
tec.eletricidade|Tensão, corrente, resistência|Monta um circuito com pilhas e LED ou usa um simulador. Prevê os valores com a lei de Ohm antes de medir.
tec.diagnostico|Dividir ao meio|Num aparelho a pilhas (sem lítio) ou num script, provoca uma falha e localiza-a testando sempre a metade que mais elimina.
tec.eletricidade|Ler um esquema simples|Desenha o esquema de um aparelho a pilhas ou USB. Identifica fonte, proteção, carga e interruptor.
tec.hardware|Dentro de um computador|Abre um computador desligado e sem alimentação, ou segue uma desmontagem documentada. Identifica dez componentes e a função de cada um.
tec.manutencao|Plano de manutenção|Cria um plano anual para cinco equipamentos da casa ou do carro, com frequência, tarefa e sinal de alerta.
tec.diagnostico|Diagnóstico escrito|Diagnostica um problema real de um equipamento. Regista sintomas, hipóteses, testes e conclusão antes de mexer.
tec.hardware|Melhorar uma máquina|Planeia uma melhoria de hardware: compatibilidade, custo, ganho esperado e como vais medir o resultado.
tec.reparacoes|Reparação sem risco|Faz uma reparação doméstica simples: uma dobradiça, uma junta, um puxador ou uma parede. Fotografa antes e depois.
tec.manutencao|Executar uma revisão|Executa uma tarefa do teu plano de manutenção do princípio ao fim e melhora a instrução que tinhas escrito.
tec.seguranca|Análise de risco|Para o equipamento do desafio final, lista perigos, probabilidade, consequência e medida de controlo. Decide o que não vais fazer.
tec.reparacoes|Segunda reparação|Escolhe uma reparação de outra família, por exemplo madeira, tecido, canalização acessível ou plástico, e documenta-a para outra pessoa a repetir.
tec.projeto|Preparar o desafio|Define o equipamento a montar, diagnosticar ou reparar, o critério de sucesso, as peças e o plano de testes.
tec.projeto|Construir e testar|Conclui o desafio final até 31 de agosto. Regista cada teste e o que aprendeste com o primeiro que falhou.
fr.pronuncia|Os sons que não temos|Trabalha as vogais nasais, o u e o r. Grava dez palavras, compara com um falante nativo e repete as três piores.
fr.vocab|As primeiras 100 palavras|Aprende 100 palavras muito frequentes, com frase. Testa-te sem olhar e marca as que falhaste.
fr.situacoes|Apresentar-se|Escreve e diz de cor uma apresentação de um minuto: quem és, onde vives, o que fazes e do que gostas.
fr.pronuncia|Ligações e ritmo|Lê um texto curto em voz alta, marca as ligações entre palavras e imita uma gravação frase a frase.
fr.gramatica|Presente útil|Domina être, avoir, aller, faire e o presente dos verbos em -er. Escreve 15 frases verdadeiras sobre a tua semana.
fr.vocab|Vocabulário do teu mundo|Cria 60 palavras sobre trabalho, tecnologia, casa e comida. Usa vinte delas num texto curto.
fr.escuta|Ouvir por blocos|Ouve um áudio lento de três minutos três vezes: ideia geral, detalhes, transcrição de um excerto.
fr.situacoes|Café, loja, estação|Simula três situações: pedir, perguntar preço e pedir direções. Faz os dois papéis e depois treina com alguém.
fr.gramatica|Perguntar e negar|Pratica as três formas de fazer perguntas e a negação ne… pas. Escreve 20 perguntas para uma conversa.
fr.conversa|Cinco minutos reais|Tem uma conversa de cinco minutos em francês com uma pessoa. Aponta as palavras que te faltaram.
fr.tempos|Falar do passado|Aprende o passé composé dos verbos que mais usas. Conta em voz alta o que fizeste ontem.
fr.escuta|Sem legendas primeiro|Vê um vídeo de cinco minutos sem legendas, resume-o e só depois confirma com legendas em francês.
fr.tempos|Planos e desejos|Usa futur proche e je voudrais para contar os teus planos para o próximo ano, durante dois minutos.
fr.conversa|Dez minutos|Conversa de dez minutos. Pratica pedir para repetir e contornar uma palavra que não sabes.
fr.natural|Francês à velocidade normal|Ouve dez minutos de rádio ou podcast para nativos. Regista o que apanhaste e cinco expressões novas.
fr.confianca|Falar com um desconhecido|Tem uma conversa em francês com alguém que não conheces, presencial ou à distância.
fr.confianca|Ensaio dos 15 minutos|Faz um ensaio completo do desafio final e identifica os três momentos em que bloqueaste.
`
const T3 = `
se.terminal|Navegar sem rato|Passa uma sessão inteira só no terminal: criar, mover, procurar e filtrar ficheiros com pipes. Escreve a tua lista de dez comandos.
se.git|O que é um commit|Cria um repositório de treino. Faz cinco commits pequenos e explica por palavras tuas o que guardam working tree, index e HEAD.
se.git|Ramos e conflitos|Cria dois ramos que alterem a mesma linha, provoca um conflito e resolve-o. Desenha o grafo antes e depois.
se.git|Colaborar no GitHub|Abre um pull request no teu repositório de treino, revê o teu próprio diff como se fosse de outra pessoa e corrige-o.
se.linux|Processos e permissões|Num Linux ou WSL, cria um utilizador, muda permissões, encontra um processo e lê os seus registos.
se.redes|A viagem de um pedido|Segue um pedido web do browser ao servidor: DNS, TCP, TLS e HTTP. Confirma cada etapa com dig e curl -v.
se.redes|Portas e diagnóstico|Corre um servidor local, liga-te de outro dispositivo e descobre o que falha quando a porta está fechada.
se.servidores|Um servidor a sério|Põe um site estático a correr numa máquina virtual local ou contentor, com arranque automático e registos.
se.apis|Ler uma API|Escolhe uma API pública gratuita. Faz pedidos com curl, provoca erros 400 e 404 e documenta o contrato que observaste.
se.apis|Cliente em Python|Escreve um cliente com tempo limite, novas tentativas e tratamento de erros. Guarda a resposta em CSV.
se.apis|Construir uma API|Cria uma API com três endpoints, validação de entradas e códigos de estado corretos.
se.integracoes|Ligar dois sistemas|Passa dados de um serviço para outro sem duplicar registos quando o script corre duas vezes.
se.integracoes|Webhooks|Recebe um webhook local, valida-o e responde depressa, deixando o trabalho demorado para depois.
se.bd|Modelar dados|Desenha as tabelas de uma pequena aplicação, com chaves e restrições. Explica porque não há dados repetidos.
se.bd|Consultas e índices|Escreve dez consultas SQL sobre dados teus. Mede uma consulta lenta antes e depois de criar um índice.
se.backend|Lógica e persistência|Liga a tua API à base de dados e usa uma transação onde duas escritas têm de acontecer juntas.
se.frontend|Interface mínima|Cria uma página que consome a tua API, com estados de carregamento, vazio e erro.
ia.llm|Tokens e contexto|Explica, com exemplos, o que são tokens, janela de contexto e temperatura. Compara três respostas à mesma pergunta.
ia.llm|Pedir com critérios|Escreve um prompt com objetivo, contexto, formato e critérios. Testa-o em dez entradas e mede quantas passam.
ia.embeddings|Distância entre ideias|Cria embeddings de 30 frases com um modelo local gratuito e descobre dois casos em que a proximidade engana.
ia.rag|Pesquisar antes de responder|Constrói uma pesquisa sobre notas tuas: dividir, indexar, recuperar. Avalia-a com dez perguntas.
ia.rag|Responder com fontes|Junta geração à pesquisa, obriga a citar o excerto usado e regista quando deve dizer que não sabe.
ia.tools|Dar ferramentas a um modelo|Define duas ferramentas com descrição e validação de argumentos. Observa quando o modelo escolhe mal.
ia.agentes|O ciclo de um agente|Implementa ou desenha o ciclo observar, decidir, agir, com limite de passos e condição de paragem.
ia.agentes|Coordenar um agente de código|Dá uma tarefa pequena a um agente, com critérios de aceitação. Revê o resultado linha a linha e lista o que escaparia.
ia.avaliacao|Medir em vez de achar|Cria um conjunto de 20 casos com resultado esperado e compara duas versões do teu prompt ou agente.
ia.workflows|Desenhar um processo|Escolhe um processo repetitivo teu. Desenha gatilho, passos, exceções e ponto de aprovação humana.
ia.workflows|Automatizar o processo|Implementa o processo desenhado e fá-lo falhar de propósito em dois pontos.
ia.orquestracao|Um ou vários agentes|Resolve a mesma tarefa com um agente e com dois papéis separados. Compara custo, tempo e qualidade.
ia.orquestracao|Falhas e retoma|Garante que o fluxo pode parar a meio e continuar sem repetir ações já feitas.
se.testes|Testes que apanham erros|Escreve testes para uma função crítica. Estraga o código de propósito e confirma que falham.
se.testes|Do unitário ao fim a fim|Junta um teste de integração e um de ponta a ponta à tua aplicação de treino.
se.cicd|Pipeline automático|Configura testes automáticos a cada push no teu repositório de treino.
se.cicd|Publicar sem medo|Automatiza a publicação e testa o regresso à versão anterior.
se.monitorizacao|Saber que falhou|Adiciona registos estruturados, uma métrica e um alerta. Provoca o alerta.
ent.modelo|Desmontar um SaaS|Escolhe um SaaS que uses. Descreve cliente, problema, preço, custos e a razão para não cancelarem.
ent.precos|Preço e valor|Define três preços para a tua ideia e a prova que te faria escolher cada um.
se.arquitetura|Desenhar antes de construir|Desenha a arquitetura do projeto final com as fronteiras, os dados e o que acontece quando cada parte falha.
se.arquitetura|Decisões escritas|Escreve três registos de decisão técnica com contexto, opções, escolha e consequência.
ent.oportunidade|Cinco conversas|Fala com cinco pessoas do público do teu projeto. Procura comportamentos passados, não elogios.
se.ux|Ver alguém usar|Dá um protótipo a duas pessoas, sem explicar. Regista onde hesitam.
se.seguranca|Pensar como atacante|Lista os dados que guardas, quem os pode querer e como entraria. Corrige os três riscos principais no protótipo ou na aplicação de treino.
ent.validacao|Prova de interesse|Cria um teste que peça um compromisso real: um contacto, uma marcação ou uma pré-encomenda honesta.
ent.mvp|Cortar até doer|Escreve tudo o que o produto podia ter. Fica com o mínimo que resolve o problema de uma pessoa.
ent.mvp|O caminho principal|Constrói o percurso principal de ponta a ponta, mesmo que feio.
ent.mvp|Dados e erros|Trata os erros prováveis, guarda os dados com segurança e escreve testes para o percurso principal.
se.ux|Primeira impressão|Melhora o primeiro minuto de utilização com base em alguém que nunca viu o produto.
ent.mvp|Versão candidata|Fecha o âmbito. Corrige só o que impede alguém de obter valor.
ent.publicacao|Publicar|Coloca o produto acessível a outras pessoas, com página de apresentação e forma de contacto.
ent.tracao|Primeiros dez contactos|Mostra o produto a dez pessoas do público certo e regista cada resposta.
ent.tracao|Pedir a venda|Faz um pedido comercial claro a pelo menos três pessoas. Regista as razões dos nãos.
ent.tracao|O que ficou provado|Escreve a retrospetiva: o que o mercado respondeu, o que farias diferente e se continuas.
`
const parse = (src: string, tier: 'T2' | 'T3'): Mission[] => src.trim().split('\n').map((l, i) => {
  const [skill, title, brief] = l.split('|')
  return { key: `${tier}:W${String(i + 1).padStart(2, '0')}`, tier, week: i + 1, skill, title, brief }
})
export const MISSIONS: Mission[] = [...parse(T2, 'T2'), ...parse(T3, 'T3')]
if (MISSIONS.length !== WEEKS * 2) throw new Error('Cada semana precisa de duas missões')
export const missionByKey = (key: string) => MISSIONS.find(m => m.key === key)
export const missionsOfWeek = (w: number) => MISSIONS.filter(m => m.week === w)
export const missionProgram = (m: Mission) => m.tier === 'T2' ? blockOfWeek(m.week).name : 'Software, IA e automação'

/** Um pequeno desafio prático por mês. */
export const CHALLENGES = [
  'Calcula quanto o teu dinheiro parado perdeu em poder de compra no último ano e explica a conta a alguém.',
  'Escolhe um hábito teu, identifica gatilho, rotina e recompensa, e altera um dos três durante uma semana.',
  'Escolhe uma instituição atual e traça a sua origem até à civilização onde surgiu, com duas fontes.',
  'Estima o consumo anual de energia da tua casa por equipamento e compara com uma fatura.',
  'Explica um conflito ou acordo atual pela geografia, pelos recursos e pelos interesses de cada parte.',
  'Regista sono, movimento e alimentação durante sete dias e formula uma hipótese testável sobre a tua energia.',
  'Encontra três falácias em textos ou debates reais e reescreve os argumentos de forma correta.',
  'Ensina a alguém uma competência prática que tenhas aprendido este ano.',
  'Desmonta o modelo de negócio de uma empresa açoriana: clientes, receitas, custos e vantagem.',
  'Explica a uma pessoa não técnica o que acontece quando abre um site, em menos de três minutos.',
  'Observa o céu numa noite limpa, identifica cinco objetos e calcula há quanto tempo partiu a luz de um deles.',
  'Escreve uma previsão para 2037 com probabilidade, razões e o que te faria mudar de opinião.',
].map((brief, i) => ({ month: i + 1, title: `Desafio de ${MONTHS[i].name.toLowerCase()}`, brief }))

export interface Major { id: string; name: string; deadline: string; xp: number; kind: 'major' | 'annual'; brief: string; criteria: string[] }
export const MAJORS: Major[] = [
  { id: 'negotiator', name: 'The Negotiator', deadline: '2027-04-30', xp: 200, kind: 'major', brief: 'Apresenta e tenta vender uma ideia a um potencial cliente real.',
    criteria: ['Conversei com um potencial cliente real, não com um amigo a fazer de cliente', 'Apresentei problema, solução e preço', 'Respondi a pelo menos uma objeção', 'Pedi um próximo passo concreto'] },
  { id: 'engineer', name: 'The Engineer', deadline: '2027-08-31', xp: 200, kind: 'major', brief: 'Monta, diagnostica ou repara um equipamento de forma autónoma, dentro dos limites de segurança.',
    criteria: ['Fiz a análise de risco antes de começar', 'Registei hipóteses e testes', 'O equipamento funciona, ou sei provar porque não funciona', 'Não intervim em gás, na instalação elétrica fixa ou em algo que exija técnico certificado'] },
  { id: 'polyglotte', name: 'Le Polyglotte', deadline: '2027-12-31', xp: 200, kind: 'major', brief: 'Mantém uma conversa de 15 minutos em francês.',
    criteria: ['A conversa durou pelo menos 15 minutos', 'Falei só em francês', 'A outra pessoa compreendeu-me', 'Identifiquei o que quero melhorar'] },
  { id: 'founder', name: 'The Founder', deadline: '2027-12-31', xp: 500, kind: 'annual', brief: 'Publica um produto digital funcional e testa o interesse comercial.',
    criteria: ['O produto está publicado e acessível a outras pessoas', 'Pelo menos uma pessoa que não conheço bem o usou', 'Pedi um compromisso comercial real', 'Consigo explicar as principais decisões técnicas'] },
]
