from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import SessionLocal
from .. import models, schemas, crud

router = APIRouter(prefix="/movimientos", tags=["Movimientos"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[schemas.MovimientoOut])
def listar(db: Session = Depends(get_db)):
    return db.query(models.Movimiento).order_by(models.Movimiento.fecha.desc()).all()

@router.post("/", response_model=schemas.MovimientoOut)
def crear(data: schemas.MovimientoCreate, db: Session = Depends(get_db)):
    mov = models.Movimiento(**data.dict())
    db.add(mov)
    db.commit()
    db.refresh(mov)
    return mov

@router.put("/{id}", response_model=schemas.MovimientoOut)
def actualizar(id: int, data: schemas.MovimientoCreate, db: Session = Depends(get_db)):
    mov = db.query(models.Movimiento).filter(models.Movimiento.id == id).first()
    if not mov:
        raise HTTPException(status_code=404, detail="Movimiento no encontrado")

    for key, value in data.dict().items():
        setattr(mov, key, value)

    db.commit()
    db.refresh(mov)
    return mov

@router.delete("/{id}")
def eliminar(id: int, db: Session = Depends(get_db)):
    mov = db.query(models.Movimiento).filter(models.Movimiento.id == id).first()
    if not mov:
        raise HTTPException(status_code=404, detail="Movimiento no encontrado")

    db.delete(mov)
    db.commit()
    return {"ok": True}


@router.get("/resumen")
def resumen(db: Session = Depends(get_db)):
    return crud.resumen_financiero(db)
