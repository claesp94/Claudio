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
