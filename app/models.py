from datetime import date
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

TIPOS_SERVICIO = [
    "Cambio de cristales",
    "Reparación de armazón",
    "Ajuste",
    "Cambio de plaquetas/patas",
    "Limpieza",
    "Otro",
]

ESTADOS_ORDEN = [
    "Pendiente",
    "En proceso",
    "Listo para entrega",
    "Entregado",
    "Cancelado",
]

TIPOS_LENTE = [
    "Monofocal",
    "Bifocal",
    "Progresivo",
    "Ocupacional",
    "Otro",
]


class Cliente(db.Model):
    __tablename__ = "clientes"

    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(80), nullable=False)
    apellido = db.Column(db.String(80), nullable=False)
    telefono = db.Column(db.String(30))
    email = db.Column(db.String(120))
    direccion = db.Column(db.String(200))
    notas = db.Column(db.Text)
    fecha_registro = db.Column(db.Date, default=date.today)

    recetas = db.relationship(
        "Receta", backref="cliente", cascade="all, delete-orphan",
        order_by="desc(Receta.fecha)"
    )
    ordenes = db.relationship(
        "Orden", backref="cliente", cascade="all, delete-orphan",
        order_by="desc(Orden.fecha_ingreso)"
    )

    @property
    def nombre_completo(self):
        return f"{self.nombre} {self.apellido}"


class Receta(db.Model):
    __tablename__ = "recetas"

    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey("clientes.id"), nullable=False)
    fecha = db.Column(db.Date, default=date.today, nullable=False)
    doctor = db.Column(db.String(120))
    tipo_lente = db.Column(db.String(30))

    od_esfera = db.Column(db.String(10))
    od_cilindro = db.Column(db.String(10))
    od_eje = db.Column(db.String(10))
    od_adicion = db.Column(db.String(10))

    oi_esfera = db.Column(db.String(10))
    oi_cilindro = db.Column(db.String(10))
    oi_eje = db.Column(db.String(10))
    oi_adicion = db.Column(db.String(10))

    distancia_pupilar = db.Column(db.String(10))
    observaciones = db.Column(db.Text)

    ordenes = db.relationship("Orden", backref="receta")


class Orden(db.Model):
    __tablename__ = "ordenes"

    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey("clientes.id"), nullable=False)
    receta_id = db.Column(db.Integer, db.ForeignKey("recetas.id"), nullable=True)

    tipo_servicio = db.Column(db.String(50), nullable=False)
    descripcion = db.Column(db.Text)
    estado = db.Column(db.String(30), default="Pendiente", nullable=False)

    fecha_ingreso = db.Column(db.Date, default=date.today, nullable=False)
    fecha_entrega_estimada = db.Column(db.Date)
    fecha_entrega_real = db.Column(db.Date)

    costo = db.Column(db.Numeric(10, 2))
    anticipo = db.Column(db.Numeric(10, 2))
    notas = db.Column(db.Text)

    @property
    def saldo(self):
        costo = self.costo or 0
        anticipo = self.anticipo or 0
        return costo - anticipo
