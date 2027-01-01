"""Fonte legível das aulas iniciais. Gera src/data/lessons/2027-01a.json no formato de importação."""
import json, datetime, pathlib
L=[]
def lesson(day,title,cat,diff,obj,concept,expl,ex,app,extra,src,skills,qs,fl):
    date=datetime.date(2027,1,1)+datetime.timedelta(day-1)
    L.append(dict(id=f"l31-{date}",date=str(date),day=day,title=title,theme="Economia e funcionamento do mundo",category=cat,difficulty=diff,minutes=10,objectives=obj,concept=concept,explanation=expl.strip(),example=ex.strip(),application=app.strip(),extra=extra.strip(),sources=src,skills=skills,questions=qs,flashcards=fl))
def c(p,o,a,e): return dict(id="q1",type="choice",prompt=p,options=o,answer=a,explanation=e)
def o(p,a,e="",i="q2"): return dict(id=i,type="open",prompt=p,answer=a,explanation=e)
def f(a,b): return [dict(id="f1",front=a,back=b)]

lesson(1,"Porque é que uns países são ricos","tecnologia",1,["Explicar o que é produtividade","Distinguir trabalhar mais de produzir mais"],
"A riqueza de uma sociedade depende sobretudo de quanto consegue produzir em cada hora de trabalho, e não de quantas horas trabalha.",
"""Imagina uma ilha onde dez pessoas pescam à mão. Cada uma apanha dois peixes por dia. A ilha tem vinte peixes, e nenhum decreto, moeda ou discurso muda isso. Se todos trabalharem o dobro das horas, talvez cheguem aos quarenta, mas esbarram depressa num limite: o dia tem 24 horas e o corpo cansa-se.

Agora alguém faz uma rede. Demora uma semana, e durante essa semana come menos. Depois, passa a apanhar vinte peixes por dia sozinho. Nada mudou no mar nem no esforço. Mudou a quantidade produzida por hora. É a isto que chamamos produtividade.

Entre países acontece o mesmo. Numa comparação do Our World in Data, com dados até 2017, um trabalhador no Camboja fazia cerca de 2500 horas por ano e um na Suíça menos de 1600. Mesmo assim, o rendimento médio na Suíça era mais de 15 vezes superior. A diferença não estava no esforço. Estava no que cada hora produzia: cerca de 2 dólares num caso e perto de 70 no outro.

Volta à rede. Ela mostra três ingredientes. Primeiro, conhecimento: alguém percebeu como fazê-la. Segundo, capital: a rede é um objeto que ajuda a produzir outros. Terceiro, poupança: foi preciso abdicar de peixe hoje para ter a rede amanhã. Juntar mais redes ajuda, mas cada rede extra acrescenta menos do que a anterior, porque deixa de haver quem as use. É por isso que, a longo prazo, o motor que não se esgota são as ideias: uma receita melhor pode ser usada por todos ao mesmo tempo sem se gastar.

Há um quarto ingrediente, menos visível: as regras. Se quem faz a rede souber que lha vão tirar, não a faz. Confiança, contratos e educação decidem se as boas ideias chegam a ser usadas.""",
"""Uma oficina com duas pessoas monta 10 bicicletas por dia. Compram uma bancada de montagem e reorganizam as ferramentas, e passam a 16 com o mesmo horário. A produtividade subiu 60%. Esse ganho pode transformar-se em salários mais altos, preços mais baixos, lucro ou menos horas. Quem fica com ele é uma questão de negociação, não de engenharia.""",
"""Olha para a tua semana. Que tarefa repetes sempre da mesma maneira? Meia hora a criar uma ferramenta, um modelo ou um script é a tua rede. A pergunta certa não é "tenho tempo?", mas "quantas vezes vou usar isto?".""",
"""O modelo de Robert Solow, de 1956, formalizou esta ideia: acumular capital faz crescer durante algum tempo, mas o crescimento sustentado exige progresso técnico.""",
[dict(title="A Contribution to the Theory of Economic Growth",author="Robert M. Solow",year=1956,url="https://econpapers.repec.org/RePEc:oup:qjecon:v:70:y:1956:i:1:p:65-94."),dict(title="Do workers in richer countries work longer hours?",author="Charlie Giattino e Esteban Ortiz-Ospina, Our World in Data",year=2020,url="https://ourworldindata.org/rich-poor-working-hours")],[],
[c("Uma fábrica duplica a produção porque passou a funcionar com dois turnos iguais em vez de um. O que aconteceu à produtividade por hora?",["Duplicou, porque a produção duplicou","Ficou aproximadamente igual","Caiu para metade","Não se pode saber sem conhecer o preço do produto"],1,"Produziu-se o dobro com o dobro das horas. A produção por hora não mudou. O preço não entra nesta conta."),
 o("Porque é que as ideias sustentam o crescimento melhor do que acumular cada vez mais máquinas iguais?","Porque cada máquina extra acrescenta menos do que a anterior, enquanto uma ideia pode ser usada por todos ao mesmo tempo sem se gastar.","Confirma se referiste os rendimentos decrescentes e o facto de as ideias serem partilháveis.")],
f("Produtividade","Quantidade produzida por unidade de trabalho, por exemplo por hora."))

