/**
 * ARCHIVO GENERADO AUTOMÁTICAMENTE — NO EDITAR A MANO.
 *
 * Fuente: datos/Plantilla Configuracion - Vidrios de Calidad.xlsx
 * Generado: 2026-12-03 14:37
 * Para cambiar precios, productos o textos: edita el Excel y ejecuta
 * «Actualizar catalogo.bat». Cualquier cambio hecho aquí se perderá.
 */

export const CATEGORIES = [
  {
    "id": "ventaneria",
    "name": "Ventanería",
    "icon": "window",
    "image": "ven-7038",
    "tagline": "Corredizas y proyectantes en aluminio.",
    "description": "Sistemas 744, 8025, 7038 y 3831 para vivienda y proyectos.",
    "webSlug": ""
  },
  {
    "id": "termoacustica",
    "name": "Ventanería termoacústica",
    "icon": "window",
    "image": "ven-kim",
    "tagline": "Menos ruido y más confort térmico.",
    "description": "Ventanas a la medida con panel de vidrio acústico para hogares y oficinas.",
    "webSlug": "ventaneria-termoacustica"
  },
  {
    "id": "banos",
    "name": "Divisiones de baño",
    "icon": "shower",
    "image": "dba-bat",
    "tagline": "Corredizas, batientes y plegables.",
    "description": "Divisiones en vidrio templado para baños y zonas húmedas.",
    "webSlug": "divisiones-de-bano"
  },
  {
    "id": "oficinas",
    "name": "Divisiones de oficina",
    "icon": "office",
    "image": "dof-ace",
    "tagline": "Aluminio y vidrio o acero y vidrio.",
    "description": "Espacios de trabajo con privacidad y mucha luz natural.",
    "webSlug": "divisiones-de-oficina"
  },
  {
    "id": "barandas",
    "name": "Barandas",
    "icon": "railing",
    "image": "bar-ace",
    "tagline": "Acero y acero con vidrio.",
    "description": "Protección para escaleras, balcones, terrazas y mezzanines.",
    "webSlug": "barandas"
  },
  {
    "id": "fachadas",
    "name": "Fachadas comerciales",
    "icon": "facade",
    "image": "fac-ace",
    "tagline": "Acero y vidrio o aluminio y vidrio.",
    "description": "Fachadas para edificios, locales y proyectos comerciales.",
    "webSlug": "fachadas-comerciales"
  },
  {
    "id": "espejos",
    "name": "Espejos",
    "icon": "mirror",
    "image": "esp-est",
    "tagline": "A la medida, con o sin luz LED.",
    "description": "Espejos en distintas formas y diseños, y revestimientos de pared en espejo.",
    "webSlug": "espejos"
  }
];

