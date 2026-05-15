from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas import BookCreate, BookUpdate, BookOut
from crud import get_all_books, get_book_by_id, create_book, update_book, delete_book
from auth import get_current_user, require_admin
from typing import List

router = APIRouter(prefix="/books", tags=["Books"])

@router.get("/available", response_model=List[BookOut])
def list_available_books(db: Session = Depends(get_db), _=Depends(get_current_user)):
    """Returns only available books — used by borrower dropdowns."""
    from models import Book
    return db.query(Book).filter(Book.availability_status == "available").all()

@router.get("/", response_model=List[BookOut])
def list_books(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_all_books(db)

@router.get("/{book_id}", response_model=BookOut)
def get_book(book_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_book_by_id(db, book_id)

@router.post("/", response_model=BookOut, status_code=201)
def add_book(data: BookCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return create_book(db, data)

@router.put("/{book_id}", response_model=BookOut)
def edit_book(book_id: int, data: BookUpdate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return update_book(db, book_id, data)

@router.delete("/{book_id}")
def remove_book(book_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    return delete_book(db, book_id)
