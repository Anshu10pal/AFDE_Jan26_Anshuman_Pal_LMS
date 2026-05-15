from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas import BorrowerCreate, BorrowerUpdate, BorrowerOut
from crud import get_all_borrowers, get_borrower_by_id, create_borrower, update_borrower, delete_borrower
from auth import get_current_user, require_admin
import models
from typing import List

router = APIRouter(prefix="/borrowers", tags=["Borrowers"])

@router.get("/me", response_model=BorrowerOut)
def get_my_profile(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Borrower can fetch their own profile without admin rights."""
    if isinstance(current_user, models.Borrower):
        return current_user
    from fastapi import HTTPException
    raise HTTPException(status_code=403, detail="Only borrowers can access this endpoint")

@router.get("/", response_model=List[BorrowerOut])
def list_borrowers(db: Session = Depends(get_db), _=Depends(require_admin)):
    return get_all_borrowers(db)

@router.get("/{borrower_id}", response_model=BorrowerOut)
def get_borrower(borrower_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_borrower_by_id(db, borrower_id)

@router.post("/", response_model=BorrowerOut, status_code=201)
def add_borrower(data: BorrowerCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return create_borrower(db, data)

@router.put("/{borrower_id}", response_model=BorrowerOut)
def edit_borrower(borrower_id: int, data: BorrowerUpdate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return update_borrower(db, borrower_id, data)

@router.delete("/{borrower_id}")
def remove_borrower(borrower_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    return delete_borrower(db, borrower_id)
