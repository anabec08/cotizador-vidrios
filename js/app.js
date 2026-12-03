/**
 * Orquestador del cotizador: estado, navegación y eventos.
 *
 * Flujo de 5 pasos:
 *   1. Línea de proyecto
 *   2. Sistema / producto
 *   3. Medidas
 *   4. Configuración
 *   5. Cotización, PDF y WhatsApp
 */

import { APP_CONFIG } from "./config.js";
import {
  getProduct,
  getCategory,
  getGlass,
  getFinish,
  getZone,
  findProductByRef,
  findCategoryByRef,
} from "./catalog.js";
import { computeQuote, validateMeasurements } from "./pricing-engine.js";
import {
  buildQuoteMessage,
  buildWhatsAppUrl,
  copyText,
  isWhatsAppConfigured,
} from "./whatsapp.js";
import * as ui from "./ui.js";

const STORAGE_KEY = "vc-cotizador-v2";
const $ = (id) => document.getElementById(id);

const createState = () => ({
  step: 1,
  maxStep: 1,
  categoryId: null,
  productId: null,
  widthCm: "",
  heightCm: "",
  quantity: 1,
  glassId: null,
  preferredGlassId: null,
  finishId: null,
  accessoryIds: [],
  install: true,
  zoneId: null,
  customer: { name: "", phone: "", email: "", notes: "" },
  quoteNumber: null,
});

let state = createState();
let currentQuote = null;
let lastRenderedStep = null;
let revealTimer = null;

/* -------------------------------------------------------------------------- */
/* Estado derivado                                                            */
/* -------------------------------------------------------------------------- */

function applyProductDefaults(product) {
  if (!product) {
    state.glassId = null;
    state.finishId = null;
    state.accessoryIds = [];
    return;
  }

  const glasses = product.allowedGlasses;
  if (glasses.includes(product.requiredGlass)) {
    state.glassId = product.requiredGlass;
  } else if (state.preferredGlassId && glasses.includes(state.preferredGlassId)) {
    // Viene de un enlace del sitio (ej. «Cotizar este nivel»): respeta el vidrio pedido.
    state.glassId = state.preferredGlassId;
  } else {
    state.glassId = glasses.find((id) => id !== "NO_APLICA") ?? glasses[0];
  }

  const finishes = product.allowedFinishes;
  state.finishId = finishes.includes("BLANCO") ? "BLANCO" : finishes[0];
  state.accessoryIds = [];
}

/**
 * Al restaurar una sesión, conserva las selecciones válidas del usuario y solo
 * completa lo que falte o haya quedado inválido tras un cambio de catálogo.
 */
function ensureProductSelection() {
  const product = getProduct(state.productId);
  if (!product) return;

  if (!state.glassId || !product.allowedGlasses.includes(state.glassId)) {
    state.glassId = product.allowedGlasses.includes(product.requiredGlass)
      ? product.requiredGlass
      : product.allowedGlasses.find((id) => id !== "NO_APLICA") ?? product.allowedGlasses[0];
  }

  if (!state.finishId || !product.allowedFinishes.includes(state.finishId)) {
    state.finishId = product.allowedFinishes.includes("BLANCO")
      ? "BLANCO"
      : product.allowedFinishes[0];
  }

  state.accessoryIds = (state.accessoryIds ?? []).filter((id) =>
    product.allowedAccessories.includes(id),
  );
}

function quoteInput() {
  return {
    productId: state.productId,
    widthCm: state.widthCm,
    heightCm: state.heightCm,
    quantity: state.quantity,
    glassId: state.glassId,
    finishId: state.finishId,
    accessories: state.accessoryIds.map((id) => ({ id, qty: 1 })),
    install: state.install,
    zoneId: state.zoneId,
    discountRate: 0,
  };
}

function liveQuote() {
  if (!state.productId || !state.glassId || !state.finishId || !state.zoneId) return null;

  const product = getProduct(state.productId);
  if (!product) return null;

  const measure = validateMeasurements(product, state.widthCm, state.heightCm, state.quantity);
  if (!measure.valid) return null;

  try {
    return computeQuote(quoteInput());
  } catch (error) {
    return null;
  }
}

function canContinue(step = state.step) {
  if (step === 1) return Boolean(state.categoryId);
  if (step === 2) return Boolean(state.productId);
  if (step === 3) {
    const product = getProduct(state.productId);
    return Boolean(product) && validateMeasurements(product, state.widthCm, state.heightCm, state.quantity).valid;
  }
  if (step === 4) return Boolean(state.glassId && state.finishId && state.zoneId);
  return true;
}

