/**
 * Capa de presentación: funciones que devuelven HTML y pequeños helpers de UI.
 * No guarda estado ni conoce el flujo; eso vive en app.js.
 */

import { APP_CONFIG, STEP_LABELS } from "./config.js";
import {
  getAccessory,
  getCategoriesWithCount,
  getCategory,
  getGlass,
  getFinish,
  getProduct,
  getProductsByCategory,
  getZone,
  GLASSES,
  FINISHES,
  ACCESSORIES,
  ZONES,
  unitLabel,
} from "./catalog.js";
import {
  describeMeasure,
  formatCOP,
  formatCOPCompact,
  formatMeasure,
  formatPercent,
  validateMeasurements,
} from "./pricing-engine.js";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

/** Ruta de la foto del producto (una por id, 4:3, 800x600). */
export const productImage = (id) => `../assets/img/products/${String(id).toLowerCase()}.webp`;

/** Ruta de los recursos de marca (logo, símbolos, favicon). */
export const brandAsset = (file) => `../assets/img/brand/${file}`;

export const formatDate = (value) =>
  new Intl.DateTimeFormat(APP_CONFIG.ui.locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(value instanceof Date ? value : new Date(value));

/**
 * Dentro de un iframe de alto automático, "fijo abajo" queda lejos de donde está
 * el usuario. Se ancla el aviso justo encima del botón que acaba de usar.
 */
function placeToastNearAction(node) {
  const active = document.activeElement;
  const anchor =
    active && active !== document.body && active.getBoundingClientRect
      ? active
      : document.querySelector(".chat-shell");
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const top = window.scrollY + rect.top - node.offsetHeight - 14;
  node.style.top = `${Math.max(8, Math.round(top))}px`;
}

let toastTimer = null;

export function toast(message, type = "info") {
  const node = document.getElementById("toast");
  if (!node) return;
  node.textContent = message;
  node.dataset.type = type;
  if (document.documentElement.classList.contains("is-embed")) placeToastNearAction(node);
  node.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => node.classList.remove("is-visible"), 4200);
}

/* -------------------------------------------------------------------------- */
/* Iconos                                                                     */
/* -------------------------------------------------------------------------- */

const ICON_PATHS = {
  window: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h18"/>',
  shower:
    '<path d="M5 4h5v5H5z"/><path d="M10 6.5h3.5A4.5 4.5 0 0 1 18 11v1"/><path d="M7.5 13v.01M11 16v.01M15 19v.01M18.5 14v.01M18.5 18v.01"/>',
  office:
    '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
  railing: '<path d="M4 20h16M6 20V8M12 20V8M18 20V8M3 8h18M6 12h12"/>',
  facade:
    '<path d="M4 21V5l8-2 8 2v16"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/><path d="M3 21h18"/>',
  mirror: '<ellipse cx="12" cy="10" rx="6" ry="7"/><path d="M9 20h6M12 17v3"/>',
  ruler: '<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  whatsapp:
    '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.3A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8.5 8.5c.4 2.6 2.4 4.6 5 5l1.2-1.2 1.8.9c-.2 1-.9 1.8-1.9 2-3.8.7-7.7-3.2-7-7 .2-1 1-1.7 2-1.9l.9 1.8z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18v.01"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
  shield: '<path d="M12 3 5 6v6c0 4.4 3 7.5 7 9 4-1.5 7-4.6 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
};

export const icon = (name, className = "icon") =>
  `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
    ICON_PATHS[name] ?? ICON_PATHS.info
  }</svg>`;

/* -------------------------------------------------------------------------- */
/* Progreso del chat                                                          */
/* -------------------------------------------------------------------------- */

export function renderProgress(currentStep, maxReached) {
  const total = STEP_LABELS.length;
  const label = document.getElementById("chat-step-label");
  const bar = document.getElementById("chat-progress-bar");
  const progress = document.getElementById("chat-progress");

  if (label) {
    label.textContent = `Paso ${currentStep} de ${total} · ${STEP_LABELS[currentStep - 1]}`;
  }
  if (bar) bar.style.width = `${(currentStep / total) * 100}%`;
  if (progress) {
    progress.setAttribute("aria-valuenow", String(currentStep));
    progress.setAttribute("aria-valuemax", String(total));
    progress.setAttribute("aria-valuetext", `Paso ${currentStep} de ${total}`);
  }
}

