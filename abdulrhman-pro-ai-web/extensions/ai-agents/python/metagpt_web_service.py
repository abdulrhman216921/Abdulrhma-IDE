"""
MetaGPT Web Service
FastAPI service for MetaGPT integration
© 2024 Abdulrhman.pro
"""

from fastapi import FastAPI, WebSocket, HTTPException, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Abdulrhman.pro AI - MetaGPT Service",
    description="MetaGPT integration service for cloud-based AI development",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class ProjectRequirements(BaseModel):
    description: str
    features: List[str]
    techStack: Optional[List[str]] = []
    constraints: Optional[List[str]] = []

class AgentUpdate(BaseModel):
    stage: str
    agent: str
    output: str
    files: Optional[List[Dict[str, Any]]] = []
    progress: int

class MetaGPTSession(BaseModel):
    session_id: str
    user_id: str
    status: str
    created_at: datetime

# In-memory storage (replace with Redis in production)
active_sessions: Dict[str, Any] = {}
connection_manager = {}

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, user_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[user_id] = websocket
        logger.info(f"WebSocket connected for user {user_id}")

    def disconnect(self, user_id: str):
        if user_id in self.active_connections:
            del self.active_connections[user_id]
            logger.info(f"WebSocket disconnected for user {user_id}")

    async def send_update(self, user_id: str, update: AgentUpdate):
        if user_id in self.active_connections:
            await self.active_connections[user_id].send_json(update.dict())

manager = ConnectionManager()

# Routes
@app.get("/")
async def root():
    return {
        "service": "Abdulrhman.pro AI - MetaGPT Service",
        "status": "running",
        "version": "1.0.0"
    }

@app.post("/api/metagpt/session/{user_id}")
async def create_session(user_id: str):
    """Create a new MetaGPT session"""
    session = MetaGPTSession(
        session_id=user_id,
        user_id=user_id,
        status="active",
        created_at=datetime.now()
    )
    
    active_sessions[user_id] = {
        "session": session,
        "company": None  # Will be initialized when MetaGPT is available
    }
    
    logger.info(f"Created session for user {user_id}")
    return {"status": "success", "session_id": user_id}

@app.websocket("/ws/metagpt/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    """WebSocket endpoint for real-time MetaGPT updates"""
    await manager.connect(user_id, websocket)
    
    try:
        while True:
            # Receive commands from client
            data = await websocket.receive_json()
            action = data.get("action")
            
            if action == "create_project":
                # Start MetaGPT project
                await run_metagpt_project(user_id, data, websocket)
            
            elif action == "cancel":
                logger.info(f"Project cancelled for user {user_id}")
                break
                
    except WebSocketDisconnect:
        manager.disconnect(user_id)
        logger.info(f"WebSocket disconnected for user {user_id}")
    except Exception as e:
        logger.error(f"WebSocket error for user {user_id}: {str(e)}")
        manager.disconnect(user_id)

async def run_metagpt_project(user_id: str, data: Dict[str, Any], websocket: WebSocket):
    """
    Run MetaGPT project with real-time updates
    NOTE: This is a simulation. In production, integrate with actual MetaGPT
    """
    requirements = data.get("requirements", "")
    features = data.get("features", [])
    
    logger.info(f"Starting MetaGPT project for user {user_id}")
    logger.info(f"Requirements: {requirements}")
    
    # Simulate MetaGPT workflow
    stages = [
        {
            "stage": "Requirements Analysis",
            "agent": "Product Manager",
            "output": f"Analyzing requirements: {requirements}",
            "progress": 10
        },
        {
            "stage": "System Design",
            "agent": "Architect",
            "output": "Designing system architecture...",
            "progress": 30
        },
        {
            "stage": "API Design",
            "agent": "Architect",
            "output": "Creating API specifications...",
            "progress": 40
        },
        {
            "stage": "Code Implementation",
            "agent": "Engineer",
            "output": "Writing backend code...",
            "progress": 60
        },
        {
            "stage": "Frontend Development",
            "agent": "Engineer",
            "output": "Creating React components...",
            "progress": 75
        },
        {
            "stage": "Testing",
            "agent": "QA Engineer",
            "output": "Running tests and quality checks...",
            "progress": 90
        },
        {
            "stage": "Completed",
            "agent": "System",
            "output": "Project completed successfully! ✅",
            "progress": 100
        }
    ]
    
    for stage_data in stages:
        update = AgentUpdate(
            stage=stage_data["stage"],
            agent=stage_data["agent"],
            output=stage_data["output"],
            progress=stage_data["progress"],
            files=[]
        )
        
        await websocket.send_json(update.dict())
        await asyncio.sleep(2)  # Simulate work time
    
    logger.info(f"Completed MetaGPT project for user {user_id}")

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "active_sessions": len(active_sessions),
        "active_connections": len(manager.active_connections)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
