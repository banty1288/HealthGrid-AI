import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_dashboard():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert "total_phcs" in data
    assert "critical_alerts" in data

def test_get_phcs():
    response = client.get("/api/phcs")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    if len(data) > 0:
        assert "id" in data[0]
        assert "name" in data[0]

def test_get_inventory():
    response = client.get("/api/inventory")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_get_alerts():
    response = client.get("/api/alerts")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_get_workforce():
    response = client.get("/api/workforce")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_get_federated_status():
    response = client.get("/api/federated/status")
    assert response.status_code == 200
    data = response.json()
    assert "rounds_completed" in data
