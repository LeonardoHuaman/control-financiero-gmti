from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import SessionLocal
from .. import models, schemas

router = APIRouter(prefix="/inyecciones", tags=["Inyecciones"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[schemas.InyeccionOut])
def listar(db: Session = Depends(get_db)):
    return db.query(models.Inyeccion).order_by(models.Inyeccion.fecha.desc()).all()

@router.post("/", response_model=schemas.InyeccionOut)
def crear(data: schemas.InyeccionCreate, db: Session = Depends(get_db)):
    inj = models.Inyeccion(**data.dict())
    db.add(inj)
    db.commit()
    db.refresh(inj)
    return inj
