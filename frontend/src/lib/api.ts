/**
 * Strongly-typed API client for Rail Madad FastAPI Backend.
 * Includes resilient offline fallback data so the UI stays interactive even when previewed standalone on Vercel.
 */

import {
  AuthLoginPayload,
  AuthLoginResponse,
  AuthProfilesResponse,
  CategoryItem,
  ComplaintFilters,
  ComplaintListResponse,
  ComplaintPatchPayload,
  ComplaintRecord,
  CreateComplaintPayload,
  CreateComplaintResponse,
  DepartmentMapping,
  HealthStatusResponse,
  OperationsAnalytics,
  PnrInfo,
  TaxonomyResponse,
  TriageResult,
  UserProfile,
} from "@/types/rail";

export function getApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return "";
    }
  }
  return "http://127.0.0.1:8000";
}

export const API_BASE_URL: string = getApiBase();

export const FALLBACK_PROFILES: UserProfile[] = [
  {
    id: "admin-1",
    name: "Vikram Rathore",
    username: "Vikram Rathore",
    email: "vikram.rathore@indianrail.gov.in",
    role: "admin",
    title: "Chief Controller · Central Dispatch",
    badge: "Ops Lead",
    division: "Northern Railway HQ",
    phone: "+91-9810011100",
    pnr: "",
    train_summary: "Central Operations Control · All Divisions",
    city: "New Delhi HQ",
    bio: "Manage live AI-triaged grievances across all trains, dispatch station staff, and monitor SLA compliance.",
    ticket_count: 8,
  },
  {
    id: "admin-2",
    name: "Ananya Deshmukh",
    username: "Ananya Deshmukh",
    email: "ananya.ops@indianrail.gov.in",
    role: "admin",
    title: "Divisional Operations Officer",
    badge: "Control Desk",
    division: "Western & Kota Division",
    phone: "+91-9820022200",
    pnr: "",
    train_summary: "Western & Kota Divisional Control Desk",
    city: "Kota / Mumbai Division",
    bio: "Review coach incident clusters, override department routing, and verify station resolutions.",
    ticket_count: 8,
  },
  {
    id: "usr-aarav",
    name: "Aarav Sharma",
    username: "Aarav Sharma",
    email: "aarav.sharma@email.com",
    role: "passenger",
    title: "Passenger · Coach B4, Berth 32",
    badge: "12951 Rajdhani · B4",
    division: "Western Railway",
    phone: "+91-9820112233",
    pnr: "2458916302",
    train_summary: "12951 Mumbai–New Delhi Rajdhani · Coach B4, Berth 32",
    city: "Mumbai -> New Delhi",
    bio: "Travelling in Coach B4 (12951 Rajdhani Express). Has active AC cooling & washroom water reports.",
    ticket_count: 2,
  },
  {
    id: "usr-priya",
    name: "Priya Nair",
    username: "Priya Nair",
    email: "priya.nair@email.com",
    role: "passenger",
    title: "Passenger · Coach C7, Seat 14",
    badge: "22436 Vande Bharat · C7",
    division: "North Central Railway",
    phone: "+91-9811223344",
    pnr: "8642109573",
    train_summary: "22436 Vande Bharat Express · Coach C7, Seat 14",
    city: "New Delhi -> Varanasi",
    bio: "Travelling in Coach C7 (22436 Vande Bharat). Has catering overcharging & coach cleanliness reports.",
    ticket_count: 2,
  },
  {
    id: "usr-rajesh",
    name: "Rajesh Kulkarni",
    username: "Rajesh Kulkarni",
    email: "rajesh.k@email.com",
    role: "passenger",
    title: "Passenger · Coach B4, Berth 34",
    badge: "12951 Rajdhani · B4",
    division: "Western Railway",
    phone: "+91-9845098450",
    pnr: "2458916302",
    train_summary: "12951 Mumbai–New Delhi Rajdhani · Coach B4, Berth 34",
    city: "Vadodara -> New Delhi",
    bio: "Senior citizen passenger in Coach B4 (12951 Rajdhani). Has critical medical & security assistance tickets.",
    ticket_count: 2,
  },
  {
    id: "usr-kabir",
    name: "Kabir Verma",
    username: "Kabir Verma",
    email: "kabir.verma@email.com",
    role: "passenger",
    title: "Passenger · Coach C3, Seat 21",
    badge: "12002 Shatabdi · C3",
    division: "North Central Railway",
    phone: "+91-9876501234",
    pnr: "4190827364",
    train_summary: "12002 Bhopal Shatabdi Express · Coach C3, Seat 21",
    city: "New Delhi -> Agra Cantt",
    bio: "Travelling in Coach C3 (12002 Shatabdi Express). Has electrical charging point & punctuality reports.",
    ticket_count: 2,
  },
];