/* -------------------------------------------------------------------------- */
/* Historial del chat                                                         */
/* -------------------------------------------------------------------------- */

const botAvatar = () =>
  `<img src="${brandAsset("assistant-avatar.webp")}" alt="" width="512" height="512" aria-hidden="true" />`;

function historyQuestion(state, step) {
  if (step === 1) return "¿Qué proyecto quieres cotizar?";
  if (step === 2) {
    const category = getCategory(state.categoryId);
    return `¿Qué sistema de ${category?.name ?? "esta línea"} necesitas?`;
  }
  if (step === 3) return "¿Qué medidas tiene tu proyecto?";
  if (step === 4) return "¿Cómo quieres configurar tu proyecto?";
  return "Cuéntame más de tu proyecto.";
}

function historyAnswer(state, step) {
  if (step === 1) return getCategory(state.categoryId)?.name ?? null;
  if (step === 2) return getProduct(state.productId)?.name ?? null;

  if (step === 3) {
    const product = getProduct(state.productId);
    if (!product) return null;
    const measure = validateMeasurements(product, state.widthCm, state.heightCm, state.quantity);
    if (!measure.valid) return null;
    const units = `unidad${measure.quantity === 1 ? "" : "es"}`;
    return product.unit === "ml"
      ? `${formatMeasure(measure.widthCm / 100, "ml")} × ${measure.quantity} ${units}`
      : `${measure.widthCm} × ${measure.heightCm} cm × ${measure.quantity} ${units}`;
  }

  if (step === 4) {
    const product = getProduct(state.productId);
    if (!product) return null;

    const parts = [];
    const glass = getGlass(state.glassId);
    const finish = getFinish(state.finishId);
    const zone = getZone(state.zoneId);

    if (glass && glass.id !== "NO_APLICA") parts.push(glass.name);
    if (finish && finish.id !== "SIN_ACABADO") parts.push(finish.name);

    const accessories = state.accessoryIds
      .map((id) => getAccessory(id)?.name)
      .filter(Boolean);
    if (accessories.length) parts.push(accessories.join(", "));
    if (zone) parts.push(zone.name);
    parts.push(state.install ? "Con instalación" : "Sin instalación");

    return parts.length > 1 ? parts.join(" · ") : null;
  }

  return null;
}

export function renderChatHistory(state) {
  const host = document.getElementById("chat-history");
  if (!host) return;

  const exchanges = [];

  for (let step = 1; step < state.step; step += 1) {
    const answer = historyAnswer(state, step);
    if (!answer) continue;

    exchanges.push(`
      <div class="chat-exchange">
        <div class="msg msg-bot">
          <span class="msg-avatar">${botAvatar()}</span>
          <div class="msg-bubble">${escapeHtml(historyQuestion(state, step))}</div>
        </div>
        <div class="msg msg-user">
          <span class="msg-avatar msg-avatar-user">${icon("user")}</span>
          <button
            type="button"
            class="msg-bubble msg-answer"
            data-step-link="${step}"
            aria-label="Cambiar respuesta: ${escapeHtml(answer)}"
          >
            <span>${escapeHtml(answer)}</span>
            <span class="msg-edit">Cambiar</span>
          </button>
        </div>
      </div>`);
  }

  host.innerHTML = exchanges.join("");
  host.hidden = exchanges.length === 0;
}

/* -------------------------------------------------------------------------- */
/* Paso 1: categorías                                                         */
/* -------------------------------------------------------------------------- */

