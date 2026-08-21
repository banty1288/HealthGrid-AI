export interface PHC {
  id: number;
  name: string;
  state: string;
  district: string;
  latitude: number;
  longitude: number;
  population_served: number;
  risk_score?: number;
  risk_category?: string;
  tier: string;
}

export interface PHCDetail extends PHC {
  beds: BedsInfo | null;
  personnel: PersonnelInfo | null;
  inventory_summary?: any;
  alerts: Alert[];
  patient_metrics?: PatientMetrics[];
}

export interface Medicine {
  id: number;
  name: string;
  category: string;
  unit: string;
}

export interface InventoryItem {
  id: number;
  phc_id: number;
  medicine_id: number;
  current_stock: number;
  daily_consumption: number;
  reorder_level: number;
  supplier_lead_time: number;
  last_updated: string;
  medicine: Medicine;
  phc: PHC;
}

export interface PatientMetrics {
  id: number;
  phc_id: number;
  date: string;
  patient_count: number;
  disease_cases: number;
  emergency_cases: number;
}

export interface BedsInfo {
  id: number;
  phc_id: number;
  total_beds: number;
  occupied_beds: number;
  last_updated: string;
}

export interface PersonnelInfo {
  id: number;
  phc_id: number;
  doctors_required: number;
  doctors_available: number;
  nurses_required: number;
  nurses_available: number;
  last_updated: string;
}

export interface Alert {
  id: number;
  phc_id: number;
  phc_name?: string;
  severity: string;
  type: string;
  message: string;
  details?: string | null;
  created_at: string;
  resolved: boolean;
}

export interface Recommendation {
  id: number;
  source_phc_id: number;
  destination_phc_id: number;
  source_phc: PHC;
  destination_phc: PHC;
  resource_type: string;
  resource_name: string;
  quantity: number;
  reason: string;
  confidence: number;
  expected_impact: string;
  status: string;
  created_at: string;
}

export interface DashboardSummary {
  total_phcs: number;
  critical_alerts: number;
  predicted_shortages: number;
  total_beds: number;
  available_beds: number;
  medicine_availability_pct: number;
  staff_availability_pct: number;
  phc_by_risk: {
    NORMAL: number;
    WATCH: number;
    HIGH: number;
    CRITICAL: number;
  };
}

export interface EmergencyStatus {
  active: boolean;
  scenario?: string;
  affected_states?: string[];
  demand_multiplier?: number;
  activated_at?: string;
  metrics_before?: any;
  metrics_after?: any;
}

export interface ForecastResult {
  predicted_demand: number[];
  historical: any[];
  forecast_series: any[];
  stock_out_date: string | null;
  stock_out_probability: number;
  confidence: number;
  metrics: Record<string, number>;
}

export interface FederatedStatus {
  last_run: string | null;
  rounds_completed: number;
  metrics: any;
}

export interface FederatedResult {
  rounds: any[];
  final_metrics: any;
}

export interface WorkforceItem {
  phc_id: number;
  phc_name: string;
  doctors: { required: number; available: number; gap: number };
  nurses: { required: number; available: number; gap: number };
  status: string;
  recommendations: string[];
}

export interface CriticalInventory {
  inventory: InventoryItem;
  days_remaining: number;
  status: string;
}
