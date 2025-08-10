#!/usr/bin/env python3
"""
AfroRisk Solutions Backend Runner
Production-ready FastAPI application with proper configuration
"""
import asyncio
import sys
import os
import uvicorn
from pathlib import Path

# Add the app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from app.core.config import settings


def main():
    """Run the FastAPI application with production settings"""
    
    # Configuration
    config = {
        "app": "app.main:app",
        "host": "0.0.0.0",
        "port": int(os.getenv("PORT", 8080)),  # Use 8080 instead of 8000
        "log_level": "info" if settings.ENVIRONMENT == "production" else "debug",
        "reload": settings.ENVIRONMENT == "development",
        "workers": 1 if settings.ENVIRONMENT == "development" else 4,
        "access_log": True,
        "use_colors": True,
    }
    
    print("🚀 Starting AfroRisk Solutions API")
    print(f"📍 Environment: {settings.ENVIRONMENT}")
    print(f"🌐 Server: http://{config['host']}:{config['port']}")
    print(f"📚 Documentation: http://{config['host']}:{config['port']}/api/docs")
    
    # Run the server
    uvicorn.run(**config)


if __name__ == "__main__":
    main()