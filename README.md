# Convite · Confraternização CPPEM 2026

Página de convite para professores e colaboradores do **CPPEM Colégio e Cursos**.

- **Quando:** sábado, 19/12/2026, às 18h30
- **Programação:** chegada e boas-vindas → apresentação da nova cultura → jantar
- **Confirmação de presença:** nome + "Vai comparecer à confraternização 2026?" (Sim / Não), gravado no Notion

Site estático (HTML, CSS e JS puros, sem build) + uma função de servidor da Vercel que grava
as respostas no Notion.

```
public/index.html   → conteúdo da página (a Vercel serve public/ como raiz)
public/styles.css   → visual (preto e dourado da Cultura CPPEM + azul-marinho)
public/script.js    → contagem regressiva, animações, formulário e CONFIG
public/assets/      → logos CPPEM e Colégio, foto do time, ícone
api/confirmar.js    → POST /api/confirmar: valida e cria a linha no Notion
vercel.json         → cabeçalhos (no-store na API)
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
| `Comparecerá`      | Select (`Sim` / `Não`)   |
| `Data da resposta` | Created time (automático)|

**Fluxo:** o formulário envia `POST /api/confirmar` com
`{ "nome": "...", "comparecera": "Sim" | "Não", "site": "" }`. A função valida
(nome de 2 a 120 caracteres; `comparecera` só `Sim` ou `Não`; corpo até 2 KB), descarta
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

- **Local do evento:** ainda não aparece na página. Quando definido, preencha
  `CONFIG.EVENTO_LOCAL` (vai para o arquivo de agenda) e acrescente um chip no hero
  em `index.html`, ao lado de data e horário.
- **Horário de término** (só usado no "Adicionar à agenda"): `CONFIG.EVENTO_FIM`.
