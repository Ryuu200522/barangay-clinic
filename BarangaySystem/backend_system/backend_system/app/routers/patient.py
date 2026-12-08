from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(
    prefix="/patients",
    tags=["Patients Record"]
)
# READ all -> GET /barangayinfo
@router.get("/", response_model=List[schemas.PatientResponse])
def read_patients(db: Session = Depends(get_db)):
    return crud.get_patient_record(db)


# READ one -> GET /barangayinfo/{patient_id}
@router.get("/{patient_id}", response_model=schemas.PatientResponse)
def read_patients(patient_id: int, db: Session = Depends(get_db)):
    patient = crud.get_patient_record(db, patient_id)
    if patient is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    return patient


# CREATE -> POST /barangayinfo
@router.post(
    "/",
    response_model=schemas.PatientResponse,
    status_code=status.HTTP_201_CREATED
)
def create_patients(
    patient: schemas.PatientCreate,
    db: Session = Depends(get_db)
):
    return crud.create_patient_record(db, patient)


# UPDATE -> PUT /barangayinfo/{patient_id}
@router.put("/{patient_id}", response_model=schemas.PatientResponse)
def update_patients(
    patient_id: int,
    patient: schemas.PatientUpdate,
    db: Session = Depends(get_db)
):
    updated = crud.update_patient_record(db, patient_id, patient)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    return updated


# DELETE -> DELETE /barangayinfo/{patient_id}
@router.delete("/{patient_id}")
def delete_patient_record(
    patient_id: int,
    db: Session = Depends(get_db)
):
    deleted = crud.delete_patient_record(db, patient_id)
    if deleted is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="BarangayInfo not found"
        )
    return {"message": "BarangayInfo deleted successfully"}


