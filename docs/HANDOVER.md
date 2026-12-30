# Passagem de testemunho

## Arrancar

```bash
npm ci
npm run dev        # desenvolvimento
npm test           # testes unitários
npm run build      # verifica tipos e cria dist/
npm run e2e        # testes no browser contra dist/ (CHROME=/caminho/chrome se já houver um instalado)
npm run simulate   # progressão de XP
```

Lê por esta ordem: `MASTER.md` (o porquê), `STATE.md` (onde estamos), `ARCHITECTURE.md` (o como), `CONTENT_SCHEMA.md` (aulas).

## Publicar

Um push para `main` corre os testes e publica no GitHub Pages (`.github/workflows/deploy.yml`). A app instalada deteta a versão nova e oferece "Atualizar". O progresso não é tocado.

## Tarefas frequentes

- **Novo mês de aulas:** cria `src/data/lessons/2027-MM.json` no formato de importação. É carregado sozinho. `npm test` valida.
- **Aulas de 1 a 14 de janeiro:** edita `scripts/starter.py` e corre `python3 scripts/starter.py`.
- **Missões:** título e resumo em `src/data/missions.ts`, passos em `src/data/mission-details.json`.
- **Mudar a forma dos dados:** sobe `DATA_VERSION`, acrescenta a migração em `src/core/backup.ts` e testa com um backup antigo. O arranque e o restauro usam a mesma migração, e o arranque guarda antes uma cópia automática.
- **Ícone:** edita `public/icon.svg` e corre `node scripts/icons.mjs`.
- **Rever o aspeto:** `node scripts/serve.mjs` e `node scripts/shots.mjs /tmp/shots dark`.

## Nova época

`SEASON` está em `src/core/config.ts`. Para 2028: rever 366 dias, blocos, datas em `missions.ts`, o padrão de mês no `content.schema.json` e as ocorrências literais de `2027` em `src/ui`. Os identificadores de XP já incluem o ano. Decide se o nível recomeça ou acumula.

## Armadilhas

- O GitHub Pages serve em `/level-31/`: usa caminhos relativos.
- `font:` em CSS repõe `font-variant-numeric`; a regra global com `!important` mantém os algarismos alinhados.
- O service worker responde sempre com a cópia em cache. Ao testar um build novo, usa uma janela limpa ou aceita a atualização.
- Os testes no browser correm com o dispositivo em Nova Iorque, para provar que a app segue os Açores.
