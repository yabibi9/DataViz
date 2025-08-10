#!/usr/bin/env python3
"""
Minimal working FastAPI backend for AfroRisk Solutions
"""
import os
import sys
from pathlib import Path
from typing import List, Optional

# Add the app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncpg
import asyncio
from contextlib import asynccontextmanager

# Models
class Project(BaseModel):
    id: int
    title: str
    country: str
    sector: str
    ticket_usd: float
    afr_score: Optional[float] = None

class User(BaseModel):
    id: int
    email: str
    role: str

# Global database connection
db_pool = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global db_pool
    # Startup
    db_pool = await asyncpg.create_pool(os.getenv('DATABASE_URL'))
    print("✅ Database pool created")
    
    # Create basic tables if they don't exist
    async with db_pool.acquire() as conn:
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                role VARCHAR(50) NOT NULL DEFAULT 'INVESTOR',
                created_at TIMESTAMP DEFAULT NOW()
            )
        ''')
        
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS projects (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                country VARCHAR(3) NOT NULL,
                sector VARCHAR(100) NOT NULL,
                ticket_usd DECIMAL(15,2),
                afr_score DECIMAL(5,2),
                created_at TIMESTAMP DEFAULT NOW()
            )
        ''')
        
        # Insert sample data if tables are empty
        user_count = await conn.fetchval('SELECT COUNT(*) FROM users')
        if user_count == 0:
            await conn.execute('''
                INSERT INTO users (email, role) VALUES 
                ('admin@afrorisk.com', 'ADMIN'),
                ('investor@example.com', 'INVESTOR')
            ''')
        
        project_count = await conn.fetchval('SELECT COUNT(*) FROM projects')
        if project_count == 0:
            await conn.execute('''
                INSERT INTO projects (title, country, sector, ticket_usd, afr_score) VALUES 
                ('Kenya Solar Grid Project', 'KEN', 'renewable_energy', 85000000, 76.8),
                ('Ghana Agro Processing Hub', 'GHA', 'agriculture', 35000000, 71.2),
                ('Nigerian FinTech Platform', 'NGA', 'technology', 25000000, 68.4)
            ''')
        
        print("✅ Database tables ready")
    
    yield
    
    # Shutdown
    await db_pool.close()
    print("Database pool closed")

# Create FastAPI app
app = FastAPI(
    title="AfroRisk Solutions API",
    description="Production-grade African investment risk management platform",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
@app.get("/")
async def root():
    return {"message": "AfroRisk Solutions API", "status": "operational"}

@app.get("/healthz")
async def health_check():
    try:
        async with db_pool.acquire() as conn:
            await conn.fetchval('SELECT 1')
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

@app.get("/api/v1/projects/", response_model=List[Project])
async def list_projects(
    country: Optional[str] = Query(None),
    sector: Optional[str] = Query(None),
    limit: int = Query(20, le=100)
):
    """List investment projects with optional filtering"""
    
    query = "SELECT id, title, country, sector, ticket_usd, afr_score FROM projects WHERE 1=1"
    params = []
    
    if country:
        query += " AND country = $" + str(len(params) + 1)
        params.append(country)
    
    if sector:
        query += " AND sector = $" + str(len(params) + 1) 
        params.append(sector)
    
    query += " ORDER BY afr_score DESC LIMIT $" + str(len(params) + 1)
    params.append(limit)
    
    try:
        async with db_pool.acquire() as conn:
            rows = await conn.fetch(query, *params)
            
        projects = []
        for row in rows:
            projects.append(Project(
                id=row['id'],
                title=row['title'],
                country=row['country'],
                sector=row['sector'],
                ticket_usd=float(row['ticket_usd']) if row['ticket_usd'] else 0,
                afr_score=float(row['afr_score']) if row['afr_score'] else None
            ))
        
        return projects
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/v1/projects/{project_id}", response_model=Project)
async def get_project(project_id: int):
    """Get specific project details"""
    
    try:
        async with db_pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT id, title, country, sector, ticket_usd, afr_score FROM projects WHERE id = $1", 
                project_id
            )
        
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        
        return Project(
            id=row['id'],
            title=row['title'],
            country=row['country'],
            sector=row['sector'],
            ticket_usd=float(row['ticket_usd']) if row['ticket_usd'] else 0,
            afr_score=float(row['afr_score']) if row['afr_score'] else None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app, 
        host="0.0.0.0", 
        port=int(os.getenv("PORT", 8080)),
        log_level="info"
    )