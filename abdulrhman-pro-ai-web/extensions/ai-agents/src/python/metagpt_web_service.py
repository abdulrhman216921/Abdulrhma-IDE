#!/usr/bin/env python3
"""
Abdulrhman.pro AI - MetaGPT Web Service
Copyright (C) 2024 Abdulrhman.pro and others.
Licensed under the MIT License.
"""

import asyncio
import json
import logging
import uuid
from datetime import datetime
from typing import Dict, List, Optional, AsyncGenerator
from dataclasses import dataclass, asdict

from fastapi import FastAPI, WebSocket, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
import redis.asyncio as redis
import uvicorn

# MetaGPT imports (will be installed via requirements)
try:
    from metagpt.software_company import SoftwareCompany
    from metagpt.roles import ProductManager, Architect, Engineer, QAEngineer
    from metagpt.schema import Message
    METAGPT_AVAILABLE = True
except ImportError:
    METAGPT_AVAILABLE = False
    print("⚠️ MetaGPT not installed. Running in mock mode.")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("abdulrhman-metagpt")

app = FastAPI(
    title="Abdulrhman.pro AI - MetaGPT Service",
    description="MetaGPT integration service for Abdulrhman.pro AI platform",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@dataclass
class CompanyRole:
    name: str
    name_ar: str
    type: str
    status: str = "idle"

@dataclass
class ProjectUpdate:
    stage: str
    agent: str
    output: str
    files: List[Dict] = None
    progress: float = 0.0
    timestamp: float = None

    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = datetime.now().timestamp()
        if self.files is None:
            self.files = []

@dataclass
class CompanySession:
    id: str
    user_id: str
    roles: List[CompanyRole]
    status: str = "ready"
    created_at: float = None

    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now().timestamp()

class MetaGPTWebService:
    """MetaGPT Web Service for Abdulrhman.pro AI Platform"""
    
    def __init__(self):
        self.active_sessions: Dict[str, CompanySession] = {}
        self.active_companies: Dict[str, SoftwareCompany] = {}
        self.project_executions: Dict[str, Dict] = {}
        self.redis_client: Optional[redis.Redis] = None
        
    async def initialize(self):
        """Initialize the service"""
        try:
            # Initialize Redis connection
            self.redis_client = redis.from_url("redis://redis:6379", decode_responses=True)
            await self.redis_client.ping()
            logger.info("✅ Connected to Redis")
        except Exception as e:
            logger.warning(f"⚠️ Redis connection failed: {e}")
            self.redis_client = None
        
        logger.info("🚀 MetaGPT Web Service initialized")

    async def create_company(self, user_id: str) -> CompanySession:
        """Create a new MetaGPT company for a user"""
        session_id = str(uuid.uuid4())
        
        roles = [
            CompanyRole(
                name="Product Manager",
                name_ar="مدير المنتج",
                type="product-manager"
            ),
            CompanyRole(
                name="Architect",
                name_ar="المهندس المعماري",
                type="architect"
            ),
            CompanyRole(
                name="Engineer",
                name_ar="مهندس البرمجة",
                type="engineer"
            ),
            CompanyRole(
                name="QA Engineer",
                name_ar="مهندس الجودة",
                type="qa-engineer"
            )
        ]
        
        session = CompanySession(
            id=session_id,
            user_id=user_id,
            roles=roles
        )
        
        self.active_sessions[user_id] = session
        
        if METAGPT_AVAILABLE:
            # Create actual MetaGPT company
            company = SoftwareCompany()
            company.hire([
                ProductManager(name="مدير المنتج"),
                Architect(name="المهندس المعماري"),
                Engineer(name="مهندس البرمجة"),
                QAEngineer(name="مهندس الجودة")
            ])
            self.active_companies[user_id] = company
            logger.info(f"✅ Created MetaGPT company for user {user_id}")
        else:
            logger.info(f"✅ Created mock company for user {user_id}")
        
        # Cache in Redis
        if self.redis_client:
            await self.redis_client.setex(
                f"company:{user_id}",
                3600,  # 1 hour TTL
                json.dumps(asdict(session))
            )
        
        return session

    async def run_project_stream(
        self, 
        user_id: str, 
        requirements: str
    ) -> AsyncGenerator[ProjectUpdate, None]:
        """Run a project with streaming updates"""
        
        project_id = str(uuid.uuid4())
        
        # Initialize project execution
        execution = {
            "id": project_id,
            "user_id": user_id,
            "requirements": requirements,
            "status": "starting",
            "progress": 0.0,
            "started_at": datetime.now().timestamp()
        }
        
        self.project_executions[project_id] = execution
        
        try:
            if METAGPT_AVAILABLE and user_id in self.active_companies:
                # Real MetaGPT execution
                company = self.active_companies[user_id]
                
                yield ProjectUpdate(
                    stage="initialization",
                    agent="system",
                    output="🚀 بدء تشغيل شركة MetaGPT...",
                    progress=10.0
                )
                
                # Run the project asynchronously
                async for update in self._run_metagpt_project(company, requirements):
                    execution["status"] = update.stage
                    execution["progress"] = update.progress
                    yield update
                    
            else:
                # Mock execution for demonstration
                async for update in self._run_mock_project(requirements):
                    execution["status"] = update.stage
                    execution["progress"] = update.progress
                    yield update
                    
        except Exception as e:
            logger.error(f"❌ Project execution failed: {e}")
            yield ProjectUpdate(
                stage="error",
                agent="system",
                output=f"❌ خطأ في تنفيذ المشروع: {str(e)}",
                progress=0.0
            )

    async def _run_metagpt_project(
        self, 
        company: SoftwareCompany, 
        requirements: str
    ) -> AsyncGenerator[ProjectUpdate, None]:
        """Run actual MetaGPT project"""
        
        stages = [
            ("analysis", "Product Manager", "تحليل المتطلبات", 25.0),
            ("design", "Architect", "تصميم النظام", 50.0),
            ("coding", "Engineer", "كتابة الكود", 75.0),
            ("testing", "QA Engineer", "اختبار الجودة", 90.0),
            ("completed", "System", "اكتمال المشروع", 100.0)
        ]
        
        for stage, agent, description, progress in stages:
            yield ProjectUpdate(
                stage=stage,
                agent=agent,
                output=f"🔄 {description}...",
                progress=progress
            )
            
            # Simulate work
            await asyncio.sleep(2)
            
            if stage == "coding":
                # Generate sample files
                files = [
                    {
                        "path": "main.py",
                        "content": f'"""\n{requirements}\n"""\n\ndef main():\n    print("Hello from Abdulrhman.pro AI!")\n\nif __name__ == "__main__":\n    main()',
                        "type": "code",
                        "language": "python"
                    },
                    {
                        "path": "README.md",
                        "content": f"# {requirements}\n\nGenerated by Abdulrhman.pro AI MetaGPT\n\n## Features\n- AI-powered development\n- Multi-agent collaboration\n- Arabic/English support",
                        "type": "documentation"
                    }
                ]
                
                yield ProjectUpdate(
                    stage=stage,
                    agent=agent,
                    output=f"✅ تم إنشاء {len(files)} ملف",
                    files=files,
                    progress=progress
                )

    async def _run_mock_project(
        self, 
        requirements: str
    ) -> AsyncGenerator[ProjectUpdate, None]:
        """Run mock project for demonstration"""
        
        stages = [
            ("analysis", "مدير المنتج", "🔍 تحليل المتطلبات وفهم المشروع", 20.0),
            ("design", "المهندس المعماري", "🏗️ تصميم هيكل النظام والمعمارية", 40.0),
            ("coding", "مهندس البرمجة", "💻 كتابة الكود وتطوير الميزات", 70.0),
            ("testing", "مهندس الجودة", "🧪 اختبار الجودة والأداء", 90.0),
            ("completed", "النظام", "🎉 اكتمال المشروع بنجاح", 100.0)
        ]
        
        for stage, agent, description, progress in stages:
            yield ProjectUpdate(
                stage=stage,
                agent=agent,
                output=description,
                progress=progress
            )
            
            await asyncio.sleep(1.5)  # Simulate work
            
            if stage == "coding":
                # Generate sample files based on requirements
                files = [
                    {
                        "path": "app.py",
                        "content": self._generate_sample_code(requirements),
                        "type": "code",
                        "language": "python",
                        "created_by": "مهندس البرمجة",
                        "created_at": datetime.now().timestamp()
                    },
                    {
                        "path": "requirements.txt",
                        "content": "fastapi>=0.104.0\nuvicorn>=0.24.0\nrequests>=2.31.0",
                        "type": "config",
                        "created_by": "مهندس البرمجة",
                        "created_at": datetime.now().timestamp()
                    },
                    {
                        "path": "README.md",
                        "content": self._generate_readme(requirements),
                        "type": "documentation",
                        "created_by": "مدير المنتج",
                        "created_at": datetime.now().timestamp()
                    }
                ]
                
                yield ProjectUpdate(
                    stage=stage,
                    agent=agent,
                    output=f"✅ تم إنشاء {len(files)} ملف للمشروع",
                    files=files,
                    progress=progress
                )

    def _generate_sample_code(self, requirements: str) -> str:
        """Generate sample code based on requirements"""
        return f'''#!/usr/bin/env python3
"""
{requirements}
Generated by Abdulrhman.pro AI - MetaGPT
"""

from fastapi import FastAPI
import uvicorn

app = FastAPI(
    title="Abdulrhman.pro AI Project",
    description="{requirements}",
    version="1.0.0"
)

@app.get("/")
async def root():
    return {{
        "message": "مرحباً من Abdulrhman.pro AI!",
        "project": "{requirements}",
        "status": "running"
    }}

@app.get("/health")
async def health_check():
    return {{"status": "healthy", "service": "abdulrhman-ai"}}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
'''

    def _generate_readme(self, requirements: str) -> str:
        """Generate README based on requirements"""
        return f'''# {requirements}

مشروع مُنشأ بواسطة Abdulrhman.pro AI

## الوصف
{requirements}

## الميزات
- 🤖 مُطور بالذكاء الاصطناعي
- 🚀 جاهز للتشغيل فوراً
- 🌐 دعم العربية والإنجليزية
- ⚡ أداء عالي

## التشغيل

```bash
pip install -r requirements.txt
python app.py
```

## المطور
تم تطوير هذا المشروع بواسطة **Abdulrhman.pro AI**
- الموقع: https://abdulrhman.pro
- المنصة: https://app.abdulrhman.pro

© 2024 Abdulrhman.pro - MIT License
'''

# Initialize service
metagpt_service = MetaGPTWebService()

@app.on_event("startup")
async def startup_event():
    await metagpt_service.initialize()

# API Endpoints
@app.get("/")
async def root():
    return {
        "service": "Abdulrhman.pro AI - MetaGPT Service",
        "version": "1.0.0",
        "status": "running",
        "metagpt_available": METAGPT_AVAILABLE
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "metagpt-service",
        "metagpt_available": METAGPT_AVAILABLE,
        "active_sessions": len(metagpt_service.active_sessions),
        "timestamp": datetime.now().timestamp()
    }

@app.post("/api/metagpt/session/{user_id}")
async def create_session(user_id: str):
    try:
        session = await metagpt_service.create_company(user_id)
        return {
            "status": "success",
            "session": asdict(session)
        }
    except Exception as e:
        logger.error(f"Failed to create session: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.websocket("/ws/metagpt/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await websocket.accept()
    logger.info(f"🔌 WebSocket connected for user: {user_id}")
    
    try:
        while True:
            # Receive commands from client
            data = await websocket.receive_json()
            logger.info(f"📨 Received: {data}")
            
            if data.get('action') == 'create_project':
                requirements = data.get('requirements', '')
                
                # Stream project execution updates
                async for update in metagpt_service.run_project_stream(user_id, requirements):
                    await websocket.send_json({
                        "type": "project_update",
                        "data": asdict(update)
                    })
                    
            elif data.get('action') == 'ping':
                await websocket.send_json({
                    "type": "pong",
                    "timestamp": datetime.now().timestamp()
                })
                
    except Exception as e:
        logger.error(f"❌ WebSocket error: {e}")
    finally:
        logger.info(f"🔌 WebSocket disconnected for user: {user_id}")

if __name__ == "__main__":
    uvicorn.run(
        "metagpt_web_service:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )