# HEALTHGRID AI
**Federated Healthcare Resource & Supply Chain Intelligence Platform**

## Project Overview
HEALTHGRID AI is a complete hackathon prototype designed to address persistent healthcare supply-chain vulnerabilities in developing nations. Primary Health Centres (PHCs) often lack real-time visibility into medicine stocks, bed availability, patient footfall, and workforce capacity. This creates preventable stock-outs and weakens emergency response capacity.

This platform provides:
* **Real-time healthcare resource visibility**: Across 10 states, 30 districts, and 120 PHCs (synthetic data).
* **Medicine inventory monitoring**: With stock-out prediction and automated alert generation.
* **AI Demand Forecasting**: Uses RandomForest models to predict future medicine demand based on historical consumption, patient footfall, and disease cases.
* **Risk Scoring Engine**: Calculates a comprehensive 0-100 risk score for every PHC factoring in stock risk, demand risk, patient pressure, bed pressure, and staff shortages.
* **Resource Redistribution Optimizer**: AI-driven recommendation engine (using haversine distance constraints) to balance medicine inventories across PHCs.
* **Federated Learning Hub**: Demonstrates privacy-preserving decentralized model training where only parameters are shared between PHC nodes.
* **Emergency Simulation System**: Allows simulating disaster scenarios (Dengue Outbreak, Floods) to observe system stress and response.

## Architecture
### Frontend
* React + TypeScript + Vite
* Tailwind CSS for styling
* Recharts for data visualization
* React Leaflet for national map integration
* Lucide React for iconography

### Backend
* Python + FastAPI
* SQLite + SQLAlchemy for local database management
* scikit-learn for Machine Learning models (RandomForest, LinearRegression)
* pandas and numpy for data manipulation

## Getting Started

### Prerequisites
* Node.js v24+
* Python 3.13+

### Backend Setup
1. Open a terminal in the project root directory (`healthgrid-ai/`).
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Start the FastAPI server (this will automatically seed the SQLite database if empty):
   ```bash
   python -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   The backend will be available at `http://localhost:8000`.

### Frontend Setup
1. Open a terminal in the `healthgrid-ai/frontend/` directory.
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

### Running Tests
Automated tests are provided for the API endpoints and ML models.
From the project root:
```bash
set PYTHONPATH=.
pytest tests/
```

## Note on Synthetic Data
**This is a prototype.** All data generated and displayed (PHC locations, inventory levels, patient metrics, alert details) is completely synthetic and simulated. The system is NOT connected to any real government or healthcare infrastructure.
