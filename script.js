/* ==========================================================================
   Convite · Confraternização CPPEM 2026
   ========================================================================== */

/**
 * CONFIGURAÇÃO
 * ------------------------------------------------------------------------
 * ENDPOINT_CONFIRMACAO: URL que recebe a confirmação e grava no Notion.
 *   Enquanto estiver vazio (""), o formulário funciona em modo de teste:
 *   mostra a tela de sucesso, mas não envia nada (os dados aparecem no console).
 *   Veja o README.md para o passo a passo da integração.
 */
const CONFIG = {
  ENDPOINT_CONFIRMACAO: "", // ex.: "/api/confirmar"
  EVENTO_INICIO: "2026-12-19T18:30:00-03:00",
  EVENTO_FIM: "2026-12-19T23:00:00-03:00", // usado só no arquivo de agenda (.ics)
  EVENTO_TITULO: "Confraternização CPPEM 2026",
  EVENTO_LOCAL: "", // preencha quando o local estiver definido
};

/**
 * Envia a confirmação de presença.
 * O desenvolvedor só precisa garantir que o ENDPOINT_CONFIRMACAO receba este JSON
 * e crie a página no banco de dados do Notion.
 *
 * Corpo enviado (POST, application/json):
 *   {
 *     "nome": "Maria da Silva",
 *     "confirmado": true,
 *     "evento": "Confraternização CPPEM 2026",
 *     "enviadoEm": "2026-12-08T14:03:11.123Z"
 *   }
 *
 * Responda com status 2xx em caso de sucesso.
 */
async function enviarConfirmacao(dados) {
  if (!CONFIG.ENDPOINT_CONFIRMACAO) {
    // Modo de teste: integração com o Notion ainda não configurada.
    console.info("[convite] Integração ainda não configurada. Dados que seriam enviados:", dados);
    await new Promise((r) => setTimeout(r, 700));
    return;
  }

  const resposta = await fetch(CONFIG.ENDPOINT_CONFIRMACAO, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) throw new Error(`Falha no envio (${resposta.status})`);
}

/* ------------------------------------------------------------------------ */
/* Brasas do hero                                                            */
/* ------------------------------------------------------------------------ */
(function brasas() {
  const alvo = document.getElementById("brasas");
  if (!alvo) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("span");
    s.className = "brasa";
    s.style.left = ((i * 37 + 11) % 100) + "%";
    s.style.setProperty("--s", 2 + ((i * 5) % 4) + "px");
    s.style.setProperty("--t", 9 + ((i * 7) % 9) + "s");
    s.style.setProperty("--dl", -((i * 3.1) % 14) + "s");
    s.style.setProperty("--dx", ((i * 13) % 80) - 40 + "px");
    frag.appendChild(s);
  }
  alvo.appendChild(frag);
})();

/* ------------------------------------------------------------------------ */
/* Aparecer ao rolar                                                         */
/* ------------------------------------------------------------------------ */
(function revelar() {
  const itens = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("pronto");
  const obs = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visivel");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  itens.forEach((el) => obs.observe(el));
})();

/* ------------------------------------------------------------------------ */
/* Contagem regressiva                                                       */
/* ------------------------------------------------------------------------ */
(function contagem() {
  const alvo = new Date(CONFIG.EVENTO_INICIO).getTime();
  const relogio = document.getElementById("relogio");
  const fim = document.getElementById("relogio-fim");
  if (!relogio) return;
  const campos = {
    dias: relogio.querySelector('[data-un="dias"]'),
    horas: relogio.querySelector('[data-un="horas"]'),
    min: relogio.querySelector('[data-un="min"]'),
    seg: relogio.querySelector('[data-un="seg"]'),
  };
  const dois = (n) => String(n).padStart(2, "0");

  function tique() {
    const falta = alvo - Date.now();
    if (falta <= 0) {
      relogio.hidden = true;
      fim.hidden = false;
      fim.previousElementSibling.hidden = true; // esconde "Faltam"
      return false;
    }
    const s = Math.floor(falta / 1000);
    campos.dias.textContent = Math.floor(s / 86400);
    campos.horas.textContent = dois(Math.floor((s % 86400) / 3600));
    campos.min.textContent = dois(Math.floor((s % 3600) / 60));
    campos.seg.textContent = dois(s % 60);
    return true;
  }
  if (tique()) {
    const id = setInterval(() => {
      if (!tique()) clearInterval(id);
    }, 1000);
  }
})();

