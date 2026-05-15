from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from schemas import LoginRequest, TokenOut, ManagerCreate, ManagerOut
from auth import verify_password, create_access_token, get_current_user, require_admin
import models, crud

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=TokenOut)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    identifier = data.identifier.strip()

    # Try Manager first (by email or LMSM ID)
    manager = db.query(models.Manager).filter(
        (models.Manager.email == identifier) | (models.Manager.lmsm_id == identifier)
    ).first()
    if manager and verify_password(data.password, manager.hashed_password):
        token = create_access_token({"sub": str(manager.id), "role": "admin"})
        return TokenOut(access_token=token, token_type="bearer", role="admin", name=manager.name, lms_id=manager.lmsm_id)

    # Try Borrower (by email or LMSB ID)
    borrower = db.query(models.Borrower).filter(
        (models.Borrower.email == identifier) | (models.Borrower.lmsb_id == identifier)
    ).first()
    if borrower and verify_password(data.password, borrower.hashed_password):
        token = create_access_token({"sub": str(borrower.borrower_id), "role": "borrower"})
        return TokenOut(access_token=token, token_type="bearer", role="borrower", name=borrower.borrower_name, lms_id=borrower.lmsb_id)

    raise HTTPException(status_code=401, detail="Invalid credentials")

@router.get("/me")
def me(current_user=Depends(get_current_user)):
    return {
        "name": getattr(current_user, "name", None) or getattr(current_user, "borrower_name", None),
        "role": current_user.role,
        "lms_id": getattr(current_user, "lmsm_id", None) or getattr(current_user, "lmsb_id", None),
        "email": current_user.email
    }

@router.post("/managers", response_model=ManagerOut)
def add_manager(data: ManagerCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return crud.create_manager(db, data)