export function renderCategories(state) {
  const grid = document.getElementById("category-grid");
  if (!grid) return;

  grid.innerHTML = getCategoriesWithCount()
    .map((category) => {
      const selected = state.categoryId === category.id;
      return `
        <button
          type="button"
          class="option-card category-card ${selected ? "is-selected" : ""}"
          data-category="${category.id}"
          aria-pressed="${selected}"
        >
          <span class="option-media">
            <img
              src="${productImage(category.image)}"
              alt=""
              width="800"
              height="600"
              decoding="async"
            />
          </span>
          <span class="option-body">
            <span class="option-head">
              <span class="option-icon">${icon(category.icon)}</span>
              <span class="option-title">${escapeHtml(category.name)}</span>
            </span>
            <span class="option-text">${escapeHtml(category.tagline)}</span>
            <span class="option-meta">${category.count} sistema${category.count === 1 ? "" : "s"}</span>
          </span>
        </button>`;
    })
    .join("");
}

/* -------------------------------------------------------------------------- */
/* Paso 2: productos                                                          */
/* -------------------------------------------------------------------------- */

export function renderProducts(state) {
  const grid = document.getElementById("product-grid");
  const title = document.getElementById("step-2-category");
  if (!grid) return;

  const category = getCategory(state.categoryId);
  if (title) title.textContent = category?.name ?? "Sistema";

  const products = getProductsByCategory(state.categoryId);
  if (!products.length) {
    grid.innerHTML = `<p class="empty-state">No hay sistemas cargados para esta línea.</p>`;
    return;
  }

  grid.innerHTML = products
    .map((product) => {
      const selected = state.productId === product.id;
      const from = product.price * product.minBillable;
      const chips = [
        `<span class="chip">${unitLabel(product.unit)}</span>`,
        `<span class="chip">Mín. ${formatMeasure(product.minBillable, product.unit)}</span>`,
      ];
      if (product.requiredGlass !== "NO_APLICA") {
        const glass = getGlass(product.requiredGlass);
        chips.push(`<span class="chip chip-accent">${escapeHtml(glass?.name ?? product.requiredGlass)}</span>`);
      }
      if (product.requiresVisit) {
        chips.push(`<span class="chip chip-warn">Visita técnica</span>`);
      }

      return `
        <button
          type="button"
          class="option-card product-card ${selected ? "is-selected" : ""}"
          data-product="${product.id}"
          aria-pressed="${selected}"
        >
          <span class="option-media">
            <img
              src="${productImage(product.image || product.id)}"
              alt=""
              width="800"
              height="600"
              loading="lazy"
              decoding="async"
            />
          </span>
          <span class="option-body">
            <span class="product-top">
              <span class="option-title">${escapeHtml(product.name)}</span>
              <span class="option-price">${formatCOPCompact(from)}<small> desde</small></span>
            </span>
            <span class="option-text">${escapeHtml(product.description)}</span>
            <span class="chip-row">${chips.join("")}</span>
          </span>
        </button>`;
    })
    .join("");
}

/* -------------------------------------------------------------------------- */
/* Paso 3: medidas                                                            */
/* -------------------------------------------------------------------------- */

export function syncMeasureFields(state) {
  const product = getProduct(state.productId);
  if (!product) return;

  const isLinear = product.unit === "ml";
  const widthLabel = document.getElementById("width-label");
  const widthInput = document.getElementById("input-width");
  const heightField = document.getElementById("height-field");
  const heightInput = document.getElementById("input-height");
  const unitBadge = document.getElementById("measure-unit");

  if (widthLabel) widthLabel.innerHTML = isLinear ? 'Largo <em>(cm)</em>' : 'Ancho <em>(cm)</em>';
  if (unitBadge) unitBadge.textContent = unitLabel(product.unit);
  if (heightField) heightField.hidden = isLinear;
  if (heightInput) heightInput.disabled = isLinear;
  if (widthInput) {
    widthInput.placeholder = isLinear ? "Ej. 300" : "Ej. 200";
    widthInput.max = String(isLinear ? APP_CONFIG.limits.lengthCm.max : APP_CONFIG.limits.widthCm.max);
    widthInput.min = String(isLinear ? APP_CONFIG.limits.lengthCm.min : APP_CONFIG.limits.widthCm.min);
  }
  if (heightInput) {
    heightInput.placeholder = "Ej. 180";
    heightInput.max = String(APP_CONFIG.limits.heightCm.max);
    heightInput.min = String(APP_CONFIG.limits.heightCm.min);
  }

  const lead = document.getElementById("measure-lead");
  if (lead) {
    lead.textContent = isLinear
      ? `Indica el largo total en centímetros. Este sistema se cobra por metro lineal y el mínimo facturable es ${formatMeasure(product.minBillable, "ml")}.`
      : `Indica ancho y alto en centímetros. El mínimo facturable es ${formatMeasure(product.minBillable, "m2")} por unidad.`;
  }
}

