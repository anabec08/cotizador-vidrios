# Cotizador web · Vidrios y Aluminios de Calidad SAS

Prototipo funcional del cotizador conversacional para Vidrios y Aluminios de Calidad SAS. Guía al usuario con preguntas y opciones, calcula el valor del proyecto con el motor determinista, genera un documento listo para PDF y prepara el mensaje de WhatsApp para un asesor.

> **Estado:** fase 2. El catálogo está alineado con la página web y se genera desde un Excel. Los precios siguen siendo SIMULADOS (modo demostración) hasta que el cliente apruebe la lista real; mira la sección 4.

---

## 1. Qué incluye esta fase

- Ventana de chat animada con 5 preguntas guiadas: proyecto → sistema → medidas → configuración → cotización.
- Historial de respuestas en burbujas, con opción de volver a cambiar cualquier respuesta anterior.
- Catálogo alineado con la página web: 20 sistemas en 7 líneas (ventanería, ventanería termoacústica con paneles de 60 / 70 / 80 %, baños, oficinas, barandas, fachadas y espejos).
- Motor de precios determinista: medidas × precio, vidrio, acabado, accesorios, instalación, transporte, IVA y redondeo.
- Resumen lateral en vivo y documento de cotización con numeración, validez y condiciones.
- Descarga del documento como PDF desde el diálogo de impresión.
- Envío del resumen al WhatsApp de la empresa (573142063654). Si el número no está configurado, copia el mensaje al portapapeles.
- Enlaces desde el sitio web que abren el cotizador con el producto o el nivel ya elegido (sección 10).
- Modo incrustado: dentro de la página «Cotizar» del sitio se ve igual que el chatbot, sin cabecera ni pie propios, con altura automática (sección 10).
- Excel de configuración + generador: los precios y textos se cambian sin tocar código (sección 4).
- Persistencia de la cotización en `sessionStorage` durante la sesión del navegador.
- Identidad de marca real: logo, símbolo, favicon y paleta oficial (Negro Carbón, Azul Cian, Azul Corporativo, Azul Real y Azul Hielo).
- Foto representativa por producto (20 imágenes WebP 800×600, recorte 4:3) en las tarjetas de categoría y de sistema.
- Diseño responsivo, estilos de impresión y accesibilidad (Lighthouse 100 en accesibilidad).
- Sin backend, sin base de datos y sin costo de operación.

Fuera de esta fase: chat libre con IA, pagos en línea, firma digital y envío de archivos adjuntos por la API de WhatsApp. La conversación es visual, pero siempre guiada por opciones.

---

## 2. Estructura

```text
03 - Cotizador Web/
├─ index.html             Redirige a html/ conservando ?producto=…&nivel=…
├─ Iniciar cotizador.bat  Abre el cotizador en tu computador
├─ Actualizar catalogo.bat  Lee el Excel y regenera catalog.js y config.js
├─ datos/
│  └─ Plantilla Configuracion - Vidrios de Calidad.xlsx   FUENTE DE VERDAD
├─ herramientas/
│  ├─ actualizar_catalogo.py   Validador y generador
│  └─ respaldos/               Copias de catalog.js / config.js anteriores
├─ html/
│  └─ index.html          Estructura de los 5 pasos
├─ css/
│  ├─ base.css            Variables, tipografía y reinicio
│  ├─ layout.css          Cabecera, paneles, resumen y navegación
│  ├─ components.css      Botones, tarjetas, formularios y documento
│  ├─ chat.css            Ventana conversacional, burbujas y animaciones
│  ├─ responsive.css      Ajustes para tablet y móvil
│  ├─ embed.css           Ajustes cuando va dentro de la página del sitio (iframe)
│  └─ print.css           Documento limpio para PDF (A4)
├─ js/
│  ├─ config.js           (GENERADO) Marca, contacto, reglas globales y límites
│  ├─ catalog.js          (GENERADO) Productos, vidrios, acabados, accesorios y zonas
│  ├─ pricing-engine.js   Cálculo determinista, validaciones y advertencias
│  ├─ ui.js               Render del chat, historial, resumen y documento
│  ├─ whatsapp.js         Mensaje, enlace y copia al portapapeles
│  ├─ embed.js            Avisa a la página del sitio su altura real (iframe)
│  └─ app.js              Estado, navegación, persistencia y eventos
├─ assets/
│  └─ img/
│     ├─ brand/           Logo, símbolo, favicon y hojas de revisión
│     └─ products/        20 fotos WebP 800×600
└─ README.md
```