export const PRODUCTS = [
  {
    "id": "VEN-744",
    "categoryId": "ventaneria",
    "system": "744 corredizo",
    "name": "Sistema 744 corredizo",
    "unit": "m2",
    "description": "Ventana corrediza práctica y funcional para espacios residenciales.",
    "minBillable": 1,
    "price": 320000,
    "installRate": 0.12,
    "maxOnline": 20,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ven-744",
    "webSlug": "sistema-744-corredizo",
    "priceConfirmed": false
  },
  {
    "id": "VEN-8025",
    "categoryId": "ventaneria",
    "system": "8025 corredizo",
    "name": "Sistema 8025 corredizo",
    "unit": "m2",
    "description": "Ventanería corrediza versátil que integra interior y exterior.",
    "minBillable": 1,
    "price": 355000,
    "installRate": 0.12,
    "maxOnline": 24,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ven-8025",
    "webSlug": "sistema-8025-corredizo",
    "priceConfirmed": false
  },
  {
    "id": "VEN-7038",
    "categoryId": "ventaneria",
    "system": "7038 monumental",
    "name": "Sistema 7038 monumental",
    "unit": "m2",
    "description": "Perfilería robusta para puertas ventana y ventanales de gran formato.",
    "minBillable": 1,
    "price": 450000,
    "installRate": 0.14,
    "maxOnline": 30,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ven-7038",
    "webSlug": "sistema-7038-monumental",
    "priceConfirmed": false
  },
  {
    "id": "VEN-3831",
    "categoryId": "ventaneria",
    "system": "3831 proyectante",
    "name": "Sistema 3831 proyectante",
    "unit": "m2",
    "description": "Ventana proyectante para ventilar sin deslizar las hojas.",
    "minBillable": 1,
    "price": 390000,
    "installRate": 0.14,
    "maxOnline": 18,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ven-3831",
    "webSlug": "sistema-3831-proyectante",
    "priceConfirmed": false
  },
  {
    "id": "TER-BAT",
    "categoryId": "termoacustica",
    "system": "Batiente",
    "name": "Ventana batiente termoacústica",
    "unit": "m2",
    "description": "Ventana batiente con panel de vidrio acústico y empaques de sellado.",
    "minBillable": 1,
    "price": 480000,
    "installRate": 0.14,
    "maxOnline": 18,
    "requiresVisit": true,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "PANEL_60",
      "PANEL_70",
      "PANEL_80",
      "PANEL_ML"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ter-bat",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "TER-KIM",
    "categoryId": "termoacustica",
    "system": "Corrediza Kimbaya",
    "name": "Corrediza Kimbaya termoacústica",
    "unit": "m2",
    "description": "Sistema corredizo Kimbaya (euro vitral) con panel de vidrio acústico.",
    "minBillable": 1,
    "price": 520000,
    "installRate": 0.14,
    "maxOnline": 18,
    "requiresVisit": true,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "PANEL_60",
      "PANEL_70",
      "PANEL_80",
      "PANEL_ML"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ven-kim",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "TER-ZIN",
    "categoryId": "termoacustica",
    "system": "Oscilobatiente Zinu",
    "name": "Oscilobatiente Zinu termoacústica",
    "unit": "m2",
    "description": "Sistema oscilobatiente Zinu (euro vitral) con panel de vidrio acústico.",
    "minBillable": 1,
    "price": 560000,
    "installRate": 0.14,
    "maxOnline": 18,
    "requiresVisit": true,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "PANEL_60",
      "PANEL_70",
      "PANEL_80",
      "PANEL_ML"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE"
    ],
    "allowedAccessories": [
      "MOSQUITERO",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "ter-zin",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "DBA-BAT",
    "categoryId": "banos",
    "system": "Batientes",
    "name": "División de baño batiente",
    "unit": "m2",
    "description": "División de baño con puerta batiente y vidrio templado.",
    "minBillable": 1.2,
    "price": 480000,
    "installRate": 0.15,
    "maxOnline": 6,
    "requiresVisit": false,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "CROMO",
      "INOX"
    ],
    "allowedAccessories": [
      "MANIJA",
      "BISAGRA",
      "SELLO",
      "TOALLERO"
    ],
    "image": "dba-bat",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "DBA-COR",
    "categoryId": "banos",
    "system": "Corredizas",
    "name": "División de baño corrediza",
    "unit": "m2",
    "description": "División de baño con puertas corredizas, ideal para espacios pequeños.",
    "minBillable": 1.2,
    "price": 450000,
    "installRate": 0.15,
    "maxOnline": 6,
    "requiresVisit": false,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "CROMO",
      "INOX"
    ],
    "allowedAccessories": [
      "MANIJA",
      "BISAGRA",
      "SELLO",
      "TOALLERO"
    ],
    "image": "dba-cor",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "DBA-PLE",
    "categoryId": "banos",
    "system": "Plegables",
    "name": "División de baño plegable",
    "unit": "m2",
    "description": "División plegable que maximiza el espacio en baños pequeños.",
    "minBillable": 1.2,
    "price": 540000,
    "installRate": 0.18,
    "maxOnline": 6,
    "requiresVisit": false,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "CROMO",
      "INOX"
    ],
    "allowedAccessories": [
      "MANIJA",
      "BISAGRA",
      "SELLO",
      "TOALLERO"
    ],
    "image": "dba-ple",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "DOF-ACE",
    "categoryId": "oficinas",
    "system": "Acero y vidrio",
    "name": "División de oficina en acero y vidrio",
    "unit": "m2",
    "description": "División modular en acero y vidrio para oficinas.",
    "minBillable": 2,
    "price": 390000,
    "installRate": 0.15,
    "maxOnline": 30,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX",
      "CROMO"
    ],
    "allowedAccessories": [
      "CERRADURA",
      "MANIJA",
      "BISAGRA",
      "SELLO"
    ],
    "image": "dof-ace",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "DOF-ALU",
    "categoryId": "oficinas",
    "system": "Aluminio y vidrio",
    "name": "División de oficina en aluminio y vidrio",
    "unit": "m2",
    "description": "División modular en aluminio y vidrio para oficinas.",
    "minBillable": 2,
    "price": 430000,
    "installRate": 0.15,
    "maxOnline": 30,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "TEMPLADO",
      "LAMINADO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "BLANCO",
      "NEGRO",
      "NATURAL",
      "MADERA",
      "BRONCE",
      "INOX",
      "CROMO"
    ],
    "allowedAccessories": [
      "CERRADURA",
      "MANIJA",
      "BISAGRA",
      "SELLO"
    ],
    "image": "dof-alu",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "BAR-ACE",
    "categoryId": "barandas",
    "system": "Acero",
    "name": "Baranda en acero",
    "unit": "ml",
    "description": "Baranda metálica en acero para escaleras, terrazas y balcones.",
    "minBillable": 1,
    "price": 480000,
    "installRate": 0.15,
    "maxOnline": 12,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "NO_APLICA"
    ],
    "allowedFinishes": [
      "NEGRO",
      "INOX",
      "CROMO",
      "NATURAL"
    ],
    "allowedAccessories": [
      "PASAMANOS",
      "ANCLAJE",
      "MANIJA"
    ],
    "image": "bar-ace",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "BAR-VID",
    "categoryId": "barandas",
    "system": "Acero y vidrio",
    "name": "Baranda en acero y vidrio",
    "unit": "ml",
    "description": "Baranda con estructura de acero y paneles de vidrio templado o laminado.",
    "minBillable": 1,
    "price": 690000,
    "installRate": 0.18,
    "maxOnline": 12,
    "requiresVisit": true,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "LAMINADO"
    ],
    "allowedFinishes": [
      "NEGRO",
      "INOX",
      "CROMO",
      "NATURAL"
    ],
    "allowedAccessories": [
      "PASAMANOS",
      "ANCLAJE",
      "MANIJA"
    ],
    "image": "bar-vid",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "FAC-ACE",
    "categoryId": "fachadas",
    "system": "Acero y vidrio",
    "name": "Fachada comercial en acero y vidrio",
    "unit": "m2",
    "description": "Fachada en acero y vidrio para edificios, locales y proyectos comerciales.",
    "minBillable": 10,
    "price": 580000,
    "installRate": 0.2,
    "maxOnline": 50,
    "requiresVisit": true,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "LAMINADO"
    ],
    "allowedFinishes": [
      "NEGRO",
      "NATURAL",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "ANCLAJE",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "fac-ace",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "FAC-ALU",
    "categoryId": "fachadas",
    "system": "Aluminio y vidrio",
    "name": "Fachada comercial en aluminio y vidrio",
    "unit": "m2",
    "description": "Fachada en aluminio y vidrio para locales y oficinas.",
    "minBillable": 10,
    "price": 650000,
    "installRate": 0.2,
    "maxOnline": 50,
    "requiresVisit": true,
    "requiredGlass": "TEMPLADO",
    "allowedGlasses": [
      "TEMPLADO",
      "LAMINADO"
    ],
    "allowedFinishes": [
      "NEGRO",
      "NATURAL",
      "BRONCE",
      "INOX"
    ],
    "allowedAccessories": [
      "ANCLAJE",
      "CERRADURA",
      "MANIJA"
    ],
    "image": "fac-alu",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "ESP-EST",
    "categoryId": "espejos",
    "system": "A la medida",
    "name": "Espejo a la medida",
    "unit": "m2",
    "description": "Espejo de pared fabricado según las medidas de tu proyecto.",
    "minBillable": 0.5,
    "price": 190000,
    "installRate": 0.1,
    "maxOnline": 8,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "SIN_ACABADO"
    ],
    "allowedAccessories": [
      "ANCLAJE"
    ],
    "image": "esp-est",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "ESP-FOR",
    "categoryId": "espejos",
    "system": "Formas y diseños",
    "name": "Espejo con formas y diseños",
    "unit": "m2",
    "description": "Espejos redondos, ovalados, de pared o de piso, según el diseño de tu espacio.",
    "minBillable": 0.5,
    "price": 300000,
    "installRate": 0.1,
    "maxOnline": 8,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "SIN_ACABADO"
    ],
    "allowedAccessories": [
      "ANCLAJE"
    ],
    "image": "esp-for",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "ESP-ILU",
    "categoryId": "espejos",
    "system": "Iluminación LED",
    "name": "Espejo con iluminación LED",
    "unit": "m2",
    "description": "Espejo con luz LED integrada para baños y negocios.",
    "minBillable": 0.5,
    "price": 420000,
    "installRate": 0.12,
    "maxOnline": 8,
    "requiresVisit": false,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO",
      "ESMERILADO"
    ],
    "allowedFinishes": [
      "SIN_ACABADO"
    ],
    "allowedAccessories": [
      "ESPEJO_LED",
      "ANCLAJE"
    ],
    "image": "esp-ilu",
    "webSlug": "",
    "priceConfirmed": false
  },
  {
    "id": "ESP-REV",
    "categoryId": "espejos",
    "system": "Revestimiento de pared",
    "name": "Revestimiento de pared en espejo",
    "unit": "m2",
    "description": "Muros revestidos en espejo, con cortes decorativos, para dar amplitud y estilo.",
    "minBillable": 1,
    "price": 240000,
    "installRate": 0.12,
    "maxOnline": 15,
    "requiresVisit": true,
    "requiredGlass": "NO_APLICA",
    "allowedGlasses": [
      "CLARO"
    ],
    "allowedFinishes": [
      "SIN_ACABADO"
    ],
    "allowedAccessories": [
      "ANCLAJE"
    ],
    "image": "esp-dec",
    "webSlug": "",
    "priceConfirmed": false
  }
];

