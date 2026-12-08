from sqlalchemy import Column, ForeignKey, Integer, String
from .database import Base
 
  
class PatientRecord(Base):
    __tablename__ = "patient_records"
 
    patient_id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    birth_date = Column(String(50), nullable=False)
    gender = Column(String(20), nullable=False)
    address = Column(String(255), nullable=True)
    contact_no = Column(String(20), nullable=True)
    email = Column(String(100), nullable=True)

class ImmunizationRecord(Base):
    __tablename__ = "immunization_records"
 
    immunization_id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patient_records.patient_id"), nullable=False)
    diagnosis = Column(String(255), nullable=False)
    vaccine_name = Column(String(100), nullable=False)
    dose_number = Column(Integer, nullable=False)
    date_administered = Column(String(50), nullable=False)
    administered_by = Column(String(100), nullable=True)


class MedicalInventory(Base):
    __tablename__ = "medical_inventory"
 
    code_id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    expiration_date = Column(String(50), nullable=True)
    supplier = Column(String(100), nullable=True)
    status = Column(String(50), nullable=True)  # New field for status
