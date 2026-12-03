#!/usr/bin/env python3
"""
Genera js/catalog.js y js/config.js a partir del Excel de configuración.

Uso (doble clic en "Actualizar catalogo.bat" o desde la terminal):

    python herramientas/actualizar_catalogo.py
    python herramientas/actualizar_catalogo.py --excel "otra/ruta/Plantilla.xlsx"
    python herramientas/actualizar_catalogo.py --forzar     # omite el bloqueo de precios sin confirmar

El Excel es la fuente de verdad. Los archivos js/catalog.js y js/config.js son
GENERADOS: no se editan a mano (se sobrescriben cada vez que se ejecuta esto).
Antes de sobrescribir, se guarda una copia en herramientas/respaldos/.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError:  # pragma: no cover
    print("Falta la librería openpyxl. Instálala con:  python -m pip install openpyxl")
    sys.exit(2)

RAIZ = Path(__file__).resolve().parent.parent
EXCEL_POR_DEFECTO = RAIZ / "datos" / "Plantilla Configuracion - Vidrios de Calidad.xlsx"
CATALOG_JS = RAIZ / "js" / "catalog.js"
CONFIG_JS = RAIZ / "js" / "config.js"
RESPALDOS = RAIZ / "herramientas" / "respaldos"

ICONOS_VALIDOS = {"window", "shower", "office", "railing", "facade", "mirror"}
UNIDADES_VALIDAS = {"m2", "ml"}

errores: list[str] = []
avisos: list[str] = []


# --------------------------------------------------------------------------- #
# Lectura del Excel                                                           #
# --------------------------------------------------------------------------- #

def si(valor) -> bool:
    return str(valor if valor is not None else "").strip().upper() in {"SI", "SÍ", "S", "TRUE", "1", "X", "VERDADERO"}


def texto(valor) -> str:
    return "" if valor is None else str(valor).strip()


def numero(valor, contexto: str, minimo=None, maximo=None, entero=False):
    if valor is None or str(valor).strip() == "":
        errores.append(f"{contexto}: falta el número.")
        return 0
    try:
        crudo = str(valor).strip().replace("%", "")
        n = float(crudo.replace(",", ".")) if isinstance(valor, str) else float(valor)
        if isinstance(valor, str) and "%" in str(valor):
            n = n / 100
    except ValueError:
        errores.append(f"{contexto}: «{valor}» no es un número.")
        return 0
    n = round(n, 6)
    if minimo is not None and n < minimo:
        errores.append(f"{contexto}: {n:g} es menor que el mínimo permitido ({minimo:g}).")
    if maximo is not None and n > maximo:
        errores.append(f"{contexto}: {n:g} es mayor que el máximo permitido ({maximo:g}).")
    return int(round(n)) if entero else (int(n) if n == int(n) else n)


def lista(valor) -> list[str]:
    return [p.strip() for p in re.split(r"[,;\n]", texto(valor)) if p.strip()]


def leer_hoja(libro, nombre: str, columnas: list[str]) -> list[dict]:
    if nombre not in libro.sheetnames:
        errores.append(f"Falta la hoja «{nombre}» en el Excel.")
        return []
    hoja = libro[nombre]
    filas = list(hoja.iter_rows(values_only=True))
    if not filas:
        errores.append(f"La hoja «{nombre}» está vacía.")
        return []
    encabezados = [texto(c).lower() for c in filas[0]]
    for col in columnas:
        if col not in encabezados:
            errores.append(f"La hoja «{nombre}» no tiene la columna «{col}». No cambies los títulos de la fila 1.")
    registros = []
    for numero_fila, fila in enumerate(filas[1:], start=2):
        if all(c is None or str(c).strip() == "" for c in fila):
            continue
        registro = {encabezados[i]: fila[i] for i in range(min(len(encabezados), len(fila)))}
        registro["_fila"] = numero_fila
        registros.append(registro)
    return registros


def solo_activos(registros: list[dict]) -> list[dict]:
    return [r for r in registros if si(r.get("activo"))]


def ids_unicos(registros: list[dict], hoja: str) -> None:
    vistos: set[str] = set()
    for r in registros:
        identificador = texto(r.get("id"))
        if not identificador:
            errores.append(f"{hoja} fila {r['_fila']}: falta el id.")
            continue
        if identificador in vistos:
            errores.append(f"{hoja} fila {r['_fila']}: el id «{identificador}» está repetido.")
        vistos.add(identificador)


# --------------------------------------------------------------------------- #
# Construcción de los datos                                                   #
# --------------------------------------------------------------------------- #

def construir(libro):
    # --- Parámetros ------------------------------------------------------- #
    filas_param = leer_hoja(libro, "Parametros", ["clave", "valor"])
    p = {texto(r["clave"]): r["valor"] for r in filas_param if texto(r.get("clave"))}

    def param(clave: str, requerido=True):
        valor = p.get(clave)
        if (valor is None or texto(valor) == "") and requerido:
            errores.append(f"Parametros: falta el valor de «{clave}».")
        return valor

    whatsapp = re.sub(r"\D", "", texto(param("contacto.whatsapp")))
    if len(whatsapp) < 10:
        errores.append("Parametros: «contacto.whatsapp» debe tener el código de país y el número, solo dígitos (ej. 573142063654).")

    config = {
        "brand": {
            "name": texto(param("marca.nombre")),
            "short": texto(param("marca.sigla")),
            "tagline": texto(param("marca.eslogan")),
            "city": texto(param("marca.ciudad")),
        },
        "contact": {
            "whatsappNumber": whatsapp,
            "whatsappDisplay": texto(param("contacto.whatsapp_visible")),
            "email": texto(param("contacto.correo")),
            "phone": texto(param("contacto.telefonos", requerido=False)),
        },
        "quote": {
            "prefix": texto(param("cotizacion.prefijo")),
            "validityDays": numero(param("cotizacion.vigencia_dias"), "Parametros · vigencia_dias", 1, 365, entero=True),
            "advanceRate": numero(param("cotizacion.anticipo"), "Parametros · anticipo", 0, 1),
            "taxRate": numero(param("cotizacion.iva"), "Parametros · iva", 0, 0.5),
            "maxDiscountRate": numero(param("cotizacion.descuento_maximo"), "Parametros · descuento_maximo", 0, 0.5),
            "roundTo": numero(param("cotizacion.redondeo"), "Parametros · redondeo", 1, 100000, entero=True),
            "priceListVersion": texto(param("cotizacion.version_lista")),
            "demoMode": si(param("cotizacion.modo_demo")),
            "warrantyText": texto(param("cotizacion.garantia", requerido=False)),
            "deliveryText": texto(param("cotizacion.entrega", requerido=False)),
        },
        "limits": {
            "widthCm": {
                "min": numero(param("limites.ancho_min_cm"), "Parametros · ancho_min_cm", 1, entero=True),
                "max": numero(param("limites.ancho_max_cm"), "Parametros · ancho_max_cm", 1, entero=True),
            },
            "heightCm": {
                "min": numero(param("limites.alto_min_cm"), "Parametros · alto_min_cm", 1, entero=True),
                "max": numero(param("limites.alto_max_cm"), "Parametros · alto_max_cm", 1, entero=True),
            },
            "lengthCm": {
                "min": numero(param("limites.largo_min_cm"), "Parametros · largo_min_cm", 1, entero=True),
                "max": numero(param("limites.largo_max_cm"), "Parametros · largo_max_cm", 1, entero=True),
            },
            "quantity": {
                "min": numero(param("limites.cantidad_min"), "Parametros · cantidad_min", 1, entero=True),
                "max": numero(param("limites.cantidad_max"), "Parametros · cantidad_max", 1, entero=True),
            },
        },
        "ui": {"currency": "COP", "locale": "es-CO"},
    }

    # --- Vidrios, acabados, accesorios, zonas ----------------------------- #
    vidrios_all = leer_hoja(libro, "Vidrios", ["id", "activo", "nombre", "recargo", "espesor", "descripcion"])
    acabados_all = leer_hoja(libro, "Acabados", ["id", "activo", "nombre", "recargo", "descripcion"])
    accesorios_all = leer_hoja(libro, "Accesorios", ["id", "activo", "nombre", "precio", "multiplicador", "unidad_etiqueta", "descripcion"])
    zonas_all = leer_hoja(libro, "Zonas", ["id", "activo", "nombre", "transporte", "cotizar_aparte", "nota"])
    for registros, nombre in ((vidrios_all, "Vidrios"), (acabados_all, "Acabados"), (accesorios_all, "Accesorios"), (zonas_all, "Zonas")):
        ids_unicos(registros, nombre)

    vidrios = [
        {
            "id": texto(r["id"]),
            "name": texto(r["nombre"]),
            "rate": numero(r["recargo"], f"Vidrios fila {r['_fila']} · recargo", 0, 3),
            "thickness": texto(r.get("espesor")),
            "description": texto(r.get("descripcion")),
        }
        for r in solo_activos(vidrios_all)
    ]
    acabados = [
        {
            "id": texto(r["id"]),
            "name": texto(r["nombre"]),
            "rate": numero(r["recargo"], f"Acabados fila {r['_fila']} · recargo", 0, 3),
            "description": texto(r.get("descripcion")),
        }
        for r in solo_activos(acabados_all)
    ]
    accesorios = []
    for r in solo_activos(accesorios_all):
        mult = texto(r.get("multiplicador")).lower()
        if mult not in {"unidad", "area", "área"}:
            errores.append(f"Accesorios fila {r['_fila']}: «multiplicador» debe ser «unidad» o «area».")
        accesorios.append(
            {
                "id": texto(r["id"]),
                "name": texto(r["nombre"]),
                "price": numero(r["precio"], f"Accesorios fila {r['_fila']} · precio", 0, entero=True),
                "multiplier": "unit" if mult == "unidad" else "area",
                "unitLabel": texto(r.get("unidad_etiqueta")),
                "description": texto(r.get("descripcion")),
            }
        )
    zonas = []
    for r in solo_activos(zonas_all):
        aparte = si(r.get("cotizar_aparte"))
        zonas.append(
            {
                "id": texto(r["id"]),
                "name": texto(r["nombre"]),
                "transport": None if aparte else numero(r.get("transporte"), f"Zonas fila {r['_fila']} · transporte", 0, entero=True),
                "requiresQuote": aparte,
                "note": texto(r.get("nota")),
            }
        )

    id_vidrios = {v["id"] for v in vidrios}
    id_acabados = {a["id"] for a in acabados}
    id_accesorios = {a["id"] for a in accesorios}
    if "NO_APLICA" not in id_vidrios:
        errores.append("Vidrios: debe existir y estar activo el id «NO_APLICA» (lo usan barandas y otros productos sin vidrio).")
    if not zonas:
        errores.append("Zonas: debe haber al menos una zona activa.")

    # --- Categorías y productos ------------------------------------------- #
    categorias_all = leer_hoja(libro, "Categorias", ["id", "activo", "nombre", "icono", "imagen", "eslogan", "descripcion", "slug_web"])
    productos_all = leer_hoja(
        libro,
        "Productos",
        [
            "id", "activo", "categoria", "sistema", "nombre", "unidad", "descripcion", "minimo_facturable",
            "precio_base", "tasa_instalacion", "max_en_linea", "requiere_visita", "vidrio_obligatorio",
            "vidrios_permitidos", "acabados_permitidos", "accesorios_permitidos", "imagen", "slug_web",
            "precio_confirmado",
        ],
    )
    ids_unicos(categorias_all, "Categorias")
    ids_unicos(productos_all, "Productos")

    categorias_activas = {texto(r["id"]): r for r in solo_activos(categorias_all)}
    productos = []
    sin_confirmar = []

    for r in solo_activos(productos_all):
        pid = texto(r["id"])
        ctx = f"Productos · {pid}"
        cat = texto(r.get("categoria"))
        if cat not in categorias_activas:
            errores.append(f"{ctx}: la categoría «{cat}» no existe o está inactiva en la hoja Categorias.")
        unidad = texto(r.get("unidad")).lower()
        if unidad not in UNIDADES_VALIDAS:
            errores.append(f"{ctx}: «unidad» debe ser m2 o ml.")

        permitidos_v = [v for v in lista(r.get("vidrios_permitidos"))]
        permitidos_a = [a for a in lista(r.get("acabados_permitidos"))]
        permitidos_c = [c for c in lista(r.get("accesorios_permitidos"))]

        # Referencias a elementos desactivados se omiten con aviso; las inexistentes son error.
        todos_v = {texto(x["id"]) for x in vidrios_all}
        todos_a = {texto(x["id"]) for x in acabados_all}
        todos_c = {texto(x["id"]) for x in accesorios_all}
        for ref, activos, todos, etiqueta in (
            (permitidos_v, id_vidrios, todos_v, "vidrio"),
            (permitidos_a, id_acabados, todos_a, "acabado"),
            (permitidos_c, id_accesorios, todos_c, "accesorio"),
        ):
            for item in list(ref):
                if item not in todos:
                    errores.append(f"{ctx}: el {etiqueta} «{item}» no existe en su hoja.")
                    ref.remove(item)
                elif item not in activos:
                    ref.remove(item)  # existe pero está desactivado: simplemente no se ofrece

        obligatorio = texto(r.get("vidrio_obligatorio")) or "NO_APLICA"
        if obligatorio != "NO_APLICA" and obligatorio not in permitidos_v:
            errores.append(f"{ctx}: el vidrio obligatorio «{obligatorio}» no está entre los vidrios permitidos (o está desactivado).")
        if not permitidos_v:
            errores.append(f"{ctx}: no quedó ningún vidrio permitido activo.")
        if not permitidos_a:
            errores.append(f"{ctx}: no quedó ningún acabado permitido activo.")

        confirmado = si(r.get("precio_confirmado"))
        if not confirmado:
            sin_confirmar.append(pid)

        productos.append(
            {
                "id": pid,
                "categoryId": cat,
                "system": texto(r.get("sistema")),
                "name": texto(r.get("nombre")),
                "unit": unidad,
                "description": texto(r.get("descripcion")),
                "minBillable": numero(r.get("minimo_facturable"), f"{ctx} · minimo_facturable", 0.01),
                "price": numero(r.get("precio_base"), f"{ctx} · precio_base", 1, entero=True),
                "installRate": numero(r.get("tasa_instalacion"), f"{ctx} · tasa_instalacion", 0, 1),
                "maxOnline": numero(r.get("max_en_linea"), f"{ctx} · max_en_linea", 0.01),
                "requiresVisit": si(r.get("requiere_visita")),
                "requiredGlass": obligatorio,
                "allowedGlasses": permitidos_v,
                "allowedFinishes": permitidos_a,
                "allowedAccessories": permitidos_c,
                "image": texto(r.get("imagen")),
                "webSlug": texto(r.get("slug_web")),
                "priceConfirmed": confirmado,
            }
        )

    categorias = []
    for cid, r in categorias_activas.items():
        n = sum(1 for prod in productos if prod["categoryId"] == cid)
        if n == 0:
            avisos.append(f"La categoría «{texto(r['nombre'])}» no tiene productos activos y no se mostrará.")
            continue
        icono = texto(r.get("icono"))
        if icono not in ICONOS_VALIDOS:
            errores.append(f"Categorias · {cid}: «icono» debe ser uno de {', '.join(sorted(ICONOS_VALIDOS))}.")
        categorias.append(
            {
                "id": cid,
                "name": texto(r["nombre"]),
                "icon": icono,
                "image": texto(r.get("imagen")),
                "tagline": texto(r.get("eslogan")),
                "description": texto(r.get("descripcion")),
                "webSlug": texto(r.get("slug_web")),
            }
        )

    # Enlaces del sitio web: cada slug debe ser único (si no, los botones "Cotizar" se cruzan).
    slugs = [x["webSlug"] for x in productos + categorias if x["webSlug"]]
    for s in {s for s in slugs if slugs.count(s) > 1}:
        errores.append(f"El slug_web «{s}» está repetido; cada producto o categoría debe tener uno distinto.")

    # Imágenes: avisar si falta el archivo.
    for item in productos + categorias:
        if item["image"] and not (RAIZ / "assets" / "img" / "products" / f"{item['image']}.webp").exists():
            avisos.append(f"No se encontró la imagen assets/img/products/{item['image']}.webp ({item.get('id')}).")

    # Bloqueo de seguridad: no se puede salir a producción con precios sin confirmar.
    if sin_confirmar and not config["quote"]["demoMode"]:
        errores.append(
            "Hay productos con precio_confirmado distinto de SI mientras cotizacion.modo_demo = NO. "
            f"Confirma estos precios o deja modo_demo = SI: {', '.join(sin_confirmar)}."
        )
    if config["quote"]["demoMode"]:
        avisos.append("MODO DEMO activo: la cotización muestra «valores de referencia». Cuando el cliente confirme precios, pon cotizacion.modo_demo = NO.")

    return config, categorias, productos, vidrios, acabados, accesorios, zonas, sin_confirmar


# --------------------------------------------------------------------------- #
# Escritura de los archivos JS                                                #
# --------------------------------------------------------------------------- #

def js(valor) -> str:
    return json.dumps(valor, ensure_ascii=False, indent=2)


ENCABEZADO = """/**
 * ARCHIVO GENERADO AUTOMÁTICAMENTE — NO EDITAR A MANO.
 *
 * Fuente: datos/Plantilla Configuracion - Vidrios de Calidad.xlsx
 * Generado: {fecha}
 * Para cambiar precios, productos o textos: edita el Excel y ejecuta
 * «Actualizar catalogo.bat». Cualquier cambio hecho aquí se perderá.
 */
