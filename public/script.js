/* ==========================================================================
   Convite · Confraternização CPPEM 2026
   ========================================================================== */

/**
 * CONFIGURAÇÃO
 * ------------------------------------------------------------------------
 * ENDPOINT_CONFIRMACAO: função de servidor (Vercel) que grava a resposta no
 *   Notion (HUB - RH → "Confirmações Confra 2026"). O token do Notion fica só
 *   no servidor; veja api/confirmar.js e o README.md.
 */
const CONFIG = {
  ENDPOINT_CONFIRMACAO: "/api/confirmar",
  EVENTO_INICIO: "2026-12-19T18:30:00-03:00", // contagem regressiva (America/Recife, UTC-3)
};

/**
 * Envia a confirmação. Corpo (POST, application/json):
 *   { "nome": "Maria da Silva", "comparecera": "Sim", "site": "" }
 * Em caso de erro, o servidor responde { erro: "mensagem" }, que é mostrada à pessoa.
 */
async function enviarConfirmacao(dados) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 15000);
  let resposta;
  try {
    resposta = await fetch(CONFIG.ENDPOINT_CONFIRMACAO, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
      signal: controle.signal,
    });
  } catch (_) {
    throw new Error("Não conseguimos enviar agora. Verifique sua conexão e tente de novo.");
  } finally {
    clearTimeout(limite);
  }
  if (!resposta.ok) {
    const j = await resposta.json().catch(() => ({}));
    throw new Error(j.erro || `Não conseguimos enviar agora (erro ${resposta.status}). Tente de novo em instantes.`);
  }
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
/* Formulário de confirmação                                                 */
/* ------------------------------------------------------------------------ */
(function formulario() {
  const form = document.getElementById("form-confirmacao");
  if (!form) return;

  const nome = form.querySelector("#nome");
  const isca = form.querySelector("#site");
  const erroNome = form.querySelector("#erro-nome");
  const erroEnvio = form.querySelector("#erro-envio");
  const botao = form.querySelector("#btn-enviar");
  const textoBotao = botao.querySelector(".btn__texto");
  const cabeca = document.querySelector(".confirmar__cabeca");
  const sucesso = document.getElementById("sucesso");
  const sucessoNome = document.getElementById("sucesso-nome");
  const btnOutra = document.getElementById("btn-outra");
  const CHAVE = "confra26:resposta";

  const limparNome = (v) => v.replace(/\s+/g, " ").trim();
  const primeiroNome = (v) => limparNome(v).split(" ")[0];

  function validar() {
    let ok = true;
    const valor = limparNome(nome.value);
    if (valor.length < 2) {
      erroNome.textContent = valor.length === 0 ? "Digite seu nome." : "O nome precisa ter pelo menos 2 letras.";
      nome.setAttribute("aria-invalid", "true");
      ok = false;
    } else if (valor.length > 120) {
      erroNome.textContent = "O nome pode ter no máximo 120 caracteres.";
      nome.setAttribute("aria-invalid", "true");
      ok = false;
    } else {
      erroNome.textContent = "";
      nome.removeAttribute("aria-invalid");
    }
    return ok;
  }

  function mostrarSucesso(r) {
    sucessoNome.textContent = primeiroNome(r.nome);
    cabeca.hidden = true;
    form.hidden = true;
    sucesso.hidden = false;
    sucesso.focus({ preventScroll: true });
  }

  // Lembra (só neste aparelho) a confirmação já enviada. Respostas "Não" gravadas
  // pela versão antiga do formulário são descartadas: a pessoa vê o formulário de novo.
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (salvo && salvo.nome && salvo.comparecera === "Sim") mostrarSucesso(salvo);
    else if (salvo) localStorage.removeItem(CHAVE);
  } catch (_) {}

  nome.addEventListener("input", () => {
    if (nome.hasAttribute("aria-invalid")) validar();
  });

  let enviando = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviando) return;
    erroEnvio.hidden = true;
    if (!validar()) {
      nome.focus();
      return;
    }

    const dados = { nome: limparNome(nome.value), comparecera: "Sim", site: isca.value };

    enviando = true;
    botao.disabled = true;
    botao.classList.add("carregando");
    botao.setAttribute("aria-busy", "true");
    textoBotao.textContent = "Enviando...";

    try {
      await enviarConfirmacao(dados);
      const r = { nome: dados.nome, comparecera: dados.comparecera };
      try {
        localStorage.setItem(CHAVE, JSON.stringify(r));
      } catch (_) {}
      mostrarSucesso(r);
    } catch (err) {
      console.error(err);
      erroEnvio.textContent = err.message || "Não conseguimos enviar agora. Tente de novo.";
      erroEnvio.hidden = false;
    } finally {
      enviando = false;
      botao.disabled = false;
      botao.classList.remove("carregando");
      botao.removeAttribute("aria-busy");
      textoBotao.textContent = "Confirmar presença";
    }
  });

  btnOutra.addEventListener("click", () => {
    try {
      localStorage.removeItem(CHAVE);
    } catch (_) {}
    form.reset();
    sucesso.hidden = true;
    cabeca.hidden = false;
    form.hidden = false;
    nome.focus();
  });
})();