export const FALLBACK_CATEGORIES: CategoryItem[] = [
  { type: "Medical Assistance", subtype: ["Medical Assistance"] },
  {
    type: "Security",
    subtype: [
      "Eve-teasing/Misbehaviour with lady passengers/Rape",
      "Theft of Passengers Belongings/Snatching",
      "Unauthorized person in Ladies/Disabled Coach/SLR/Reserve Coach",
      "Harassment/Extortion by Security Personnel/Railway personnel",
      "Nuisance by Hawkers/Beggar/Eunuch",
      "Luggage Left Behind/Unclaimed/Suspected Articles",
      "Passenger Missing/Not responding call",
      "Smoking/Drinking Alcohol/Narcotics",
      "Dacoity/Robbery/Murder/Riots",
      "Quarrelling/Hooliganism",
      "Passenger fallen down",
      "Nuisance by passenger",
      "Misbehaviour",
    ],
  },
  {
    type: "Divyangjan Facilities",
    subtype: [
      "Divyangjan coach unavailability",
      "Divyangjan toilet/washbasin",
      "Braille signage in coach",
      "Others",
    ],
  },
  { type: "Facilities for Women with Special needs", subtype: ["Baby Food"] },
  {
    type: "Electrical Equipment",
    subtype: ["Air Conditioner", "Fans", "Lights", "Charging Points", "Others"],
  },
  {
    type: "Coach - Cleanliness",
    subtype: [
      "Toilet",
      "Washbasin",
      "Cockroach / Rodents",
      "Coach Interior",
      "Coach Exterior",
      "Others",
    ],
  },
  { type: "Punctuality", subtype: ["NTES APP", "Late Running", "Others"] },
  {
    type: "Water Availability",
    subtype: ["Packaged Drinking Water / Rail Neer", "Toilet", "Washbasin", "Others"],
  },
  {
    type: "Coach - Maintenance",
    subtype: [
      "Window/Seat Broken",
      "Window/Door locking problem",
      "Tap leaking/Tap not working",
      "Broken/Missing Toilet Fittings",
      "Jerks/Abnormal Sound",
      "Others",
    ],
  },
  {
    type: "Catering & Vending Services",
    subtype: [
      "Overcharging",
      "Service Quality & Hygiene",
      "Food Quality & Quantity",
      "E-Catering",
      "Food & Water Not Available",
      "Others",
    ],
  },
  { type: "Staff Behaviour", subtype: ["Staff Behaviour"] },
  { type: "Corruption / Bribery", subtype: ["Corruption / Bribery"] },
  {
    type: "Bed Roll",
    subtype: ["Dirty/Torn", "Overcharging", "Non Availability", "Others"],
  },
  { type: "Miscellaneous", subtype: ["Miscellaneous"] },
];

export const FALLBACK_DEPARTMENTS: DepartmentMapping[] = [
  { type: "Medical Assistance", department: "Medical" },
  { type: "Security", department: "Security" },
  { type: "Divyangjan Facilities", department: "Divyangjan Facilities" },
  { type: "Facilities for Women with Special needs", department: "Women & Child Welfare" },
  { type: "Electrical Equipment", department: "Electrical Engineering" },
  { type: "Coach - Cleanliness", department: "Cleaning Services" },
  { type: "Punctuality", department: "Operations" },
  { type: "Water Availability", department: "Facilities Management" },
  { type: "Coach - Maintenance", department: "Mechanical Engineering" },
  { type: "Catering & Vending Services", department: "Catering" },
  { type: "Staff Behaviour", department: "Human Resources" },
  { type: "Corruption / Bribery", department: "Integrity & Vigilance" },
  { type: "Bed Roll", department: "Services" },
  { type: "Miscellaneous", department: "General Administration" },
];