function requirementMessage(step = state.step) {
  if (step === 1) return "Selecciona una línea de producto.";
  if (step === 2) return "Selecciona un sistema para continuar.";
  if (step === 3) {
    const product = getProduct(state.productId);
    if (!product) return "Selecciona un sistema.";
    const result = validateMeasurements(product, state.widthCm, state.heightCm, state.quantity);
    return Object.values(result.errors)[0] ?? "Revisa las medidas.";
  }
  if (step === 4) {
    if (!state.glassId || !state.finishId) return "Completa la configuración.";
    if (!state.zoneId) return "Selecciona la zona de instalación.";
  }
  return "";
}

/* -------------------------------------------------------------------------- */
/* Números de cotización                                                      */
/* -------------------------------------------------------------------------- */

function nextQuoteNumber() {
  const year = new Date().getFullYear();
  const key = `vc-cotizador-seq-${year}`;
  let sequence = 1;

  try {
    sequence = Number(localStorage.getItem(key) || 0) + 1;
    localStorage.setItem(key, String(sequence));
  } catch (error) {
    sequence = Math.floor(Math.random() * 9000) + 1000;
  }

  return `${APP_CONFIG.quote.prefix}-${year}-${String(sequence).padStart(4, "0")}`;
}

/* -------------------------------------------------------------------------- */
/* Persistencia de sesión                                                     */
/* -------------------------------------------------------------------------- */

function saveState() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // La sesión sigue funcionando aunque el navegador bloquee el almacenamiento.
  }
}

function restoreState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return;

    const restored = { ...createState(), ...saved };
    restored.customer = { ...createState().customer, ...(saved.customer ?? {}) };

    if (restored.productId && !getProduct(restored.productId)) {
      restored.productId = null;
      restored.glassId = null;
      restored.finishId = null;
      restored.accessoryIds = [];
    }

    state = restored;
    ensureProductSelection();

    if (state.step === 5) {
      currentQuote = liveQuote();
      if (!currentQuote) state.step = 4;
    }
  } catch (error) {
    state = createState();
  }
}

/* -------------------------------------------------------------------------- */
/* Render                                                                     */
/* -------------------------------------------------------------------------- */

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

const isEmbedded = () => document.documentElement.classList.contains("is-embed");

function scrollChatTo(
  target,
  { onlyInternal = false, keepHeader = false, noPageScroll = false } = {},
) {
  const scroller = $("chat-scroll");
  if (!scroller || !target) return;

  const behavior = prefersReducedMotion() ? "auto" : "smooth";
  const hasInternalScroll = scroller.scrollHeight > scroller.clientHeight + 4;

  if (hasInternalScroll) {
    scroller.scrollTo({
      top: Math.max(0, target.offsetTop - 14),
      behavior,
    });
    return;
  }

  // Dentro del sitio, en la primera carga no movemos la página que contiene el iframe.
  if (onlyInternal || noPageScroll) return;

  // En móvil la ventana no tiene scroll interno: si mantenemos la cabecera del
  // chat a la vista, la conversación conserva su identidad de mensajería.
  const anchor = keepHeader ? document.querySelector(".chat-shell") : target;
  (anchor ?? target).scrollIntoView({ behavior, block: "start" });
}

/** Muestra un indicador de escritura antes de revelar el siguiente paso. */
function revealCurrentStep({ animate, firstRender }) {
  const panel = document.querySelector(`.step-panel[data-step="${state.step}"]`);
  const typing = $("typing-indicator");
  window.clearTimeout(revealTimer);
  if (!panel) return;

  const scrollToStep = () =>
    scrollChatTo(panel, {
      keepHeader: state.step !== 5,
      noPageScroll: firstRender && isEmbedded(),
    });

  if (!animate || prefersReducedMotion()) {
    if (typing) typing.hidden = true;
    panel.classList.remove("is-pending");
    // Al abrir por primera vez el paso 1 no desplazamos: el usuario ve la marca.
    if (firstRender && state.step > 1) window.setTimeout(scrollToStep, 40);
    return;
  }

  panel.classList.add("is-pending");
  if (typing) typing.hidden = false;
  scrollChatTo(typing, { onlyInternal: true });

  revealTimer = window.setTimeout(() => {
    if (typing) typing.hidden = true;
    panel.classList.remove("is-pending");
    scrollToStep();
  }, 520);
}

