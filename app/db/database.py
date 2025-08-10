"""
Database configuration and session management
"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import NullPool

from app.core.config import settings


# Create async engine with proper asyncpg configuration
database_url = settings.DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://")

# Configure connection args for asyncpg
connect_args = {}
if "asyncpg" in database_url:
    connect_args = {
        "server_settings": {
            "jit": "off"
        }
    }

engine = create_async_engine(
    database_url,
    poolclass=NullPool,
    echo=settings.DEBUG,
    connect_args=connect_args
)

# Create session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db() -> AsyncSession:
    """Dependency to get database session"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()