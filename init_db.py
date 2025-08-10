#!/usr/bin/env python3
"""
Database initialization script for AfroRisk Solutions
"""
import asyncio
import sys
from pathlib import Path

# Add the app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from app.db.database import engine
from app.db.base import Base

# Import models to ensure they're registered with SQLAlchemy
from app.models.user import User, Organization  # noqa
from app.models.project import Project, ProjectFlag  # noqa
from app.models.rating import Rating  # noqa
from app.models.policy import PolicyEvent  # noqa
from app.models.verification import Verification  # noqa
from app.models.attachment import Attachment  # noqa
from app.models.saved_view import SavedView  # noqa
from app.models.hedge import HedgeQuote  # noqa
from app.models.audit import AuditLog  # noqa
from app.seeds.sample_data import main as seed_data


async def create_tables():
    """Create all database tables"""
    print("🔧 Creating database tables...")
    
    async with engine.begin() as conn:
        # Drop all tables first (for development)
        await conn.run_sync(Base.metadata.drop_all)
        print("🗑️  Dropped existing tables")
        
        # Create all tables
        await conn.run_sync(Base.metadata.create_all)
        print("✅ Created all tables")


async def main():
    """Initialize database with tables and sample data"""
    print("🚀 Initializing AfroRisk database...")
    
    try:
        # Create tables
        await create_tables()
        
        # Seed with sample data
        print("\n🌱 Seeding with sample data...")
        await seed_data()
        
        print("\n🎉 Database initialization completed successfully!")
        
    except Exception as e:
        print(f"\n❌ Database initialization failed: {e}")
        sys.exit(1)
    
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())