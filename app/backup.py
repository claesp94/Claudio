from datetime import date, datetime

from .models import Cliente, Orden, Receta, db

FORMATO_VERSION = 1


def _fecha(value):
    return value.isoformat() if value else None


def _fecha_desde(value):
    return date.fromisoformat(value) if value else None


def export_data():
    clientes = Cliente.query.order_by(Cliente.id).all()
    data = {
        "version": FORMATO_VERSION,
        "generado": datetime.now().isoformat(),
        "clientes": [],
    }

    for c in clientes:
        recetas = list(c.recetas)
        receta_index = {r.id: i for i, r in enumerate(recetas)}

        data["clientes"].append(
            {
                "nombre": c.nombre,
                "apellido": c.apellido,
                "telefono": c.telefono,
                "email": c.email,
                "direccion": c.direccion,
                "notas": c.notas,
                "fecha_registro": _fecha(c.fecha_registro),
                "recetas": [
                    {
                        "fecha": _fecha(r.fecha),
                        "doctor": r.doctor,
                        "tipo_lente": r.tipo_lente,
                        "od_esfera": r.od_esfera,
                        "od_cilindro": r.od_cilindro,
                        "od_eje": r.od_eje,
                        "od_adicion": r.od_adicion,
                        "oi_esfera": r.oi_esfera,
                        "oi_cilindro": r.oi_cilindro,
                        "oi_eje": r.oi_eje,
                        "oi_adicion": r.oi_adicion,
                        "distancia_pupilar": r.distancia_pupilar,
                        "observaciones": r.observaciones,
                    }
                    for r in recetas
                ],
                "ordenes": [
                    {
                        "tipo_servicio": o.tipo_servicio,
                        "descripcion": o.descripcion,
                        "estado": o.estado,
                        "fecha_ingreso": _fecha(o.fecha_ingreso),
                        "fecha_entrega_estimada": _fecha(o.fecha_entrega_estimada),
                        "fecha_entrega_real": _fecha(o.fecha_entrega_real),
                        "costo": o.costo,
                        "anticipo": o.anticipo,
                        "notas": o.notas,
                        "receta_index": receta_index.get(o.receta_id),
                    }
                    for o in c.ordenes
                ],
            }
        )

    return data


def import_data(data):
    if not isinstance(data, dict) or "clientes" not in data:
        raise ValueError("Formato de respaldo inválido")

    Orden.query.delete()
    Receta.query.delete()
    Cliente.query.delete()

    for c in data["clientes"]:
        cliente = Cliente(
            nombre=c.get("nombre", ""),
            apellido=c.get("apellido", ""),
            telefono=c.get("telefono"),
            email=c.get("email"),
            direccion=c.get("direccion"),
            notas=c.get("notas"),
        )
        if c.get("fecha_registro"):
            cliente.fecha_registro = _fecha_desde(c["fecha_registro"])
        db.session.add(cliente)

        recetas_creadas = []
        for r in c.get("recetas", []):
            receta = Receta(
                cliente=cliente,
                fecha=_fecha_desde(r.get("fecha")) or date.today(),
                doctor=r.get("doctor"),
                tipo_lente=r.get("tipo_lente"),
                od_esfera=r.get("od_esfera"),
                od_cilindro=r.get("od_cilindro"),
                od_eje=r.get("od_eje"),
                od_adicion=r.get("od_adicion"),
                oi_esfera=r.get("oi_esfera"),
                oi_cilindro=r.get("oi_cilindro"),
                oi_eje=r.get("oi_eje"),
                oi_adicion=r.get("oi_adicion"),
                distancia_pupilar=r.get("distancia_pupilar"),
                observaciones=r.get("observaciones"),
            )
            db.session.add(receta)
            recetas_creadas.append(receta)

        for o in c.get("ordenes", []):
            orden = Orden(
                cliente=cliente,
                tipo_servicio=o.get("tipo_servicio", "Otro"),
                descripcion=o.get("descripcion"),
                estado=o.get("estado", "Pendiente"),
                fecha_ingreso=_fecha_desde(o.get("fecha_ingreso")) or date.today(),
                fecha_entrega_estimada=_fecha_desde(o.get("fecha_entrega_estimada")),
                fecha_entrega_real=_fecha_desde(o.get("fecha_entrega_real")),
                costo=o.get("costo"),
                anticipo=o.get("anticipo"),
                notas=o.get("notas"),
            )
            idx = o.get("receta_index")
            if idx is not None and 0 <= idx < len(recetas_creadas):
                orden.receta = recetas_creadas[idx]
            db.session.add(orden)

    db.session.commit()
