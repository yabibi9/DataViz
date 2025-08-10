#!/usr/bin/env python3
"""
Complete AfroRisk Solutions backend with 8-pillar scoring system
Run with database migrations and sample data seeding
"""
import os
import sys
import asyncio
import logging
from pathlib import Path

# Add app to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

import asyncpg
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.v1.api import api_router
from app.services.scoring import compute_rating

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database connection
db_pool = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global db_pool
    
    # Startup
    logger.info("🚀 Starting AfroRisk Solutions API with 8-pillar scoring")
    
    # Create database pool
    db_pool = await asyncpg.create_pool(
        os.getenv('DATABASE_URL'),
        min_size=2,
        max_size=10
    )
    
    # Run migrations
    await run_migrations()
    
    # Seed sample data
    await seed_sample_data()
    
    logger.info("✅ Backend ready with scoring system")
    
    yield
    
    # Shutdown
    logger.info("🛑 Shutting down backend")
    await db_pool.close()


async def run_migrations():
    """Run database migrations"""
    logger.info("📊 Running database migrations...")
    
    async with db_pool.acquire() as conn:
        # Create core tables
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
                stage VARCHAR(50) DEFAULT 'development',
                irr_min DECIMAL(5,2),
                debt_equity_ratio DECIMAL(5,2) DEFAULT 70,
                is_vetted BOOLEAN DEFAULT FALSE,
                data_vetted BOOLEAN DEFAULT TRUE,
                afr_score_cache DECIMAL(4,2),
                afr_score_updated_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW()
            )
        ''')
        
        # Create ratings table for 8-pillar scoring
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS ratings (
                id SERIAL PRIMARY KEY,
                project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                afr_score DECIMAL(4,2) NOT NULL CHECK (afr_score >= 0 AND afr_score <= 10),
                confidence_pct INTEGER NOT NULL CHECK (confidence_pct >= 0 AND confidence_pct <= 100),
                methodology_version VARCHAR(20) NOT NULL DEFAULT '1.0.0',
                pillar_jsonb JSONB NOT NULL,
                inputs_jsonb JSONB,
                data_sources JSONB,
                calculation_notes TEXT,
                verifier_id INTEGER REFERENCES users(id),
                last_verified_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW()
            )
        ''')
        
        # Create indexes
        await conn.execute('CREATE INDEX IF NOT EXISTS idx_ratings_project_id ON ratings(project_id)')
        await conn.execute('CREATE INDEX IF NOT EXISTS idx_ratings_created_at ON ratings(created_at DESC)')
        await conn.execute('CREATE INDEX IF NOT EXISTS idx_projects_afr_score ON projects(afr_score_cache DESC)')


