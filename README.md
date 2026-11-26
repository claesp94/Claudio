# Sistema de Control de Óptica

Aplicación web para llevar el control de clientes, recetas ópticas y órdenes
de servicio (reparación de armazones, cambio de cristales, ajustes, etc.) de
una óptica.

## Funcionalidad

- **Clientes**: alta, edición, baja y búsqueda por nombre, teléfono o email.
- **Recetas**: historial de recetas por cliente (esfera, cilindro, eje y
  adición de cada ojo, distancia pupilar, tipo de lente, doctor y
  observaciones).
- **Órdenes de servicio**: seguimiento de trabajos (tipo de servicio,
  descripción, estado, fechas de ingreso/entrega, costo y anticipo), con
  vínculo opcional a la receta usada.
- Panel general con totales de clientes y órdenes pendientes/listas.

## Requisitos

- Python 3.10+

## Instalación y ejecución

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

La aplicación queda disponible en `http://localhost:5000`. La base de datos
SQLite se crea automáticamente en `instance/optica.db` la primera vez que se
ejecuta.

## Estructura

```
app/
  __init__.py     # fábrica de la app Flask
  models.py       # modelos: Cliente, Receta, Orden
  routes.py       # rutas y lógica de las vistas
  templates/       # plantillas Jinja2
  static/css/      # estilos
run.py            # punto de entrada
```

## Tienda online (`tienda/`)

Sitio estático de venta online (armazones, gafas de sol, lentes de contacto,
cristales y accesorios). No necesita servidor ni base de datos: se puede abrir
`tienda/index.html` directamente o publicarlo gratis en GitHub Pages, Netlify, etc.

- Catálogo con categorías, subcategorías, buscador y orden por precio.
- Carrusel de promociones y secciones con pestañas en la portada.
- Precios en guaraníes, ofertas con precio anterior tachado y % de descuento.
- Carrito y "Mi lista" (favoritos) guardados en el navegador del cliente.
- El pedido (delivery o retiro, forma de pago, receta) se envía por WhatsApp
  con el detalle y el total ya armados.

**Para personalizar** editá `tienda/js/productos.js`:
`NEGOCIO` (WhatsApp, teléfono, dirección, horario, redes, costo de delivery),
`PRODUCTOS` (nombre, precio, precio anterior, foto) y `BANNERS`.
Para usar fotos reales, guardalas en `tienda/img/productos/` y poné
`foto: "img/productos/archivo.jpg"` en cada producto.