function render() {
  const stepChanged = lastRenderedStep !== null && lastRenderedStep !== state.step;
  const firstRender = lastRenderedStep === null;
  const workspace = document.querySelector(".workspace");
  if (workspace) workspace.dataset.step = String(state.step);

  ui.renderProgress(state.step, Math.max(state.maxStep, state.step));
  ui.renderChatHistory(state);

  document.querySelectorAll(".step-panel").forEach((panel) => {
    const step = Number(panel.dataset.step);
    panel.hidden = step !== state.step;
  });

  if (state.step === 1) {
    ui.renderCategories(state);
  }

  if (state.step === 2) {
    ui.renderProducts(state);
  }

  if (state.step === 3) {
    syncMeasureInputs();
    ui.syncMeasureFields(state);
    ui.renderMeasureReadout(state);
  }

  if (state.step === 4) {
    ui.renderGlassOptions(state);
    ui.renderFinishOptions(state);
    ui.renderAccessoryOptions(state);
    syncConfigInputs();
  }

  if (state.step === 5) {
    renderQuote();
  }

  revealCurrentStep({ animate: stepChanged, firstRender });
  lastRenderedStep = state.step;

  const quote = state.step === 5 ? currentQuote : liveQuote();
  ui.renderSummary(state, quote);

  const nav = $("panel-nav");
  if (nav) nav.hidden = state.step === 5;

  const back = $("btn-back");
  if (back) back.disabled = state.step === 1;

  const next = $("btn-next");
  if (next) {
    next.disabled = !canContinue();
    next.innerHTML =
      state.step === 4
        ? `Generar cotización ${ui.icon("arrow")}`
        : `Continuar ${ui.icon("arrow")}`;
  }

  const note = $("nav-note");
  if (note) note.textContent = canContinue() ? "" : requirementMessage();

  saveState();
}

function syncMeasureInputs() {
  const width = $("input-width");
  const height = $("input-height");
  const quantity = $("input-quantity");

  if (width && document.activeElement !== width) width.value = state.widthCm;
  if (height && document.activeElement !== height) height.value = state.heightCm;
  if (quantity && document.activeElement !== quantity) quantity.value = state.quantity;
}

function syncConfigInputs() {
  const zone = $("input-zone");
  const install = $("input-install");

  if (zone) {
    zone.innerHTML =
      `<option value="">Selecciona tu zona</option>` + ui.renderZoneOptions(state.zoneId);
    zone.value = state.zoneId ?? "";
  }

  if (install) install.checked = Boolean(state.install);
}

function renderQuote() {
  if (!currentQuote) {
    currentQuote = liveQuote();
  }
  if (!currentQuote) {
    state.step = 4;
    render();
    return;
  }

  if (!state.quoteNumber) {
    state.quoteNumber = nextQuoteNumber();
  }

  const issued = new Date();
  const validUntil = new Date(issued.getTime() + currentQuote.validityDays * 24 * 60 * 60 * 1000);

  ui.renderQuoteDocument(currentQuote, {
    number: state.quoteNumber,
    date: issued,
    validUntil,
    customer: state.customer,
  });
}

function focusStep() {
  const panel = document.querySelector(`.step-panel[data-step="${state.step}"]`);
  const heading = panel?.querySelector("h1");

  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

/* -------------------------------------------------------------------------- */
/* Navegación                                                                 */
/* -------------------------------------------------------------------------- */

function goTo(step) {
  const target = Math.min(5, Math.max(1, Number(step)));

  if (target > state.maxStep) return;
  if (target === 5 && !canContinue(4)) {
    ui.toast(requirementMessage(4), "warning");
    return;
  }

  if (target === 5) {
    try {
      currentQuote = computeQuote(quoteInput());
      if (!state.quoteNumber) state.quoteNumber = nextQuoteNumber();
    } catch (error) {
      ui.toast("Revisa las medidas y la configuración antes de cotizar.", "warning");
      return;
    }
  }

  state.step = target;
  state.maxStep = Math.max(state.maxStep, target);
  render();
  focusStep();
}

function nextStep() {
  if (!canContinue()) {
    ui.toast(requirementMessage(), "warning");
    return;
  }

  const target = state.step === 4 ? 5 : state.step + 1;
  state.maxStep = Math.max(state.maxStep, target);
  goTo(target);
}

function backStep() {
  goTo(state.step - 1);
}

function resetAll() {
  state = createState();
  currentQuote = null;
  lastRenderedStep = null;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // sin acción
  }
  render();
  focusStep();
  ui.toast("Empezamos una cotización nueva.", "success");
}

/* -------------------------------------------------------------------------- */
/* Selecciones                                                                */
/* -------------------------------------------------------------------------- */

