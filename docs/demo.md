# HEALTHGRID AI - Demo Guide

This guide is intended for hackathon judges or presenters to showcase the full capabilities of the HEALTHGRID AI platform.

## 1. National Overview & Map (Dashboard)
* **Goal**: Show the high-level operational picture.
* **Action**: Navigate to the **Overview** tab.
* **Highlights**: 
  * The top stat cards show aggregated national data (Total PHCs, Critical Alerts, Bed availability).
  * Point out the **National Health Map**. Explain that PHCs are color-coded based on their composite AI risk score (Green = Normal, Red = Critical).
  * Click on a map marker to view details and use the "View Details" link to jump to a specific PHC.

## 2. Risk Assessment (PHC Network & Detail)
* **Goal**: Show how the AI assesses holistic risk for a facility.
* **Action**: Navigate to **PHC Network**, filter by "Critical" risk, and click **Details** on one of the facilities.
* **Highlights**:
  * Point out the **Risk Score** (0-100) and the **Risk Factor Breakdown** bars.
  * Explain that the engine doesn't just look at inventory—it factors in doctor/nurse gaps, bed occupancy, and patient footfall growth to assign this score.
  * Scroll down to see specific inventory items and active alerts for this PHC.

## 3. AI Demand Forecasting (Forecasting)
* **Goal**: Demonstrate predictive analytics for medicine consumption.
* **Action**: Navigate to **Forecasting**. Select a PHC from the dropdown.
* **Highlights**:
  * Explain the **Explainable AI (XAI)** section on the bottom right—it translates model outputs into plain English (What, Why, Action).
  * Point out the **Stock-out Prediction** card which highlights the exact date and probability of running out of stock based on the Random Forest predictions.
  * Show the interactive chart comparing historical consumption to the predicted trend.

## 4. Resource Redistribution Optimizer (Redistribution)
* **Goal**: Show automated supply chain balancing.
* **Action**: Navigate to **Redistribution**. Click the **Generate Recommendations** button.
* **Highlights**:
  * Explain that the AI finds nearby PHCs (using geospatial haversine distance) with surplus inventory and matches them with PHCs facing critical shortages.
  * Show the confidence score and the exact transfer quantities.
  * Demonstrate the **Approve** button, which simulates the dispatch workflow.

## 5. Privacy-Preserving AI (Federated AI)
* **Goal**: Demonstrate advanced decentralized learning for healthcare data privacy.
* **Action**: Navigate to **Federated AI**. Click **Run Federated Training**.
* **Highlights**:
  * Explain the architecture diagram: instead of centralizing sensitive patient data, the platform trains models locally at each PHC.
  * Show the table of training rounds and explain that only model weights are aggregated (using FedAvg) to create the global model.
  * Highlight the drop in loss across rounds, showing the model improving collaboratively.

## 6. Disaster Simulation (Simulation & Emergency Mode)
* **Goal**: Show system resilience under stress.
* **Action**: 
  1. Navigate to **Simulation**.
  2. Click **Trigger Outbreak** or **Spike Demand**. 
  3. Go to the **Emergency Mode** tab. Select "Dengue Outbreak" and click **Activate Emergency Protocol**.
* **Highlights**:
  * The system will enter a global emergency state, visibly changing the UI.
  * Compare the "Before vs After" metrics to see the simulated impact on bed occupancy and medicine demand.
  * From the Emergency screen, click **Run AI Optimizer** to immediately generate emergency supply redistribution plans based on the new demand parameters.
