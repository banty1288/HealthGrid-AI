import type { DashboardSummary, PHC, PHCDetail, InventoryItem, Alert, Recommendation, EmergencyStatus, ForecastResult, FederatedStatus, FederatedResult, WorkforceItem, CriticalInventory } from '../types';

const BASE_URL = (import.meta as any).env.VITE_API_URL || '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export const fetchDashboard = () => fetchJSON<DashboardSummary>('/dashboard');

export const fetchPHCs = () => fetchJSON<PHCDetail[]>('/phcs');

export const fetchPHCDetail = (id: number | string) => fetchJSON<PHCDetail>(`/phcs/${id}`);

export const fetchInventory = (params?: Record<string, string>) => {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return fetchJSON<InventoryItem[]>(`/inventory${qs}`);
};

export const fetchCriticalInventory = () => fetchJSON<CriticalInventory[]>('/inventory/critical');

export const fetchForecast = (phcId: number | string, medicineId?: number | string) => {
  const qs = medicineId ? `?medicine_id=${medicineId}` : '';
  return fetchJSON<ForecastResult>(`/forecast/${phcId}${qs}`);
};

export const fetchAlerts = (params?: Record<string, string>) => {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return fetchJSON<Alert[]>(`/alerts${qs}`);
};

export const resolveAlert = (id: number | string) =>
  fetchJSON<any>(`/alerts/${id}/resolve`, { method: 'POST' });

export const fetchRecommendations = () =>
  fetchJSON<Recommendation[]>('/recommendations');

export const approveRecommendation = (id: number | string) =>
  fetchJSON<any>(`/recommendations/${id}/approve`, { method: 'POST' });

export const rejectRecommendation = (id: number | string) =>
  fetchJSON<any>(`/recommendations/${id}/reject`, { method: 'POST' });

export const activateEmergency = (scenario: string, affected_states?: string[]) =>
  fetchJSON<any>('/emergency/activate', {
    method: 'POST',
    body: JSON.stringify({ scenario, affected_states }),
  });

export const deactivateEmergency = () =>
  fetchJSON<any>('/emergency/deactivate', { method: 'POST' });

export const fetchEmergencyStatus = () =>
  fetchJSON<EmergencyStatus>('/emergency/status');

export const fetchFederatedStatus = () =>
  fetchJSON<FederatedStatus>('/federated/status');

export const runFederated = () =>
  fetchJSON<FederatedStatus>('/federated/run', { method: 'POST' });

export const fetchWorkforce = () =>
  fetchJSON<WorkforceItem[]>('/workforce');

export const runSimulation = (command: string, params?: any) =>
  fetchJSON<any>('/simulation/run', {
    method: 'POST',
    body: JSON.stringify({ command, params }),
  });
