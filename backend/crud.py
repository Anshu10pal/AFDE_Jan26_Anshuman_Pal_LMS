from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from models import Book, Borrower, Transaction, Manager
from schemas import BookCreate, BookUpdate, BorrowerCreate, BorrowerUpdate, ManagerCreate
from datetime import datetime
from fastapi import HTTPException
from auth import hash_password

MAX_BORROW_LIMIT = 5


# ── ID Generators ─────────────────────────────────────────────
def generate_lmsb_id(db: Session) -> str:
    count = db.query(Borrower).count()
    return f"LMS{(count + 1):04d}"

def generate_lmsm_id(db: Session) -> str:
    count = db.query(Manager).count()
    num = count + 1
    # Format: LMSM0A1 — LMSM + digit + letter + digit
    letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    d1 = (num // 100) % 10
    l1 = letters[(num // 10) % 26]
    d2 = num % 10
    return f"LMSM{d1}{l1}{d2}"


# ── Managers ──────────────────────────────────────────────────
def create_manager(db: Session, data: ManagerCreate):
    lmsm_id = generate_lmsm_id(db)
    manager = Manager(
        lmsm_id=lmsm_id,
        name=data.name,
        email=data.email,
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role="admin"
    )
    db.add(manager)
    db.commit()
    db.refresh(manager)
    return manager

def get_all_managers(db: Session):
    return db.query(Manager).all()


# ── Borrowers ─────────────────────────────────────────────────
def get_all_borrowers(db: Session):
    return db.query(Borrower).all()

def get_borrower_by_id(db: Session, borrower_id: int):
    b = db.query(Borrower).filter(Borrower.borrower_id == borrower_id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Borrower not found")
    return b

def create_borrower(db: Session, data: BorrowerCreate):
    existing = db.query(Borrower).filter(Borrower.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    lmsb_id = generate_lmsb_id(db)
    borrower = Borrower(
        lmsb_id=lmsb_id,
        borrower_name=data.borrower_name,
        email=data.email,
        phone=data.phone,
        hashed_password=hash_password(data.password),
        role="borrower"
    )
    db.add(borrower)
    db.commit()
    db.refresh(borrower)
    return borrower

def update_borrower(db: Session, borrower_id: int, data: BorrowerUpdate):
    borrower = get_borrower_by_id(db, borrower_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(borrower, key, value)
    db.commit()
    db.refresh(borrower)
    return borrower

def delete_borrower(db: Session, borrower_id: int):
    borrower = get_borrower_by_id(db, borrower_id)
    db.delete(borrower)
    db.commit()
    return {"message": "Borrower deleted successfully"}


# ── Books ─────────────────────────────────────────────────────
def get_all_books(db: Session):
    return db.query(Book).all()

def get_book_by_id(db: Session, book_id: int):
    book = db.query(Book).filter(Book.book_id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book

def create_book(db: Session, data: BookCreate):
    book = Book(**data.model_dump())
    db.add(book)
    db.commit()
    db.refresh(book)
    return book

def update_book(db: Session, book_id: int, data: BookUpdate):
    book = get_book_by_id(db, book_id)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(book, key, value)
    db.commit()
    db.refresh(book)
    return book

def delete_book(db: Session, book_id: int):
    book = get_book_by_id(db, book_id)
    db.delete(book)
    db.commit()
    return {"message": "Book deleted successfully"}


# ── Transactions ──────────────────────────────────────────────
def get_active_borrow_count(db: Session, borrower_id: int) -> int:
    return db.query(Transaction).filter(
        Transaction.borrower_id == borrower_id,
        Transaction.return_date == None
    ).count()

def borrow_book(db: Session, book_id: int, borrower_id: int):
    book = get_book_by_id(db, book_id)
    if book.availability_status != "available":
        raise HTTPException(status_code=400, detail="Book is not available for borrowing")

    active = get_active_borrow_count(db, borrower_id)
    if active >= MAX_BORROW_LIMIT:
        raise HTTPException(
            status_code=400,
            detail="Book Capacity Full !! Finish reading atleast one before pretending you'll read 6"
        )

    get_borrower_by_id(db, borrower_id)
    transaction = Transaction(
        book_id=book_id,
        borrower_id=borrower_id,
        borrow_date=datetime.utcnow()
    )
    book.availability_status = "borrowed"
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction

def return_book(db: Session, transaction_id: int):
    transaction = db.query(Transaction).filter(Transaction.transaction_id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if transaction.return_date:
        raise HTTPException(status_code=400, detail="Book already returned")
    transaction.return_date = datetime.utcnow()
    transaction.book.availability_status = "available"
    db.commit()
    db.refresh(transaction)
    return transaction

def get_all_transactions(db: Session):
    return db.query(Transaction).order_by(Transaction.borrow_date.desc()).all()

def get_borrower_transactions(db: Session, borrower_id: int):
    return db.query(Transaction).filter(
        Transaction.borrower_id == borrower_id
    ).order_by(Transaction.borrow_date.desc()).all()


# ── Search ────────────────────────────────────────────────────
def search_books(db: Session, query: str):
    return db.query(Book).filter(
        or_(
            Book.title.ilike(f"%{query}%"),
            Book.author.ilike(f"%{query}%"),
            Book.category.ilike(f"%{query}%"),
        )
    ).all()


# ── Dashboard ─────────────────────────────────────────────────
def get_admin_dashboard(db: Session):
    total_books = db.query(Book).count()
    available_books = db.query(Book).filter(Book.availability_status == "available").count()
    borrowed_books = db.query(Book).filter(Book.availability_status == "borrowed").count()
    total_borrowers = db.query(Borrower).count()
    total_transactions = db.query(Transaction).count()

    recent_transactions = db.query(Transaction).order_by(Transaction.borrow_date.desc()).limit(10).all()

    # Borrower report: each borrower + how many books currently borrowed
    borrowers = db.query(Borrower).all()
    borrower_report = []
    for b in borrowers:
        active = db.query(Transaction).filter(
            Transaction.borrower_id == b.borrower_id,
            Transaction.return_date == None
        ).count()
        borrower_report.append({
            "borrower_id": b.borrower_id,
            "lmsb_id": b.lmsb_id,
            "borrower_name": b.borrower_name,
            "email": b.email,
            "active_borrows": active,
            "capacity_used": f"{active}/{MAX_BORROW_LIMIT}"
        })

    # Category distribution
    categories = db.query(Book.category, func.count(Book.book_id)).group_by(Book.category).all()

    return {
        "total_books": total_books,
        "available_books": available_books,
        "borrowed_books": borrowed_books,
        "total_borrowers": total_borrowers,
        "total_transactions": total_transactions,
        "max_borrow_limit": MAX_BORROW_LIMIT,
        "recent_transactions": [
            {
                "transaction_id": t.transaction_id,
                "book_title": t.book.title,
                "book_author": t.book.author,
                "borrower_name": t.borrower.borrower_name,
                "lmsb_id": t.borrower.lmsb_id,
                "borrow_date": t.borrow_date,
                "return_date": t.return_date,
                "status": "returned" if t.return_date else "borrowed"
            }
            for t in recent_transactions
        ],
        "borrower_report": borrower_report,
        "category_distribution": [{"category": c, "count": n} for c, n in categories]
    }

def get_borrower_dashboard(db: Session, borrower_id: int):
    borrower = get_borrower_by_id(db, borrower_id)
    active = db.query(Transaction).filter(
        Transaction.borrower_id == borrower_id,
        Transaction.return_date == None
    ).count()
    total_borrowed = db.query(Transaction).filter(Transaction.borrower_id == borrower_id).count()
    total_returned = db.query(Transaction).filter(
        Transaction.borrower_id == borrower_id,
        Transaction.return_date != None
    ).count()
    active_transactions = db.query(Transaction).filter(
        Transaction.borrower_id == borrower_id,
        Transaction.return_date == None
    ).all()

    return {
        "borrower_name": borrower.borrower_name,
        "lmsb_id": borrower.lmsb_id,
        "currently_borrowed": active,
        "total_borrowed_ever": total_borrowed,
        "total_returned": total_returned,
        "capacity_remaining": MAX_BORROW_LIMIT - active,
        "max_limit": MAX_BORROW_LIMIT,
        "active_books": [
            {
                "transaction_id": t.transaction_id,
                "book_title": t.book.title,
                "book_author": t.book.author,
                "category": t.book.category,
                "borrow_date": t.borrow_date,
            }
            for t in active_transactions
        ]
    }