"""


def escribir_config(config) -> str:
    cuerpo = ENCABEZADO.format(fecha=datetime.now().strftime("%Y-%m-%d %H:%M")) + (
        "\nexport const APP_CONFIG = "
        + js(config)
        + ";\n\nexport const STEP_LABELS = "
        + js(["Proyecto", "Sistema", "Medidas", "Configuración", "Cotización"])
        + ";\n"
    )
    return cuerpo


GETTERS = """
const productById = new Map(PRODUCTS.map((product) => [product.id, product]));
const categoryById = new Map(CATEGORIES.map((category) => [category.id, category]));
const glassById = new Map(GLASSES.map((glass) => [glass.id, glass]));
const finishById = new Map(FINISHES.map((finish) => [finish.id, finish]));
const accessoryById = new Map(ACCESSORIES.map((accessory) => [accessory.id, accessory]));
const zoneById = new Map(ZONES.map((zone) => [zone.id, zone]));

export const getProduct = (id) => productById.get(id) ?? null;
export const getCategory = (id) => categoryById.get(id) ?? null;
export const getGlass = (id) => glassById.get(id) ?? null;
export const getFinish = (id) => finishById.get(id) ?? null;
export const getAccessory = (id) => accessoryById.get(id) ?? null;
export const getZone = (id) => zoneById.get(id) ?? null;