lesson(2,"O juro composto e a regra dos 72","pratica",1,["Estimar de cabeça quanto tempo algo demora a duplicar","Reconhecer crescimento exponencial em dívidas e poupanças"],
"Quando o ganho passa a gerar ganho, o crescimento acelera. Dividir 72 pela taxa anual dá, aproximadamente, os anos até duplicar.",
"""Se guardares 1000 euros a 6% ao ano e retirares sempre os juros, recebes 60 euros todos os anos. Ao fim de 12 anos tiveste 720 euros de juros. É crescimento em linha reta.

Se deixares os juros lá dentro, no segundo ano os 6% aplicam-se a 1060, depois a 1123,60, e assim por diante. No início, a diferença parece ridícula: 3,60 euros no segundo ano. Mas a base cresce todos os anos, e ao fim de 12 anos tens cerca de 2012 euros. O dinheiro duplicou. Nos 12 anos seguintes duplica outra vez, para 4000 e tal, e agora são 2000 euros novos com o mesmo esforço: nenhum.

O cérebro é bom a imaginar linhas retas e mau a imaginar curvas. Por isso dá jeito um atalho: 72 a dividir pela taxa em percentagem dá os anos até duplicar. A 6%, 12 anos. A 3%, 24. A 9%, 8. É uma aproximação, e funciona bem para taxas entre cerca de 2% e 12%.

A mesma matemática trabalha contra ti. Um cartão de crédito a 18% duplica a dívida em cerca de 4 anos se nada for pago. A inflação a 3% corta o poder de compra do dinheiro parado para metade em 24 anos. O fenómeno não é bom nem mau. É só uma base que cresce sobre si própria.""",
"""Duas pessoas investem a uma taxa hipotética de 6% ao ano. A Ana põe 1000 euros aos 30 anos. O Bruno põe 2000 aos 54. Aos 66, a Ana teve 36 anos, ou seja, três duplicações: cerca de 8000 euros. O Bruno teve 12 anos, uma duplicação: cerca de 4000. Pôs o dobro e ficou com metade.""",
"""Usa a regra ao contrário para testar promessas. Se alguém te diz que o teu dinheiro duplica em dois anos, está a prometer cerca de 41% ao ano. Aqui a regra já falha, daria 36%, porque a taxa é demasiado alta. Pergunta de onde vem esse ganho e que risco o acompanha.""",
"""O valor exato é ln 2 a dividir por ln(1 + taxa). O número 72 é prático porque se divide bem por 2, 3, 4, 6, 8, 9 e 12.""",
[],[],
[c("Uma dívida cresce 12% ao ano e nada é pago. Aproximadamente, por quanto fica multiplicada ao fim de 18 anos?",["Por 2","Por 3","Por 8","Por 18"],2,"72 ÷ 12 = 6 anos por duplicação. Em 18 anos há três duplicações: 2 × 2 × 2 = 8."),
 o("Explica porque é que começar mais cedo pode compensar mais do que investir uma quantia maior mais tarde.","Porque o tempo determina o número de duplicações, e cada duplicação acrescenta tanto como tudo o que havia até aí. Mais dinheiro tarde tem menos duplicações.","A palavra-chave é duplicações, não disciplina.")],
f("Regra dos 72","Anos até duplicar ≈ 72 ÷ taxa anual em percentagem."))

lesson(3,"O paradoxo da água e dos diamantes","filosofia",2,["Distinguir utilidade total de utilidade marginal","Explicar porque preço e importância são coisas diferentes"],
"O preço reflete o valor da próxima unidade, não a importância do bem inteiro.",
"""Sem água morres em poucos dias. Sem diamantes vives perfeitamente. Ainda assim, a água é quase gratuita e os diamantes são caros. Durante séculos isto pareceu uma contradição, e Adam Smith usou o exemplo em 1776 para separar dois sentidos da palavra valor: o valor de uso e o valor de troca.

A saída apareceu quando os economistas do século XIX repararam que ninguém escolhe entre toda a água e todos os diamantes do mundo. Escolhemos sempre entre mais um pouco disto ou daquilo. O que conta é a utilidade da unidade seguinte, chamada utilidade marginal.

Pensa nos teus copos de água de hoje. O primeiro, com sede, vale muito. O quinto já é indiferente. O centésimo é um incómodo. Como a água é abundante, a última unidade que usamos serve para algo pouco importante, como lavar o carro, e é essa última unidade que define quanto estamos dispostos a pagar por mais um litro. Os diamantes são escassos, por isso até a unidade seguinte continua a ser muito desejada.

Muda a escassez e o preço muda com ela. No deserto, trocarias o diamante pelo copo. O diamante não se tornou menos bonito. O que mudou foi a tua unidade seguinte.

Há aqui uma lição filosófica. O preço é uma informação sobre escassez e desejo na margem. Não é uma medida de dignidade nem de importância. Que uma profissão seja mal paga não prova que seja pouco útil. Pode querer dizer que há muita gente disponível para a fazer, que quem beneficia não consegue pagar ou que o salário é decidido por uma tabela e não pelo mercado.""",
"""Uma empresa tem três servidores e só precisa de dois. O terceiro tem valor marginal quase nulo, embora cada servidor seja essencial em teoria. No dia em que um avaria, o terceiro passa a valer o negócio inteiro.""",
"""Quando avaliares uma compra, não perguntes se a categoria é importante. Pergunta o que a próxima unidade acrescenta ao que já tens: o segundo monitor, a terceira ferramenta, a quinta subscrição.""",
"""Jevons, Menger e Walras chegaram a esta ideia de forma independente, na década de 1870. A viragem ficou conhecida como revolução marginalista.""",
[dict(title="An Inquiry into the Nature and Causes of the Wealth of Nations",author="Adam Smith",year=1776,url="https://www.econlib.org/library/Smith/smWN.html?chapter_num=7"),dict(title="Grundsätze der Volkswirtschaftslehre",author="Carl Menger",year=1871)],[],
[c("Porque é que a água da torneira é barata, apesar de ser indispensável?",["Porque as pessoas não percebem como ela é importante para a vida","Porque é abundante e a unidade seguinte serve para usos pouco valiosos","Porque o seu valor de uso é baixo, comparado com o dos diamantes","Porque não dá trabalho a tratar e distribuir"],1,"O valor de uso total é enorme. O que é baixo é o valor de mais um litro quando já há muitos."),
 o("Alguém diz: \"Se os enfermeiros fossem mesmo importantes, ganhavam mais.\" Que erro há neste argumento?","Confunde importância total com valor marginal e com capacidade de pagamento. O salário depende da escassez, da procura e das regras do mercado, e não mede a importância social da profissão.","Uma boa resposta separa o que o preço mede daquilo que não mede.")],
f("Utilidade marginal","O benefício de consumir mais uma unidade, dado o que já se tem."))