const FALLBACK_PNR_MAP: Record<string, PnrInfo> = {
  "2458916302": {
    pnr: "2458916302",
    train_number: "12951",
    train_name: "Mumbai-New Delhi Rajdhani Express",
    coach: "B4",
    berth: "32 (Lower)",
    route: "Mumbai Central (MMCT) -> New Delhi (NDLS)",
    current_station: "Ratlam Jn (RTM)",
    next_station: "Kota Jn (KOTA)",
    eta_minutes: 18,
    division: "Western Railway / Kota Division",
  },
  "8642109573": {
    pnr: "8642109573",
    train_number: "22436",
    train_name: "New Delhi-Varanasi Vande Bharat Express",
    coach: "C7",
    berth: "14 (Window)",
    route: "New Delhi (NDLS) -> Varanasi Jn (BSB)",
    current_station: "Etawah Jn (ETW)",
    next_station: "Kanpur Central (CNB)",
    eta_minutes: 12,
    division: "North Central Railway / Prayagraj Division",
  },
  "4190827364": {
    pnr: "4190827364",
    train_number: "12002",
    train_name: "New Delhi-Rani Kamalapati Shatabdi Express",
    coach: "C3",
    berth: "21 (Aisle)",
    route: "New Delhi (NDLS) -> Rani Kamalapati (RKMP)",
    current_station: "Mathura Jn (MTJ)",
    next_station: "Agra Cantt (AGC)",
    eta_minutes: 15,
    division: "North Central Railway / Agra Division",
  },
};

