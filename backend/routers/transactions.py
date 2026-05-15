from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas import BorrowRequest, ReturnRequest, TransactionOut
from crud import borrow_book, return_book, get_all_transactions, search_books, get_borrower_transactions
from auth import get_current_user, require_admin
import models
from typing import List

router = APIRouter(tags=["Transactions & Search"])

@router.post("/borrow", response_model=TransactionOut, status_code=201)
def borrow(data: BorrowRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return borrow_book(db, data.book_id, data.borrower_id)

@router.post("/return", response_model=TransactionOut)
def return_borrowed(data: ReturnRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return return_book(db, data.transaction_id)

@router.get("/transactions", response_model=List[TransactionOut])
def list_transactions(db: Session = Depends(get_db), _=Depends(require_admin)):
    return get_all_transactions(db)

@router.get("/transactions/my", response_model=List[TransactionOut])
def my_transactions(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Borrower fetches their own transactions without knowing their ID."""
    if not isinstance(current_user, models.Borrower):
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Borrower access only")
    return get_borrower_transactions(db, current_user.borrower_id)

@router.get("/transactions/borrower/{borrower_id}", response_model=List[TransactionOut])
def borrower_transactions(borrower_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_borrower_transactions(db, borrower_id)

@router.get("/search")
def search(q: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return search_books(db, q)
