# Convite · Confraternização CPPEM 2026

Página de convite para professores e colaboradores do **CPPEM Colégio e Cursos**.

- **Quando:** sábado, 19/12/2026, às 18h30
- **Programação:** chegada e boas-vindas → apresentação da nova cultura → jantar
- **Confirmação de presença:** nome completo + caixa "Confirmo minha presença"

Site estático (HTML, CSS e JS puros, sem build). Para publicar, basta subir a pasta em
qualquer hospedagem estática (Vercel, Netlify, GitHub Pages).

```
index.html   → conteúdo da página
styles.css   → visual (preto e dourado da Cultura CPPEM + azul-marinho)
script.js    → contagem regressiva, animações, formulário e CONFIG
assets/      → logos CPPEM e Colégio, foto do time, ícone
```

Para ver localmente:

```bash
npx serve .
```

---

## Integração com o Notion (a fazer)

O formulário **já está pronto**: valida os campos, mostra carregamento, tela de sucesso e
mensagem de erro. Hoje ele roda em **modo de teste** (não envia nada; os dados aparecem no
console do navegador).

Para ligar a integração:

1. **Banco de dados no Notion** com as propriedades:

   | Propriedade   | Tipo      |
   | ------------- | --------- |
   | `Nome`        | Título    |
   | `Confirmado`  | Checkbox  |
   | `Enviado em`  | Data      |

2. **Endpoint no servidor** que recebe o POST do formulário e cria a página no Notion.
   O token do Notion **nunca** deve ficar no `script.js` (ficaria público): use uma função de
   servidor, por exemplo `api/confirmar.js` na Vercel, com as variáveis de ambiente
   `NOTION_TOKEN` e `NOTION_DATABASE_ID`.

   Corpo que o formulário envia (`POST`, `application/json`):

   ```json
   {
     "nome": "Maria da Silva",
     "confirmado": true,
     "evento": "Confraternização CPPEM 2026",
     "enviadoEm": "2026-12-08T14:03:11.123Z"
   }
   ```

   O endpoint deve responder com status `2xx` em caso de sucesso. Qualquer outro status faz
   a página mostrar "Não conseguimos enviar agora…".

3. **Apontar o formulário para o endpoint** em `script.js`:

   ```js
   const CONFIG = {
     ENDPOINT_CONFIRMACAO: "/api/confirmar",
     ...
   };
   ```

Toda a lógica de envio está na função `enviarConfirmacao(dados)` em `script.js`.

## Ajustes rápidos

- **Local do evento:** ainda não aparece na página. Quando definido, preencha
  `CONFIG.EVENTO_LOCAL` (vai para o arquivo de agenda) e acrescente um chip no hero
  em `index.html`, ao lado de data e horário.
- **Horário de término** (só usado no "Adicionar à agenda"): `CONFIG.EVENTO_FIM`.
