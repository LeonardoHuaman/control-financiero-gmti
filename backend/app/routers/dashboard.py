from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import SessionLocal
from .. import models

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")
def dashboard(db: Session = Depends(get_db)):
    ingresos = db.query(models.Movimiento).filter_by(tipo="Ingreso").all()
    egresos = db.query(models.Movimiento).filter_by(tipo="Egreso").all()

    saldo = sum(i.monto for i in ingresos) - sum(e.monto for e in egresos)

    deudas_alta = db.query(models.Deuda).filter_by(
        estado="activa",
        prioridad="Alta"
    ).all()

    return {
        "saldo": saldo,
        "ingresos": sum(i.monto for i in ingresos),
        "egresos": sum(e.monto for e in egresos),
        "deudas_prioritarias": deudas_alta
    }
