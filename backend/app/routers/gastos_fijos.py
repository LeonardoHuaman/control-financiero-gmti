from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import SessionLocal
from .. import models, schemas

router = APIRouter(prefix="/gastos-fijos", tags=["Gastos Fijos"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")
def listar(db: Session = Depends(get_db)):
    return db.query(models.GastoFijo).all()

@router.post("/")
def crear(data: schemas.GastoFijoCreate, db: Session = Depends(get_db)):
    g = models.GastoFijo(**data.dict())
    db.add(g)
    db.commit()
    return g

@router.post("/{id}/pago")
def pagar(id: int, data: schemas.PagoGastoFijoCreate, db: Session = Depends(get_db)):
    pago = models.PagoGastoFijo(gasto_fijo_id=id, **data.dict())
    mov = models.Movimiento(
        fecha=data.fecha,
        concepto="Pago gasto fijo",
        tipo="egreso",
        monto=data.monto,
        medio=data.medio,
        responsable="Sistema",
        categoria="gasto_fijo",
        referencia_id=id
    )
    db.add_all([pago, mov])
    db.commit()
    return {"ok": True}
