# Arquitetura

## Decisão: PWA com TypeScript, Preact e Vite

| Opção | Prós | Porque não |
|---|---|---|
| React Native com Expo | Notificações locais, lojas | Compilar e assinar APK, atualizações manuais, iOS exige conta paga |
| Flutter | Interface fluida | Linguagem à parte e os mesmos problemas de distribuição |
| **PWA** | Um endereço instala e atualiza, offline, 0 €, Android e iOS | Sem notificações agendadas |

Preact é a única dependência em execução, além das fontes Alegreya e Alegreya Sans (licença OFL, incluídas na app).

### Limitações aceites

- **Notificações.** Uma PWA não agenda notificações locais; o Web Push exige um servidor. Alternativa: as Definições criam um evento diário para o calendário do telemóvel.
- **Armazenamento.** Os dados vivem no browser. Limpar os dados do site apaga tudo. A app pede armazenamento persistente, guarda sete cópias internas e exporta backups. As cópias internas não substituem um backup fora do telemóvel.
- **iOS.** Funciona, mas instala-se pelo Safari, e a partilha direta para a app só existe no Android.
- **Dispositivos.** Sem sincronização. Passa-se de um para outro com backup e restauro.

## Camadas

```
src/core   motor puro: datas, XP, revisões, importação, backup, IndexedDB. Sem DOM. Testado.
src/data   conteúdo: aulas, missões, árvores, desafios
src/ui     ecrãs em Preact
src/app.ts cola: estado, relógio, rotas, celebrações
src/sw.js  service worker, com a lista de ficheiros gerada no build
```

## Dados

- IndexedDB `level31`: `kv/progress`, `kv/content` e `snapshots`. A demonstração usa outra base, `level31-demo`.
- `act()` é a única porta de escrita. Lê, transforma e grava na mesma transação: dois separadores não se apagam e uma falha a meio não deixa registos incompletos.
- **XP como livro de registos.** O total é sempre a soma de `ledger`. Os identificadores descrevem o feito: `lesson:2027-01-05`, `practice:2027:T2:W01`, `assessment:2027-01`, `major:2027:negotiator`, `annual:2027:founder`.
- O estado das competências é calculado, nunca guardado. Só se guardam provas e inícios antecipados.
- Atualizações da app acrescentam aulas e corrigem as que ainda não foram concluídas. Nunca tocam em aulas importadas nem no progresso.

## Datas

Um dia é `AAAA-MM-DD` em Atlantic/Azores, obtido com `Intl`. A aritmética é feita sobre a data, não sobre horas, por isso a mudança de hora não tem efeito. As semanas da época são blocos de 7 dias desde 1 de janeiro (a 52 tem 8), porque a rotina por turnos não segue a semana civil.

## Repetição espaçada

Leitner com 5 caixas: 2, 7, 21, 60 e 150 dias. "Não sabia" volta à primeira, "parcialmente" mantém, "sabia" sobe uma, "consigo explicar" sobe duas. Um erro objetivo prevalece sobre a autoavaliação. Só entra na zona retida quem passou pela espera de 21 dias. Limite diário: 8 em dia de trabalho, 16 em folga, 3 em descanso.

O que entra tem de caber no que se revê. Por isso, de cada aula entram as perguntas falhadas ou sabidas em parte e só uma das sabidas, e vem primeiro a que espera há mais tempo. Dois testes simulam os 365 dias, um deles com 20% de falhas e 15% de dias sem app, e exigem atraso máximo de 7 e 14 dias. Mudar intervalos, limites ou o que entra obriga a passar esses testes.

## Rascunhos e atualizações

`useDraft` guarda em `localStorage` o texto por gravar, com um prefixo próprio na demonstração. Não faz parte do backup. O `index.html` leva a versão do build: se não coincidir com a do service worker, a instalação falha e a versão anterior continua. `#falha`, no próprio `index.html`, aparece quando o JavaScript não arranca.

## Identidade

A época é uma ilha vista de cima: 12 curvas de nível, uma por mês, com 365 traços que acendem com a cor da categoria. O mesmo relevo repete-se nas árvores e nas medalhas. As sete cores de categoria foram validadas para daltonismo entre vizinhas e aparecem sempre com o nome.

## Privacidade

Sem contas, telemetria ou pedidos a terceiros. O repositório não contém dados pessoais.
