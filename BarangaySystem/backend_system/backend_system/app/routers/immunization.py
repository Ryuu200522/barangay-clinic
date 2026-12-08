from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db


router = APIRouter(
    prefix="/immunization",
    tags=["Immunization Record"]
)
# READ all -> GET /immunization
@router.get("/", response_model=List[schemas.ImmunizationResponse])
def read_immunization(db: Session = Depends(get_db)):
    return crud.get_immunization_records(db)

# READ one -> GET /barangayinfo/{immunization_id}
@router.get("/{immunization_id}", response_model=schemas.ImmunizationResponse)
def read_immunization_by_id(immunization_id: int, db: Session = Depends(get_db)):
    immunization = crud.get_immunization_records(db, immunization_id)
    if immunization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Immunization record not found"
        )
    return immunization

# CREATE -> POST /barangayinfo
@router.post(
    "/",
    response_model=schemas.ImmunizationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_immunization(
    immunization: schemas.ImmunizationCreate,
    db: Session = Depends(get_db)
):
    return crud.create_immunization(db, immunization)


# UPDATE -> PUT /barangayinfo/{immunization_id}
@router.put("/{immunization_id}", response_model=schemas.ImmunizationResponse)
def update_immunization(
    immunization_id: int,
    immunization: schemas.ImmunizationUpdate,
    db: Session = Depends(get_db)
):
    updated = crud.update_immunization(db, immunization_id, immunization)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Immunization record not found"
        )
    return updated

# DELETE -> DELETE /barangayinfo/{immunization_id}
@router.delete("/{immunization_id}")
def delete_immunization(
    immunization_id: int,
    db: Session = Depends(get_db)
):
    deleted = crud.delete_immunization(db, immunization_id)
    if deleted is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Immunization record not found"
        )
    return {"message": "Immunization record deleted successfully"}