No hay dependencias ni proceso de compilación. El navegador carga los módulos ES directamente.

---

## 3. Cómo ejecutarlo

Los módulos ES no funcionan al abrir `index.html` con doble clic (`file://`). Hace falta un servidor local.

**Forma fácil:** hacer doble clic en `Iniciar cotizador.bat`. El archivo detecta si el servidor ya está activo, corrige el puerto si otro servidor lo está usando y abre <http://127.0.0.1:8123/html/>.

**Forma manual:**

```bash
cd "03 - Cotizador Web"
python -m http.server 8123
```

Abrir: <http://127.0.0.1:8123/html/>

> Si la página da **404**, el servidor está corriendo desde otra carpeta. Detén ese proceso (`taskkill /PID <pid> /F`) y vuelve a iniciarlo desde `03 - Cotizador Web`, o usa el `.bat`.

También sirve cualquier servidor estático:

```bash
npx serve .
```

Para publicarlo, subir el contenido de `03 - Cotizador Web/` a un hosting estático (Netlify, Vercel, Cloudflare Pages o el hosting del dominio del cliente).

---

## 4. Configuración

### 4.1 Una sola fuente de datos: el Excel

Todo lo que cambia (precios, productos, vidrios, acabados, accesorios, zonas, textos de contacto, garantía, tiempos de entrega, WhatsApp) vive en:

`datos/Plantilla Configuracion - Vidrios de Calidad.xlsx`

`js/catalog.js` y `js/config.js` ahora son **archivos generados**: no se editan a mano.

Flujo para actualizar:

1. Edita el Excel (hoja `LEEME` explica cada columna) y ciérralo.
2. Doble clic en `Actualizar catalogo.bat`. Valida todo (ids repetidos, vidrios que no existen, precios en cero, WhatsApp inválido…) y genera los dos archivos. Si algo está mal, dice la hoja y la fila y no cambia nada.
3. Prueba con `Iniciar cotizador.bat`.
4. Sube la carpeta al hosting. La versión anterior queda en `herramientas/respaldos/`.

Requiere Python (el mismo que ya usa `Iniciar cotizador.bat`); el `.bat` instala `openpyxl` la primera vez.

### 4.2 Modo demostración y precios confirmados

- `cotizacion.modo_demo = SI` (hoja `Parametros`): el cotizador muestra «valores de referencia» en la pantalla, la cotización y el mensaje de WhatsApp.
- Columna `precio_confirmado` (hoja `Productos`): marca `SI` cuando el cliente apruebe el precio de ese producto.
- Seguro anti-error: si `modo_demo = NO` y queda algún producto sin confirmar, el generador **se niega a generar**. Así no sale a producción un precio simulado por descuido.

Cuando lleguen los precios reales: reemplaza `precio_base`, `tasa_instalacion` y `minimo_facturable` (hoja `Productos`); recargos (hojas `Vidrios` y `Acabados`); precios (`Accesorios`); transporte (`Zonas`); confirma `vigencia_dias` y `anticipo`; cambia `version_lista`; marca `precio_confirmado = SI` y `modo_demo = NO`.

### 4.2.1 Fotos de producto

Cada producto usa `assets/img/products/<imagen>.webp`, donde `<imagen>` es el valor de la columna `imagen` del Excel. Aún no existe una foto real de la ventana termoacústica batiente ni de la Zinu: `ter-bat` y `ter-zin` son fotos de referencia de sistemas parecidos. Cuando tengas las propias, reemplaza esos dos `.webp` (800×600) con el mismo nombre y vuelve a subir la carpeta; no hace falta tocar el Excel.

### 4.3 Reglas globales

Se editan en la hoja `Parametros` del Excel: IVA, vigencia, anticipo, descuento máximo, redondeo, límites de medidas y cantidades. La garantía (1 año) y el tiempo de entrega (~8 días hábiles) son datos reales tomados de los textos del sitio y salen en las condiciones de la cotización.

### 4.4 Identidad de marca

Los archivos de marca están en `assets/img/brand/`:

| Archivo | Uso |
|---|---|
| `assistant-avatar.webp` | Avatar circular del asesor virtual en la ventana de chat |
| `symbol-navy.png` | Símbolo para el encabezado sobre fondo claro |
| `symbol-white.png` | Símbolo sobre fondo oscuro |
| `logo-lockup-navy.png` | Lockup completo en el encabezado del PDF |
| `logo-lockup-white.png` | Lockup para piezas sobre Negro Carbón |
| `logo-lockup-blue.png` | Variante en Azul Real |
| `favicon.ico`, `icon-192.png`, `icon-512.png` | Pestaña del navegador y app instalada |