export function renderMeasureReadout(state) {
  const node = document.getElementById("measure-readout");
  const product = getProduct(state.productId);
  if (!node || !product) return;

  const result = validateMeasurements(product, state.widthCm, state.heightCm, state.quantity);

  if (!result.valid) {
    const firstError = Object.values(result.errors)[0];
    node.className = "measure-readout is-empty";
    node.innerHTML = firstError
      ? `${icon("info")}<span>${escapeHtml(firstError)}</span>`
      : `${icon("ruler")}<span>Completa las medidas para ver el área y el valor estimado.</span>`;
    return;
  }

  const raw = formatMeasure(result.rawMeasure, product.unit);
  const billable = formatMeasure(result.billableMeasure, product.unit);
  const total = formatMeasure(result.billableTotal, product.unit);
  const minimumApplied = result.rawMeasure < product.minBillable;

  node.className = "measure-readout";
  node.innerHTML = `
    <div class="readout-item">
      <span>Medida real por unidad</span>
      <strong>${raw}</strong>
    </div>
    <div class="readout-item">
      <span>Facturable por unidad</span>
      <strong>${billable}</strong>
    </div>
    <div class="readout-item">
      <span>Total facturable</span>
      <strong>${total}</strong>
    </div>
    ${minimumApplied ? `<p class="readout-note">${icon("info")} Se aplica el mínimo facturable del producto.</p>` : ""}
  `;
}

/* -------------------------------------------------------------------------- */
/* Paso 4: configuración                                                      */
/* -------------------------------------------------------------------------- */

export function renderGlassOptions(state) {
  const grid = document.getElementById("glass-grid");
  const block = document.getElementById("glass-block");
  const product = getProduct(state.productId);
  if (!grid || !product) return;

  const options = GLASSES.filter((glass) => product.allowedGlasses.includes(glass.id));
  const onlyNoGlass = options.length === 1 && options[0].id === "NO_APLICA";

  if (block) block.hidden = onlyNoGlass;
  if (onlyNoGlass) return;

  grid.innerHTML = options
    .map((glass) => {
      const selected = state.glassId === glass.id;
      const surcharge = glass.rate > 0 ? `+${formatPercent(glass.rate)}` : "Incluido";
      const required = product.requiredGlass === glass.id;
      return `
        <button
          type="button"
          class="option-card compact-card ${selected ? "is-selected" : ""}"
          data-glass="${glass.id}"
          aria-pressed="${selected}"
        >
          <span class="compact-top">
            <span class="option-title">${escapeHtml(glass.name)}</span>
            <span class="option-badge">${surcharge}</span>
          </span>
          <span class="option-text">${escapeHtml(glass.description)}</span>
          <span class="option-meta">${escapeHtml(glass.thickness)}${required ? " · Requerido" : ""}</span>
        </button>`;
    })
    .join("");
}

