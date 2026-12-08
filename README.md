# Convite · Confraternização CPPEM 2026

Página de convite para professores e colaboradores do **CPPEM Colégio e Cursos**.

- **Quando:** sábado, 19/12/2026, às 18h30
- **Onde:** no prédio do CPPEM
- **Programação:** chegada e boas-vindas → apresentação da nova cultura → jantar
- **Confirmação de presença:** só o nome + botão "Confirmar presença", gravado no Notion como `Comparecerá = Sim`
- **Adicionar à agenda:** depois de confirmar, botões "Google Agenda" e "iPhone / Outlook (.ics)"

Site estático (HTML, CSS e JS puros, sem build) + uma função de servidor da Vercel que grava
as respostas no Notion.

```
public/index.html   → conteúdo da página (a Vercel serve public/ como raiz)
public/styles.css   → visual (preto e dourado da Cultura CPPEM + azul-marinho)
public/script.js    → contagem regressiva, animações, formulário e CONFIG
public/assets/      → logos CPPEM e Colégio, foto do time, ícone
public/confraternizacao-cppem-2026.ics → evento para Apple/Outlook/Android (CRLF, datas em UTC)
api/confirmar.js    → POST /api/confirmar: valida e cria a linha no Notion
vercel.json         → cabeçalhos (no-store na API, text/calendar no .ics)
```

> Por que `public/`: sem framework, quando a pasta `public/` existe a Vercel a serve como
> raiz. Assim `api/` não fica baixável e `/` abre o convite.

Para ver localmente com a função: `npx vercel dev` (precisa de `NOTION_TOKEN` num `.env`
local, que o `.gitignore` já ignora). Só a página: `npx serve public`.

---

## Confirmação de presença → Notion

**Banco:** HUB - EQUIPES → **HUB - RH** → "Confirmações Confra 2026"
(https://www.notion.so/430bbae8074c81fd9c6bd4bb814a1a98)

| Propriedade        | Tipo                     |
| ------------------ | ------------------------ |
| `Nome`             | Título                   |
| `Comparecerá`      | Select (`Sim` / `Não`; a página grava só `Sim`) |
| `Data da resposta` | Created time (automático)|

**Fluxo:** o formulário envia `POST /api/confirmar` com
`{ "nome": "...", "comparecera": "Sim", "site": "" }`. A função valida
(nome de 2 a 120 caracteres; `comparecera` opcional, ausente vira `Sim` e qualquer valor
diferente de `Sim` é recusado; corpo até 2 KB), descarta
em silêncio quem preencheu o campo-isca `site` e cria a página via
`POST https://api.notion.com/v1/pages` (`Notion-Version: 2025-09-03`, parent =
data source do banco). Erros voltam como `{ "erro": "mensagem" }` e aparecem na página.

**Variáveis de ambiente (Vercel → Settings → Environment Variables):**

| Variável              | Obrigatória | Valor |
| --------------------- | ----------- | ----- |
| `NOTION_TOKEN`        | sim         | token de uma integração interna do Notion |
| `NOTION_CONFRA_DB_ID` | não         | padrão `430bbae8074c81fd9c6bd4bb814a1a98` (só para log) |
| `NOTION_CONFRA_DS_ID` | não         | padrão `430bbae8-074c-81ca-a82d-000bb4a23203` (data source onde grava) |

A integração dona do token precisa estar **conectada ao banco**: no Notion, abra
"Confirmações Confra 2026" → ••• → Conexões → adicionar a integração. Sem isso a API
responde 404 e a página mostra "Não conseguimos registrar agora".

O token **nunca** vai para o navegador: só existe na Vercel e é lido em `api/confirmar.js`.

## Ajustes rápidos

- **Agenda (data, horário, término, local):** o evento está em dois lugares, que precisam
  bater: o link do botão "Google Agenda" em `index.html` (`dates=` em UTC, `ctz=America/Recife`,
  `location=` se houver) e `public/confraternizacao-cppem-2026.ics` (CRLF, `DTSTART`/`DTEND`
  em UTC, `LOCATION:` se houver, linhas de até 75 bytes). Hoje: 19/12/2026, 18h30 às 23h de
  Recife (UTC-3) = `20261219T213000Z` a `20261220T020000Z`. O término (23h) não aparece na página.
  Ao mudar, suba o `SEQUENCE` e o `DTSTAMP` do .ics.
- **Local do evento:** "Prédio do CPPEM". Está no chip do hero e na tela de sucesso
  (`index.html`) e nos dois links de agenda acima (`location=` e `LOCATION:`).
- **Contagem regressiva:** `CONFIG.EVENTO_INICIO` em `script.js`.
