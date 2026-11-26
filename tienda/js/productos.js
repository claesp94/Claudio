/* ==========================================================
   DATOS DEL NEGOCIO — editá estos valores con los tuyos
   ========================================================== */
const NEGOCIO = {
  nombre: "Óptica Mauxi",
  // WhatsApp en formato internacional, solo números (595 + número sin el 0)
  whatsapp: "595900000000",          // ← REEMPLAZAR
  telefono: "0900 000 000",          // ← REEMPLAZAR
  direccion: "Dirección del local",  // ← REEMPLAZAR
  mapa: "https://maps.google.com/",  // ← link de Google Maps del local
  horario: "Lun a Vie 08:00 – 18:00 · Sáb 08:00 – 12:00", // ← REEMPLAZAR
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  costoDelivery: 15000,              // Gs. (0 = gratis)
};

/* ==========================================================
   CATEGORÍAS
   ========================================================== */
const CATEGORIAS = [
  { id: "recetados", nombre: "Armazones recetados", sub: ["Mujer", "Hombre", "Unisex"] },
  { id: "sol",       nombre: "Gafas de sol",        sub: ["Polarizadas", "Moda", "Deportivas"] },
  { id: "ninos",     nombre: "Niños",               sub: ["Armazones", "Gafas de sol"] },
  { id: "contacto",  nombre: "Lentes de contacto",  sub: ["Mensuales", "Diarios", "De color"] },
  { id: "cristales", nombre: "Cristales",           sub: ["Monofocales", "Multifocales", "Filtro azul", "Fotocromáticos"] },
  { id: "accesorios",nombre: "Líquidos y accesorios", sub: ["Líquidos", "Estuches", "Limpieza", "Cordones"] },
];

/* ==========================================================
   PRODUCTOS
   - precio: precio actual en Gs.
   - antes: precio anterior (si hay, se muestra como OFERTA)
   - promo: texto de descuento por cantidad (opcional)
   - forma / color: dibujo del producto mientras no tengas fotos
     formas: redondo, cuadrado, gatito, aviador, rectangular, caja, botella, estuche, pano, cordon, cristal
   - foto: ruta de una foto real (ej. "img/productos/rb-123.jpg"); si existe, reemplaza al dibujo
   ========================================================== */
