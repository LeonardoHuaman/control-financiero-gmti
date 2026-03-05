from pydantic import BaseModel
from datetime import date

# =========================
# MOVIMIENTOS
# =========================

class MovimientoCreate(BaseModel):
    fecha: date
    concepto: str
    tipo: str
    monto: float
    medio: str
    responsable: str
    categoria: str
    referencia_id: int | None = None


class MovimientoOut(MovimientoCreate):
    id: int

    class Config:
        from_attributes = True


# =========================
# DEUDAS
# =========================

class DeudaCreate(BaseModel):
    acreedor: str
    monto_original: float
    interes: float
    periodicidad: str
    prioridad: str  # NUEVO


class DeudaOut(DeudaCreate):
    id: int
    estado: str

    class Config:
        from_attributes = True


class PagoDeudaCreate(BaseModel):
    fecha: date
    monto: float
    interes_pagado: float
    medio: str
    observacion: str


# =========================
# GASTOS FIJOS
# =========================

class GastoFijoCreate(BaseModel):
    nombre: str
    descripcion: str
    monto_base: float
    dia_pago: int
    periodicidad: str


class GastoFijoOut(GastoFijoCreate):
    id: int
    estado: str

    class Config:
        from_attributes = True


class PagoGastoFijoCreate(BaseModel):
    fecha: date
    monto: float
    medio: str
    observacion: str


# =========================
# INYECCIONES
# =========================

class InyeccionCreate(BaseModel):
    fecha: date
    proyecto: str
    monto: float


class InyeccionOut(InyeccionCreate):
    id: int

    class Config:
        from_attributes = True

# =========================
# RENDICIÓN DE CUENTAS
# =========================

class RendicionCreate(BaseModel):
    titulo: str | None = None
    fecha: date
    observacion: str | None = None


class RendicionUpdate(BaseModel):
    titulo: str


class RendicionDetalleCreate(BaseModel):
    tipo: str
    descripcion: str
    monto: float
    medio: str | None = None
    responsable: str | None = None

class RendicionDetalleOut(BaseModel):
    id: int
    tipo: str
    descripcion: str
    monto: float

    class Config:
        from_attributes = True


class RendicionCuentaOut(BaseModel):
    id: int
    titulo: str
    fecha: date
    observacion: str | None
    detalles: list[RendicionDetalleOut]

    class Config:
        from_attributes = True



class RendicionOut(BaseModel):
    id: int
    titulo: str
    fecha: date
    observacion: str | None
    saldo: float

    class Config:
        from_attributes = True
        
class RendicionDetalleUpdate(BaseModel):
    descripcion: str
    monto: float
    medio: str | None = None
    responsable: str | None = None
