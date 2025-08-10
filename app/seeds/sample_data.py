"""
Sample data seeder for AfroRisk Solutions
"""
import asyncio
from datetime import datetime, timedelta
from decimal import Decimal

from app.db.database import AsyncSessionLocal
from app.repositories.user import UserRepository, OrganizationRepository
from app.repositories.project import ProjectRepository
from app.repositories.rating import RatingRepository
from app.schemas.user import UserCreate
from app.schemas.project import ProjectCreate, ProjectFlagBase
from app.schemas.rating import RatingCreate


async def seed_organizations():
    """Create sample organizations"""
    async with AsyncSessionLocal() as db:
        org_repo = OrganizationRepository(db)
        
        orgs = [
            {"name": "Kenya Power & Lighting Company", "type": "developer", "description": "National electricity utility in Kenya"},
            {"name": "African Development Bank", "type": "DFI", "description": "Multilateral development finance institution"},
            {"name": "Standard Bank Group", "type": "investor", "description": "Africa-focused financial services group"},
            {"name": "AfroRisk Analytics", "type": "verifier", "description": "Independent risk verification and analysis"},
            {"name": "GreenTech Africa", "type": "developer", "description": "Renewable energy project developer"},
        ]
        
        created_orgs = []
        for org_data in orgs:
            org = await org_repo.create(**org_data)
            created_orgs.append(org)
            print(f"Created organization: {org.name}")
        
        return created_orgs


async def seed_users(organizations):
    """Create sample users"""
    async with AsyncSessionLocal() as db:
        user_repo = UserRepository(db)
        
        users = [
            {
                "email": "admin@afrorisk.com",
                "password": "admin123",
                "role": "ADMIN",
                "first_name": "System",
                "last_name": "Administrator",
                "org_id": organizations[3].id  # AfroRisk Analytics
            },
            {
                "email": "analyst@afrorisk.com", 
                "password": "analyst123",
                "role": "ANALYST",
                "first_name": "Sarah",
                "last_name": "Chen",
                "org_id": organizations[3].id
            },
            {
                "email": "developer@kplc.co.ke",
                "password": "dev123",
                "role": "DEVELOPER", 
                "first_name": "James",
                "last_name": "Mwangi",
                "org_id": organizations[0].id  # Kenya Power
            },
            {
                "email": "developer@greentech.com",
                "password": "green123",
                "role": "DEVELOPER",
                "first_name": "Amara",
                "last_name": "Okafor",
                "org_id": organizations[4].id  # GreenTech Africa
            },
            {
                "email": "investor@standardbank.com",
                "password": "invest123", 
                "role": "INVESTOR",
                "first_name": "Michael",
                "last_name": "van der Merwe",
                "org_id": organizations[2].id  # Standard Bank
            }
        ]
        
        created_users = []
        for user_data in users:
            user_create = UserCreate(**user_data)
            user = await user_repo.create(user_create)
            created_users.append(user)
            print(f"Created user: {user.email} ({user.role})")
        
        return created_users