lesson(4,"O custo que não vem na fatura","economia",1,["Calcular um custo de oportunidade","Separar custos passados de decisões futuras"],
"O custo real de uma escolha é a melhor alternativa de que abdicas.",
"""Um concerto gratuito na sexta à noite custa quanto? Zero euros, diz o bilhete. Mas se nessa noite podias ter feito um trabalho extra por 80 euros, ou descansado antes de um turno difícil, foi disso que abdicaste. Esse é o custo de oportunidade: o valor da melhor alternativa que ficou por escolher.

Repara na palavra melhor. Não se somam todas as alternativas, porque só podias ter feito uma delas. Conta a que terias escolhido em segundo lugar.

O custo de oportunidade explica escolhas que parecem estranhas. Uma pessoa muito bem paga à hora pode ter boas razões para contratar alguém para uma tarefa que ela própria faria mais depressa. Um terreno herdado não é grátis para quem lá constrói, porque podia ser vendido. Dinheiro parado numa gaveta também tem um custo, mesmo que o número não mude.

O irmão gémeo desta ideia é o custo afundado: aquilo que já gastaste e não recuperas, escolhas o que escolheres. Pagaste o bilhete de cinema e o filme é mau. O dinheiro foi-se nos dois casos. A única questão que resta é o que fazer com as próximas duas horas. Ficar para não desperdiçar o bilhete é pagar duas vezes.

Juntas, as duas ideias dão uma regra de decisão: ignora o que já não podes mudar e compara o que ainda podes escolher.""",
"""Tens 5000 euros e pensas em usá-los num curso. O preço é 5000, mas se o curso te ocupar 100 horas que renderiam 15 euros cada, o custo económico é 6500. O curso pode valer a pena à mesma. A diferença é que agora estás a comparar com o número certo.""",
"""Antes de aceitares um compromisso novo, completa a frase: "se fizer isto, não vou fazer ___". Se a lacuna for mais valiosa, já tens a resposta.""",
"""Um projeto que já custou muito dinheiro continua muitas vezes só por causa do que já custou. Conhece-se por falácia do custo afundado, e aparece em empresas, governos e relações.""",
[],["ent.modelo"],
[c("Já gastaste 300 euros a reparar um carro que, a funcionar, vale 1000. Falta uma reparação de 400. O que interessa para decidir?",["Os 700 euros totais, comparados com os 1000 que o carro vale","Os 400 que faltam, comparados com o que ganhas se os gastares","Os 300 já gastos, porque parar agora seria desperdiçá-los","O preço original do carro, porque mostra o que ele vale"],1,"Os 300 estão gastos em qualquer cenário. Só os 400 dependem da decisão. Compara-os com os 1000 do carro a funcionar e com a alternativa de o vender como está."),
 o("Dá um exemplo teu desta semana em que o custo de oportunidade foi maior do que o custo em dinheiro.","Uma boa resposta identifica a escolha, a melhor alternativa abandonada e porque valia mais do que o que pagaste.","Conta só a melhor alternativa, não a soma de todas.")],
f("Custo afundado","Custo já feito e irrecuperável. Não deve influenciar a decisão seguinte."))

lesson(5,"Como é que a economia faz experiências","ciencia",2,["Explicar o que é um contrafactual","Avaliar uma afirmação causal"],
"Para saber se uma medida causou um efeito, é preciso estimar o que teria acontecido sem ela.",
"""Uma cidade baixa o limite de velocidade e, no ano seguinte, há menos acidentes. A medida funcionou? Talvez. Mas também pode ter chovido menos, ter subido o preço dos combustíveis ou ter corrido mal o ano anterior por acaso. Comparar antes e depois mistura tudo o que mudou ao mesmo tempo.

O que gostaríamos de observar é impossível: a mesma cidade, no mesmo ano, sem a medida. A esse mundo que não aconteceu chama-se contrafactual. Toda a investigação causal é uma tentativa engenhosa de o aproximar.

Em medicina sorteia-se quem toma o medicamento e quem toma placebo. Com o sorteio, os dois grupos tendem a ser semelhantes em tudo o resto, e a diferença final aponta para o tratamento. Em economia raramente se pode sortear uma lei. Por isso procuram-se experiências naturais: situações em que a história, uma fronteira ou uma regra criaram dois grupos parecidos, dos quais só um foi afetado.

Compara-se então a mudança num grupo com a mudança no outro. Se ambos seguiam caminhos paralelos antes, o desvio depois é a melhor estimativa do efeito. O ponto fraco também está aqui: se os caminhos já eram diferentes, a conclusão cai.

O valor deste método está menos na certeza do que na disciplina. Obriga a dizer com o que se está a comparar.""",
"""Em 1992, Nova Jérsia aumentou o salário mínimo e a vizinha Pensilvânia não. David Card e Alan Krueger compararam o emprego em restaurantes de comida rápida dos dois lados e não encontraram a queda que muitos esperavam. O estudo gerou anos de debate sobre os dados e o método, e mudou a forma de fazer a pergunta.""",
"""Quando leres "desde que fizemos X, Y melhorou", faz duas perguntas: melhorou em comparação com o quê? E o que mais mudou na mesma altura? Serve para notícias, relatórios de empresa e para as tuas próprias rotinas.""",
"""Ao método de comparar as duas mudanças chama-se diferenças em diferenças. Em Python, basta uma regressão com uma interação entre grupo e período.""",
[dict(title="Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania",author="David Card e Alan B. Krueger",year=1994,url="https://ideas.repec.org/a/aea/aecrev/v84y1994i4p772-93.html")],[],
[c("Uma empresa dá formação aos vendedores que se oferecem como voluntários, e no fim eles vendem mais do que os outros. Qual é o principal problema de concluir que a formação funcionou?",["A amostra é sempre pequena de mais para concluir algo","Os voluntários podiam já ser mais motivados e vender mais","As vendas não se conseguem medir com rigor suficiente","Falta saber quanto custou a formação a cada vendedor"],1,"Os grupos já podiam ser diferentes antes. É um problema de seleção: os outros vendedores não são um bom contrafactual."),
 o("Como desenharias um teste simples para saber se uma mudança na tua rotina melhora mesmo o teu sono?","Definir a medida antes, alternar ou sortear dias com e sem a mudança, manter o resto estável, registar vários dias de cada e comparar as médias e a variação.","O essencial é ter comparação e não escolher os dias em função de como te sentes.")],
f("Contrafactual","O que teria acontecido sem a causa que estamos a estudar."))

