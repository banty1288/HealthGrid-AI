from fastapi import APIRouter
from .. import schemas
from simulation.federated import FederatedSimulator
from datetime import datetime

router = APIRouter()

# In-memory cache for demo
last_run_results = None
last_run_time = None

@router.post("/run")
def run_federated():
    global last_run_results, last_run_time
    
    sim = FederatedSimulator(num_nodes=5)
    res = sim.run_simulation(num_rounds=5)
    
    last_run_results = res
    last_run_time = datetime.now()
    
    return {
        "last_run": last_run_time.isoformat(),
        "rounds_completed": len(res['rounds']),
        "rounds": res['rounds'],
        "final_metrics": res['final_metrics'],
        "num_nodes": 5,
        "node_names": [f"PHC Node {chr(65+i)}" for i in range(5)]
    }

@router.get("/status")
def get_federated_status():
    if not last_run_results:
        return {
            "last_run": None,
            "rounds_completed": 0,
            "rounds": [],
            "final_metrics": {},
            "num_nodes": 5,
            "node_names": [f"PHC Node {chr(65+i)}" for i in range(5)]
        }
        
    return {
        "last_run": last_run_time.isoformat() if last_run_time else None,
        "rounds_completed": len(last_run_results['rounds']),
        "rounds": last_run_results['rounds'],
        "final_metrics": last_run_results['final_metrics'],
        "num_nodes": 5,
        "node_names": [f"PHC Node {chr(65+i)}" for i in range(5)]
    }
