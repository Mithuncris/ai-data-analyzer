from fastapi import FastAPI, File, UploadFile, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pandas as pd
import os
import numpy as np
from database import Base, engine
from models import UploadedFile
import uuid
from auth import router as auth_router, get_current_user, get_db
from models import User
from typing import List
from pydantic import BaseModel
from datetime import datetime

app = FastAPI()

# Create database tables (if needed)
# Base.metadata.create_all(bind=engine)  # Uncomment if you want to create tables on startup

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploaded_csvs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class User(BaseModel):
    username: str
    email: str
    password: str

class CsvFile(BaseModel):
    filename: str
    user_id: int
    uploadDate: datetime

@app.post("/upload-csv/")
async def upload_csv(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    original_name, ext = os.path.splitext(file.filename)
    unique_suffix = uuid.uuid4().hex[:8]  # 8 character unique string
    safe_filename = f"{original_name}_{unique_suffix}{ext}"
    file_location = f"{UPLOAD_DIR}/{safe_filename}"

    # Save file to disk
    with open(file_location, "wb+") as f:
        f.write(await file.read())

    # Read CSV
    df = pd.read_csv(file_location)
    sample = df.head(10).replace({np.nan: None}).to_dict(orient="records")

    # Record in DB
    upload_record = UploadedFile(
        filename=safe_filename,
        filepath=file_location,
        user_id=current_user.id
    )
    db.add(upload_record)
    db.commit()
    db.refresh(upload_record)

    return {
        "uploaded_by": current_user.username,
        "filename": safe_filename,
        "columns": df.columns.tolist(),
        "sample_rows": sample,
        "upload_id": upload_record.id
    }

# Include authentication router
app.include_router(auth_router)
