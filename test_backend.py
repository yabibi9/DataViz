#!/usr/bin/env python3
"""
Simple test to verify FastAPI backend works
"""
import sys
import os
from pathlib import Path

# Add the app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

def test_import():
    """Test basic imports"""
    try:
        print("🧪 Testing imports...")
        
        # Test core config
        from app.core.config import settings
        print(f"✅ Config loaded - Environment: {settings.ENVIRONMENT}")
        
        # Test database URL exists
        print(f"✅ Database URL configured: {bool(settings.DATABASE_URL)}")
        
        # Test models can be imported individually
        from app.models.user import User
        print("✅ User model imported")
        
        from app.models.project import Project  
        print("✅ Project model imported")
        
        # Test FastAPI app can be created
        from fastapi import FastAPI
        app = FastAPI()
        print("✅ FastAPI app created")
        
        print("\n🎉 All basic tests passed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Import test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_database():
    """Test database connection"""
    try:
        import asyncio
        import asyncpg
        
        async def check_db():
            conn = await asyncpg.connect(os.getenv('DATABASE_URL'))
            result = await conn.fetchval('SELECT 1')
            await conn.close()
            return result
        
        result = asyncio.run(check_db())
        print(f"✅ Database connection successful: {result}")
        return True
        
    except Exception as e:
        print(f"❌ Database test failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Testing AfroRisk Backend Components\n")
    
    import_success = test_import()
    db_success = test_database() if import_success else False
    
    if import_success and db_success:
        print("\n✅ All tests passed - Backend is ready!")
        sys.exit(0)
    else:
        print("\n❌ Some tests failed - Check errors above")
        sys.exit(1)