lesson(6,"De onde vem o dinheiro","historia",1,["Enumerar as três funções do dinheiro","Comparar duas explicações para a sua origem"],
"O dinheiro é uma convenção de confiança que serve para trocar, medir e guardar valor.",
"""A história habitual começa com a troca direta. O padeiro quer sapatos, mas o sapateiro não quer pão. Falta a dupla coincidência de desejos. Aos poucos, as pessoas passam a aceitar um bem que toda a gente aceita, como sal, gado ou prata, mesmo sem o quererem usar. Em 1892, Carl Menger descreveu este processo: ninguém inventa o dinheiro, ele emerge porque os bens mais fáceis de vender vão sendo escolhidos por todos.

É uma explicação elegante, mas muitos antropólogos apontam um problema: há poucas provas de sociedades que vivessem sobretudo de troca direta entre vizinhos. O que se encontra com frequência são sistemas de crédito, favores e dívidas registadas. Na antiga Mesopotâmia, as tabuinhas de argila registavam dívidas em cevada e prata muito antes de existirem moedas cunhadas. Nesta versão, o dinheiro começa como unidade de conta, uma forma de medir quem deve o quê.

As duas histórias iluminam funções diferentes. O dinheiro é meio de troca, unidade de conta e reserva de valor. Raramente um objeto é igualmente bom nas três. O ouro guarda valor, mas é incómodo para comprar pão. Uma moeda com inflação alta ainda serve para pagar o café, mas ninguém a quer guardar.

Hoje, a maior parte do dinheiro que usas não é papel nem metal. É um registo num banco. O que o sustenta é a confiança de que outras pessoas o vão aceitar amanhã, apoiada em leis, impostos e bancos centrais.""",
"""Em campos de prisioneiros da Segunda Guerra Mundial, os cigarros tornaram-se moeda. Havia preços em cigarros para pão e chocolate, e até quem não fumava os aceitava. Quando chegavam muitos cigarros de uma vez, os preços subiam. Quando se fumavam, desciam.""",
"""Ao avaliar uma moeda nova, digital ou não, testa-a nas três funções. É aceite por quem te vende coisas? Os preços são pensados nela? Conserva o valor durante um ano? Falhar numa não a torna inútil, mas diz-te o que ela é realmente.""",
"""O economista R. A. Radford viveu num desses campos e descreveu essa economia num artigo em 1945.""",
[dict(title="On the Origin of Money",author="Carl Menger",year=1892,url="https://historyofeconomicthought.mcmaster.ca/menger/money.txt"),dict(title="Debt: The First 5000 Years",author="David Graeber",year=2011),dict(title="The Economic Organisation of a P.O.W. Camp",author="R. A. Radford",year=1945,url="https://doi.org/10.2307/2550133")],[],
[c("Numa hiperinflação, as pessoas continuam a pagar em moeda local, mas marcam os preços em dólares e guardam bens. Que função a moeda local ainda cumpre melhor?",["Meio de troca","Unidade de conta","Reserva de valor","Nenhuma das três"],0,"Ainda serve para pagar. Já perdeu a unidade de conta, porque se pensa em dólares, e a reserva de valor, porque ninguém a guarda."),
 o("Que diferença há entre a explicação do dinheiro pela troca direta e a explicação pelo crédito?","Na primeira, o dinheiro surge como bem aceite por todos para resolver a falta de coincidência de desejos. Na segunda, surge como unidade para medir e registar dívidas, antes das moedas.","Referir as duas funções diferentes: meio de troca e unidade de conta.")],
f("As três funções do dinheiro","Meio de troca, unidade de conta e reserva de valor."))

lesson(7,"Perder custa mais do que ganhar","psicologia",1,["Reconhecer a aversão à perda","Reformular uma decisão para reduzir o seu efeito"],
"Avaliamos resultados a partir de um ponto de referência, e uma perda pesa mais do que um ganho do mesmo tamanho.",
"""Proponho-te uma moeda ao ar. Se sair cara, ganhas 100 euros. Se sair coroa, perdes 100. A maioria das pessoas recusa, embora a aposta seja justa. Muitas só começam a aceitar quando o ganho se aproxima do dobro da perda.

Em 1979, Daniel Kahneman e Amos Tversky propuseram um modelo para isto, a teoria da perspetiva. Tem duas ideias centrais. A primeira: não avaliamos a riqueza total, avaliamos mudanças em relação a um ponto de referência, que costuma ser o que temos agora ou aquilo que esperávamos ter. A segunda: a curva é mais inclinada do lado das perdas.

Daqui saem comportamentos curiosos. Um desconto de 5 euros sabe bem, mas uma sobretaxa de 5 euros irrita mais, ainda que o preço final seja o mesmo. Investidores vendem depressa o que subiu e agarram-se ao que desceu, porque vender com prejuízo torna a perda real. E, quando já estão a perder, muitas pessoas aceitam riscos que nunca aceitariam a ganhar, só para voltar ao zero.

Não é estupidez. Para quem vive no limite, perder a comida de um dia pode ser fatal, enquanto ganhar o dobro não compensa. O problema aparece quando aplicamos o mesmo instinto a decisões pequenas e repetidas, onde o que interessa é o resultado médio.

A intensidade do efeito varia com o contexto e com a pessoa, e a investigação recente discute os seus limites. Trata-o como uma tendência forte, não como uma lei física.""",
"""Uma ação que compraste a 50 euros está a 30. Pergunta-te: se eu tivesse hoje 30 euros em dinheiro, comprava esta ação? Se a resposta for não, estás a mantê-la por causa dos 50, que são apenas um ponto de referência.""",
"""Em decisões pequenas e repetidas, decide por política e não caso a caso: "não compro garantias alargadas para aparelhos baratos". Uma sequência de decisões dilui a dor de cada perda isolada.""",
"""Em negociação, a mesma proposta apresentada como perda evitada ou como ganho obtido produz reações diferentes. Usá-lo com honestidade significa que as duas descrições são verdadeiras.""",
[dict(title="Prospect Theory: An Analysis of Decision under Risk",author="Daniel Kahneman e Amos Tversky",year=1979,url="https://www.econometricsociety.org/publications/econometrica/1979/03/01/prospect-theory-analysis-decision-under-risk")],["com.persuasao"],
[c("Qual destas situações mostra melhor a aversão à perda?",["Preferir 100 euros hoje a 100 euros daqui a um ano","Manter um investimento mau só para não assumir o prejuízo","Comprar mais quando o preço desce","Escolher o produto mais barato entre dois iguais"],1,"A dor de tornar a perda definitiva pesa mais do que a análise do futuro do investimento. Preferir o dinheiro hoje é preferência temporal."),
 o("Porque é que o ponto de referência é tão importante nesta teoria?","Porque é ele que define o que conta como ganho ou como perda. Mudando a referência, o mesmo resultado passa a ser sentido de forma oposta.","Um aumento de 2% é ganho para quem esperava 0 e perda para quem esperava 5.")],
f("Aversão à perda","Tendência para sentir uma perda com mais intensidade do que um ganho equivalente."))

