
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import positioning, x_ray_logic, storage_proxy, auth_proxy
import time

app = FastAPI(
    title="RadioEdu Backend API",
    description="Advanced Radiology Simulation & AI Mentor Engine",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response

# Register API V1 Routers
app.include_router(positioning.router, prefix="/api/v1/positioning", tags=["Positioning"])
app.include_router(x_ray_logic.router, prefix="/api/v1/x-ray", tags=["X-Ray Logic"])
app.include_router(storage_proxy.router, prefix="/api/v1/storage", tags=["Storage Proxy"])
app.include_router(auth_proxy.router, prefix="/api/v1/auth", tags=["Auth & Progress"])

@app.get("/")
async def root():
    return {
        "status": "online",
        "platform": "RadioEdu AI",
        "version": "1.0.0",
        "endpoints": [
            "/api/v1/positioning", 
            "/api/v1/x-ray", 
            "/api/v1/storage",
            "/api/v1/auth"
        ]
    }