async def seed_projects(organizations):
    """Create sample projects"""
    async with AsyncSessionLocal() as db:
        project_repo = ProjectRepository(db)
        
        projects = [
            {
                "title": "Kenyan Solar Grid Integration Project",
                "summary": "Large-scale solar PV installation with grid integration in Central Kenya, featuring 200MW capacity with battery storage and smart grid technology.",
                "description": "This project involves the development of a 200MW solar photovoltaic facility in Machakos County, Kenya, with integrated 50MWh battery energy storage system. The project includes transmission infrastructure upgrades and smart grid technology implementation to enhance grid stability and renewable energy integration.",
                "country": "KEN",
                "sector": "renewable_energy", 
                "stage": "development",
                "currency": "USD",
                "ticket_usd": Decimal("85000000"),
                "timeline_months": 24,
                "irr_min": Decimal("14.5"),
                "irr_max": Decimal("18.2"),
                "risk_level": "medium",
                "readiness_pct": Decimal("78.5"),
                "owner_org_id": organizations[0].id,  # Kenya Power
                "is_published": True,
                "location": "Machakos County, Kenya",
                "project_size_mw": Decimal("200"),
                "expected_return": Decimal("16.3"),
                "debt_equity_ratio": Decimal("75.0"),
                "construction_start": datetime.utcnow() + timedelta(days=180),
                "commercial_operation": datetime.utcnow() + timedelta(days=720),
                "project_flags": ProjectFlagBase(
                    data_vetted=True,
                    hedge_available=True, 
                    permits_in_hand=True,
                    blended_finance_fit=True,
                    carbon_credits=True,
                    dfi_backing=True
                )
            },
            {
                "title": "Ghana Agricultural Processing Hub",
                "summary": "Integrated agro-processing facility in Northern Ghana supporting cocoa, cashew, and shea value chains with modern processing equipment and cold storage.",
                "description": "Development of a multi-commodity agricultural processing and value-addition hub in Tamale, Ghana. The facility will process cocoa beans, cashew nuts, and shea nuts, featuring modern processing equipment, quality control laboratories, cold storage facilities, and export packaging capabilities. Expected to create 1,200 direct jobs.",
                "country": "GHA",
                "sector": "agriculture",
                "stage": "construction", 
                "currency": "USD",
                "ticket_usd": Decimal("35000000"),
                "timeline_months": 18,
                "irr_min": Decimal("12.8"),
                "irr_max": Decimal("16.5"),
                "risk_level": "medium",
                "readiness_pct": Decimal("85.2"),
                "owner_org_id": organizations[4].id,  # GreenTech Africa
                "is_published": True,
                "location": "Tamale, Northern Ghana",
                "expected_return": Decimal("14.6"),
                "debt_equity_ratio": Decimal("70.0"),
                "construction_start": datetime.utcnow() - timedelta(days=90),
                "commercial_operation": datetime.utcnow() + timedelta(days=450),
                "project_flags": ProjectFlagBase(
                    data_vetted=True,
                    hedge_available=False,
                    permits_in_hand=True, 
                    blended_finance_fit=True,
                    carbon_credits=False,
                    dfi_backing=True
                )
            },
            {
                "title": "Nigerian FinTech Infrastructure Platform",
                "summary": "Digital financial services platform enabling mobile payments, micro-lending, and digital banking across Nigeria with focus on financial inclusion.",
                "description": "Development of a comprehensive digital financial services platform targeting Nigeria's unbanked and underbanked population. The platform will provide mobile money services, micro-lending, savings products, and basic banking services through agent networks and mobile applications. Expected to serve 2.5 million users within 3 years.",
                "country": "NGA",
                "sector": "technology",
                "stage": "operational",
                "currency": "USD", 
                "ticket_usd": Decimal("25000000"),
                "timeline_months": 12,
                "irr_min": Decimal("22.0"),
                "irr_max": Decimal("28.5"),
                "risk_level": "high",
                "readiness_pct": Decimal("92.8"),
                "owner_org_id": organizations[4].id,  # GreenTech Africa
                "is_published": True,
                "location": "Lagos, Nigeria",
                "expected_return": Decimal("25.2"),
                "debt_equity_ratio": Decimal("40.0"),
                "construction_start": datetime.utcnow() - timedelta(days=365),
                "commercial_operation": datetime.utcnow() - timedelta(days=60),
                "project_flags": ProjectFlagBase(
                    data_vetted=True,
                    hedge_available=True,
                    permits_in_hand=True,
                    blended_finance_fit=False,
                    carbon_credits=False, 
                    dfi_backing=False
                )
            }
        ]
        
        created_projects = []
        for project_data in projects:
            project_create = ProjectCreate(**project_data)
            project = await project_repo.create(project_create)
            created_projects.append(project)
            print(f"Created project: {project.title}")
        
        return created_projects


