# Resultados dos testes

Última execução local: 2027-01-01, Node 22, Google Chrome. Cada push repete tudo no GitHub Actions.

| Conjunto | Resultado |
|---|---|
| Tipos (`tsc`) | sem erros |
| Unitários (`npm test`) | 94 de 94 |
| No browser (`npm run e2e`), a 360×800 e 390×844 | 32 de 32 (16 cenários em cada tamanho) |

## O que está coberto

| Requisito | Onde |
|---|---|
| Cálculo de XP, níveis e ranks | `progress.test.ts` |
| XP duplicado: mesma aula, mesmo dia, dois separadores | `progress.test.ts`, `data.test.ts` |
| Achievements | `progress.test.ts`, `app.spec.ts` |
| Importação inválida e duplicada | `data.test.ts`, `app.spec.ts` |
| Persistência após fechar e reabrir | `data.test.ts`, `app.spec.ts` |
| Mudança de dia, mês, quadrimestre e ano | `time.test.ts`, `app.spec.ts` |
| Fuso dos Açores e mudança de hora | `time.test.ts`; no browser, com o dispositivo em Nova Iorque |
| Primeiro e último dia do ano, ausências, aulas antigas | `progress.test.ts`, `app.spec.ts` |
| Streaks, descanso e turnos | `progress.test.ts` |
| Backup, restauro, ficheiros danificados e migrações | `data.test.ts`, `app.spec.ts` |
| Fila de revisões ao longo de 365 dias | `progress.test.ts` |
| Texto por guardar, duplo toque, retoma da aula | `app.spec.ts` |
| Offline: abrir, estudar e gravar | `app.spec.ts` |
| Navegação, largura e zonas de toque de 44 px em 26 ecrãs, dois temas | `app.spec.ts` |

Verificado à parte, com scripts e não na suite: atualização da 1.0.0 com a página antiga ainda no servidor, e recuperação depois de uma versão partida.

Confirmado num telemóvel Android real, a 2026-12-30: prólogo feito, app fechada e reaberta, progresso mantido.

## Por testar

- Partilha a partir do ChatGPT num telemóvel Android real.
- iPhone.
- Leitor de ecrã real. Há nomes, estados e foco visível, mas não houve teste com TalkBack.
