from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from ..database import SessionLocal
from .. import models, schemas

router = APIRouter(prefix="/deudas", tags=["Deudas"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================
# LISTAR DEUDAS
# =========================
@router.get("/")
def listar(db: Session = Depends(get_db)):
    return db.query(models.Deuda).all()


# =========================
# CREAR DEUDA
# =========================
@router.post("/")
def crear(data: schemas.DeudaCreate, db: Session = Depends(get_db)):
    deuda = models.Deuda(**data.dict())
    db.add(deuda)
    db.commit()
    db.refresh(deuda)
    return deuda


# =========================
# REGISTRAR PAGO DE DEUDA
# =========================
@router.post("/{id}/pago")
def pagar_deuda(
    id: int,
    data: schemas.PagoDeudaCreate,
    db: Session = Depends(get_db)
):
    deuda = db.query(models.Deuda).filter(models.Deuda.id == id).first()

    if not deuda:
        raise HTTPException(status_code=404, detail="Deuda no encontrada")

    # 1️⃣ Guardar pago
    pago = models.PagoDeuda(
        deuda_id=id,
        fecha=data.fecha,
        monto=data.monto,
        interes_pagado=data.interes_pagado,
        observacion=data.observacion
    )

    # 2️⃣ Registrar movimiento
    movimiento = models.Movimiento(
        fecha=data.fecha,
        concepto=f"Pago deuda acreedor: {deuda.acreedor}",
        tipo="Egreso",
        monto=data.monto + data.interes_pagado,
        medio=data.medio,
        responsable="Fernanda",
        categoria="deuda",
        referencia_id=id
    )

    db.add_all([pago, movimiento])
    db.commit()

    return {"status": "pago registrado"}


# =========================
# VER PAGOS DE UNA DEUDA
# =========================
@router.get("/{id}/pagos")
def ver_pagos(id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.PagoDeuda)
        .filter(models.PagoDeuda.deuda_id == id)
        .all()
    )

# =========================
# ACTUALIZAR DEUDA
# =========================
@router.put("/{id}")
def actualizar_deuda(
    id: int,
    data: schemas.DeudaCreate,
    db: Session = Depends(get_db)
):
    deuda = db.query(models.Deuda).filter(models.Deuda.id == id).first()

    if not deuda:
        raise HTTPException(status_code=404, detail="Deuda no encontrada")

    deuda.acreedor = data.acreedor
    deuda.monto_original = data.monto_original
    deuda.interes = data.interes
    deuda.periodicidad = data.periodicidad
    deuda.prioridad = data.prioridad

    db.commit()
    db.refresh(deuda)

    return deuda


# =========================
# ELIMINAR DEUDA
# =========================
@router.delete("/{id}")
def eliminar_deuda(id: int, db: Session = Depends(get_db)):
    deuda = db.query(models.Deuda).filter(models.Deuda.id == id).first()

    if not deuda:
        raise HTTPException(status_code=404, detail="Deuda no encontrada")

    db.delete(deuda)
    db.commit()

    return {"status": "deuda eliminada"}