export const getProductsByCategory = (categoryId) =>
  PRODUCTS.filter((product) => product.categoryId === categoryId);

export const getCategoriesWithCount = () =>
  CATEGORIES.map((category) => ({
    ...category,
    count: PRODUCTS.filter((product) => product.categoryId === category.id).length,
  }));

export const unitLabel = (unit) => (unit === "ml" ? "ml" : "m²");

/**
 * Enlaces desde el sitio web: ?producto=<slug o id>. El slug es el mismo que usa
 * la página en la colección de productos (ej. "sistema-8025-corredizo").
 */
const normalizeRef = (ref) => String(ref ?? "").trim().toLowerCase();

export const findProductByRef = (ref) => {
  const key = normalizeRef(ref);
  if (!key) return null;
  return (
    PRODUCTS.find((product) => product.id.toLowerCase() === key || (product.webSlug && product.webSlug === key)) ??
    null
  );
};

export const findCategoryByRef = (ref) => {
  const key = normalizeRef(ref);
  if (!key) return null;
  return (
    CATEGORIES.find((category) => category.id.toLowerCase() === key || (category.webSlug && category.webSlug === key)) ??
    null
  );
};
"""


def escribir_catalogo(categorias, productos, vidrios, acabados, accesorios, zonas) -> str:
    return (
        ENCABEZADO.format(fecha=datetime.now().strftime("%Y-%m-%d %H:%M"))
        + "\nexport const CATEGORIES = " + js(categorias) + ";\n"
        + "\nexport const PRODUCTS = " + js(productos) + ";\n"
        + "\nexport const GLASSES = " + js(vidrios) + ";\n"
        + "\nexport const FINISHES = " + js(acabados) + ";\n"
        + "\nexport const ACCESSORIES = " + js(accesorios) + ";\n"
        + "\nexport const ZONES = " + js(zonas) + ";\n"
        + GETTERS
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Genera catalog.js y config.js desde el Excel de configuración.")
    parser.add_argument("--excel", type=Path, default=EXCEL_POR_DEFECTO, help="Ruta del Excel de configuración.")
    parser.add_argument("--forzar", action="store_true", help="Genera aunque haya precios sin confirmar fuera de modo demo.")
    args = parser.parse_args()

    if not args.excel.exists():
        print(f"No se encontró el Excel: {args.excel}")
        return 1

    libro = load_workbook(args.excel, data_only=True)
    config, categorias, productos, vidrios, acabados, accesorios, zonas, sin_confirmar = construir(libro)

    if args.forzar:
        errores[:] = [e for e in errores if "precio_confirmado" not in e]

    for aviso in avisos:
        print(f"  Aviso: {aviso}")

    if errores:
        print("\nNo se generó nada. Corrige esto en el Excel y vuelve a ejecutar:\n")
        for e in errores:
            print(f"  ✗ {e}")
        return 1

    RESPALDOS.mkdir(parents=True, exist_ok=True)
    sello = datetime.now().strftime("%Y%m%d_%H%M%S")
    for destino in (CATALOG_JS, CONFIG_JS):
        if destino.exists():
            shutil.copy2(destino, RESPALDOS / f"{destino.stem}_{sello}.js")

    CATALOG_JS.write_text(escribir_catalogo(categorias, productos, vidrios, acabados, accesorios, zonas), encoding="utf-8")
    CONFIG_JS.write_text(escribir_config(config), encoding="utf-8")

    print("\nListo. Archivos generados:")
    print(f"  js/catalog.js  · {len(categorias)} categorías, {len(productos)} productos, {len(vidrios)} vidrios, "
          f"{len(acabados)} acabados, {len(accesorios)} accesorios, {len(zonas)} zonas")
    print(f"  js/config.js   · lista de precios {config['quote']['priceListVersion']}")
    if sin_confirmar:
        print(f"  Precios aún sin confirmar: {len(sin_confirmar)} de {len(productos)} productos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