function selectCategory(categoryId) {
  if (state.categoryId === categoryId) return;

  state.categoryId = categoryId;
  state.productId = null;
  state.widthCm = "";
  state.heightCm = "";
  state.quantity = 1;
  state.quoteNumber = null;
  state.maxStep = 1;
  applyProductDefaults(null);
  currentQuote = null;

  render();
}

function selectProduct(productId) {
  if (state.productId === productId) return;

  const previous = getProduct(state.productId);
  const product = getProduct(productId);
  if (!product) return;

  state.productId = productId;
  if (previous && previous.unit !== product.unit) {
    state.heightCm = "";
  }
  state.quoteNumber = null;
  applyProductDefaults(product);
  state.maxStep = Math.max(2, state.step);
  currentQuote = null;

  render();
}

function toggleAccessory(accessoryId) {
  const selected = state.accessoryIds.includes(accessoryId);
  state.accessoryIds = selected
    ? state.accessoryIds.filter((id) => id !== accessoryId)
    : [...state.accessoryIds, accessoryId];
  render();
}

/* -------------------------------------------------------------------------- */
/* Eventos                                                                    */
/* -------------------------------------------------------------------------- */

function bindEvents() {
  $("category-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (button) selectCategory(button.dataset.category);
  });

  $("product-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-product]");
    if (button) selectProduct(button.dataset.product);
  });

  $("glass-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-glass]");
    if (!button) return;
    state.glassId = button.dataset.glass;
    state.preferredGlassId = null;
    render();
  });

  $("finish-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-finish]");
    if (!button) return;
    state.finishId = button.dataset.finish;
    render();
  });

  $("accessory-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-accessory]");
    if (button) toggleAccessory(button.dataset.accessory);
  });

  $("input-width")?.addEventListener("input", (event) => {
    state.widthCm = event.target.value;
    ui.renderMeasureReadout(state);
    updateLiveSummary();
    updateNavState();
  });

  $("input-height")?.addEventListener("input", (event) => {
    state.heightCm = event.target.value;
    ui.renderMeasureReadout(state);
    updateLiveSummary();
    updateNavState();
  });

  $("input-quantity")?.addEventListener("input", (event) => {
    const raw = event.target.value;
    const value = Math.trunc(Number(raw));
    state.quantity = raw === "" ? 0 : Number.isFinite(value) ? Math.max(0, value) : 0;
    ui.renderMeasureReadout(state);
    updateLiveSummary();
    updateNavState();
  });

  $("input-quantity")?.addEventListener("blur", () => {
    const { min, max } = APP_CONFIG.limits.quantity;
    const value = Math.trunc(Number(state.quantity));
    const normalized = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
    state.quantity = normalized;
    const input = $("input-quantity");
    if (input) input.value = normalized;
    ui.renderMeasureReadout(state);
    updateLiveSummary();
    updateNavState();
  });

  document.querySelectorAll("[data-qty]").forEach((button) => {
    button.addEventListener("click", () => {
      const delta = Number(button.dataset.qty);
      const current = Math.trunc(Number(state.quantity)) || 1;
      const next = Math.min(
        APP_CONFIG.limits.quantity.max,
        Math.max(APP_CONFIG.limits.quantity.min, current + delta),
      );
      state.quantity = next;
      const input = $("input-quantity");
      if (input) input.value = next;
      ui.renderMeasureReadout(state);
      updateLiveSummary();
      updateNavState();
    });
  });

  $("input-install")?.addEventListener("change", (event) => {
    state.install = event.target.checked;
    updateLiveSummary();
  });

  $("input-zone")?.addEventListener("change", (event) => {
    state.zoneId = event.target.value || null;
    updateLiveSummary();
    updateNavState();
  });

  $("btn-next")?.addEventListener("click", nextStep);
  $("btn-back")?.addEventListener("click", backStep);

  $("btn-restart-header")?.addEventListener("click", () => {
    if (state.step === 1 && !state.categoryId) return;
    resetAll();
  });

  $("panel-nav")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-action='go-quote']")) goTo(5);
  });

  $("summary-body")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-action='go-quote']")) goTo(5);
  });

  $("chat-history")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step-link]");
    if (button) goTo(Number(button.dataset.stepLink));
  });

  $("btn-print")?.addEventListener("click", () => {
    ui.toast("Elige “Guardar como PDF” en el diálogo de impresión.", "info");
    window.print();
  });

  $("btn-copy")?.addEventListener("click", async () => {
    if (!currentQuote) return;
    const message = buildQuoteMessage(currentQuote, state.customer, state.quoteNumber ?? "");
    const copied = await copyText(message);
    ui.toast(
      copied ? "Resumen copiado al portapapeles." : "No pudimos copiar el resumen. Intenta de nuevo.",
      copied ? "success" : "warning",
    );
  });

  $("btn-edit")?.addEventListener("click", () => goTo(4));
  $("btn-restart")?.addEventListener("click", resetAll);

  $("customer-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    sendToWhatsApp();
  });

  ["name", "phone", "email", "notes"].forEach((field) => {
    const input = $(`customer-${field}`);
    if (!input) return;
    input.value = state.customer[field] ?? "";
    input.addEventListener("input", (event) => {
      state.customer[field] = event.target.value;
      saveState();
      if (state.step === 5) renderQuote();
    });
  });
}

