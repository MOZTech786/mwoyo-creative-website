document.documentElement.classList.add("js-reveal");

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#menu-movel");
const yearEl = document.querySelector("#ano");
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const portfolioCards = [...document.querySelectorAll(".portfolio-card")];
const modal = document.querySelector("#modal-portfolio");
const modalDialog = modal.querySelector(".modal-dialog");
const modalTitle = document.querySelector("#modal-titulo");
const modalCategory = document.querySelector("#modal-categoria");
const modalBadge = document.querySelector("#modal-badge");
const modalScope = document.querySelector("#modal-ambito");
const modalMockup = document.querySelector("#modal-mockup");
const form = document.querySelector("#form-orcamento");
const formStatus = document.querySelector("#estado-formulario");
const handoff = document.querySelector("#form-handoff");
const handoffCopy = document.querySelector("#handoff-copy");
const handoffWhatsapp = document.querySelector("#handoff-whatsapp");
const handoffEmail = document.querySelector("#handoff-email");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const categoryLabels = {
  reprografia: "Reprografia",
  impressao: "Impressão",
  design: "Design",
  comunicacao: "Comunicação Visual",
  digitais: "Soluções Digitais",
};

yearEl.textContent = String(new Date().getFullYear());

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const closeMenu = () => {
  mobileNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
};

menuToggle.addEventListener("click", () => {
  const open = !mobileNav.classList.contains("is-open");
  mobileNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

const revealItems = document.querySelectorAll(".reveal");
const showAllReveals = () => {
  revealItems.forEach((item) => item.classList.add("is-visible"));
};

if (reduceMotion.matches || !("IntersectionObserver" in window)) {
  showAllReveals();
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => observer.observe(item));
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    portfolioCards.forEach((card) => {
      const match = filter === "todos" || card.dataset.category === filter;
      card.hidden = !match;
    });
    const featured = document.querySelector("#portfolio-oficial");
    if (featured) {
      featured.hidden = ![...featured.querySelectorAll(".portfolio-card")].some((card) => !card.hidden);
    }
  });
});

let lastFocused = null;

const getFocusable = () =>
  [...modalDialog.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.hasAttribute("hidden") && el.offsetParent !== null
  );

const openModal = (card) => {
  lastFocused = card;
  modalTitle.textContent = card.dataset.title;
  modalCategory.textContent = categoryLabels[card.dataset.category] || "";
  modalBadge.textContent = card.dataset.badge || "";
  modalBadge.hidden = !card.dataset.badge;
  modalScope.textContent = card.dataset.scope;
  modalMockup.innerHTML = card.querySelector(".mockup").innerHTML;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
};

const closeModal = () => {
  modal.hidden = true;
  document.body.style.overflow = "";
  modalTitle.textContent = "Detalhe do projecto";
  modalMockup.innerHTML = "";
  if (lastFocused) lastFocused.focus();
};

portfolioCards.forEach((card) => {
  card.addEventListener("click", () => openModal(card));
});

