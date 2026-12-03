/**
 * Strict TypeScript interfaces for Rail Madad AI Grievance Triage & Operations Platform.
 */

export type SeverityLevel = "critical" | "high" | "medium" | "low";
export type UserRole = "passenger" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  title: string;
  badge: string;
  division?: string;
  phone?: string;
  pnr?: string;
  train_summary?: string;
  city?: string;
  bio: string;
  ticket_count?: number;
}

export interface AuthProfilesResponse {
  total: number;
  profiles: UserProfile[];
  admins: UserProfile[];
  passengers: UserProfile[];
}

export interface AuthLoginPayload {
  email?: string;
  password?: string;
  profile_id?: string;
}

export interface AuthLoginResponse {
  success: boolean;
  profile: UserProfile;
}

export interface CategoryItem {
  type: string;
  subtype: string[];
}

export interface DepartmentMapping {
  type: string;
  department: string;
}

export interface TriageTextPreset {
  id: string;
  label: string;
  language: string;
  pnr: string;
  text: string;
}

export interface TriageImagePreset {
  id: string;
  label: string;
  type: string;
  subtype: string;
  severity: SeverityLevel;
  details: string;
}

export interface TaxonomyResponse {
  total_categories: number;
  total_subtypes: number;
  total_departments: number;
  categories: CategoryItem[];
  departments: DepartmentMapping[];
  type_to_department: Record<string, string>;
  text_presets?: TriageTextPreset[];
  image_presets?: TriageImagePreset[];
}

export interface PnrInfo {
  pnr: string;
  train_number: string;
  train_name: string;
  coach: string;
  berth: string;
  route?: string;
  current_station?: string;
  next_station: string;
  eta_minutes: number;
  division?: string;
  verified?: boolean;
  source?: string;
}

export interface TriageResult {
  type: string;
  subtype: string;
  department: string;
  severity: SeverityLevel;
  severity_rank?: number;
  sla_minutes: number;
  details: string;
  ai_summary?: string;
  confidence: number;
  ai_source?: string;
  language_detected?: string;
  pnr_context?: PnrInfo;
}

export interface ComplaintRecord {
  complaint_id: string;
  ticket_code?: string;
  user_id?: string;
  passenger_name: string;
  email?: string;
  phone?: string;
  pnr: string;
  train_number?: string;
  train_name?: string;
  coach?: string;
  berth?: string;
  next_station?: string;
  incident_date_time?: string;
  category_type: string;
  sub_type: string;
  description: string;
  ai_summary?: string;
  severity: string;
  severity_rank?: number;
  department: string;
  status: number;
  status_label?: string;
  sla_minutes?: number;
  ai_confidence?: number;
  ai_source?: string;
  cluster_id?: string | null;
  upvotes?: number;
  has_image?: number;
  image_analysis?: string;
  admin_notes?: string;
  created_at?: number;
  updated_at?: number;
  clustered?: boolean;
}

export interface CreateComplaintPayload {
  user_id?: string;
  passenger_name: string;
  email?: string;
  phone?: string;
  pnr: string;
  train_number?: string;
  train_name?: string;
  coach?: string;
  berth?: string;
  next_station?: string;
  category_type: string;
  sub_type: string;
  description: string;
  ai_summary?: string;
  severity: string;
  department: string;
  sla_minutes?: number;
  ai_confidence?: number;
  ai_source?: string;
  has_image?: boolean;
  image_analysis?: string;
}

export interface CreateComplaintResponse {
  success: boolean;
  complaint_id: string;
  complaint: ComplaintRecord;
}

export interface ComplaintListResponse {
  total: number;
  complaints: ComplaintRecord[];
}

export interface ComplaintFilters {
  status?: number | null;
  severity?: string;
  department?: string;
  category_type?: string;
  search?: string;
  user_id?: string;
  email?: string;
}

export interface ComplaintPatchPayload {
  status?: number;
  severity?: string;
  department?: string;
  category_type?: string;
  sub_type?: string;
  admin_notes?: string;
}

export interface SqlIndexMetadata {
  name: string;
  unique: boolean;
  origin: string;
  columns: string[];
}

export interface DatabaseEngineTelemetry {
  engine: string;
  db_path: string;
  tables: string[];
  explicit_index_count: number;
  total_index_count: number;
  indexes: SqlIndexMetadata[];
  named_btree_indexes: string[];
  benchmark_query_ms: number;
  raw_benchmark_query_ms?: number;
}

export interface DepartmentCountItem {
  department: string;
  count: number;
}

export interface CategoryCountItem {
  category_type: string;
  count: number;
}

export interface CoachClusterItem {
  cluster_id: string;
  train_number: string;
  train_name: string;
  coach: string;
  category_type: string;
  severity: string;
  total_reports: number;
  linked_tickets: number;
}

export interface OperationsAnalytics {
  total_complaints: number;
  pending_count: number;
  active_dispatched_count: number;
  rejected_count: number;
  resolved_count: number;
  sla_compliance_rate_pct: number;
  avg_triage_latency_ms: number;
  severity_breakdown: Record<string, number>;
  department_breakdown: DepartmentCountItem[];
  category_breakdown: CategoryCountItem[];
  active_coach_clusters: CoachClusterItem[];
  database_engine: DatabaseEngineTelemetry;
}

export interface GeminiCascadeStatus {
  nodes: string[];
  timeout_seconds_per_node: number;
  circuit_breaker_cooldown_seconds: number;
  circuit_breaker_active: boolean;
  api_key_configured: boolean;
  deterministic_fallback_ready: boolean;
  last_active_node: string;
}

export interface HealthStatusResponse {
  status: string;
  service: string;
  version: string;
  categories_loaded: number;
  subtypes_loaded: number;
  departments_loaded: number;
  btree_indexes_active: number;
  database: DatabaseEngineTelemetry;
  gemini_cascade: GeminiCascadeStatus;
}