const PRODUCTOS = [
  // Armazones recetados
  { id: 1,  cat: "recetados", sub: "Mujer",  nombre: "Armazón acetato carey gatito",     precio: 290000, antes: 350000, forma: "gatito",      color: "#7a4a2a", destacado: true },
  { id: 2,  cat: "recetados", sub: "Hombre", nombre: "Armazón metal rectangular negro",   precio: 250000,               forma: "rectangular", color: "#1f2937", destacado: true },
  { id: 3,  cat: "recetados", sub: "Unisex", nombre: "Armazón redondo dorado",            precio: 320000,               forma: "redondo",     color: "#b8902f" },
  { id: 4,  cat: "recetados", sub: "Mujer",  nombre: "Armazón acetato bordó",             precio: 270000, antes: 310000, forma: "cuadrado",    color: "#9e2335" },
  { id: 5,  cat: "recetados", sub: "Hombre", nombre: "Armazón TR90 flexible azul",        precio: 230000,               forma: "rectangular", color: "#1e3a8a", promo: "2x1 en armazón + cristales" },
  { id: 6,  cat: "recetados", sub: "Unisex", nombre: "Armazón transparente cuadrado",     precio: 260000,               forma: "cuadrado",    color: "#9ca3af" },
  { id: 7,  cat: "recetados", sub: "Mujer",  nombre: "Armazón metal rosado redondo",      precio: 280000,               forma: "redondo",     color: "#c77d8c" },
  { id: 8,  cat: "recetados", sub: "Hombre", nombre: "Armazón semi al aire plateado",     precio: 340000, antes: 390000, forma: "rectangular", color: "#6b7280" },

  // Gafas de sol
  { id: 20, cat: "sol", sub: "Polarizadas", nombre: "Gafas aviador polarizadas",         precio: 210000, antes: 260000, forma: "aviador",  color: "#b8902f", lente: "#3f4a3c", destacado: true },
  { id: 21, cat: "sol", sub: "Moda",        nombre: "Gafas gatito negras",               precio: 165000,               forma: "gatito",   color: "#111827", lente: "#2b2b2b", destacado: true },
  { id: 22, cat: "sol", sub: "Polarizadas", nombre: "Gafas cuadradas carey polarizadas", precio: 230000,               forma: "cuadrado", color: "#7a4a2a", lente: "#4a3426" },
  { id: 23, cat: "sol", sub: "Deportivas",  nombre: "Gafas deportivas espejadas",        precio: 195000,               forma: "rectangular", color: "#111827", lente: "#1d4ed8" },
  { id: 24, cat: "sol", sub: "Moda",        nombre: "Gafas redondas degradé",            precio: 150000, antes: 185000, forma: "redondo",  color: "#b8902f", lente: "#7c4a3a" },
  { id: 25, cat: "sol", sub: "Moda",        nombre: "Gafas oversize bordó",              precio: 175000,               forma: "cuadrado", color: "#9e2335", lente: "#3a2a2a" },

  // Niños
  { id: 30, cat: "ninos", sub: "Armazones",   nombre: "Armazón infantil flexible celeste", precio: 160000,               forma: "redondo",  color: "#38bdf8", destacado: true },
  { id: 31, cat: "ninos", sub: "Armazones",   nombre: "Armazón infantil rojo",             precio: 150000, antes: 180000, forma: "cuadrado", color: "#dc2626" },
  { id: 32, cat: "ninos", sub: "Gafas de sol",nombre: "Gafas de sol infantiles UV400",     precio: 95000,                forma: "redondo",  color: "#f59e0b", lente: "#374151" },

  // Lentes de contacto
  { id: 40, cat: "contacto", sub: "Mensuales", nombre: "Lentes de contacto mensuales x6",  precio: 185000, forma: "caja", color: "#0e7490", promo: "Descuento llevando 2 cajas", destacado: true },
  { id: 41, cat: "contacto", sub: "Diarios",   nombre: "Lentes de contacto diarios x30",   precio: 210000, forma: "caja", color: "#4f46e5" },
  { id: 42, cat: "contacto", sub: "De color",  nombre: "Lentes de contacto de color x2",   precio: 120000, antes: 140000, forma: "caja", color: "#7c3aed" },
  { id: 43, cat: "contacto", sub: "Mensuales", nombre: "Lentes tóricos para astigmatismo x6", precio: 260000, forma: "caja", color: "#0f766e" },

  // Cristales
  { id: 50, cat: "cristales", sub: "Monofocales",   nombre: "Par cristales monofocales orgánicos",  precio: 120000, forma: "cristal", color: "#93c5fd" },
  { id: 51, cat: "cristales", sub: "Filtro azul",   nombre: "Par cristales con filtro luz azul",    precio: 180000, antes: 220000, forma: "cristal", color: "#60a5fa", destacado: true },
  { id: 52, cat: "cristales", sub: "Fotocromáticos",nombre: "Par cristales fotocromáticos",         precio: 280000, forma: "cristal", color: "#6b7280" },
  { id: 53, cat: "cristales", sub: "Multifocales",  nombre: "Par cristales multifocales",           precio: 650000, forma: "cristal", color: "#a5b4fc" },

  // Líquidos y accesorios
  { id: 60, cat: "accesorios", sub: "Líquidos",  nombre: "Solución multipropósito 360 ML",  precio: 55000, forma: "botella", color: "#0891b2", promo: "Descuento a partir de 3 u", destacado: true },
  { id: 61, cat: "accesorios", sub: "Líquidos",  nombre: "Gotas lubricantes 15 ML",         precio: 38000, forma: "botella", color: "#16a34a" },
  { id: 62, cat: "accesorios", sub: "Estuches",  nombre: "Estuche rígido para anteojos",    precio: 35000, forma: "estuche", color: "#9e2335" },
  { id: 63, cat: "accesorios", sub: "Limpieza",  nombre: "Kit limpieza spray + paño",       precio: 25000, antes: 32000, forma: "botella", color: "#64748b" },
  { id: 64, cat: "accesorios", sub: "Limpieza",  nombre: "Paño de microfibra",              precio: 10000, forma: "pano",    color: "#c084fc" },
  { id: 65, cat: "accesorios", sub: "Cordones",  nombre: "Cordón para anteojos",            precio: 15000, forma: "cordon",  color: "#b8902f" },
];

/* ==========================================================
   BANNERS DEL CARRUSEL
   ========================================================== */
const BANNERS = [
  { titulo: "Examen visual sin costo", texto: "Con la compra de tus anteojos recetados. Reservá tu turno por WhatsApp.", boton: "Reservar turno", accion: "turno", fondo: "linear-gradient(120deg,#9e2335,#5c1420)" },
  { titulo: "2x1 en armazones seleccionados", texto: "Llevá dos anteojos completos con cristales y pagá uno.", boton: "Ver armazones", accion: "cat:recetados", fondo: "linear-gradient(120deg,#1f2937,#4b5563)" },
  { titulo: "Gafas de sol polarizadas", texto: "Protección UV400 y hasta 20% de descuento esta semana.", boton: "Ver gafas", accion: "cat:sol", fondo: "linear-gradient(120deg,#b8902f,#7a5a15)" },
  { titulo: "Cristales con filtro de luz azul", texto: "Menos cansancio visual frente a pantallas.", boton: "Ver cristales", accion: "cat:cristales", fondo: "linear-gradient(120deg,#1e3a8a,#2563eb)" },
];
