from sqlalchemy.orm import Session
from . import models

def resumen_financiero(db: Session):
    ingresos = sum(m.monto for m in db.query(models.Movimiento).filter(models.Movimiento.tipo == "ingreso"))
    egresos = sum(m.monto for m in db.query(models.Movimiento).filter(models.Movimiento.tipo == "egreso"))
    return {
        "ingresos": ingresos,
        "egresos": egresos,
        "saldo": ingresos - egresos
    }
