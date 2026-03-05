from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from .database import Base

# =========================
# MOVIMIENTOS
# =========================

class Movimiento(Base):
    __tablename__ = "movimientos"

    id = Column(Integer, primary_key=True)
    fecha = Column(Date)
    concepto = Column(String)
    tipo = Column(String)  # ingreso / egreso
    monto = Column(Float)
    medio = Column(String)
    responsable = Column(String)

    categoria = Column(String)  
    # manual | deuda | gasto_fijo | inyeccion

    referencia_id = Column(Integer, nullable=True)


# =========================
# DEUDAS
# =========================

class Deuda(Base):
    __tablename__ = "deudas"

    id = Column(Integer, primary_key=True)
    acreedor = Column(String)
    monto_original = Column(Float)
    interes = Column(Float)
    periodicidad = Column(String)
    prioridad = Column(String, default="Media")
    estado = Column(String, default="activa")

    pagos = relationship(
        "PagoDeuda",
        back_populates="deuda",
        cascade="all, delete-orphan"
    )

class PagoDeuda(Base):
    __tablename__ = "pagos_deuda"

    id = Column(Integer, primary_key=True)
    deuda_id = Column(Integer, ForeignKey("deudas.id"))

    fecha = Column(Date)
    monto = Column(Float)
    interes_pagado = Column(Float)
    medio = Column(String)
    observacion = Column(String)

    deuda = relationship("Deuda", back_populates="pagos")


# =========================
# GASTOS FIJOS
# =========================

class GastoFijo(Base):
    __tablename__ = "gastos_fijos"

    id = Column(Integer, primary_key=True)
    nombre = Column(String)

    descripcion = Column(String)
    # PLANILLA | SERVICIO | OTROS

    monto_base = Column(Float)

    dia_pago = Column(Integer)
    # 1 - 31

    periodicidad = Column(String)
    estado = Column(String, default="activo")

    pagos = relationship("PagoGastoFijo", back_populates="gasto")


class PagoGastoFijo(Base):
    __tablename__ = "pagos_gasto_fijo"

    id = Column(Integer, primary_key=True)
    gasto_fijo_id = Column(Integer, ForeignKey("gastos_fijos.id"))

    fecha = Column(Date)
    monto = Column(Float)
    medio = Column(String)
    observacion = Column(String)

    gasto = relationship("GastoFijo", back_populates="pagos")


# =========================
# INYECCIONES
# =========================

class Inyeccion(Base):
    __tablename__ = "inyecciones"

    id = Column(Integer, primary_key=True)
    fecha = Column(Date)
    proyecto = Column(String)
    monto = Column(Float)


# =========================
# RENDICIÓN DE CUENTAS
# =========================

class RendicionCuenta(Base):
    __tablename__ = "rendiciones_cuenta"

    id = Column(Integer, primary_key=True)
    titulo = Column(String)
    fecha = Column(Date)
    observacion = Column(String, nullable=True)
    publicada = Column(Boolean, default=False)

    detalles = relationship(
        "RendicionDetalle",
        back_populates="rendicion",
        cascade="all, delete-orphan"
    )




class RendicionDetalle(Base):
    __tablename__ = "rendicion_detalles"

    id = Column(Integer, primary_key=True)
    rendicion_id = Column(Integer, ForeignKey("rendiciones_cuenta.id"))

    tipo = Column(String)  # Ingreso | Egreso
    descripcion = Column(String)
    monto = Column(Float)

    medio = Column(String, nullable=True)
    responsable = Column(String, nullable=True)

    rendicion = relationship("RendicionCuenta", back_populates="detalles")


