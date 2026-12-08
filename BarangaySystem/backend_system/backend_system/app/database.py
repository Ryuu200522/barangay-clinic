import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from fastapi import APIRouter, Depends, HTTPException

# Load the secret settings from the .env file
load_dotenv()
 
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")
 
# Build the connection string MySQL understands
DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
 
# The engine is the core connection to the database
engine = create_engine(DATABASE_URL)
 
# A session factory: each request gets its own session
SessionLocal = sessionmaker(autocommit=False,
                            autoflush=False,
                            bind=engine)
 
# Base class that our table models will inherit from
Base = declarative_base()

 
# Dependency: give a session, then always close it
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