export const GLASSES = [
  {
    "id": "CLARO",
    "name": "Claro",
    "rate": 0,
    "thickness": "4–6 mm",
    "description": "Transparencia total. La opción más económica."
  },
  {
    "id": "TEMPLADO",
    "name": "Templado",
    "rate": 0.35,
    "thickness": "8–10 mm",
    "description": "Alta resistencia al impacto. Más protección sin perder luz."
  },
  {
    "id": "LAMINADO",
    "name": "Laminado",
    "rate": 0.45,
    "thickness": "6+6 mm",
    "description": "Doble lámina con película de seguridad que retiene fragmentos."
  },
  {
    "id": "ESMERILADO",
    "name": "Esmerilado",
    "rate": 0.2,
    "thickness": "4–6 mm",
    "description": "Privacidad visual sin perder la luz natural."
  },
  {
    "id": "NO_APLICA",
    "name": "No aplica",
    "rate": 0,
    "thickness": "—",
    "description": "Este producto no lleva vidrio."
  },
  {
    "id": "PANEL_60",
    "name": "Panel acústico · hasta 60 %",
    "rate": 0.3,
    "thickness": "3+3 y 4+4",
    "description": "Combinación de vidrio 3+3 y 4+4. Reduce el ruido hasta un 60 % (10 a 12 decibeles)."
  },
  {
    "id": "PANEL_70",
    "name": "Panel acústico · hasta 70 %",
    "rate": 0.45,
    "thickness": "3+3 y 5+5",
    "description": "Combinación de vidrio 3+3 y 5+5. Reduce el ruido hasta un 70 % (12 a 15 decibeles)."
  },
  {
    "id": "PANEL_80",
    "name": "Panel acústico · hasta 80 %",
    "rate": 0.6,
    "thickness": "4+4 y 5+5",
    "description": "Combinación de vidrio 4+4 y 5+5. Reduce el ruido hasta un 80 % (15 a 18 decibeles)."
  },
  {
    "id": "PANEL_ML",
    "name": "Panel multilaminado · hasta 80 %",
    "rate": 0.75,
    "thickness": "Multilaminado",
    "description": "Panel acústico multilaminado. Reduce el ruido hasta un 80 % (15 a 18 decibeles)."
  }
];