export function renderFinishOptions(state) {
  const grid = document.getElementById("finish-grid");
  const block = document.getElementById("finish-block");
  const product = getProduct(state.productId);
  if (!grid || !product) return;

  const options = FINISHES.filter((finish) => product.allowedFinishes.includes(finish.id));
  const onlyNone = options.length === 1 && options[0].id === "SIN_ACABADO";

  if (block) block.hidden = onlyNone;
  if (onlyNone) return;

  grid.innerHTML = options
    .map((finish) => {
      const selected = state.finishId === finish.id;
      const surcharge = finish.rate > 0 ? `+${formatPercent(finish.rate)}` : "Base";
      return `
        <button
          type="button"
          class="chip chip-option ${selected ? "is-selected" : ""}"
          data-finish="${finish.id}"
          aria-pressed="${selected}"
          title="${escapeHtml(finish.description)}"
        >
          <span class="chip-dot" style="--swatch: ${escapeHtml(swatchFor(finish.id))}"></span>
          ${escapeHtml(finish.name)}
          <small>${surcharge}</small>
        </button>`;
    })
    .join("");
}

export function renderAccessoryOptions(state) {
  const grid = document.getElementById("accessory-grid");
  const block = document.getElementById("accessory-block");
  const product = getProduct(state.productId);
  if (!grid || !product) return;

  const options = ACCESSORIES.filter((accessory) => product.allowedAccessories.includes(accessory.id));
  if (block) block.hidden = options.length === 0;

  grid.innerHTML = options
    .map((accessory) => {
      const selected = state.accessoryIds.includes(accessory.id);
      const priceLabel =
        accessory.multiplier === "unit"
          ? `${formatCOP(accessory.price)} / ${accessory.unitLabel}`
          : `${formatCOP(accessory.price)} / ${accessory.unitLabel}`;
      return `
        <button
          type="button"
          class="option-card compact-card accessory-card ${selected ? "is-selected" : ""}"
          data-accessory="${accessory.id}"
          aria-pressed="${selected}"
        >
          <span class="compact-top">
            <span class="option-title">${escapeHtml(accessory.name)}</span>
            <span class="option-check">${icon("check")}</span>
          </span>
          <span class="option-text">${escapeHtml(accessory.description)}</span>
          <span class="option-meta">${priceLabel}</span>
        </button>`;
    })
    .join("");
}

export function renderZoneOptions(selectedZoneId) {
  return ZONES.map((zone) => {
    const price = zone.requiresQuote ? "Se cotiza aparte" : zone.transport === 0 ? "Sin costo" : formatCOP(zone.transport);
    return `<option value="${zone.id}" ${selectedZoneId === zone.id ? "selected" : ""}>${escapeHtml(
      `${zone.name} · ${price}`,
    )}</option>`;
  }).join("");
}

const swatchMap = {
  BLANCO: "#f2f4f7",
  NEGRO: "#1b1f24",
  NATURAL: "#b9bfc7",
  MADERA: "#9a6b43",
  BRONCE: "#8a6944",
  INOX: "#aeb7bf",
  CROMO: "#d6dde4",
  SIN_ACABADO: "#e6eaf0",
};

function swatchFor(id) {
  return swatchMap[id] ?? "#dfe5ee";
}

/* -------------------------------------------------------------------------- */
/* Resumen lateral                                                            */
/* -------------------------------------------------------------------------- */

