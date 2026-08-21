from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

# Add project root to path for absolute imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from .database import engine, Base
from . import seed
from .routers import dashboard, phcs, inventory, forecast, alerts, recommendations, emergency, federated, workforce, simulation

app = FastAPI(title="HealthGrid AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    seed.initialize_database()

@app.get("/health")
def health_check():
    return {"status": "ok"}

# Include routers
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(phcs.router, prefix="/api/phcs", tags=["PHCs"])
app.include_router(inventory.router, prefix="/api/inventory", tags=["Inventory"])
app.include_router(forecast.router, prefix="/api/forecast", tags=["Forecast"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["Recommendations"])
app.include_router(emergency.router, prefix="/api/emergency", tags=["Emergency"])
app.include_router(federated.router, prefix="/api/federated", tags=["Federated"])
app.include_router(workforce.router, prefix="/api/workforce", tags=["Workforce"])
app.include_router(simulation.router, prefix="/api/simulation", tags=["Simulation"])
