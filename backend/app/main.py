from fastapi import FastAPI
from .database import engine, Base
from .routers import movimientos, deudas, gastos_fijos, inyecciones, dashboard, rendiciones
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Cerebro Financiero")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "*", 
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

app.include_router(movimientos.router)
app.include_router(deudas.router)
app.include_router(gastos_fijos.router)
app.include_router(inyecciones.router)
app.include_router(dashboard.router)
app.include_router(rendiciones.router)
