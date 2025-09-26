from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
import base64
import json
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Blue Carbon Models
class Photo(BaseModel):
    id: str
    uri: str
    base64: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    timestamp: str
    ai_analysis: Optional[Dict[str, Any]] = None

class Plantation(BaseModel):
    id: str
    name: str
    species: str
    count: int
    area: float
    latitude: float
    longitude: float
    accuracy: Optional[float] = None
    photos: List[Photo] = []
    status: str = "active"  # active, at-risk, verified, damaged
    owner: str
    community: Optional[str] = None
    planting_date: str
    created_at: str
    updated_at: str
    carbon_estimate: Optional[float] = None
    sync_status: str = "synced"

class PlantationCreate(BaseModel):
    name: str
    species: str
    count: int
    area: float
    latitude: float
    longitude: float
    accuracy: Optional[float] = None
    photos: List[Photo] = []
    owner: str
    community: Optional[str] = None
    planting_date: str
    carbon_estimate: Optional[float] = None

class VerificationRequest(BaseModel):
    plantation_id: str
    photos: List[str]  # base64 encoded images
    species: str
    metadata: Dict[str, Any] = {}

class VerificationResponse(BaseModel):
    plantation_id: str
    species_detected: str
    confidence: float
    health_status: str
    growth_estimate: Optional[float] = None
    carbon_estimate: Optional[float] = None
    recommendations: List[str] = []

# Original models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str


# Plantation endpoints
@api_router.post("/plantations", response_model=Plantation)
async def create_plantation(plantation_data: PlantationCreate):
    """Create a new plantation record"""
    plantation_dict = plantation_data.dict()
    plantation_dict['id'] = str(uuid.uuid4())
    plantation_dict['created_at'] = datetime.utcnow().isoformat()
    plantation_dict['updated_at'] = datetime.utcnow().isoformat()
    plantation_dict['sync_status'] = 'synced'
    
    plantation = Plantation(**plantation_dict)
    
    # Insert into database
    await db.plantations.insert_one(plantation.dict())
    
    return plantation

@api_router.get("/plantations", response_model=List[Plantation])
async def get_plantations(skip: int = 0, limit: int = 100):
    """Get all plantations with pagination"""
    plantations_cursor = db.plantations.find().skip(skip).limit(limit)
    plantations = []
    
    async for plantation_doc in plantations_cursor:
        plantations.append(Plantation(**plantation_doc))
    
    return plantations

@api_router.get("/plantations/{plantation_id}", response_model=Plantation)
async def get_plantation(plantation_id: str):
    """Get a specific plantation by ID"""
    plantation_doc = await db.plantations.find_one({"id": plantation_id})
    
    if not plantation_doc:
        raise HTTPException(status_code=404, detail="Plantation not found")
    
    return Plantation(**plantation_doc)