lesson(8,"A caixa que encolheu o mundo","tecnologia",1,["Explicar como uma norma reduz custos","Identificar o verdadeiro gargalo de um sistema"],
"O contentor transformou o comércio porque normalizou a passagem entre transportes, onde se perdia quase todo o tempo e dinheiro.",
"""Antes dos anos 1950, carregar um navio era um trabalho de dias. Sacos, barris e caixas de tamanhos diferentes entravam um a um, às costas de estivadores. O navio podia passar tanto tempo parado no porto como no mar. A travessia não era o problema. O problema era a passagem entre camião e navio.

Em 1956, o empresário de camionagem Malcom McLean fez sair de Newark o Ideal-X, um petroleiro adaptado com 58 contentores no convés. A caixa em si era banal. A inovação foi tratar o transporte como um sistema: a mesma caixa, fechada, passa do camião para o navio e do navio para o comboio sem ninguém tocar no que está lá dentro.

Mas uma caixa só serve se couber em todo o lado. Durante anos houve medidas incompatíveis, e foi preciso negociar dimensões e encaixes comuns. A norma foi tão importante como o objeto. Com ela, um guindaste em Roterdão pode levantar uma caixa carregada em Singapura.

Os efeitos espalharam-se muito além do mar. Portos antigos no centro das cidades fecharam, e abriram outros, com terreno para gruas e parques. Muitos estivadores perderam o trabalho. As fábricas puderam ficar longe dos clientes e dividir a produção por países.

O padrão repete-se na tecnologia. Um protocolo de internet, uma tomada elétrica ou um formato de ficheiro fazem o mesmo: baixam o custo de ligar peças feitas por desconhecidos.""",
"""As contas da época que costumam ser citadas apontam para quase 6 dólares por tonelada a carregar carga solta e menos de 16 cêntimos a carregar o Ideal-X. O navio não ficou mais rápido. O que desapareceu foi o manuseamento.""",
"""Num processo teu, não comeces por acelerar a parte mais visível. Mede onde o trabalho fica parado à espera de passar de uma pessoa, ferramenta ou formato para outro. É aí que costuma estar o ganho.""",
"""Em software, a palavra contentor foi escolhida de propósito: um pacote normalizado que corre da mesma forma em máquinas diferentes.""",
[dict(title="The Box: How the Shipping Container Made the World Smaller and the World Economy Bigger",author="Marc Levinson",year=2006),dict(title="First Containership, Ideal-X, 1956",author="The Geography of Transport Systems",url="https://transportgeography.org/contents/chapter1/the-setting-of-global-transportation-systems/idealx-first-containeriship-1956/")],["se.integracoes"],
[c("Qual foi o principal ganho trazido pelo contentor?",["Navios mais rápidos, que encurtaram o tempo no mar","Menos tempo e trabalho nas passagens entre transportes","Mercadorias mais leves, graças a embalagens novas","Rotas marítimas mais curtas entre os grandes portos"],1,"O tempo no mar pouco mudou. O que desapareceu foi o manuseamento peça a peça nos portos."),
 o("Porque é que o contentor teria tido pouco impacto se cada empresa usasse as suas medidas?","Porque o valor vinha de a mesma caixa servir em camiões, navios, comboios e gruas de todos. Sem norma comum, seria preciso mudar a carga em cada passagem e o custo voltava.","Procura a ideia de compatibilidade entre desconhecidos.")],
f("Porque é que as normas criam valor?","Porque baixam o custo de ligar peças feitas por pessoas diferentes."))

lesson(9,"Quanto vale mesmo o teu aumento","pratica",1,["Converter valores nominais em reais","Comparar salários e poupanças em anos diferentes"],
"O que interessa é o que o dinheiro compra. Valor real é valor nominal corrigido da inflação.",
"""O teu salário sobe de 1500 para 1560 euros. São mais 4%. Parece bom. Mas se, no mesmo ano, os preços subiram 5%, o cabaz que custava 1500 euros custa agora 1575. Recebes mais notas e compras menos coisas.

O número escrito no recibo é o valor nominal. O poder de compra é o valor real. A conta aproximada é simples: variação real ≈ variação nominal menos inflação, que é a subida média dos preços. Aqui, 4 menos 5 dá cerca de −1%. A conta exata divide em vez de subtrair: 1,04 ÷ 1,05 = 0,990, ou seja, −0,95%. Para taxas baixas a aproximação chega. Para taxas altas, engana.

O mesmo raciocínio aplica-se às poupanças. Um depósito a 2% com inflação a 3% perde poder de compra, embora o saldo suba todos os meses. E aplica-se às dívidas, mas ao contrário: com um empréstimo de taxa fixa, a inflação reduz o peso real da prestação, desde que o teu salário acompanhe os preços.

Porque nos enganamos tanto? Porque o número nominal está à vista e o real tem de ser calculado. Os economistas chamam-lhe ilusão monetária. As pessoas aceitam mal um corte de 1% com preços estáveis, mas toleram melhor um aumento de 2% com inflação de 4%, que é pior.

Uma última cautela: a inflação oficial é a de um cabaz médio. Se gastas muito em renda e combustível, a tua pode ser diferente.""",
"""Em 2010 guardaste 10 000 euros numa gaveta. Supõe que os preços subiram 25% desde então. O dinheiro compra hoje o que 8000 euros compravam em 2010: 10 000 ÷ 1,25. Não foste roubado de uma vez. Foste perdendo devagar.""",
"""Pega no teu salário de há três anos e atualiza-o para hoje com a calculadora do INE, chamada "Atualização de valores com base no IPC". Compara o resultado com o que recebes agora. Se recebes menos do que isso, perdeste poder de compra, mesmo com mais euros na conta. É um argumento muito mais sólido para pedir um aumento do que "sinto que está tudo mais caro".""",
"""A calculadora do INE usa o índice de preços no consumidor, que segue todos os meses o preço de um cabaz com o que as famílias costumam comprar.""",
[dict(title="Atualização de valores com base no IPC",author="Instituto Nacional de Estatística",url="https://www.ine.pt/ine/ipc/ipc_home.jsp")],["com.negociacao"],
[c("Recebes um aumento de 10% num ano em que os preços sobem 25%. Qual é a variação real exata do teu salário?",["−15%","−12%","+10%","−2,5%"],1,"1,10 ÷ 1,25 = 0,88, ou seja, −12%. A subtração simples dá −15% e falha porque as taxas são altas."),
 o("Porque é que a inflação pode beneficiar quem tem uma dívida a taxa fixa?","Porque a prestação fica igual em euros, enquanto preços e, em geral, salários sobem. O peso real da dívida diminui, desde que o rendimento acompanhe.","A condição sobre o rendimento é essencial.")],
f("Valor real","Valor nominal ÷ (1 + inflação). Mede poder de compra."))