modal.querySelectorAll("[data-close-modal]").forEach((el) => {
  el.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (modal.hidden) return;
  if (event.key === "Escape") {
    closeModal();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = getFocusable();
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

const isPhone = (value) => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("258")) return /^2588[2-7]\d{7}$/.test(digits);
  if (digits.length === 9 && digits.startsWith("8")) return /^8[2-7]\d{7}$/.test(digits);
  return digits.length >= 8 && digits.length <= 15 && /^\+?[\d\s()-]+$/.test(value);
};

const fields = {
  nome: {
    input: form.nome,
    error: document.querySelector("#erro-nome"),
    validate: (value) => (value.trim().length >= 2 ? "" : "Indique o seu nome."),
  },
  contacto: {
    input: form.contacto,
    error: document.querySelector("#erro-contacto"),
    validate: (value) => {
      const trimmed = value.trim();
      return isEmail(trimmed) || isPhone(trimmed) ? "" : "Indique um email válido ou um telefone moçambicano/internacional.";
    },
  },
  servico: {
    input: form.servico,
    error: document.querySelector("#erro-servico"),
    validate: (value) => (value ? "" : "Seleccione o serviço pretendido."),
  },
  mensagem: {
    input: form.mensagem,
    error: document.querySelector("#erro-mensagem"),
    validate: (value) => (value.trim().length >= 12 ? "" : "Descreva o pedido com pelo menos 12 caracteres."),
  },
};

const showFieldError = (field, message) => {
  field.input.setAttribute("aria-invalid", message ? "true" : "false");
  field.error.textContent = message;
};

Object.values(fields).forEach((field) => {
  const refresh = () => {
    if (field.input.getAttribute("aria-invalid") === "true" || field.error.textContent) {
      showFieldError(field, field.validate(field.input.value));
    }
  };
  field.input.addEventListener("blur", () => {
    showFieldError(field, field.validate(field.input.value));
  });
  field.input.addEventListener("input", refresh);
  field.input.addEventListener("change", refresh);
});

const setStatus = (type, message) => {
  formStatus.className = `form-status is-visible ${type === "success" ? "is-success" : type === "notice" ? "is-notice" : "is-error"}`;
  formStatus.setAttribute("role", type === "error" ? "alert" : "status");
  formStatus.textContent = message;
};

const makeLocalReference = () => {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MWC-${stamp}-${suffix}`;
};

const rememberEnquiry = (payload, id) => {
  const stored = JSON.parse(localStorage.getItem("mwoyo-orcamentos") || "[]");
  stored.push({ ...payload, id, createdAt: new Date().toISOString() });
  localStorage.setItem("mwoyo-orcamentos", JSON.stringify(stored));
};

const showPreparedConfirmation = (payload) => {
  const id = makeLocalReference();
  rememberEnquiry(payload, id);
  setStatus(
    "notice",
    `O pedido de orçamento está preparado e pronto a enviar. Referência ${id}. Ainda não foi enviado automaticamente à equipa.`
  );
  showHandoff(
    payload,
    id,
    "Envie o pedido agora por WhatsApp ou email para o fazer chegar à MWOYO CREATIVE."
  );
};

const buildEnquiryText = (payload, reference) =>
  [
    reference ? `Pedido de orçamento ${reference}` : "Pedido de orçamento",
    `Nome: ${payload.nome}`,
    `Empresa: ${payload.empresa || "—"}`,
    `Contacto: ${payload.contacto}`,
    `Serviço: ${payload.servico}`,
    "",
    payload.mensagem,
  ].join("\n");

const showHandoff = (payload, reference, copy) => {
  const text = buildEnquiryText(payload, reference);
  const subject = reference ? `Pedido de orçamento ${reference}` : "Pedido de orçamento — MWOYO CREATIVE";
  handoffCopy.textContent = copy;
  handoffWhatsapp.href = `https://wa.me/258845264770?text=${encodeURIComponent(text)}`;
  handoffEmail.href = `mailto:contacto@mwoyocreative.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  handoff.hidden = false;
};

const hideHandoff = () => {
  handoff.hidden = true;
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideHandoff();
  let valid = true;
  Object.values(fields).forEach((field) => {
    const message = field.validate(field.input.value);
    showFieldError(field, message);
    if (message) valid = false;
  });

  if (!valid) {
    setStatus("error", "Reveja os campos assinalados antes de enviar o pedido.");
    return;
  }

  const payload = {
    nome: form.nome.value.trim(),
    empresa: form.empresa.value.trim(),
    contacto: form.contacto.value.trim(),
    servico: form.servico.value,
    mensagem: form.mensagem.value.trim(),
    website: form.website.value.trim(),
  };

  if (payload.website) {
    form.reset();
    Object.values(fields).forEach((field) => showFieldError(field, ""));
    hideHandoff();
    formStatus.className = "form-status";
    formStatus.textContent = "";
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  const useStaticHandoff = () => {
    showPreparedConfirmation(payload);
  };

  try {
    if (window.MWOYO_STATIC_HOSTING === true) {
      useStaticHandoff();
      return;
    }

    const response = await fetch("/api/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.status === 404 || response.status === 405) {
      useStaticHandoff();
      return;
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || "request_failed");
    }

    rememberEnquiry(payload, result.id);

    if (result.delivered) {
      form.reset();
      Object.values(fields).forEach((field) => showFieldError(field, ""));
      setStatus("success", `Pedido encaminhado para a equipa. Referência ${result.id}.`);
      showHandoff(
        payload,
        result.id,
        "Se preferir um contacto imediato, pode também enviar o mesmo pedido por WhatsApp ou email."
      );
    } else {
      form.reset();
      Object.values(fields).forEach((field) => showFieldError(field, ""));
      setStatus(
        "notice",
        `Pedido registado no servidor com a referência ${result.id}. Ainda não foi enviado por email à equipa.`
      );
      showHandoff(
        payload,
        result.id,
        "Para o fazer chegar de imediato à MWOYO CREATIVE, envie o pedido por WhatsApp ou email."
      );
    }
  } catch (error) {
    if (error instanceof TypeError) {
      useStaticHandoff();
      return;
    }
    setStatus(
      "error",
      error.message && error.message !== "request_failed"
        ? error.message
        : "Não foi possível registar o pedido neste momento. Os seus dados foram mantidos. Envie-o directamente por WhatsApp ou email."
    );
    showHandoff(payload, "", "Pode enviar este pedido directamente à MWOYO CREATIVE enquanto o formulário não estiver disponível.");
  } finally {
    submitButton.disabled = false;
  }
});
