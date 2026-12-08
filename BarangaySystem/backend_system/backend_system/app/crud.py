from sqlalchemy.orm import Session
from . import models, schemas
from fastapi import HTTPException


# READ all patient records
def get_patient_record(db: Session, patient_id: int | None = None):
    query = db.query(models.PatientRecord)
    if patient_id is not None:
        return query.filter(models.PatientRecord.patient_id == patient_id).first()
    return query.all()


# CREATE a new patient record
def create_patient_record(db: Session, patient: schemas.PatientCreate):
    new_patient = models.PatientRecord(
        first_name=patient.first_name,
        last_name=patient.last_name,
        birth_date=patient.birth_date,
        gender=patient.gender,
        address=patient.address,
        contact_no=patient.contact_no,
        email=patient.email,
    )
    
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    return new_patient


# UPDATE an existing patient record
def update_patient_record(db: Session, patient_id: int, patient: schemas.PatientUpdate):
    existing = get_patient_record(db, patient_id)
    if existing is None:
        return None
    existing.first_name = patient.first_name
    existing.last_name = patient.last_name
    existing.birth_date = patient.birth_date
    existing.gender = patient.gender
    existing.address = patient.address
    existing.contact_no = patient.contact_no
    existing.email = patient.email
    db.commit()
    db.refresh(existing)
    return existing


# DELETE a patient record
def delete_patient_record(db: Session, patient_id: int):
    existing = get_patient_record(db, patient_id)
    if existing is None:
        return None
    db.delete(existing)
    db.commit()
    return existing





# READ all Immunization records
def get_immunization_records(db: Session, immunization_id: int | None = None):
    query = db.query(models.ImmunizationRecord)
    if immunization_id is not None:
        return query.filter(models.ImmunizationRecord.immunization_id == immunization_id).first()
    return query.all()


# CREATE a new immunization record
def create_immunization(db: Session, immunization: schemas.ImmunizationCreate):
    new_immunization = models.ImmunizationRecord(
        patient_id=immunization.patient_id,
        diagnosis=immunization.diagnosis,
        vaccine_name=immunization.vaccine_name,
        dose_number=immunization.dose_number,
        date_administered=immunization.date_administered,
        administered_by=immunization.administered_by,
    )
    db.add(new_immunization)
    db.commit()
    db.refresh(new_immunization)
    return new_immunization


# UPDATE an existing immunization record
def update_immunization(db: Session, immunization_id: int, immunization: schemas.ImmunizationUpdate):
    existing = get_immunization_records(db, immunization_id)
    if existing is None:
        return None
    existing.patient_id = immunization.patient_id
    existing.diagnosis = immunization.diagnosis
    existing.vaccine_name = immunization.vaccine_name
    existing.dose_number = immunization.dose_number
    existing.date_administered = immunization.date_administered
    existing.administered_by = immunization.administered_by
    db.commit()
    db.refresh(existing)
    return existing


# DELETE an immunization record
def delete_immunization(db: Session, immunization_id: int):
    existing = get_immunization_records(db, immunization_id)
    if existing is None:
        return None
    db.delete(existing)
    db.commit()
    return existing


  


# READ all Medical Inventory Records
def get_medical_inventory(db: Session, inventory_id: int | None = None):
    query = db.query(models.MedicalInventory)
    if inventory_id is not None:
        return query.filter(models.MedicalInventory.code_id == inventory_id).first()
    return query.all()


# CREATE a new medical inventory record
def create_medical_inventory(db: Session, inventory: schemas.MedicalInventoryCreate):
    new_inventory = models.MedicalInventory(
        item_name=inventory.item_name,
        quantity=inventory.quantity,
        expiration_date=inventory.expiration_date,
        supplier=inventory.supplier,
        status=inventory.status,
    )
    db.add(new_inventory)
    db.commit()
    db.refresh(new_inventory)
    return new_inventory


# UPDATE an existing medical inventory record
def update_medical_inventory(db: Session, inventory_id: int, inventory: schemas.MedicalInventoryUpdate):
    existing = get_medical_inventory(db, inventory_id)
    if existing is None:
        return None
    existing.item_name = inventory.item_name
    existing.quantity = inventory.quantity
    existing.expiration_date = inventory.expiration_date
    existing.supplier = inventory.supplier
    existing.status = inventory.status
    db.commit()
    db.refresh(existing)
    return existing


# DELETE a medical inventory record
def delete_medical_inventory(db: Session, inventory_id: int):
    existing = get_medical_inventory(db, inventory_id)
    if existing is None:
        return None
    db.delete(existing)
    db.commit()
    return existing