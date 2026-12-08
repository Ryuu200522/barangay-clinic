from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import immunization
from .database import engine
from .routers import patient
from .routers import medical
from . import models


# Create database tables from our models (runs once at startup)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Barangay Information System API", version="1.0.0")

# Allow the frontend dev server to access this API during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "https://vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patient.router)
app.include_router(immunization.router)
app.include_router(medical.router)

@app.get("/")
def home():
    return {"message": "Welcome to the Barangay Information System API"}

