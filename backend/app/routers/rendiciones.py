from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from ..database import SessionLocal
from .. import models, schemas

router = APIRouter(prefix="/rendiciones", tags=["Rendiciones"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================
# CREAR RENDICIÓN
# =========================
@router.post("/")
def crear(data: schemas.RendicionCreate, db: Session = Depends(get_db)):
    r = models.RendicionCuenta(
        titulo=data.titulo or "Nueva rendición",
        fecha=data.fecha,
        observacion=data.observacion
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


# =========================
# LISTAR RENDICIONES (CON SALDO)
# =========================
@router.get("/")
def listar(db: Session = Depends(get_db)):
    rendiciones = db.query(models.RendicionCuenta).all()
    resultado = []

    for r in rendiciones:
        ingresos = sum(d.monto for d in r.detalles if d.tipo == "Ingreso")
        egresos = sum(d.monto for d in r.detalles if d.tipo == "Egreso")

        resultado.append({
            "id": r.id,
            "titulo": r.titulo,
            "fecha": r.fecha,
            "saldo": ingresos - egresos
        })

    return resultado


# =========================
# VER DETALLE
# =========================
@router.get("/{id}")
def obtener_rendicion(id: int, db: Session = Depends(get_db)):
    r = db.query(models.RendicionCuenta).filter_by(id=id).first()

    if not r:
        raise HTTPException(status_code=404)

    return {
        "id": r.id,
        "titulo": r.titulo,
        "fecha": r.fecha,
        "publicada": r.publicada,  # 👈 IMPORTANTE
        "detalles": r.detalles
    }



# =========================
# ACTUALIZAR TITULO
# =========================
@router.put("/{id}")
def actualizar_titulo(
    id: int,
    data: schemas.RendicionUpdate,
    db: Session = Depends(get_db)
):
    r = db.query(models.RendicionCuenta).get(id)
    if not r:
        raise HTTPException(404)

    r.titulo = data.titulo
    db.commit()
    return r


# =========================
# AGREGAR FILA (ING / EGR)
# =========================
@router.post("/{id}/detalle")
def agregar_detalle(
    id: int,
    data: schemas.RendicionDetalleCreate,
    db: Session = Depends(get_db)
):
    detalle = models.RendicionDetalle(
        rendicion_id=id,
        tipo=data.tipo,
        descripcion=data.descripcion,
        monto=data.monto
    )
    db.add(detalle)
    db.commit()
    return detalle


# =========================
# ELIMINAR RENDICIÓN
# =========================
@router.delete("/{id}")
def eliminar(id: int, db: Session = Depends(get_db)):
    r = db.query(models.RendicionCuenta).get(id)
    if not r:
        raise HTTPException(404)

    db.delete(r)
    db.commit()
    return {"status": "eliminada"}

@router.post("/{id}/publicar")
def publicar_rendicion(id: int, db: Session = Depends(get_db)):
    rendicion = db.query(models.RendicionCuenta).filter_by(id=id).first()
    if not rendicion:
        raise HTTPException(status_code=404, detail="Rendición no encontrada")

    if rendicion.publicada:
        raise HTTPException(status_code=400, detail="La rendición ya fue publicada")

    # INGRESOS → uno por uno
    for d in rendicion.detalles:
        if d.tipo == "Ingreso":
            mov = models.Movimiento(
                fecha=rendicion.fecha,
                concepto=d.descripcion,
                tipo="Ingreso",
                monto=d.monto,
                medio=d.medio or "-",
                responsable=d.responsable or "-",
                categoria="rendicion",
                referencia_id=rendicion.id
            )
            db.add(mov)

    # EGRESOS → en paquete
    total_egresos = sum(d.monto for d in rendicion.detalles if d.tipo == "Egreso")
    if total_egresos > 0:
        mov = models.Movimiento(
            fecha=rendicion.fecha,
            concepto=rendicion.titulo,
            tipo="Egreso",
            monto=total_egresos,
            medio="-",
            responsable="-",
            categoria="rendicion",
            referencia_id=rendicion.id
        )
        db.add(mov)

    rendicion.publicada = True
    db.commit()

    return {"status": "publicada"}


@router.post("/{id}/actualizar")
def actualizar_rendicion(id: int, db: Session = Depends(get_db)):
    rendicion = db.query(models.RendicionCuenta).filter_by(id=id).first()
    if not rendicion:
        raise HTTPException(status_code=404, detail="Rendición no encontrada")

    if not rendicion.publicada:
        raise HTTPException(
            status_code=400,
            detail="La rendición no está publicada aún"
        )

    # 1️⃣ BORRAR movimientos anteriores
    db.query(models.Movimiento).filter(
        models.Movimiento.categoria == "rendicion",
        models.Movimiento.referencia_id == rendicion.id
    ).delete()

    # 2️⃣ VOLVER A CREAR (MISMA LÓGICA QUE PUBLICAR)
    for d in rendicion.detalles:
        if d.tipo == "Ingreso":
            mov = models.Movimiento(
                fecha=rendicion.fecha,
                concepto=d.descripcion,
                tipo="Ingreso",
                monto=d.monto,
                medio=d.medio or "-",
                responsable=d.responsable or "-",
                categoria="rendicion",
                referencia_id=rendicion.id
            )
            db.add(mov)

    total_egresos = sum(d.monto for d in rendicion.detalles if d.tipo == "Egreso")
    if total_egresos > 0:
        mov = models.Movimiento(
            fecha=rendicion.fecha,
            concepto=rendicion.titulo,
            tipo="Egreso",
            monto=total_egresos,
            medio="-",
            responsable="-",
            categoria="rendicion",
            referencia_id=rendicion.id
        )
        db.add(mov)

    db.commit()

    return {"status": "actualizada"}



@router.put("/detalle/{id}")
def actualizar_detalle(
    id: int,
    data: schemas.RendicionDetalleUpdate,
    db: Session = Depends(get_db)
):
    detalle = (
        db.query(models.RendicionDetalle)
        .filter(models.RendicionDetalle.id == id)
        .first()
    )

    if not detalle:
        raise HTTPException(status_code=404, detail="Detalle no encontrado")

    detalle.descripcion = data.descripcion
    detalle.monto = data.monto
    detalle.medio = data.medio
    detalle.responsable = data.responsable

    db.commit()
    db.refresh(detalle)

    return detalle

@router.delete("/detalle/{id}")
def eliminar_detalle(id: int, db: Session = Depends(get_db)):
    detalle = db.query(models.RendicionDetalle).filter(
        models.RendicionDetalle.id == id
    ).first()

    if not detalle:
        raise HTTPException(status_code=404, detail="Detalle no encontrado")

    db.delete(detalle)
    db.commit()

    return {"status": "detalle eliminado"}

