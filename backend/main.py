from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import books, borrowers, transactions, dashboard, auth_router
import models

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Library Management System",
    description="Full-stack Library Management System API with role-based access",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(books.router)
app.include_router(borrowers.router)
app.include_router(transactions.router)
app.include_router(dashboard.router)

@app.get("/")
def root():
    return {"message": "Library Management System API v2.0", "docs": "/docs"}
