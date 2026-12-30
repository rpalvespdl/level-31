# Para agentes

Lê `docs/HANDOVER.md` e `docs/STATE.md` antes de mexer. Regras que não se quebram:

- O repositório é público. Nada sobre o utilizador (nome, horários, notas, backups) entra no código, nas aulas, nos commits ou na documentação.
- Nunca percas progresso: qualquer mudança em `Progress` exige subir `DATA_VERSION`, uma migração em `src/core/backup.ts` e um teste.
- O XP só entra por `addXp`, com um identificador que descreve o feito.
- Datas só através de `src/core/time.ts`. Um dia é uma string no fuso Atlantic/Azores.
- Não inventes fontes nas aulas. Sem certeza, `"sources": []`.
- Antes de enviar: `npm test && npm run build && npm run e2e`. Só declara aprovado o que correste.
