from pydantic import BaseModel
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from fastapi import FastAPI


# Fields shared by every patient record schema
class PatientBase(BaseModel):
    first_name: str
    last_name: str
    birth_date: str
    gender: str
    address: Optional[str] = None
    contact_no: Optional[str] = None
    email: Optional[str] = None


# Data the client sends when CREATING a patient record
class PatientCreate(PatientBase):
    pass


# Data the client sends when UPDATING a patient record
class PatientUpdate(PatientBase):
    pass

class PatientResponse(PatientBase):
    patient_id: int
    model_config = ConfigDict(from_attributes=True)
    

# Fields shared by every immunization record schema
class ImmunizationBase(BaseModel):
    patient_id: int
    diagnosis: str
    vaccine_name: str
    dose_number: int
    date_administered: str
    administered_by: Optional[str] = None


class ImmunizationCreate(ImmunizationBase):
    pass


class ImmunizationUpdate(ImmunizationBase):
    pass


class ImmunizationResponse(ImmunizationBase):
    immunization_id: int
    model_config = ConfigDict(from_attributes=True)



# Fields shared by every medical inventory schema
class MedicalBase(BaseModel):
    item_name: str
    quantity: int
    expiration_date: Optional[str] = None
    supplier: Optional[str] = None
    status: Optional[str] = None  # New field for status

class MedicalInventoryCreate(MedicalBase):
    pass

class MedicalInventoryUpdate(MedicalBase):
    pass

class MedicalInventoryResponse(MedicalBase):
    code_id: int
    model_config = ConfigDict(from_attributes=True)