lesson(10,"A tragédia dos comuns tem saída","filosofia",2,["Explicar porque recursos partilhados se esgotam","Comparar três formas de os governar"],
"Quando o ganho é individual e o custo é partilhado, o recurso esgota-se, a menos que exista uma regra que ligue os dois.",
"""Dez pastores partilham um prado que aguenta 100 ovelhas. Cada um tem dez. Se um deles acrescentar uma ovelha, fica com todo o ganho dessa ovelha, e o desgaste do prado é dividido por dez. Para ele, compensa. Compensa para todos os outros também. O resultado de dez decisões sensatas é um prado destruído.

Garrett Hardin tornou esta história famosa em 1968, com o nome de tragédia dos comuns. Concluiu que só havia duas saídas: dividir o prado em propriedade privada ou pôr um Estado a controlá-lo.

Elinor Ostrom fez o que faltava: foi ver. Estudou florestas, sistemas de rega e zonas de pesca geridos por comunidades, alguns com séculos. Muitos falhavam, mas muitos funcionavam sem privatização nem comando central. O que tinham em comum eram regras claras sobre quem podia usar o quê, decididas pelos próprios utilizadores, vigilância feita por eles, sanções graduais, a começar por leves, e maneiras baratas de resolver conflitos.

O erro de Hardin não foi a lógica. Foi supor que os pastores não falam uns com os outros. O prado que ele descreveu era um recurso de acesso livre, sem regras. Um recurso comum com regras é outra coisa.

A lição vai além dos prados. Antes de escolher entre mercado e Estado, vale a pena perguntar se quem partilha o problema consegue ver o que os outros fazem, falar e fazer cumprir um acordo.""",
"""Numa casa partilhada, a loiça acumula-se: o conforto de não lavar é teu, o incómodo é de todos. As três soluções clássicas aplicam-se: cada um com a sua loiça, um senhorio que multa, ou uma escala combinada com consequências pequenas e certas.""",
"""Revisão da semana: escolhe um recurso partilhado do teu dia a dia, como uma ferramenta comum no trabalho ou um orçamento familiar. Que regra liga quem beneficia a quem paga? Relaciona com o custo de oportunidade, do dia 4, e com a produtividade, do dia 1.""",
"""Em 2009, Ostrom foi a primeira mulher a receber o prémio de Ciências Económicas em memória de Alfred Nobel, partilhado com Oliver Williamson.""",
[dict(title="The Tragedy of the Commons",author="Garrett Hardin",year=1968),dict(title="Governing the Commons: The Evolution of Institutions for Collective Action",author="Elinor Ostrom",year=1990)],[],
[c("Qual destas é a condição que cria a tragédia dos comuns?",["O recurso é pequeno e demora muito a recuperar","Cada utilizador fica com o ganho, mas partilha o custo","Os utilizadores são egoístas por natureza e não mudam","O recurso pertence ao Estado e não tem dono privado"],1,"É a estrutura dos incentivos. Pessoas razoáveis chegam ao mesmo resultado se o ganho for individual e o custo for de todos."),
 o("O que acrescentou Ostrom à conclusão de Hardin?","Mostrou com casos reais que as comunidades podem gerir recursos comuns com regras próprias, vigilância e sanções graduais, sem ser obrigatório privatizar ou centralizar.","Bónus se distinguires acesso livre de recurso comum com regras."),
 o("Revisão do dia 5: um relatório diz que, desde que a empresa abriu um ginásio, há menos faltas ao trabalho. Que pergunta falta fazer?","Em comparação com quê? As faltas podiam ter descido na mesma, por causa da época do ano ou de outra mudança. Era preciso olhar para um grupo parecido sem ginásio.","A palavra que procuras é contrafactual: o que teria acontecido sem o ginásio.","q3"),
 o("Revisão do dia 7: dar desconto a quem paga a pronto cai melhor do que cobrar uma sobretaxa a quem paga com cartão, mesmo que os preços finais sejam iguais. Porquê?","Porque o ponto de referência muda. O desconto é sentido como ganho e a sobretaxa como perda, e uma perda pesa mais do que um ganho do mesmo tamanho.","Procura as duas peças: ponto de referência e aversão à perda.","q4")],
f("Acesso livre e recurso comum","Num há uso sem regras. No outro, uma comunidade define quem usa, quanto e com que consequências."))

lesson(11,"Oferta e procura sem decorar gráficos","economia",1,["Prever o efeito de um choque no preço e na quantidade","Distinguir mover-se na curva de deslocar a curva"],
"O preço é um sinal que coordena desconhecidos: sobe quando falta e desce quando sobra.",
"""Numa manhã de temporal, os barcos não saem. No mercado há metade do peixe. Ao preço de ontem apareceriam mais compradores do que peixe. O preço sobe. Alguns clientes trocam para frango, outros compram menos, e o peixe que existe vai para quem o valoriza mais e pode pagá-lo. Ninguém deu uma ordem.

O preço alto diz duas coisas ao mesmo tempo. Aos compradores: poupem. Aos vendedores: tragam mais, vale a pena ir buscar peixe a outra ilha. Quando o mar acalma, a quantidade aumenta e o preço desce. É um sistema de retroação, como um termóstato, em que o preço faz de sensor e de comando.

A confusão mais comum é misturar duas perguntas. Se o preço sobe, as pessoas compram menos: é um movimento ao longo da procura. Se uma notícia diz que peixe faz bem, as pessoas querem mais a qualquer preço: a própria procura deslocou-se. O truque é perguntar o que mudou primeiro. Se foi o preço, houve movimento na curva. Se foi outra coisa, como o tempo, a moda, o rendimento ou a tecnologia, a curva deslocou-se.

Assim consegues ler uma notícia de trás para a frente. O preço subiu e vendeu-se menos? O choque veio da oferta. O preço subiu e vendeu-se mais? Veio da procura.

O modelo tem limites. Supõe muitos vendedores e informação razoável. Falha com monopólios e quando quem mais precisa não tem dinheiro. O preço mede vontade e capacidade de pagar, não necessidade.""",
"""Depois de um verão excelente, há o dobro das maçãs. Vende-se mais e o preço cai. Se os agricultores de uma região tiverem todos boa colheita, podem receber menos dinheiro no total do que num ano fraco. Uma boa notícia para um é má quando acontece a todos.""",
"""Na próxima notícia sobre preços, seja de casas, combustíveis ou placas gráficas, escreve uma frase: "o choque veio da ___ porque o preço ___ e a quantidade ___". Se te faltar a quantidade, falta-te metade da história.""",
"""Alfred Marshall comparou oferta e procura às duas lâminas de uma tesoura: não faz sentido perguntar qual delas corta o papel.""",
[dict(title="Principles of Economics",author="Alfred Marshall",year=1890,url="https://www.econlib.org/library/Marshall/marP.html")],[],
[c("O preço dos carros usados subiu e venderam-se menos carros usados. Qual é a explicação mais provável?",["A procura aumentou","A oferta diminuiu","A procura diminuiu","A oferta aumentou"],1,"Preço para cima com quantidade para baixo aponta para menos oferta. Se fosse mais procura, vender-se-iam mais carros."),
 o("Uma cidade fixa um preço máximo para as rendas abaixo do preço de mercado. Que efeitos esperas a curto e a longo prazo?","A curto prazo, quem já tem casa paga menos e há mais procura do que oferta, com filas ou discriminação. A longo prazo, pode haver menos construção, manutenção ou casas para arrendar. A dimensão depende das regras e do mercado.","Uma boa resposta refere quem ganha, quem perde e o tempo.")],
f("Preço sobe e quantidade desce. De onde veio o choque?","Da oferta, que diminuiu."))