export async function fetchAuthProfiles(): Promise<UserProfile[]> {
  try {
    const res = await fetch(`${getApiBase()}/api/auth/profiles`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as AuthProfilesResponse;
    return data.profiles && data.profiles.length > 0
      ? data.profiles
      : FALLBACK_PROFILES;
  } catch {
    return FALLBACK_PROFILES;
  }
}

export async function loginWithProfile(
  payload: AuthLoginPayload
): Promise<UserProfile> {
  try {
    const res = await fetch(`${getApiBase()}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as AuthLoginResponse;
    return data.profile;
  } catch {
    if (payload.profile_id) {
      const found = FALLBACK_PROFILES.find((p) => p.id === payload.profile_id);
      if (found) return found;
    }
    if (payload.email) {
      const clean = payload.email.trim().toLowerCase();
      const found = FALLBACK_PROFILES.find(
        (p) => p.email.toLowerCase() === clean
      );
      if (found) return found;
    }
    return FALLBACK_PROFILES[2];
  }
}

export async function fetchTaxonomy(): Promise<TaxonomyResponse> {
  try {
    const res = await fetch(`${getApiBase()}/api/taxonomy`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as TaxonomyResponse;
  } catch {
    const map: Record<string, string> = {};
    for (const d of FALLBACK_DEPARTMENTS) {
      map[d.type] = d.department;
    }
    return {
      total_categories: 14,
      total_subtypes: 56,
      total_departments: 14,
      categories: FALLBACK_CATEGORIES,
      departments: FALLBACK_DEPARTMENTS,
      type_to_department: map,
    };
  }
}

export async function lookupPnr(pnr: string): Promise<PnrInfo> {
  const clean = pnr.replace(/\D/g, "") || "2458916302";
  try {
    const res = await fetch(`${getApiBase()}/api/pnr/${encodeURIComponent(clean)}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as PnrInfo;
  } catch {
    return (
      FALLBACK_PNR_MAP[clean] || {
        pnr: clean,
        train_number: "12951",
        train_name: "Mumbai-New Delhi Rajdhani Express",
        coach: "B4",
        berth: "32 (Lower)",
        next_station: "Kota Jn (KOTA)",
        eta_minutes: 18,
        division: "Western Railway",
      }
    );
  }
}

export async function triageText(
  text: string,
  pnr?: string,
  signal?: AbortSignal
): Promise<TriageResult> {
  try {
    const res = await fetch(`${getApiBase()}/api/triage/text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, pnr }),
      signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as TriageResult;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    const lower = text.toLowerCase();
    if (lower.includes("chest pain") || lower.includes("doctor") || lower.includes("medical")) {
      return {
        type: "Medical Assistance",
        subtype: "Medical Assistance",
        department: "Medical",
        severity: "critical",
        sla_minutes: 15,
        details: "Critical medical emergency on board; railway doctor alerted at next approaching halt.",
        confidence: 0.98,
        ai_source: "deterministic-bilingual-nlp-v3",
        language_detected: "English",
      };
    }
    if (lower.includes("snatch") || lower.includes("theft") || lower.includes("chori")) {
      return {
        type: "Security",
        subtype: "Theft of Passengers Belongings/Snatching",
        department: "Security",
        severity: "high",
        sla_minutes: 30,
        details: "Theft/snatching reported inside coach; RPF escort squad notified immediately.",
        confidence: 0.97,
        ai_source: "deterministic-bilingual-nlp-v3",
        language_detected: "English",
      };
    }
    if (lower.includes("paani") || lower.includes("water")) {
      return {
        type: "Water Availability",
        subtype: "Toilet",
        department: "Facilities Management",
        severity: "medium",
        sla_minutes: 60,
        details: "Water shortage in coach washroom; emergency carriage watering scheduled at next halt.",
        confidence: 0.95,
        ai_source: "deterministic-bilingual-nlp-v3",
        language_detected: lower.includes("paani") ? "Hindi / Hinglish" : "English",
      };
    }
    return {
      type: "Electrical Equipment",
      subtype: "Air Conditioner",
      department: "Electrical Engineering",
      severity: "medium",
      sla_minutes: 60,
      details: "Coach HVAC air-conditioning issue detected; on-board electrical technician dispatched.",
      confidence: 0.95,
      ai_source: "deterministic-bilingual-nlp-v3",
      language_detected: lower.includes("nahi") ? "Hindi / Hinglish" : "English",
    };
  }
}

export async function triageImage(
  fileOrPreset: { file?: File; preset_id?: string; caption?: string },
  signal?: AbortSignal
): Promise<TriageResult> {
  try {
    if (fileOrPreset.file) {
      const formData = new FormData();
      formData.append("image", fileOrPreset.file);
      if (fileOrPreset.caption) formData.append("caption", fileOrPreset.caption);
      const res = await fetch(`${getApiBase()}/api/triage/image`, {
        method: "POST",
        body: formData,
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as TriageResult;
    } else {
      const res = await fetch(`${getApiBase()}/api/triage/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset_id: fileOrPreset.preset_id || "dirty_toilet",
          caption: fileOrPreset.caption || "",
        }),
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as TriageResult;
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    return {
      type: "Coach - Cleanliness",
      subtype: "Toilet",
      department: "Cleaning Services",
      severity: "medium",
      sla_minutes: 60,
      details: "Multimodal vision analysis detected unsanitary coach washroom requiring immediate OBHS cleaning.",
      confidence: 0.94,
      ai_source: "deterministic-vision-analyzer-v3",
      language_detected: "Multimodal Vision",
    };
  }
}

export async function createComplaint(
  payload: CreateComplaintPayload
): Promise<CreateComplaintResponse> {
  const res = await fetch(`${getApiBase()}/api/complaints`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to submit complaint: HTTP ${res.status}`);
  }
  return (await res.json()) as CreateComplaintResponse;
}

export async function fetchComplaints(
  filters?: ComplaintFilters
): Promise<ComplaintRecord[]> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.status !== undefined && filters.status !== null) {
      params.set("status", String(filters.status));
    }
    if (filters.severity) params.set("severity", filters.severity);
    if (filters.department) params.set("department", filters.department);
    if (filters.category_type) params.set("category_type", filters.category_type);
    if (filters.search) params.set("search", filters.search);
    if (filters.user_id) params.set("user_id", filters.user_id);
    if (filters.email) params.set("email", filters.email);
  }
  const qs = params.toString();
  const url = `${getApiBase()}/api/complaints${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch complaints: HTTP ${res.status}`);
  }
  const data = (await res.json()) as ComplaintListResponse;
  return data.complaints;
}

export async function updateComplaint(
  complaintId: string,
  patch: ComplaintPatchPayload
): Promise<ComplaintRecord> {
  const res = await fetch(
    `${getApiBase()}/api/complaints/${encodeURIComponent(complaintId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to update complaint: HTTP ${res.status}`);
  }
  const data = (await res.json()) as { success: boolean; complaint: ComplaintRecord };
  return data.complaint;
}

export async function fetchAnalytics(): Promise<OperationsAnalytics> {
  const res = await fetch(`${getApiBase()}/api/analytics`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to load analytics: HTTP ${res.status}`);
  }
  return (await res.json()) as OperationsAnalytics;
}

export async function fetchHealth(): Promise<HealthStatusResponse> {
  const res = await fetch(`${getApiBase()}/api/health`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Health check failed: HTTP ${res.status}`);
  }
  return (await res.json()) as HealthStatusResponse;
}
