/**
 * Motor de precios determinista.
 *
 * Regla de oro: la IA nunca calcula. Toda cotización sale de esta función pura.
 * El resultado es reproducible y auditable contra la hoja "Calculadora" de la
 * plantilla de configuración.
 */

import { APP_CONFIG } from "./config.js";
import {
  getProduct,
  getCategory,
  getGlass,
  getFinish,
  getAccessory,
  getZone,
} from "./catalog.js";

const money = (value) => Math.round(Number(value) || 0);

export const formatCOP = (value) =>
  new Intl.NumberFormat(APP_CONFIG.ui.locale, {
    style: "currency",
    currency: APP_CONFIG.ui.currency,
    maximumFractionDigits: 0,
  }).format(money(value));

export const formatCOPCompact = (value) =>
  new Intl.NumberFormat(APP_CONFIG.ui.locale, {
    style: "currency",
    currency: APP_CONFIG.ui.currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(money(value));

export const formatPercent = (rate) =>
  `${new Intl.NumberFormat(APP_CONFIG.ui.locale, { maximumFractionDigits: 1 }).format(
    (Number(rate) || 0) * 100,
  )} %`;

export const formatMeasure = (value, unit, digits = 2) => {
  const number = Number(value) || 0;
  const formatted = new Intl.NumberFormat(APP_CONFIG.ui.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(number);
  return `${formatted} ${unit === "ml" ? "m" : "m²"}`;
};

export const roundTo = (value, step) => {
  const base = Number(step) || 1;
  return Math.round((Number(value) || 0) / base) * base;
};

/**
 * Valida las medidas y devuelve el área o longitud calculada.
 *
 * @param {object|null} product
 * @param {number|string} widthCm
 * @param {number|string} heightCm
 * @param {number|string} quantity
 */
export function validateMeasurements(product, widthCm, heightCm, quantity) {
  const errors = {};
  const limits = APP_CONFIG.limits;

  if (!product) {
    errors.product = "Selecciona un producto para continuar.";
    return { valid: false, errors };
  }

  const width = Number(String(widthCm).replace(",", "."));
  const height = Number(String(heightCm).replace(",", "."));
  const qty = Math.trunc(Number(quantity));

  const widthLimits = product.unit === "ml" ? limits.lengthCm : limits.widthCm;

  if (!Number.isFinite(width) || width <= 0) {
    errors.width = "Ingresa una medida válida.";
  } else if (width < widthLimits.min) {
    errors.width = `La medida mínima es ${widthLimits.min} cm.`;
  } else if (width > widthLimits.max) {
    errors.width = `La medida máxima es ${widthLimits.max} cm.`;
  }

  if (product.unit === "m2") {
    if (!Number.isFinite(height) || height <= 0) {
      errors.height = "Ingresa una medida válida.";
    } else if (height < limits.heightCm.min) {
      errors.height = `La medida mínima es ${limits.heightCm.min} cm.`;
    } else if (height > limits.heightCm.max) {
      errors.height = `La medida máxima es ${limits.heightCm.max} cm.`;
    }
  }

  if (!Number.isFinite(qty)) {
    errors.quantity = "Indica una cantidad.";
  } else if (qty < limits.quantity.min) {
    errors.quantity = `La cantidad mínima es ${limits.quantity.min}.`;
  } else if (qty > limits.quantity.max) {
    errors.quantity = `La cantidad máxima es ${limits.quantity.max}.`;
  }

  const valid = Object.keys(errors).length === 0;

  const rawMeasure = valid
    ? product.unit === "ml"
      ? width / 100
      : (width * height) / 10000
    : 0;

  const billableMeasure = valid ? Math.max(rawMeasure, product.minBillable) : 0;

  return {
    valid,
    errors,
    widthCm: Number.isFinite(width) ? width : 0,
    heightCm: Number.isFinite(height) ? height : 0,
    quantity: Number.isFinite(qty) ? qty : 0,
    rawMeasure,
    billableMeasure,
    totalMeasure: valid ? rawMeasure * qty : 0,
    billableTotal: valid ? billableMeasure * qty : 0,
    unit: product.unit,
  };
}

/**
 * Calcula una cotización completa.
 *
 * @param {{
 *   productId: string,
 *   widthCm: number,
 *   heightCm: number,
 *   quantity: number,
 *   glassId: string,
 *   finishId: string,
 *   accessories?: Array<string|{id:string, qty?:number}>,
 *   install?: boolean,
 *   zoneId: string,
 *   discountRate?: number,
 * }} input
 */
export function computeQuote(input) {
  const product = getProduct(input.productId);
  if (!product) {
    throw new Error(`Producto no encontrado: ${input.productId}`);
  }

  const category = getCategory(product.categoryId);
  const glass = getGlass(input.glassId) ?? getGlass("CLARO");
  const finish = getFinish(input.finishId) ?? getFinish("BLANCO");
  const zone = getZone(input.zoneId) ?? getZone("ZONA 1");

  const measure = validateMeasurements(product, input.widthCm, input.heightCm, input.quantity);
  if (!measure.valid) {
    throw new Error("Las medidas no son válidas.");
  }

  const warnings = [];

  // El vidrio seleccionado debe estar permitido para el producto.
  if (!product.allowedGlasses.includes(glass.id)) {
    warnings.push({
      code: "glass-not-allowed",
      level: "warning",
      message: `El vidrio ${glass.name} no está disponible para este producto.`,
    });
  }

  if (product.requiredGlass !== "NO_APLICA" && glass.id !== product.requiredGlass) {
    const required = getGlass(product.requiredGlass);
    warnings.push({
      code: "glass-required",
      level: "info",
      message: `Por seguridad se recomienda vidrio ${required?.name ?? product.requiredGlass} para este producto.`,
    });
  }

  if (!product.allowedFinishes.includes(finish.id)) {
    warnings.push({
      code: "finish-not-allowed",
      level: "warning",
      message: `El acabado ${finish.name} no está disponible para este producto.`,
    });
  }

  if (measure.rawMeasure < product.minBillable) {
    warnings.push({
      code: "minimum-billable",
      level: "info",
      message: `Se factura el mínimo de ${formatMeasure(product.minBillable, product.unit)} por unidad.`,
    });
  }

  if (measure.totalMeasure > product.maxOnline) {
    warnings.push({
      code: "max-online",
      level: "estimate",
      message: `El proyecto supera el máximo de ${formatMeasure(
        product.maxOnline,
        product.unit,
      )} para cotizar en línea. El valor es una estimación y requiere revisión.`,
    });
  }

  if (product.requiresVisit) {
    warnings.push({
      code: "requires-visit",
      level: "estimate",
      message: "Este sistema requiere visita técnica para confirmar medidas y condiciones.",
    });
  }

  if (zone.requiresQuote) {
    warnings.push({
      code: "transport-quote",
      level: "estimate",
      message: `La zona "${zone.name}" requiere cotización de transporte aparte.`,
    });
  }

  if (input.discountRate && input.discountRate > APP_CONFIG.quote.maxDiscountRate) {
    warnings.push({
      code: "discount-capped",
      level: "info",
      message: `El descuento máximo permitido es ${formatPercent(APP_CONFIG.quote.maxDiscountRate)}.`,
    });
  }

  // Accesorios: se normalizan y se filtran por los permitidos del producto.
  const requestedAccessories = (input.accessories ?? []).map((item) =>
    typeof item === "string" ? { id: item, qty: 1 } : { id: item.id, qty: Math.max(1, item.qty ?? 1) },
  );

  const accessoryDetails = [];
  for (const requested of requestedAccessories) {
    const accessory = getAccessory(requested.id);
    if (!accessory) continue;
    if (!product.allowedAccessories.includes(accessory.id)) {
      warnings.push({
        code: "accessory-not-allowed",
        level: "warning",
        message: `El accesorio ${accessory.name} no está disponible para este producto.`,
      });
      continue;
    }

    const factor =
      accessory.multiplier === "unit"
        ? requested.qty * measure.quantity
        : requested.qty * measure.billableMeasure * measure.quantity;

    accessoryDetails.push({
      ...accessory,
      qty: requested.qty,
      factor,
      amount: money(accessory.price * factor),
    });
  }

  const base = money(measure.billableMeasure * product.price * measure.quantity);
  const glassAmount = money(base * glass.rate);
  const finishAmount = money(base * finish.rate);
  const accessoriesAmount = accessoryDetails.reduce((total, item) => total + item.amount, 0);
  const installation = input.install
    ? money((base + glassAmount + finishAmount) * product.installRate)
    : 0;

  const subtotal = base + glassAmount + finishAmount + accessoriesAmount + installation;

  const requestedDiscount = Math.min(
    Math.max(Number(input.discountRate) || 0, 0),
    APP_CONFIG.quote.maxDiscountRate,
  );
  const discount = money(subtotal * requestedDiscount);
  const transport = zone.requiresQuote ? 0 : money(zone.transport);
  const taxable = subtotal - discount + transport;
  const tax = money(taxable * APP_CONFIG.quote.taxRate);
  const totalRaw = taxable + tax;
  const total = roundTo(totalRaw, APP_CONFIG.quote.roundTo);

  const requiresVisit = product.requiresVisit;
  const estimate = warnings.some((warning) => warning.level === "estimate");

  return {
    product,
    category,
    glass,
    finish,
    zone,
    install: Boolean(input.install),
    measure,
    accessories: accessoryDetails,
    amounts: {
      base,
      glass: glassAmount,
      finish: finishAmount,
      accessories: accessoriesAmount,
      installation,
      subtotal,
      discount,
      transport,
      tax,
      totalRaw,
      total,
      rounding: total - totalRaw,
    },
    rates: {
      tax: APP_CONFIG.quote.taxRate,
      install: product.installRate,
      glass: glass.rate,
      finish: finish.rate,
      discount: requestedDiscount,
    },
    warnings,
    requiresVisit,
    estimate,
    validityDays: APP_CONFIG.quote.validityDays,
    advanceRate: APP_CONFIG.quote.advanceRate,
    priceListVersion: APP_CONFIG.quote.priceListVersion,
  };
}

/**
 * Resumen legible de medidas, usado en el resumen lateral y en el PDF.
 */
export function describeMeasure(quote) {
  const { measure, product } = quote;
  if (product.unit === "ml") {
    return `${formatMeasure(measure.widthCm / 100, "ml")} de largo × ${measure.quantity} unidad(es)`;
  }
  return `${measure.widthCm} × ${measure.heightCm} cm × ${measure.quantity} unidad(es)`;
}
