import json
import re
from datetime import datetime, date
from urllib.parse import quote

from flask import Blueprint, render_template, request, redirect, url_for, flash, Response

from . import backup
from .models import (
    db,
    Cliente,
    Receta,
    Orden,
    TIPOS_SERVICIO,
    ESTADOS_ORDEN,
    TIPOS_LENTE,
)

bp = Blueprint("main", __name__)


def parse_date(value):
    if not value:
        return None
    return datetime.strptime(value, "%Y-%m-%d").date()


def parse_entero(value):
    if value is None or value == "":
        return None
    try:
        return round(float(value))
    except ValueError:
        return None


@bp.app_template_filter("fecha")
def format_fecha(value):
    if not value:
        return ""
    return value.strftime("%d/%m/%Y")


@bp.app_template_filter("gs")
def format_gs(value):
    if value is None:
        return "—"
    return "Gs. " + f"{round(value):,}".replace(",", ".")


@bp.app_template_global("whatsapp_url")
def whatsapp_url(telefono, mensaje):
    if not telefono:
        return None
    digitos = re.sub(r"\D", "", telefono)
    if not digitos:
        return None
    if digitos.startswith("0"):
        digitos = "595" + digitos[1:]
    elif not digitos.startswith("595"):
        digitos = "595" + digitos
    return f"https://wa.me/{digitos}?text={quote(mensaje)}"


@bp.route("/")
def dashboard():
    total_clientes = Cliente.query.count()
    ordenes_pendientes = Orden.query.filter(
        Orden.estado.in_(["Pendiente", "En proceso"])
    ).count()
    ordenes_listas = Orden.query.filter_by(estado="Listo para entrega").count()
    ordenes_recientes = (
        Orden.query.order_by(Orden.fecha_ingreso.desc()).limit(8).all()
    )
    return render_template(
        "dashboard.html",
        total_clientes=total_clientes,
        ordenes_pendientes=ordenes_pendientes,
        ordenes_listas=ordenes_listas,
        ordenes_recientes=ordenes_recientes,
    )


# ---------------------------------------------------------------------------
# Clientes
# ---------------------------------------------------------------------------

@bp.route("/clientes")
def listar_clientes():
    q = request.args.get("q", "").strip()
    query = Cliente.query
    if q:
        like = f"%{q}%"
        query = query.filter(
            db.or_(
                Cliente.nombre.ilike(like),
                Cliente.apellido.ilike(like),
                Cliente.telefono.ilike(like),
                Cliente.email.ilike(like),
            )
        )
    clientes = query.order_by(Cliente.apellido, Cliente.nombre).all()
    return render_template("clientes/lista.html", clientes=clientes, q=q)