async def seed_ratings(projects, users):
    """Create sample ratings for projects"""
    async with AsyncSessionLocal() as db:
        rating_repo = RatingRepository(db)
        
        # Find the analyst user
        analyst_user = next((u for u in users if u.role == "ANALYST"), None)
        
        ratings_data = [
            {
                "project_id": projects[0].id,  # Kenyan Solar
                "afr_score": Decimal("76.8"),
                "confidence_pct": Decimal("88.5"),
                "methodology_version": "1.0.0",
                "pillar_jsonb": {
                    "country": 72.0,
                    "policy": 85.0,
                    "market": 78.0,
                    "technical": 82.0,
                    "counterparty": 75.0,
                    "financial": 74.0,
                    "fx": 68.0,
                    "esg": 90.0
                },
                "data_sources": {
                    "country_stats": "World Bank API",
                    "policy_score": "Internal analysis",
                    "fx_stats": "Bloomberg API", 
                    "esg_inputs": "MSCI ESG ratings"
                },
                "calculation_notes": "Strong renewable energy policy support in Kenya, good grid infrastructure, established developer track record."
            },
            {
                "project_id": projects[1].id,  # Ghana Agro
                "afr_score": Decimal("71.2"),
                "confidence_pct": Decimal("82.3"),
                "methodology_version": "1.0.0", 
                "pillar_jsonb": {
                    "country": 70.0,
                    "policy": 72.0,
                    "market": 75.0,
                    "technical": 68.0,
                    "counterparty": 73.0,
                    "financial": 69.0,
                    "fx": 65.0,
                    "esg": 85.0
                },
                "data_sources": {
                    "country_stats": "World Bank API",
                    "policy_score": "Internal analysis",
                    "fx_stats": "Bloomberg API",
                    "esg_inputs": "Sustainalytics ESG ratings"
                },
                "calculation_notes": "Strong agricultural sector fundamentals, good export market access, some FX volatility concerns."
            },
            {
                "project_id": projects[2].id,  # Nigerian FinTech  
                "afr_score": Decimal("68.4"),
                "confidence_pct": Decimal("79.1"),
                "methodology_version": "1.0.0",
                "pillar_jsonb": {
                    "country": 58.0,
                    "policy": 65.0,
                    "market": 85.0,
                    "technical": 88.0,
                    "counterparty": 70.0,
                    "financial": 75.0,
                    "fx": 45.0,
                    "esg": 72.0
                },
                "data_sources": {
                    "country_stats": "World Bank API",
                    "policy_score": "Internal analysis", 
                    "fx_stats": "Bloomberg API",
                    "esg_inputs": "Internal ESG assessment"
                },
                "calculation_notes": "High-growth market with strong tech adoption, but significant FX and regulatory risks. Strong operational performance."
            }
        ]
        
        for rating_data in ratings_data:
            rating_create = RatingCreate(**rating_data)
            rating = await rating_repo.create(rating_create, analyst_user.id if analyst_user else None)
            print(f"Created rating: {rating.afr_score} for project {rating.project_id}")
        
        return ratings_data


async def main():
    """Run all seed operations"""
    print("🌱 Starting AfroRisk database seeding...")
    
    try:
        # Seed organizations first
        print("\n📊 Creating organizations...")
        organizations = await seed_organizations()
        
        # Seed users
        print("\n👥 Creating users...")
        users = await seed_users(organizations)
        
        # Seed projects
        print("\n🏗️  Creating projects...")
        projects = await seed_projects(organizations)
        
        # Seed ratings
        print("\n⭐ Creating ratings...")
        await seed_ratings(projects, users)
        
        print("\n✅ Database seeding completed successfully!")
        print(f"Created: {len(organizations)} organizations, {len(users)} users, {len(projects)} projects")
        
    except Exception as e:
        print(f"\n❌ Error during seeding: {e}")
        raise


if __name__ == "__main__":
    asyncio.run(main())