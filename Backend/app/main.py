from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.session import Base, engine
from app.models import models  # noqa: F401
from app.routers import auth, chatbot, contact, dishes, orders, payments, roles, services, users

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Latinoamericanos API",
    description="Backend REST API con FastAPI y PostgreSQL para el proyecto Latinoamericanos",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        settings.FRONTEND_URL.rstrip("/"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(contact.router)
app.include_router(users.router)
app.include_router(roles.router)
app.include_router(dishes.router)
app.include_router(services.router)
app.include_router(orders.router)
app.include_router(payments.router)
app.include_router(chatbot.router)


@app.get("/")
def root():
    return {"status": "ok", "message": "API Latinoamericanos funcionando"}