@bp.route("/clientes/nuevo", methods=["GET", "POST"])
def nuevo_cliente():
    if request.method == "POST":
        nombre = request.form.get("nombre", "").strip()
        apellido = request.form.get("apellido", "").strip()
        if not nombre or not apellido:
            flash("Nombre y apellido son obligatorios.", "error")
            return render_template("clientes/form.html", cliente=None, form=request.form)

        cliente = Cliente(
            nombre=nombre,
            apellido=apellido,
            telefono=request.form.get("telefono", "").strip(),
            email=request.form.get("email", "").strip(),
            direccion=request.form.get("direccion", "").strip(),
            notas=request.form.get("notas", "").strip(),
        )
        db.session.add(cliente)
        db.session.commit()
        flash(f"Cliente {cliente.nombre_completo} creado.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template("clientes/form.html", cliente=None, form=None)


@bp.route("/clientes/<int:cliente_id>")
def ver_cliente(cliente_id):
    cliente = Cliente.query.get_or_404(cliente_id)
    return render_template("clientes/detalle.html", cliente=cliente)


@bp.route("/clientes/<int:cliente_id>/editar", methods=["GET", "POST"])
def editar_cliente(cliente_id):
    cliente = Cliente.query.get_or_404(cliente_id)
    if request.method == "POST":
        nombre = request.form.get("nombre", "").strip()
        apellido = request.form.get("apellido", "").strip()
        if not nombre or not apellido:
            flash("Nombre y apellido son obligatorios.", "error")
            return render_template("clientes/form.html", cliente=cliente, form=request.form)

        cliente.nombre = nombre
        cliente.apellido = apellido
        cliente.telefono = request.form.get("telefono", "").strip()
        cliente.email = request.form.get("email", "").strip()
        cliente.direccion = request.form.get("direccion", "").strip()
        cliente.notas = request.form.get("notas", "").strip()
        db.session.commit()
        flash("Cliente actualizado.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template("clientes/form.html", cliente=cliente, form=None)


@bp.route("/clientes/<int:cliente_id>/eliminar", methods=["POST"])
def eliminar_cliente(cliente_id):
    cliente = Cliente.query.get_or_404(cliente_id)
    db.session.delete(cliente)
    db.session.commit()
    flash("Cliente y su historial fueron eliminados.", "success")
    return redirect(url_for("main.listar_clientes"))


# ---------------------------------------------------------------------------
# Recetas
# ---------------------------------------------------------------------------

@bp.route("/clientes/<int:cliente_id>/recetas/nueva", methods=["GET", "POST"])
def nueva_receta(cliente_id):
    cliente = Cliente.query.get_or_404(cliente_id)
    if request.method == "POST":
        receta = Receta(
            cliente_id=cliente.id,
            fecha=parse_date(request.form.get("fecha")) or date.today(),
            doctor=request.form.get("doctor", "").strip(),
            tipo_lente=request.form.get("tipo_lente", "").strip(),
            od_esfera=request.form.get("od_esfera", "").strip(),
            od_cilindro=request.form.get("od_cilindro", "").strip(),
            od_eje=request.form.get("od_eje", "").strip(),
            od_adicion=request.form.get("od_adicion", "").strip(),
            oi_esfera=request.form.get("oi_esfera", "").strip(),
            oi_cilindro=request.form.get("oi_cilindro", "").strip(),
            oi_eje=request.form.get("oi_eje", "").strip(),
            oi_adicion=request.form.get("oi_adicion", "").strip(),
            distancia_pupilar=request.form.get("distancia_pupilar", "").strip(),
            observaciones=request.form.get("observaciones", "").strip(),
        )
        db.session.add(receta)
        db.session.commit()
        flash("Receta agregada.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template(
        "recetas/form.html", cliente=cliente, receta=None, tipos_lente=TIPOS_LENTE
    )


@bp.route("/recetas/<int:receta_id>/editar", methods=["GET", "POST"])
def editar_receta(receta_id):
    receta = Receta.query.get_or_404(receta_id)
    cliente = receta.cliente
    if request.method == "POST":
        receta.fecha = parse_date(request.form.get("fecha")) or receta.fecha
        receta.doctor = request.form.get("doctor", "").strip()
        receta.tipo_lente = request.form.get("tipo_lente", "").strip()
        receta.od_esfera = request.form.get("od_esfera", "").strip()
        receta.od_cilindro = request.form.get("od_cilindro", "").strip()
        receta.od_eje = request.form.get("od_eje", "").strip()
        receta.od_adicion = request.form.get("od_adicion", "").strip()
        receta.oi_esfera = request.form.get("oi_esfera", "").strip()
        receta.oi_cilindro = request.form.get("oi_cilindro", "").strip()
        receta.oi_eje = request.form.get("oi_eje", "").strip()
        receta.oi_adicion = request.form.get("oi_adicion", "").strip()
        receta.distancia_pupilar = request.form.get("distancia_pupilar", "").strip()
        receta.observaciones = request.form.get("observaciones", "").strip()
        db.session.commit()
        flash("Receta actualizada.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template(
        "recetas/form.html", cliente=cliente, receta=receta, tipos_lente=TIPOS_LENTE
    )


@bp.route("/recetas/<int:receta_id>/eliminar", methods=["POST"])
def eliminar_receta(receta_id):
    receta = Receta.query.get_or_404(receta_id)
    cliente_id = receta.cliente_id
    db.session.delete(receta)
    db.session.commit()
    flash("Receta eliminada.", "success")
    return redirect(url_for("main.ver_cliente", cliente_id=cliente_id))


# ---------------------------------------------------------------------------
# Ordenes de servicio
# ---------------------------------------------------------------------------

@bp.route("/ordenes")
def listar_ordenes():
    estado = request.args.get("estado", "").strip()
    q = request.args.get("q", "").strip()

    query = Orden.query.join(Cliente)
    if estado:
        query = query.filter(Orden.estado == estado)
    if q:
        like = f"%{q}%"
        query = query.filter(
            db.or_(Cliente.nombre.ilike(like), Cliente.apellido.ilike(like))
        )
    ordenes = query.order_by(Orden.fecha_ingreso.desc()).all()
    return render_template(
        "ordenes/lista.html",
        ordenes=ordenes,
        estados=ESTADOS_ORDEN,
        estado=estado,
        q=q,
    )


@bp.route("/clientes/<int:cliente_id>/ordenes/nueva", methods=["GET", "POST"])
def nueva_orden(cliente_id):
    cliente = Cliente.query.get_or_404(cliente_id)
    if request.method == "POST":
        tipo_servicio = request.form.get("tipo_servicio", "").strip()
        if not tipo_servicio:
            flash("El tipo de servicio es obligatorio.", "error")
            return render_template(
                "ordenes/form.html",
                cliente=cliente,
                orden=None,
                tipos_servicio=TIPOS_SERVICIO,
                estados=ESTADOS_ORDEN,
                form=request.form,
            )

        receta_id = request.form.get("receta_id") or None
        orden = Orden(
            cliente_id=cliente.id,
            receta_id=int(receta_id) if receta_id else None,
            tipo_servicio=tipo_servicio,
            descripcion=request.form.get("descripcion", "").strip(),
            estado=request.form.get("estado", "Pendiente"),
            fecha_ingreso=parse_date(request.form.get("fecha_ingreso")) or date.today(),
            fecha_entrega_estimada=parse_date(request.form.get("fecha_entrega_estimada")),
            costo=parse_entero(request.form.get("costo")),
            anticipo=parse_entero(request.form.get("anticipo")),
            notas=request.form.get("notas", "").strip(),
        )
        db.session.add(orden)
        db.session.commit()
        flash("Orden de servicio creada.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template(
        "ordenes/form.html",
        cliente=cliente,
        orden=None,
        tipos_servicio=TIPOS_SERVICIO,
        estados=ESTADOS_ORDEN,
        form=None,
    )


@bp.route("/ordenes/<int:orden_id>/editar", methods=["GET", "POST"])
def editar_orden(orden_id):
    orden = Orden.query.get_or_404(orden_id)
    cliente = orden.cliente
    if request.method == "POST":
        tipo_servicio = request.form.get("tipo_servicio", "").strip()
        if not tipo_servicio:
            flash("El tipo de servicio es obligatorio.", "error")
            return render_template(
                "ordenes/form.html",
                cliente=cliente,
                orden=orden,
                tipos_servicio=TIPOS_SERVICIO,
                estados=ESTADOS_ORDEN,
                form=request.form,
            )

        receta_id = request.form.get("receta_id") or None
        orden.receta_id = int(receta_id) if receta_id else None
        orden.tipo_servicio = tipo_servicio
        orden.descripcion = request.form.get("descripcion", "").strip()
        orden.estado = request.form.get("estado", orden.estado)
        orden.fecha_ingreso = parse_date(request.form.get("fecha_ingreso")) or orden.fecha_ingreso
        orden.fecha_entrega_estimada = parse_date(request.form.get("fecha_entrega_estimada"))
        orden.fecha_entrega_real = parse_date(request.form.get("fecha_entrega_real"))
        orden.costo = parse_entero(request.form.get("costo"))
        orden.anticipo = parse_entero(request.form.get("anticipo"))
        orden.notas = request.form.get("notas", "").strip()

        if orden.estado == "Entregado" and not orden.fecha_entrega_real:
            orden.fecha_entrega_real = date.today()

        db.session.commit()
        flash("Orden actualizada.", "success")
        return redirect(url_for("main.ver_cliente", cliente_id=cliente.id))

    return render_template(
        "ordenes/form.html",
        cliente=cliente,
        orden=orden,
        tipos_servicio=TIPOS_SERVICIO,
        estados=ESTADOS_ORDEN,
        form=None,
    )


@bp.route("/ordenes/<int:orden_id>/eliminar", methods=["POST"])
def eliminar_orden(orden_id):
    orden = Orden.query.get_or_404(orden_id)
    cliente_id = orden.cliente_id
    db.session.delete(orden)
    db.session.commit()
    flash("Orden eliminada.", "success")
    return redirect(url_for("main.ver_cliente", cliente_id=cliente_id))


# ---------------------------------------------------------------------------
# Copia de seguridad
# ---------------------------------------------------------------------------

@bp.route("/respaldo")
def respaldo():
    return render_template("respaldo/index.html")


@bp.route("/respaldo/exportar")
def exportar_respaldo():
    data = backup.export_data()
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    filename = f"respaldo_optica_{datetime.now().strftime('%Y%m%d_%H%M')}.json"
    return Response(
        payload,
        mimetype="application/json",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@bp.route("/respaldo/restaurar", methods=["POST"])
def restaurar_respaldo():
    archivo = request.files.get("archivo")
    if not archivo or not archivo.filename:
        flash("Seleccioná un archivo de respaldo para restaurar.", "error")
        return redirect(url_for("main.respaldo"))

    try:
        data = json.load(archivo.stream)
        backup.import_data(data)
    except (ValueError, KeyError, TypeError):
        flash("El archivo no es un respaldo válido.", "error")
        return redirect(url_for("main.respaldo"))

    flash("Datos restaurados desde el respaldo.", "success")
    return redirect(url_for("main.dashboard"))