lesson(12,"O preço que falta: externalidades","ciencia",2,["Definir externalidade","Comparar três formas de a corrigir"],
"Há uma externalidade quando uma decisão afeta terceiros e esse efeito não entra no preço.",
"""Uma fábrica produz tinta e lança resíduos no rio. A jusante, os pescadores apanham menos. O preço da tinta inclui matéria-prima, salários e energia, mas não inclui o peixe que desapareceu. O comprador vê um produto barato. O custo existe, só que o paga outra pessoa.

A lição de ontem dizia que o preço coordena desconhecidos. Isso funciona quando o preço contém a informação relevante. Aqui, o sensor está avariado: a tinta parece mais barata do que é, por isso produz-se demasiado.

Também há externalidades positivas. Quem se vacina protege outros. Quem partilha uma descoberta beneficia pessoas que nunca vai conhecer. Como não recebe por isso, faz-se menos do que seria bom para todos.

Há três famílias de soluções. A primeira é a regra: proibir ou limitar. É simples, mas trata de igual forma quem reduz com facilidade e quem não consegue. A segunda é o preço: um imposto igual ao dano, proposto por Arthur Pigou em 1920, obriga cada um a fazer as contas. A terceira é criar um mercado: fixa-se o total permitido e as empresas compram e vendem licenças, de modo que reduz primeiro quem o faz mais barato.

Nenhuma é automática. É preciso medir o dano, vigiar e ter poder para cobrar. É por isso que os problemas globais, como o dióxido de carbono, são tão difíceis: o emissor, a vítima e o fiscal vivem em países e séculos diferentes.""",
"""Nos Estados Unidos, as alterações de 1990 à lei do ar limpo criaram um mercado de licenças para o dióxido de enxofre, responsável pela chuva ácida. As centrais que conseguiam reduzir barato vendiam licenças às outras. As emissões caíram de forma acentuada nas décadas seguintes.""",
"""Olha para um custo que alguém te passa, como ruído, tempo de espera ou trabalho mal entregue por outra equipa. Ele está a fazer uma escolha razoável com um preço errado. Em vez de apelar à boa vontade, pensa em como tornar o custo visível para quem decide.""",
"""Ronald Coase acrescentou, em 1960, que, se os direitos forem claros e negociar for barato, as partes podem chegar a acordo sozinhas. A dificuldade costuma estar no "negociar for barato".""",
[dict(title="The Economics of Welfare",author="Arthur C. Pigou",year=1920,url="https://www.econlib.org/library/NPDBooks/Pigou/pgEW.html?chapter_num=24"),dict(title="The Problem of Social Cost",author="Ronald H. Coase",year=1960,url="https://www.law.uchicago.edu/lawecon/coaseinmemoriam/problemofsocialcost")],[],
[c("Qual destes casos é uma externalidade?",["Uma padaria perde clientes porque abriu outra melhor ao lado","Um bar com música alta tira o sono aos vizinhos","Um agricultor paga mais pelo adubo","Um cliente arrepende-se de uma compra"],1,"Os vizinhos não participam na transação e suportam um custo sem preço. A padaria sofre concorrência, que funciona através dos preços."),
 o("Porque é que um mercado de licenças pode reduzir a poluição com menos custo do que obrigar todos a cortar 20%?","Porque quem consegue reduzir barato corta mais e vende licenças a quem teria um custo alto. O total fica limitado, mas o esforço vai para onde é mais barato.","O limite total é o que garante o resultado. A troca é o que reduz o custo.")],
f("Externalidade","Efeito de uma decisão sobre terceiros que não está refletido no preço."))

lesson(13,"1923: quando o dinheiro deixou de funcionar","historia",2,["Encadear causas de uma hiperinflação","Relacionar confiança e velocidade do dinheiro"],
"Uma hiperinflação junta dinheiro criado para pagar défices e uma perda de confiança que se alimenta a si própria.",
"""No verão de 1914, um dólar valia pouco mais de quatro marcos alemães. Em novembro de 1923 valia 4,2 biliões. O número é tão grande que deixa de dizer alguma coisa. A história ajuda mais.

A Alemanha financiou a guerra sobretudo com dívida, a contar que os vencidos a pagassem. Perdeu. Ficou com a dívida, com reparações a pagar e com um governo frágil, sem força para cobrar impostos suficientes. A saída mais fácil foi o banco central criar dinheiro para cobrir a diferença.

Em janeiro de 1923, tropas francesas e belgas ocuparam o Ruhr, o coração industrial, por atrasos nas reparações. O governo apoiou a resistência passiva e pagou os salários de trabalhadores em greve. Passou a haver muito mais dinheiro e menos produção.

Depois entra a psicologia. Quando as pessoas percebem que o dinheiro vale menos amanhã, gastam-no hoje. Os trabalhadores passaram a receber várias vezes por semana e corriam às lojas. Cada nota trocava de mãos mais depressa, o que fazia subir ainda mais os preços. É um ciclo de retroação positiva: a expectativa de inflação cria inflação.

Os efeitos foram desiguais. Quem tinha poupanças e pensões perdeu quase tudo. Quem tinha dívidas, terras ou fábricas saiu a ganhar.

Terminou depressa. Em novembro de 1923 surgiu o Rentenmark, em quantidade limitada e nominalmente garantido por terras e indústria. Mais importante do que a garantia foi o Estado parar de se financiar com dinheiro novo. A confiança voltou porque a causa mudou.""",
"""Um pensionista com 50 000 marcos poupados em 1914 tinha uma vida confortável à sua frente. No fim de 1923, a mesma quantia não comprava um pão. Quem devia 50 000 marcos pela casa ficou, nesse momento, praticamente sem dívida. Em 1925, a lei restaurou uma parte de algumas dívidas.""",
"""Sempre que ouvires que "imprimir dinheiro causa inflação", completa a cadeia: para pagar o quê, com que produção disponível e com que expectativas? A criação de dinheiro em 1923 e a que se seguiu à crise de 2008 tiveram resultados muito diferentes, porque essas três respostas eram diferentes.""",
"""É comum ligar a hiperinflação de 1923 à subida de Hitler em 1933. Entre as duas houve anos de estabilidade e, depois de 1929, uma crise com queda de preços e desemprego em massa. A memória de 1923 pesou, mas a causa mais próxima foi a depressão.""",
[dict(title="When Money Dies",author="Adam Fergusson",year=1975),dict(title="Hyperinflation (em alemão)",author="Bundestag, 100 anos da República de Weimar",url="https://www.bundestag.de/parlament/geschichte/100-jahre-weimar/hyperinflation-970722")],[],
[c("Na Alemanha de 1923, porque é que gastar o dinheiro mais depressa agravava a hiperinflação?",["Porque aumentava os impostos que o Estado cobrava em cada venda","Porque a mesma moeda fazia mais compras sobre menos bens","Porque reduzia a quantidade de notas disponível para salários","Porque valorizava o marco e tornava as exportações mais caras"],1,"Maior velocidade com a mesma produção empurra os preços para cima, tal como haveria mais dinheiro em circulação."),
 o("Porque é que o Rentenmark funcionou, se as pessoas não podiam trocá-lo facilmente por terra?","Porque foi emitido em quantidade limitada e o Estado deixou de financiar o défice com dinheiro novo. A garantia ajudou a criar confiança, mas foi a mudança de política que a sustentou.","A causa tem de mudar para a expectativa mudar.")],
f("O que alimenta uma hiperinflação além da criação de dinheiro?","A expectativa: todos gastam depressa, o dinheiro circula mais e os preços sobem ainda mais."))