Paleta oficial aplicada en `css/base.css`:

| Color | Hex | Uso |
|---|---|---|
| Negro Carbón | `#17191D` | Texto principal y encabezados |
| Gris Grafito | `#30343A` | Texto secundario y bordes fuertes |
| Azul Cian | `#18A8E0` | Acentos, selección y foco |
| Azul Corporativo | `#0876D1` | Rellenos y botones |
| Azul Real | `#1556A8` | Enlaces y texto sobre blanco (AA) |
| Azul Hielo | `#DDF5FC` | Fondos suaves |
| Blanco | `#FFFFFF` | Superficies |

---

## 5. Cómo se calcula

El motor (`js/pricing-engine.js`) es la única fuente de verdad. La IA no calcula precios.

1. **Medida facturable:** área (`ancho × alto / 10.000`) o longitud (`largo / 100`). Si queda por debajo del mínimo del producto, se usa el mínimo.
2. **Base:** medida facturable × precio × cantidad.
3. **Vidrio:** base × recargo del vidrio.
4. **Acabado:** base × recargo del acabado.
5. **Accesorios:** por unidad (precio × cantidad) o por área (precio × medida facturable × cantidad).
6. **Instalación:** porcentaje sobre base + vidrio + acabado.
7. **Subtotal:** suma de los anteriores.
8. **Descuento:** se limita al máximo permitido.
9. **Transporte:** según la zona. Zona 4 se cotiza aparte y se advierte en el documento.
10. **IVA:** 19 % sobre subtotal − descuento + transporte.
11. **Total:** redondeado a miles de COP.

Además del valor, el motor devuelve advertencias: vidrio recomendado, mínimos, máximo para cotizar en línea, visita técnica, transporte por cotizar y descuento limitado.

---

## 6. PDF e impresión

El botón **Descargar PDF** abre el diálogo de impresión del navegador. Hay que elegir «Guardar como PDF».

`css/print.css` oculta todo lo que no es el documento y compacta la hoja A4. Se validó que la cotización, incluidas advertencias y datos del cliente, cabe en una sola página.

El documento incluye:

- Lockup de marca oficial (Versión navy sobre blanco).
- Número de cotización y fecha.
- Datos del cliente.
- Validez y zona.
- Detalle de producto, vidrio, acabado, accesorios e instalación.
- Subtotal, descuento, transporte, IVA y total.
- Advertencias y condiciones.

---

## 7. WhatsApp

`js/whatsapp.js` arma un mensaje con producto, medidas, configuración, total y número de cotización, y abre `https://wa.me/573142063654?text=…` en una pestaña nueva. El número se cambia en `contacto.whatsapp` (hoja `Parametros`).

El PDF no se adjunta automáticamente: el cliente lo descarga y lo comparte en el chat. La API de WhatsApp no permite adjuntar archivos desde un enlace `wa.me`.

---

## 8. Privacidad y persistencia

- No hay backend ni envío de datos a servidores propios.
- El estado se guarda en `sessionStorage` y se borra al cerrar la pestaña o al usar «Nueva cotización».
- Los datos del cliente solo se usan para armar el mensaje de WhatsApp.
- El número de cotización se guarda en `localStorage` para mantener una secuencia por año.

---

## 9. Pruebas realizadas

- Los 20 productos del catálogo se generan desde el Excel; todas las fotos cargan en escritorio (1440 px) y móvil (390 px).
- Flujo completo con enlace del sitio: `?producto=ventaneria-termoacustica&nivel=70` → elegir sistema → medidas → panel de 70 % ya seleccionado → cotización → mensaje de WhatsApp dirigido a 573142063654.
- Cálculo verificado a mano (Corrediza Kimbaya 2 × 1,5 m, panel 70 %, instalación, Bogotá): $ 3.140.000 con IVA.
- Motor de precios sin cambios respecto a la versión original (misma fórmula y mismo redondeo).
- PDF generado en modo impresión sin errores de consola. El pie del documento muestra solo la versión de la lista de precios.
- Modo incrustado probado entre dos orígenes distintos (página del sitio y cotizador): altura automática, tarjeta de respaldo con WhatsApp si no hay URL o el cotizador no responde en 12 s, escritorio y móvil.

---

## 10. Integración con la página web (Webflow)

### 10.1 Cómo quedó diseñado