async def seed_sample_data():
    """Seed sample data for testing"""
    logger.info("🌱 Seeding sample data...")
    
    async with db_pool.acquire() as conn:
        # Check if data already exists
        user_count = await conn.fetchval('SELECT COUNT(*) FROM users')
        if user_count > 0:
            logger.info("Sample data already exists, skipping seed")
            return
        
        # Insert sample users
        await conn.execute('''
            INSERT INTO users (email, role) VALUES 
            ('admin@afrorisk.com', 'ADMIN'),
            ('investor@fund.com', 'INVESTOR'),
            ('analyst@afrorisk.com', 'ANALYST')
        ''')
        
        # Insert sample projects
        project_ids = []
        for project_data in [
            ('Kenya Solar Grid Project', 'KEN', 'renewable_energy', 85000000, 'construction', 13.5, 75),
            ('Ghana Agro Processing Hub', 'GHA', 'agriculture', 35000000, 'development', 15.2, 65),
            ('Nigerian FinTech Platform', 'NGA', 'technology', 25000000, 'operational', 18.7, 60),
            ('Ethiopia Wind Farm', 'ETH', 'renewable_energy', 120000000, 'development', 12.8, 80),
            ('Morocco Water Infrastructure', 'MAR', 'infrastructure', 75000000, 'construction', 11.5, 70)
        ]:
            project_id = await conn.fetchval('''
                INSERT INTO projects (title, country, sector, ticket_usd, stage, irr_min, debt_equity_ratio, is_vetted, data_vetted)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING id
            ''', *project_data, True, True)
            project_ids.append(project_id)
        
        # Generate ratings for sample projects
        logger.info("🧮 Computing initial ratings for sample projects...")
        
        for project_id in project_ids:
            # Sample inputs for scoring
            sample_inputs = {
                "sovereign_spread_bps": 350,
                "inflation_yoy": 8,
                "political_stability_idx": 0.2,
                "rule_of_law_idx": 0.3,
                "policy_changes_3y": 2,
                "permit_days": 120,
                "ppa_enforceability_0_10": 7,
                "independent_regulator_bool": True,
                "demand_cagr": 8,
                "buyer_concentration_herf": 0.18,
                "import_gap_index_0_1": 0.5,
                "tech_maturity_tier": 3,
                "local_epc_availability_0_1": 0.6,
                "capex_benchmark_gap_pct": 12,
                "o_and_m_complexity_0_10": 4,
                "offtaker_credit_0_10": 7,
                "payment_delay_days": 35,
                "sponsor_track_0_10": 8,
                "epc_track_0_10": 7,
                "dscr_base": 1.35,
                "dscr_hedged": 1.45,
                "irr_net_pct": 14,
                "contingency_pct": 7,
                "leverage_ratio": 2.2,
                "fx_vol_1y_pct": 16,
                "hedge_cost_pct": 3.8,
                "convertibility_bool": True,
                "onshore_liquidity_0_10": 6,
                "ifc_ps_level_0_3": 2,
                "esia_status_level_0_3": 2,
                "community_support_0_10": 8,
                "biodiversity_sensitivity_0_10": 3
            }
            
            sample_quality = {
                "stale_ratio": 0.1,
                "self_report_ratio": 0.15,
                "imputed_ratio": 0.2,
                "low_source_ratio": 0.05
            }
            
            # Compute rating
            result = compute_rating(sample_inputs, sample_quality, methodology="1.0.0")
            
            # Store in database
            await conn.execute('''
                INSERT INTO ratings (project_id, afr_score, confidence_pct, methodology_version, pillar_jsonb, inputs_jsonb)
                VALUES ($1, $2, $3, $4, $5, $6)
            ''', project_id, result["afr_score"], result["confidence_pct"], 
                result["methodology_version"], result["pillars"], result["inputs"])
            
            # Update project cache
            await conn.execute('''
                UPDATE projects 
                SET afr_score_cache = $2, afr_score_updated_at = NOW()
                WHERE id = $1
            ''', project_id, result["afr_score"])
        
        logger.info(f"✅ Generated ratings for {len(project_ids)} sample projects")


# Create FastAPI app
app = FastAPI(
    title="AfroRisk Solutions API",
    description="Production-grade African investment risk management platform with 8-pillar scoring",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api/v1")


# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "AfroRisk Solutions API",
        "version": "1.0.0",
        "features": [
            "8-pillar scoring system",
            "Real-time rating computation", 
            "Performance optimized (<300ms)",
            "Confidence assessment",
            "Methodology versioning"
        ],
        "status": "operational"
    }


@app.get("/healthz")
async def health_check():
    """Detailed health check"""
    try:
        async with db_pool.acquire() as conn:
            # Test database
            await conn.fetchval('SELECT 1')
            
            # Test scoring system
            from app.services.scoring import compute_rating
            test_result = compute_rating(
                {"sovereign_spread_bps": 400}, 
                {"stale_ratio": 0.1, "self_report_ratio": 0, "imputed_ratio": 0, "low_source_ratio": 0}
            )
            
            # Count projects and ratings
            project_count = await conn.fetchval('SELECT COUNT(*) FROM projects')
            rating_count = await conn.fetchval('SELECT COUNT(*) FROM ratings')
            
        return {
            "status": "healthy",
            "database": "connected",
            "scoring_system": "operational",
            "test_score": test_result["afr_score"],
            "data_summary": {
                "projects": project_count,
                "ratings": rating_count
            }
        }
    except Exception as e:
        return {
            "status": "unhealthy", 
            "error": str(e)
        }


if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8080))
    
    logger.info(f"Starting server on port {port}")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=port,
        log_level="info",
        reload=False
    )