lesson(14,"Quando a medida se torna o objetivo","psicologia",2,["Explicar a lei de Goodhart","Desenhar uma métrica mais difícil de enganar"],
"Uma métrica deixa de medir bem aquilo que interessa quando as pessoas são recompensadas por ela.",
"""Em 1902, a administração colonial francesa em Hanói pagava uma recompensa por cada cauda de rato entregue. Chegavam milhares de caudas. Depois apareceram na cidade ratos vivos sem cauda e, nos arredores, pessoas a criar ratos. A medida, caudas, tinha-se separado do objetivo, menos ratos.

A versão mais conhecida desta ideia diz que, quando uma medida se torna um objetivo, deixa de ser uma boa medida. Vem do economista Charles Goodhart, que em 1975 escreveu sobre política monetária, e a formulação curta é da antropóloga Marilyn Strathern.

Porque acontece? Uma métrica é sempre uma sombra de algo mais rico. Usamos notas para ver aprendizagem, tempo de chamada para ver eficiência, linhas de código para ver trabalho. Enquanto ninguém é avaliado por elas, a sombra segue o objeto. Quando há um prémio, as pessoas descobrem que mover a sombra custa menos do que mover o objeto.

Não é preciso má-fé. Um professor que prepara os alunos para o exame e um médico que evita doentes difíceis para manter a taxa de sucesso estão a responder ao que lhes foi pedido.

A resposta não é deixar de medir. É medir com cuidado: usar várias métricas que puxem em sentidos diferentes, juntar uma amostra vista por pessoas, separar as medidas que servem para aprender das que servem para premiar, e perguntar sempre qual seria a maneira mais preguiçosa de subir este número.""",
"""Uma equipa de apoio passa a ser avaliada pelo número de pedidos fechados por dia. O número sobe 40%. Os clientes voltam a abrir os mesmos problemas, porque foram fechados sem solução. Juntar a taxa de reabertura à métrica torna o truque mais caro.""",
"""Esta app também tem uma métrica: XP. A forma mais preguiçosa de a subir seria carregar nos botões. É por isso que o domínio de uma competência não vem dos XP, vem de provas e de perguntas que ainda acertas semanas depois. Se um dia deres por ti a perseguir o número, já sabes o nome do problema.""",
"""O caso de Hanói foi estudado pelo historiador Michael Vann a partir de arquivos coloniais. A história parecida das cobras de Deli é muito repetida, mas a sua origem está mal documentada.""",
[dict(title="Of Rats, Rice, and Race: The Great Hanoi Rat Massacre, an Episode in French Colonial History",author="Michael G. Vann",year=2003),dict(title="How Hanoi's Infectious Rats and Impish Locals Bamboozled the French in 1902",author="Saigoneer, entrevista a Michael G. Vann",url="https://saigoneer.com/hanoi-heritage/23265-author-michael-vann-on-hanoi-s-infamous-colonial-rat-hunt"),dict(title="'Improving ratings': audit in the British University system",author="Marilyn Strathern",year=1997,url="https://www.cambridge.org/core/journals/european-review/article/improving-ratings-audit-in-the-british-university-system/FC2EE640C0C44E3DB87C29FB666E9AAB")],["ia.avaliacao"],
[c("Uma escola é premiada pela percentagem de alunos aprovados. Qual é o sinal mais claro de lei de Goodhart?",["A aprovação sobe e os resultados em provas externas ficam iguais","A aprovação sobe e os resultados em provas externas também sobem","A aprovação desce no primeiro ano e recupera no ano seguinte","Os alunos dizem gostar mais da escola do que antes do prémio"],0,"A medida premiada subiu, mas uma medida independente do mesmo objetivo não. A sombra moveu-se sem o objeto."),
 o("Escolhe uma métrica do teu trabalho. Qual seria a maneira mais preguiçosa de a subir, e que segunda métrica denunciaria esse truque?","Uma boa resposta identifica a métrica, um comportamento que a sobe sem melhorar o resultado e uma segunda medida que pioraria com esse comportamento.","A segunda métrica tem de puxar em sentido contrário.")],
f("Lei de Goodhart","Quando uma medida se torna um objetivo, deixa de ser uma boa medida."))

# Distribui a posição da resposta certa, para não haver padrão a adivinhar.
for n,l in enumerate(L):
    q=l["questions"][0]; right=q["options"].pop(q["answer"]); pos=[2,0,3,1,2,0,1,3,0,2,1,3,0,2][n]
    q["options"].insert(pos,right); q["answer"]=pos
out=dict(format="level31-content",version=1,lessons=L)
p=pathlib.Path(__file__).parent.parent
(p/"src/data/lessons/2027-01a.json").write_text(json.dumps(out,ensure_ascii=False,indent=1))
(p/"examples/uma-aula.json").write_text(json.dumps(dict(format="level31-content",version=1,lessons=[L[3]]),ensure_ascii=False,indent=2))
