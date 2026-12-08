from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(
    prefix="/medical",
    tags=["Medical Inventory"]
)
# READ all -> GET /barangayinfo
@router.get("/", response_model=List[schemas.MedicalInventoryResponse])
def read_medical(db: Session = Depends(get_db)):
    return crud.get_medical_inventory(db)


# READ one -> GET /barangayinfo/{medical_id}
@router.get("/{code_id}", response_model=schemas.MedicalInventoryResponse)
def read_medical_by_id(code_id: int, db: Session = Depends(get_db)):
    inventory = crud.get_medical_inventory(db, code_id)
    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medical inventory item not found"
        )
    return inventory


# CREATE -> POST /barangayinfo
@router.post(
    "/",
    response_model=schemas.MedicalInventoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_medical_inventory(
    medical: schemas.MedicalInventoryCreate,
    db: Session = Depends(get_db)
):
    return crud.create_medical_inventory(db, medical)


# UPDATE -> PUT /barangayinfo/{code_id}
@router.put("/{code_id}", response_model=schemas.MedicalInventoryResponse)
def update_medical(
    code_id: int,
    medical: schemas.MedicalInventoryUpdate,
    db: Session = Depends(get_db)
):
    updated = crud.update_medical_inventory(db, code_id, medical)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medical inventory item not found"
        )
    return updated


# DELETE -> DELETE /barangayinfo/{code_id}
@router.delete("/{code_id}")
def delete_medical_inventory(
    code_id: int,
    db: Session = Depends(get_db)
):
    deleted = crud.delete_medical_inventory(db, code_id)
    if deleted is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medical inventory item not found"
        )
    return {"message": "Medical inventory item deleted successfully"}