export const FINISHES = [
  {
    "id": "BLANCO",
    "name": "Blanco",
    "rate": 0,
    "description": "Acabado estándar, luminoso."
  },
  {
    "id": "NEGRO",
    "name": "Negro",
    "rate": 0.08,
    "description": "Mate, moderno y de alto contraste."
  },
  {
    "id": "NATURAL",
    "name": "Natural",
    "rate": 0.05,
    "description": "Aluminio natural, sobrio y versátil."
  },
  {
    "id": "MADERA",
    "name": "Madera",
    "rate": 0.12,
    "description": "Textura cálida tipo madera."
  },
  {
    "id": "BRONCE",
    "name": "Bronce",
    "rate": 0.1,
    "description": "Tono cálido y elegante."
  },
  {
    "id": "INOX",
    "name": "Inoxidable",
    "rate": 0.15,
    "description": "Acero inoxidable resistente a la humedad."
  },
  {
    "id": "CROMO",
    "name": "Cromo",
    "rate": 0.12,
    "description": "Brillo tipo espejo para baños y detalles."
  },
  {
    "id": "SIN_ACABADO",
    "name": "Sin acabado",
    "rate": 0,
    "description": "No aplica para este producto."
  }
];

export const ACCESSORIES = [
  {
    "id": "MOSQUITERO",
    "name": "Mosquitero",
    "price": 45000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Marco y malla para mantener los insectos fuera."
  },
  {
    "id": "CERRADURA",
    "name": "Cerradura",
    "price": 65000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Cerradura de seguridad para puertas y ventanas."
  },
  {
    "id": "MANIJA",
    "name": "Manija",
    "price": 35000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Manija ergonómica de apertura."
  },
  {
    "id": "BISAGRA",
    "name": "Bisagra",
    "price": 25000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Bisagra hidráulica o estándar."
  },
  {
    "id": "SELLO",
    "name": "Sello inferior",
    "price": 18000,
    "multiplier": "area",
    "unitLabel": "m²",
    "description": "Sello de estanqueidad para la base de la puerta."
  },
  {
    "id": "PASAMANOS",
    "name": "Pasamanos",
    "price": 90000,
    "multiplier": "area",
    "unitLabel": "m",
    "description": "Pasamanos en acero o madera."
  },
  {
    "id": "ANCLAJE",
    "name": "Kit de anclaje",
    "price": 30000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Kit de anclaje a muro o estructura."
  },
  {
    "id": "TOALLERO",
    "name": "Toallero",
    "price": 40000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Toallero integrado en la puerta."
  },
  {
    "id": "ESPEJO_LED",
    "name": "Iluminación LED",
    "price": 120000,
    "multiplier": "unit",
    "unitLabel": "unidad",
    "description": "Tira LED y fuente de alimentación."
  }
];

export const ZONES = [
  {
    "id": "ZONA 1",
    "name": "Bogotá D. C.",
    "transport": 60000,
    "requiresQuote": false,
    "note": "Transporte dentro de Bogotá."
  },
  {
    "id": "ZONA 2",
    "name": "Municipios cercanos a Bogotá",
    "transport": 150000,
    "requiresQuote": false,
    "note": "Transporte extendido."
  },
  {
    "id": "ZONA 3",
    "name": "Otras ciudades",
    "transport": null,
    "requiresQuote": true,
    "note": "El transporte se cotiza caso a caso."
  },
  {
    "id": "ZONA 4",
    "name": "Recoger en el punto de venta (Bogotá)",
    "transport": 0,
    "requiresQuote": false,
    "note": "Sin transporte; recoges en el punto de venta."
  }
];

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
