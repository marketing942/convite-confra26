/* POST /api/confirmar — grava a resposta do convite no Notion.
 *
 * Corpo (JSON): { nome, comparecera?: "Sim", site }
 *   O formulário só confirma presença: `comparecera` é opcional e, se vier, só
 *   aceita "Sim". A página grava sempre Comparecerá = Sim.
 *   `site` é um campo-isca invisível: gente não preenche, robô preenche.
 *
 * Destino: HUB - EQUIPES → HUB - RH → banco "Confirmações Confra 2026"
 *   (Nome = título, Comparecerá = select Sim/Não, Data da resposta = created time).
 *
 * O id do banco não é segredo e fica como padrão aqui. O segredo é o
 * NOTION_TOKEN, que só existe nas variáveis de ambiente da Vercel. A integração
 * dona do token precisa estar conectada ao banco (••• → Conexões).
 */

const API = "https://api.notion.com/v1";
const VERSAO = "2025-09-03";

// Banco "Confirmações Confra 2026" e a sua única fonte de dados.
const DB_ID = process.env.NOTION_CONFRA_DB_ID || "430bbae8074c81fd9c6bd4bb814a1a98";
const DS_ID = process.env.NOTION_CONFRA_DS_ID || "430bbae8-074c-81ca-a82d-000bb4a23203";

const LIMITE_CORPO = 2 * 1024; // bytes; a resposta legítima tem poucas dezenas

const recusa = (res, status, erro) => res.status(status).json({ erro });

/** Lê o corpo cru e recusa o que for grande demais (proteção simples contra abuso). */
async function lerCorpo(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    if (JSON.stringify(req.body).length > LIMITE_CORPO) throw Object.assign(new Error("grande"), { status: 413 });
    return req.body;
  }
  let texto = typeof req.body === "string" ? req.body : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
  if (!texto && typeof req.on === "function") {
    texto = await new Promise((ok, falha) => {
      let acc = "";
      req.on("data", (c) => {
        acc += c;
        if (acc.length > LIMITE_CORPO) falha(Object.assign(new Error("grande"), { status: 413 }));
      });
      req.on("end", () => ok(acc));
      req.on("error", falha);
    });
  }
  if (texto.length > LIMITE_CORPO) throw Object.assign(new Error("grande"), { status: 413 });
  try {
    return JSON.parse(texto || "{}");
  } catch {
    throw Object.assign(new Error("json"), { status: 400 });
  }
}

export function validar(b) {
  const nome = String(b?.nome ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  if (nome.length < 2 || nome.length > 120) return { erro: "Digite seu nome (de 2 a 120 caracteres)." };
  // Só existe confirmação de presença. Campo ausente/vazio = "Sim"; qualquer outro valor
  // (ex.: "Não" vindo de uma página antiga em cache) é recusado em vez de virar "Sim".
  const comparecera = String(b?.comparecera ?? "").normalize("NFC").trim() || "Sim";
  if (comparecera !== "Sim") return { erro: "Este formulário só confirma presença. Recarregue a página e tente de novo." };
  return { nome, comparecera };
}

export function corpoDaPagina({ nome, comparecera }) {
  return {
    parent: { type: "data_source_id", data_source_id: DS_ID },
    properties: {
      Nome: { title: [{ type: "text", text: { content: nome } }] },
      "Comparecerá": { select: { name: comparecera } },
    },
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return recusa(res, 405, "Método não permitido.");
  }

  let b;
  try {
    b = await lerCorpo(req);
  } catch (e) {
    return recusa(res, e.status || 400, e.status === 413 ? "Envio grande demais." : "Envio inválido.");
  }

  if (b && b.site) return res.status(200).json({ ok: true }); // robô: finge sucesso e não grava

  const dados = validar(b);
  if (dados.erro) return recusa(res, 400, dados.erro);

  if (!process.env.NOTION_TOKEN) {
    console.error("[confirmar] NOTION_TOKEN não configurado");
    return recusa(res, 503, "O registro de presença ainda não está ativo. Avise o RH.");
  }

  try {
    const r = await fetch(`${API}/pages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
        "Notion-Version": VERSAO,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(corpoDaPagina(dados)),
      signal: AbortSignal.timeout(8000), // não deixa a função pendurada se o Notion travar
    });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      console.error(`[confirmar] Notion ${r.status} (db ${DB_ID}): ${j.code || ""} ${j.message || r.statusText}`);
      return recusa(res, 502, "Não conseguimos registrar agora. Tente de novo em alguns minutos.");
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("[confirmar] falha de rede", e);
    return recusa(res, 502, "Não conseguimos registrar agora. Tente de novo em alguns minutos.");
  }
}