export function renderSummary(state, quote) {
  const body = document.getElementById("summary-body");
  const foot = document.getElementById("summary-foot");
  if (!body) return;

  const product = getProduct(state.productId);

  if (!product) {
    body.innerHTML = `
      <div class="summary-empty">
        ${icon("spark", "icon icon-lg")}
        <p>Tu cotización aparecerá aquí a medida que avanzas.</p>
        <small>Sin registros ni datos personales para empezar.</small>
      </div>`;
    if (foot) foot.textContent = "Precios en COP. El total final incluye IVA.";
    return;
  }

  const category = getCategory(product.categoryId);
  const measure = validateMeasurements(product, state.widthCm, state.heightCm, state.quantity);
  const glass = getGlass(state.glassId);
  const finish = getFinish(state.finishId);
  const zone = getZone(state.zoneId);
  const accessoryNames = state.accessoryIds.map((id) => getAccessory(id)?.name).filter(Boolean);

  const rows = [];
  if (measure.valid) {
    rows.push(["Medidas", product.unit === "ml"
      ? `${formatMeasure(measure.widthCm / 100, "ml")} × ${measure.quantity}`
      : `${measure.widthCm} × ${measure.heightCm} cm × ${measure.quantity}`]);
    rows.push(["Facturable", formatMeasure(measure.billableTotal, product.unit)]);
  }
  if (glass && glass.id !== "NO_APLICA") rows.push(["Vidrio", glass.name]);
  if (finish && finish.id !== "SIN_ACABADO") rows.push(["Acabado", finish.name]);
  if (accessoryNames.length) rows.push(["Accesorios", accessoryNames.join(", ")]);
  if (zone) rows.push(["Zona", zone.name]);
  if (state.productId) rows.push(["Instalación", state.install ? "Incluida" : "No incluida"]);

  const showTotal = Boolean(quote);

  body.innerHTML = `
    <div class="summary-product">
      <span class="summary-category">${escapeHtml(category?.name ?? "")}</span>
      <strong>${escapeHtml(product.name)}</strong>
      <span class="summary-price">${formatCOP(product.price)} <small>/ ${unitLabel(product.unit)}</small></span>
    </div>
    ${
      rows.length
        ? `<dl class="summary-list">${rows
            .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
            .join("")}</dl>`
        : `<p class="summary-hint">Ingresa las medidas y la configuración para calcular tu valor.</p>`
    }
    ${
      showTotal
        ? `
      <div class="summary-total" aria-live="polite">
        <span>Total estimado</span>
        <strong>${formatCOP(quote.amounts.total)}</strong>
        <small>IVA incluido · precios en COP</small>
      </div>
      ${
        state.step < 5
          ? `<button type="button" class="btn btn-primary btn-block" data-action="go-quote">Ver cotización completa ${icon("arrow")}</button>`
          : ""
      }`
        : `<p class="summary-hint">El valor aparece cuando completas medidas, vidrio, acabado y zona.</p>`
    }
  `;

  if (foot) {
    foot.textContent = quote
      ? `Incluye IVA (${formatPercent(APP_CONFIG.quote.taxRate)}) y transporte de la zona.`
      : "Precios en COP. El total final incluye IVA.";
  }
}

/* -------------------------------------------------------------------------- */
/* Paso 5: documento de cotización                                            */
/* -------------------------------------------------------------------------- */