/* ------------------------------------------------------------------------ */
/* Arquivo de agenda (.ics)                                                  */
/* ------------------------------------------------------------------------ */
function gerarICS() {
  const utc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CPPEM//Convite Confraternizacao 2026//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:confraternizacao-2026@cppem",
    "DTSTAMP:" + utc(new Date().toISOString()),
    "DTSTART:" + utc(CONFIG.EVENTO_INICIO),
    "DTEND:" + utc(CONFIG.EVENTO_FIM),
    "SUMMARY:" + CONFIG.EVENTO_TITULO,
    "DESCRIPTION:Uma noite sobre a nossa nova cultura\\, com jantar no final.",
  ];
  if (CONFIG.EVENTO_LOCAL) linhas.push("LOCATION:" + CONFIG.EVENTO_LOCAL.replace(/,/g, "\\,"));
  linhas.push("END:VEVENT", "END:VCALENDAR");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(linhas.join("\r\n"));
}

/* ------------------------------------------------------------------------ */
/* Formulário de confirmação                                                 */
/* ------------------------------------------------------------------------ */
(function formulario() {
  const form = document.getElementById("form-confirmacao");
  if (!form) return;

  const nome = form.querySelector("#nome");
  const check = form.querySelector("#confirmado");
  const checkRotulo = form.querySelector(".check");
  const erroNome = form.querySelector("#erro-nome");
  const erroCheck = form.querySelector("#erro-confirmado");
  const erroEnvio = form.querySelector("#erro-envio");
  const botao = form.querySelector("#btn-enviar");
  const cabeca = document.querySelector(".confirmar__cabeca");
  const sucesso = document.getElementById("sucesso");
  const sucessoNome = document.getElementById("sucesso-nome");
  const btnAgenda = document.getElementById("btn-agenda");
  const btnOutra = document.getElementById("btn-outra");

  btnAgenda.href = gerarICS();

  const limparNome = (v) => v.replace(/\s+/g, " ").trim();
  const primeiroNome = (v) => limparNome(v).split(" ")[0];

  function validar() {
    let ok = true;
    const valor = limparNome(nome.value);
    if (valor.length < 3 || !valor.includes(" ")) {
      erroNome.textContent = valor.length === 0 ? "Digite seu nome." : "Digite seu nome e sobrenome.";
      nome.setAttribute("aria-invalid", "true");
      ok = false;
    } else {
      erroNome.textContent = "";
      nome.removeAttribute("aria-invalid");
    }
    if (!check.checked) {
      erroCheck.textContent = "Marque a opção para confirmar sua presença.";
      checkRotulo.classList.add("invalido");
      ok = false;
    } else {
      erroCheck.textContent = "";
      checkRotulo.classList.remove("invalido");
    }
    return ok;
  }

  function mostrarSucesso(nomeCompleto) {
    sucessoNome.textContent = primeiroNome(nomeCompleto);
    cabeca.hidden = true;
    form.hidden = true;
    sucesso.hidden = false;
    sucesso.focus({ preventScroll: true });
  }

  // Lembra (só neste aparelho) que a pessoa já confirmou.
  try {
    const salvo = localStorage.getItem("confra26:confirmado");
    if (salvo) mostrarSucesso(salvo);
  } catch (_) {}

  nome.addEventListener("input", () => {
    if (nome.hasAttribute("aria-invalid")) validar();
  });
  check.addEventListener("change", () => {
    if (checkRotulo.classList.contains("invalido")) validar();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    erroEnvio.hidden = true;
    if (!validar()) {
      (nome.hasAttribute("aria-invalid") ? nome : check).focus();
      return;
    }

    const dados = {
      nome: limparNome(nome.value),
      confirmado: true,
      evento: CONFIG.EVENTO_TITULO,
      enviadoEm: new Date().toISOString(),
    };

    botao.disabled = true;
    botao.classList.add("carregando");
    botao.querySelector(".btn__texto").textContent = "Enviando...";

    try {
      await enviarConfirmacao(dados);
      try {
        localStorage.setItem("confra26:confirmado", dados.nome);
      } catch (_) {}
      mostrarSucesso(dados.nome);
    } catch (err) {
      console.error(err);
      erroEnvio.textContent = "Não conseguimos enviar agora. Verifique sua conexão e tente de novo.";
      erroEnvio.hidden = false;
    } finally {
      botao.disabled = false;
      botao.classList.remove("carregando");
      botao.querySelector(".btn__texto").textContent = "Confirmar minha presença";
    }
  });

  btnOutra.addEventListener("click", () => {
    try {
      localStorage.removeItem("confra26:confirmado");
    } catch (_) {}
    form.reset();
    sucesso.hidden = true;
    cabeca.hidden = false;
    form.hidden = false;
    nome.focus();
  });
})();