Todos los botones «Cotizar» del sitio apuntan a una página **interna**: `/cotizar`. Esa página tiene un único bloque (HtmlEmbed) que muestra el cotizador dentro del diseño del sitio. Así:

- Los botones nunca dependen de un hosting externo ni de un dominio.
- Cambiar de hosting = editar **una línea** en la página Cotizar.
- Cambiar precios o catálogo = editar el Excel y volver a subir esta carpeta. **No se toca Webflow.**

Enlaces que ya entiende la página `/cotizar` (se pasan solos al cotizador):

| Desde el sitio | Enlace |
|---|---|
| Menú «Cotizar» / botón general | `/cotizar` |
| Página de un producto (slug del CMS) | `/cotizar?producto=sistema-8025-corredizo` |
| Ventanería termoacústica | `/cotizar?producto=ventaneria-termoacustica` |
| «Cotizar cada nivel» 60 % / 70 % / 80 % | `/cotizar?producto=ventaneria-termoacustica&nivel=70` (`60`, `70`, `80` o `ml`) |
| Otras líneas | `/cotizar?categoria=…` o `?producto=` con el slug de `slug_web` |

Solo se aceptan los parámetros `producto`, `categoria` y `nivel`, con letras, números, guion y guion bajo. El enlace entre el sitio y el cotizador es la columna `slug_web` del Excel: debe coincidir exactamente con el slug del producto en el CMS de Webflow. Si el slug no existe, el cotizador abre normal desde el paso 1.

### 10.2 Publicar el cotizador (una sola vez)

1. Subir el contenido de esta carpeta (`03 - Cotizador Web/`) a un hosting estático: Cloudflare Pages, Netlify (arrastrar la carpeta) o GitHub Pages. Es gratis y no necesita servidor propio.
2. Copiar la dirección que entregue, por ejemplo `https://cotizador-vidrios.pages.dev` (sin «/» al final).
3. En Webflow, página **Cotizar**, abrir el bloque de código del cotizador y pegar la dirección en la línea:

   ```js
   var COTIZADOR_URL = "https://cotizador-vidrios.pages.dev";
   ```

4. Publicar el sitio. Mientras esa línea esté vacía, la página muestra una tarjeta con el botón de WhatsApp: nada se rompe.

El código completo del bloque está en `webflow/cotizar-embed.html` (copia de respaldo).

### 10.3 Modo incrustado

Cuando el cotizador detecta que está dentro de otra página (`window.self !== window.top`) agrega la clase `is-embed` y:

- oculta su cabecera, su pie y los fondos decorativos (el sitio ya tiene los suyos);
- avisa su altura real con `postMessage` (`{source: "vc-cotizador", type: "resize" | "ready"}`) y el iframe se ajusta solo;
- ancla los avisos (toasts) cerca del botón que se acaba de pulsar, no al final de un iframe alto.

La página del sitio solo acepta mensajes del origen configurado en `COTIZADOR_URL` y de su propio iframe. Fuera del sitio (abierto directamente) el cotizador se ve completo, con su cabecera y su pie.

---

## 11. Actualizar la información (resumen)

| Qué cambia | Dónde se cambia | Hay que tocar Webflow |
|---|---|---|
| Precios, recargos, IVA, vigencia, anticipo, WhatsApp | Excel → `Actualizar catalogo.bat` → subir carpeta | No |
| Producto o variante nueva | Excel (hoja `Productos`) + foto en `assets/img/products/` | No (solo si quieres una tarjeta nueva en el sitio) |
| Foto de un producto | Reemplazar el `.webp` con el mismo nombre → subir carpeta | No |
| Hosting nuevo o dominio propio | Línea `COTIZADOR_URL` en la página Cotizar | Sí, una línea |
| Textos del sitio, tarjetas, CMS | Webflow | Sí |

---

## 12. Siguientes pasos

1. Publicar la carpeta en el hosting y poner la dirección en `COTIZADOR_URL` (sección 10.2). Cuando exista dominio propio, usar un subdominio (ej. `cotizar.vidriosdecalidad.com`).
2. Cargar los precios reales aprobados por el cliente y pasar `modo_demo` a NO (sección 4.2).
3. Confirmar con el cliente qué vidrios ofrece realmente (Low-E, reflectivo y acústico genérico están desactivados) y los colores de aluminio.
4. Reemplazar las fotos de referencia de la ventana termoacústica batiente y de la Zinu por fotos propias.
5. Evaluar la capa de IA para preguntas frecuentes y texto libre, sin delegarle el cálculo.
