from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    identifier: str   # email OR lmsb_id / lmsm_id
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str
    lms_id: str


# ── Manager ───────────────────────────────────────────────────
class ManagerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str

class ManagerOut(BaseModel):
    id: int
    lmsm_id: str
    name: str
    email: str
    phone: str
    role: str
    class Config:
        from_attributes = True


# ── Borrower ──────────────────────────────────────────────────
class BorrowerCreate(BaseModel):
    borrower_name: str
    email: EmailStr
    phone: str
    password: str

class BorrowerUpdate(BaseModel):
    borrower_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class BorrowerOut(BaseModel):
    borrower_id: int
    lmsb_id: str
    borrower_name: str
    email: str
    phone: str
    role: str
    class Config:
        from_attributes = True


# ── Book ──────────────────────────────────────────────────────
class BookBase(BaseModel):
    title: str
    author: str
    category: str
    isbn: str
    availability_status: Optional[str] = "available"

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    isbn: Optional[str] = None
    availability_status: Optional[str] = None

class BookOut(BookBase):
    book_id: int
    class Config:
        from_attributes = True


# ── Transaction ───────────────────────────────────────────────
class BorrowRequest(BaseModel):
    book_id: int
    borrower_id: int

class ReturnRequest(BaseModel):
    transaction_id: int

class TransactionOut(BaseModel):
    transaction_id: int
    book_id: int
    borrower_id: int
    borrow_date: datetime
    return_date: Optional[datetime] = None
    book: Optional[BookOut] = None
    borrower: Optional[BorrowerOut] = None
    class Config:
        from_attributes = True