export function renderQuoteDocument(quote, meta) {
  const node = document.getElementById("quote-document");
  if (!node) return;

  const { product, glass, finish, zone, measure, amounts } = quote;
  const customer = meta.customer ?? {};
  const rows = [];

  const addRow = (label, detail, amount) => {
    rows.push(`
      <tr>
        <td>
          <strong>${label}</strong>
          ${detail ? `<span class="doc-sub">${detail}</span>` : ""}
        </td>
        <td class="num">${formatCOP(amount)}</td>
      </tr>`);
  };

  const measureDetail =
    product.unit === "ml"
      ? `${measure.quantity} × ${formatMeasure(measure.billableMeasure, "ml")} × ${formatCOP(product.price)} / ml`
      : `${measure.quantity} × ${formatMeasure(measure.billableMeasure, "m2")} × ${formatCOP(product.price)} / m²`;

  addRow(escapeHtml(product.name), escapeHtml(`${product.system} · ${measureDetail}`), amounts.base);

  if (glass.id !== "NO_APLICA") {
    addRow(
      `Vidrio ${escapeHtml(glass.name)}`,
      glass.rate > 0 ? `Recargo ${formatPercent(glass.rate)} sobre el producto` : "Incluido en el precio base",
      amounts.glass,
    );
  }

  if (finish.id !== "SIN_ACABADO") {
    addRow(
      `Acabado ${escapeHtml(finish.name)}`,
      finish.rate > 0 ? `Recargo ${formatPercent(finish.rate)} sobre el producto` : "Incluido en el precio base",
      amounts.finish,
    );
  }

  for (const accessory of quote.accessories) {
    const detail =
      accessory.multiplier === "unit"
        ? `${accessory.factor} × ${formatCOP(accessory.price)}`
        : `${formatMeasure(accessory.factor, product.unit)} × ${formatCOP(accessory.price)}`;
    addRow(escapeHtml(accessory.name), escapeHtml(detail), accessory.amount);
  }

  addRow(
    "Instalación",
    quote.install ? `${formatPercent(quote.rates.install)} sobre producto y recargos` : "No incluida en esta cotización",
    amounts.installation,
  );

  const warnings = quote.warnings.length
    ? `<div class="doc-warnings">
        <h3>${icon("alert")} Puntos por revisar</h3>
        <ul>${quote.warnings.map((warning) => `<li>${escapeHtml(warning.message)}</li>`).join("")}</ul>
      </div>`
    : "";

  node.innerHTML = `
    <header class="doc-head">
      <div class="doc-brand">
        <img
          class="doc-lockup"
          src="${brandAsset("logo-lockup-navy.png")}"
          alt="Vidrios y Aluminios de Calidad SAS"
          width="984"
          height="304"
        />
      </div>
      <div class="doc-id">
        <span class="doc-kicker">Cotización</span>
        <strong>${escapeHtml(meta.number)}</strong>
        <small>${formatDate(meta.date)}</small>
      </div>
    </header>

    <div class="doc-meta">
      <div>
        <span>Cliente</span>
        <strong>${escapeHtml(customer.name || "Consumidor final")}</strong>
        <small>${escapeHtml([customer.phone, customer.email].filter(Boolean).join(" · ") || "Datos pendientes")}</small>
      </div>
      <div>
        <span>Validez</span>
        <strong>${quote.validityDays} días</strong>
        <small>Hasta ${formatDate(meta.validUntil)}</small>
      </div>
      <div>
        <span>Zona</span>
        <strong>${escapeHtml(zone.name)}</strong>
        <small>${escapeHtml(zone.note)}</small>
      </div>
    </div>

    <table class="doc-table">
      <thead>
        <tr><th>Descripción</th><th class="num">Valor</th></tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>

    <div class="doc-totals">
      <div><span>Subtotal</span><span>${formatCOP(amounts.subtotal)}</span></div>
      ${
        amounts.discount > 0
          ? `<div><span>Descuento</span><span>− ${formatCOP(amounts.discount)}</span></div>`
          : ""
      }
      <div><span>Transporte</span><span>${formatCOP(amounts.transport)}</span></div>
      <div><span>IVA (${formatPercent(quote.rates.tax)})</span><span>${formatCOP(amounts.tax)}</span></div>
      <div class="doc-grand"><span>Total</span><span>${formatCOP(amounts.total)}</span></div>
    </div>

    ${warnings}

    <div class="doc-terms">
      <h3>Condiciones</h3>
      <ul>
        <li>Precio ${quote.estimate ? "estimado" : "calculado"} en pesos colombianos (COP), con IVA incluido.</li>
        <li>Anticipo del ${formatPercent(quote.advanceRate)} para iniciar fabricación.</li>
        <li>Validez de ${quote.validityDays} días calendario a partir de la fecha de emisión.</li>
        <li>Medidas y condiciones sujetas a verificación técnica antes de fabricar.</li>
        ${APP_CONFIG.quote.deliveryText ? `<li>${escapeHtml(APP_CONFIG.quote.deliveryText)}</li>` : ""}
        ${APP_CONFIG.quote.warrantyText ? `<li>${escapeHtml(APP_CONFIG.quote.warrantyText)}</li>` : ""}
        ${
          APP_CONFIG.quote.demoMode
            ? "<li><strong>Valores de referencia:</strong> pueden cambiar al confirmar la lista de precios y las condiciones de tu proyecto.</li>"
            : ""
        }
        ${
          quote.requiresVisit
            ? "<li>Este sistema requiere visita técnica para confirmar el alcance del proyecto.</li>"
            : ""
        }
      </ul>
    </div>

    <footer class="doc-foot">
      <span>${escapeHtml(APP_CONFIG.brand.name)} · ${escapeHtml(APP_CONFIG.brand.city)}</span>
      <span>Lista de precios ${escapeHtml(quote.priceListVersion)}</span>
    </footer>
  `;
}