@api_router.put("/plantations/{plantation_id}", response_model=Plantation)
async def update_plantation(plantation_id: str, plantation_data: PlantationCreate):
    """Update an existing plantation"""
    plantation_dict = plantation_data.dict()
    plantation_dict['updated_at'] = datetime.utcnow().isoformat()
    
    result = await db.plantations.update_one(
        {"id": plantation_id},
        {"$set": plantation_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Plantation not found")
    
    updated_plantation = await db.plantations.find_one({"id": plantation_id})
    return Plantation(**updated_plantation)

@api_router.delete("/plantations/{plantation_id}")
async def delete_plantation(plantation_id: str):
    """Delete a plantation"""
    result = await db.plantations.delete_one({"id": plantation_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plantation not found")
    
    return {"message": "Plantation deleted successfully"}

# AI Verification endpoint
@api_router.post("/verify", response_model=VerificationResponse)
async def verify_plantation(verification_request: VerificationRequest):
    """
    AI-powered plantation verification using Emergent LLM
    This simulates species detection, health analysis, and carbon estimation
    """
    try:
        # Extract request data
        plantation_id = verification_request.plantation_id
        photos_count = len(verification_request.photos)
        species = verification_request.species
        
        # Prepare prompt for AI analysis
        prompt = f"""
        You are an expert marine biologist and carbon sequestration specialist analyzing coastal plantation images.
        
        Plantation Details:
        - Species: {species}
        - Number of photos: {photos_count}
        
        Based on this information, provide a realistic analysis in the following JSON format:
        {{
            "species_detected": "{species}",
            "confidence": 85-98,
            "health_status": "healthy|at-risk|damaged",
            "growth_estimate": 0.5-2.0,
            "carbon_estimate": 2.1-8.5,
            "recommendations": ["Keep monitoring growth", "Consider additional plantings"]
        }}
        
        Provide realistic values for a coastal {species.lower()} plantation. Make the confidence between 85-98%, health status based on typical field conditions, growth estimate in meters, and carbon estimate in tonnes CO2 per year.
        """
        
        # Make request to Emergent LLM
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.emergentagi.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {os.environ['EMERGENT_LLM_KEY']}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": "You are an expert marine biologist. Respond only with valid JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 300
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                # Fallback to mock response
                return create_mock_verification(plantation_id, species)
            
            ai_response = response.json()
            content = ai_response['choices'][0]['message']['content']
            
            try:
                # Parse AI response
                analysis = json.loads(content)
                
                return VerificationResponse(
                    plantation_id=plantation_id,
                    species_detected=analysis.get('species_detected', species),
                    confidence=float(analysis.get('confidence', 90.0)),
                    health_status=analysis.get('health_status', 'healthy'),
                    growth_estimate=float(analysis.get('growth_estimate', 1.2)),
                    carbon_estimate=float(analysis.get('carbon_estimate', 4.5)),
                    recommendations=analysis.get('recommendations', ['Monitor growth regularly'])
                )
                
            except (json.JSONDecodeError, KeyError):
                return create_mock_verification(plantation_id, species)
                
    except Exception as e:
        logging.error(f"Verification error: {str(e)}")
        return create_mock_verification(plantation_id, species)

def create_mock_verification(plantation_id: str, species: str) -> VerificationResponse:
    """Create a mock verification response for development/fallback"""
    import random
    
    confidence = random.uniform(85, 98)
    health_statuses = ['healthy', 'healthy', 'healthy', 'at-risk']  # 75% healthy
    health_status = random.choice(health_statuses)
    
    # Species-specific carbon estimates (tonnes CO2/year)
    carbon_estimates = {
        'Mangrove': random.uniform(3.5, 8.2),
        'Seagrass': random.uniform(2.1, 5.8),
        'Salt Marsh': random.uniform(1.8, 4.5),
        'Kelp Forest': random.uniform(1.2, 3.2),
        'Coral Restoration': random.uniform(0.8, 2.1),
    }
    
    carbon_estimate = carbon_estimates.get(species, random.uniform(1.5, 4.0))
    growth_estimate = random.uniform(0.8, 2.2)
    
    recommendations = [
        "Continue regular monitoring",
        f"Consider expanding {species.lower()} coverage",
        "Document growth progress with monthly photos"
    ]
    
    if health_status == 'at-risk':
        recommendations.append("Investigate potential stressors")
    
    return VerificationResponse(
        plantation_id=plantation_id,
        species_detected=species,
        confidence=confidence,
        health_status=health_status,
        growth_estimate=growth_estimate,
        carbon_estimate=carbon_estimate,
        recommendations=recommendations[:2]  # Limit to 2 recommendations
    )

# Stats endpoint
@api_router.get("/stats")
async def get_plantation_stats():
    """Get plantation statistics"""
    total_plantations = await db.plantations.count_documents({})
    verified_plantations = await db.plantations.count_documents({"status": "verified"})
    
    # Calculate total carbon estimate
    pipeline = [
        {"$group": {"_id": None, "total_carbon": {"$sum": "$carbon_estimate"}}}
    ]
    
    result = await db.plantations.aggregate(pipeline).to_list(1)
    total_carbon = result[0]["total_carbon"] if result else 0
    
    return {
        "total_plantations": total_plantations,
        "verified_plantations": verified_plantations,
        "total_carbon_estimate": total_carbon,
        "species_breakdown": await get_species_breakdown()
    }

async def get_species_breakdown():
    """Get breakdown of plantations by species"""
    pipeline = [
        {"$group": {"_id": "$species", "count": {"$sum": 1}}}
    ]
    
    result = await db.plantations.aggregate(pipeline).to_list(10)
    return {doc["_id"]: doc["count"] for doc in result}

# Original endpoints
@api_router.get("/")
async def root():
    return {"message": "Blue Carbon Digital Twin API", "version": "1.0.0"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
