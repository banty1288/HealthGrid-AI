import type { DashboardSummary, PHC, PHCDetail, InventoryItem, Alert, Recommendation, EmergencyStatus, ForecastResult, FederatedStatus, FederatedResult, WorkforceItem, CriticalInventory } from '../types';

const BASE_URL = ((import.meta as any).env.VITE_API_URL || '').replace(/\/api\/?$/, '') || '';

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

export const fetchDashboard = () => fetchJSON<DashboardSummary>('/api/dashboard');

export const fetchPHCs = () => fetchJSON<PHCDetail[]>('/api/phcs');

export const fetchPHCDetail = (id: number | string) => fetchJSON<PHCDetail>(`/api/phcs/${id}`);

export const fetchInventory = (params?: Record<string, string>) => {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return fetchJSON<InventoryItem[]>(`/api/inventory${qs}`);
};

export const fetchCriticalInventory = () => fetchJSON<CriticalInventory[]>('/api/inventory/critical');

export const fetchForecast = (phcId: number | string, medicineId?: number | string) => {
  const qs = medicineId ? `?medicine_id=${medicineId}` : '';
  return fetchJSON<ForecastResult>(`/api/forecast/${phcId}${qs}`);
};

export const fetchAlerts = (params?: Record<string, string>) => {
  const qs = params ? `?${new URLSearchParams(params)}` : '';
  return fetchJSON<Alert[]>(`/api/alerts${qs}`);
};

export const resolveAlert = (id: number | string) =>
  fetchJSON<any>(`/api/alerts/${id}/resolve`, { method: 'POST' });

export const fetchRecommendations = () =>
  fetchJSON<Recommendation[]>('/api/recommendations');

export const approveRecommendation = (id: number | string) =>
  fetchJSON<any>(`/api/recommendations/${id}/approve`, { method: 'POST' });

export const rejectRecommendation = (id: number | string) =>
  fetchJSON<any>(`/api/recommendations/${id}/reject`, { method: 'POST' });

export const activateEmergency = (scenario: string, affected_states?: string[]) =>
  fetchJSON<any>('/api/emergency/activate', {
    method: 'POST',
    body: JSON.stringify({ scenario, affected_states }),
  });

export const deactivateEmergency = () =>
  fetchJSON<any>('/api/emergency/deactivate', { method: 'POST' });

export const fetchEmergencyStatus = () =>
  fetchJSON<EmergencyStatus>('/api/emergency/status');

export const fetchFederatedStatus = () =>
  fetchJSON<FederatedStatus>('/api/federated/status');

export const runFederated = () =>
  fetchJSON<FederatedStatus>('/api/federated/run', { method: 'POST' });

export const fetchWorkforce = () =>
  fetchJSON<WorkforceItem[]>('/api/workforce');

export const runSimulation = (command: string, params?: any) =>
  fetchJSON<any>('/api/simulation/run', {
    method: 'POST',
    body: JSON.stringify({ command, params }),
  });