function updateLiveSummary() {
  ui.renderSummary(state, state.step === 5 ? currentQuote : liveQuote());
  saveState();
}

function updateNavState() {
  const next = $("btn-next");
  const note = $("nav-note");
  if (next) next.disabled = !canContinue();
  if (note) note.textContent = canContinue() ? "" : requirementMessage();
}

function sendToWhatsApp() {
  if (!currentQuote) return;

  const name = state.customer.name.trim();
  const phone = state.customer.phone.trim();

  if (!name) {
    ui.toast("Escribe tu nombre para enviar la cotización.", "warning");
    $("customer-name")?.focus();
    return;
  }

  if (!phone) {
    ui.toast("Escribe tu teléfono o WhatsApp de contacto.", "warning");
    $("customer-phone")?.focus();
    return;
  }

  if (!state.quoteNumber) state.quoteNumber = nextQuoteNumber();
  renderQuote();

  const message = buildQuoteMessage(currentQuote, state.customer, state.quoteNumber);

  if (isWhatsAppConfigured()) {
    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    ui.toast("Abriendo WhatsApp con el resumen de tu cotización.", "success");
    return;
  }

  copyText(message).then((copied) => {
    ui.toast(
      copied
        ? "Número de WhatsApp pendiente de configurar. Copiamos el mensaje para enviarlo manualmente."
        : "Número de WhatsApp pendiente. Configúralo en js/config.js.",
      "warning",
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Enlaces desde el sitio web                                                 */
/* -------------------------------------------------------------------------- */

/** Nivel de panel acústico (ficha termoacústica) → id del vidrio del catálogo. */
const LEVEL_TO_GLASS = {
  "60": "PANEL_60",
  "70": "PANEL_70",
  "80": "PANEL_80",
  ml: "PANEL_ML",
  multilaminado: "PANEL_ML",
};

/**
 * Permite que cada botón «Cotizar» del sitio abra el cotizador con la selección
 * hecha. Ejemplos:
 *   ?producto=sistema-8025-corredizo   → producto elegido, directo a medidas
 *   ?producto=ventaneria-termoacustica → línea termoacústica, elegir sistema
 *   ?producto=ventaneria-termoacustica&nivel=70 → además con el panel de 70 %
 * Devuelve true si aplicó una selección (y descarta la sesión anterior).
 */
function applyDeepLink() {
  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch (error) {
    return false;
  }

  const ref = (params.get("producto") || params.get("categoria") || "").trim();
  const level = (params.get("nivel") || "").trim().toLowerCase();
  if (!ref && !level) return false;

  const product = findProductByRef(ref);
  const category = product
    ? getCategory(product.categoryId)
    : findCategoryByRef(ref) ?? (level ? getCategory("termoacustica") : null);
  if (!category) return false;

  state = createState();
  state.categoryId = category.id;
  state.preferredGlassId = LEVEL_TO_GLASS[level] ?? null;

  if (product) {
    state.productId = product.id;
    applyProductDefaults(product);
    state.step = 3;
    state.maxStep = 3;
  } else {
    state.step = 2;
    state.maxStep = 2;
  }

  // Limpia la dirección para que al recargar no se repita la selección.
  try {
    window.history.replaceState(null, "", window.location.pathname);
  } catch (error) {
    // sin acción
  }
  return true;
}

/* -------------------------------------------------------------------------- */
/* Inicio                                                                     */
/* -------------------------------------------------------------------------- */

function init() {
  document.querySelectorAll("[data-wa-icon]").forEach((node) => {
    node.innerHTML = ui.icon("whatsapp");
  });

  const demoNote = $("demo-note");
  if (demoNote) demoNote.hidden = !APP_CONFIG.quote.demoMode;

  if (!applyDeepLink()) restoreState();
  bindEvents();
  render();

  if (state.step > 1) focusStep();
}

init();
