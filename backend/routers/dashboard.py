from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from crud import get_admin_dashboard, get_borrower_dashboard
from auth import get_current_user, require_admin
import models

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/admin")
def admin_dashboard(db: Session = Depends(get_db), _=Depends(require_admin)):
    return get_admin_dashboard(db)

@router.get("/borrower/me")
def my_borrower_dashboard(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Borrower fetches their own dashboard without knowing their ID."""
    if not isinstance(current_user, models.Borrower):
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Borrower access only")
    return get_borrower_dashboard(db, current_user.borrower_id)

@router.get("/borrower/{borrower_id}")
def borrower_dashboard(borrower_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_borrower_dashboard(db, borrower_id)
