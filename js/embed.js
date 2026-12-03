/**
 * Modo incrustado (iframe).
 *
 * Cuando el cotizador se muestra dentro de la página de Webflow:
 *  - avisa a la página su altura real para que el iframe se ajuste solo
 *    (sin barras de desplazamiento internas),
 *  - avisa cuando terminó de cargar (la página usa esto para detectar fallos).
 *
 * Fuera de un iframe no hace nada. El mensaje solo lleva números/etiquetas,
 * nunca datos del cliente ni de la cotización.
 */

const isFramed = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // acceso bloqueado por origen distinto = estamos en un iframe
  }
})();

if (isFramed) {
  let lastHeight = 0;
  let frame = 0;

  const send = (type, extra = {}) => {
    try {
      window.parent.postMessage({ source: "vc-cotizador", type, ...extra }, "*");
    } catch {
      /* sin padre accesible: no pasa nada */
    }
  };

  const reportHeight = () => {
    frame = 0;
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (height && Math.abs(height - lastHeight) > 1) {
      lastHeight = height;
      send("resize", { height });
    }
  };

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(reportHeight);
  };

  if ("ResizeObserver" in window) {
    new ResizeObserver(schedule).observe(document.body);
  }
  window.addEventListener("load", () => {
    schedule();
    send("ready");
  });
  window.addEventListener("resize", schedule);
}
