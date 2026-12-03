/**
 * Construcción del mensaje y del enlace de WhatsApp.
 *
 * Fase 1: enlace wa.me gratuito. Si el número no está configurado, el prototipo
 * copia el mensaje para enviarlo manualmente.
 */

import { APP_CONFIG } from "./config.js";
import { formatCOP, describeMeasure } from "./pricing-engine.js";

export const isWhatsAppConfigured = () =>
  Boolean(APP_CONFIG.contact.whatsappNumber && APP_CONFIG.contact.whatsappNumber.replace(/\D/g, "").length >= 10);

export function buildQuoteMessage(quote, customer = {}, quoteNumber = "") {
  const name = customer.name?.trim();
  const intro = name
    ? `Hola, soy ${name}. Quiero validar esta cotización de ${APP_CONFIG.brand.name}.`
    : `Hola. Quiero validar esta cotización de ${APP_CONFIG.brand.name}.`;

  const accessories = quote.accessories.length
    ? quote.accessories.map((accessory) => accessory.name).join(", ")
    : "Sin accesorios";

  const lines = [
    intro,
    "",
    `Cotización: ${quoteNumber}`,
    `Producto: ${quote.product.name}`,
    `Medidas: ${describeMeasure(quote)}`,
    `Vidrio: ${quote.glass.name} · Acabado: ${quote.finish.name}`,
    `Accesorios: ${accessories}`,
    `Zona: ${quote.zone.name}`,
    `Total estimado: ${formatCOP(quote.amounts.total)} (IVA incluido)`,
    `Validez: ${quote.validityDays} días`,
  ];

  if (APP_CONFIG.quote.demoMode) {
    lines.push("Nota: valores de referencia, sujetos a confirmación.");
  }

  if (customer.notes?.trim()) {
    lines.push("", `Notas: ${customer.notes.trim()}`);
  }

  lines.push("", "Quedo atento para revisar medidas y agendar la visita técnica.");

  return lines.join("\n");
}

export function buildWhatsAppUrl(message) {
  const number = APP_CONFIG.contact.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Copia texto al portapapeles con respaldo para navegadores antiguos.
 */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // continúa con el respaldo
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch (error) {
    return false;
  }
}
