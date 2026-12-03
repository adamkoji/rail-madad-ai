"""
Phase 1 & Role-Based Multi-Profile Verification Suite for Rail Madad:
1. Health, Taxonomy & Relational SQL B-Tree Indexes (14 categories, 54+ subtypes, 14 departments, 5 indexes)
2. Smart PNR Context Resolution (seeded + deterministic 10-digit PNR synthesis)
3. English & Hinglish Text Triage (/api/triage/text & /cat_text)
4. Multimodal Image Triage (/api/triage/image & /cat_img) using generated PIL images
5. Complaint Creation, Automated Coach Incident Clustering & SLA Escalation, and Admin Triage Override
6. Credential Hygiene Check (confirm no hardcoded MongoDB URI in driver.py)
7. Role-Based Multi-Profile Auth (/api/auth/profiles, /api/auth/login & user_id scoped complaints)
"""

from __future__ import annotations

import io
import os

from fastapi.testclient import TestClient
from PIL import Image

from api.main import app

client = TestClient(app)


def test_1_health_taxonomy_and_relational_sql_indexes():
    res_health = client.get("/api/health")
    assert res_health.status_code == 200
    health = res_health.json()
    assert health["status"] == "ok"
    assert health["categories_loaded"] == 14
    assert health["subtypes_loaded"] >= 54
    assert health["departments_loaded"] == 14
    assert health["btree_indexes_active"] == 5

    expected_indexes = {
        "idx_complaints_severity_status",
        "idx_complaints_department",
        "idx_complaints_pnr_train_coach",
        "idx_complaints_category",
        "idx_complaints_search",
    }
    active_indexes = set(health["database"]["named_btree_indexes"])
    assert expected_indexes.issubset(active_indexes)
    assert health["database"]["benchmark_query_ms"] < 1.5

    res_tax = client.get("/api/taxonomy")
    assert res_tax.status_code == 200
    tax = res_tax.json()
    assert tax["total_categories"] == 14
    assert tax["total_subtypes"] >= 54
    assert tax["total_departments"] == 14

    res_static = client.get("/static/categories.json")
    assert res_static.status_code == 200
    assert len(res_static.json()) == 14


def test_2_smart_pnr_resolution():
    res = client.get("/api/pnr/2458916302")
    assert res.status_code == 200
    data = res.json()
    assert data["pnr"] == "2458916302"
    assert data["train_number"] == "12951"
    assert "Rajdhani" in data["train_name"]
    assert data["coach"] == "B4"
    assert "32" in data["berth"]
    assert "Kota" in data["next_station"]

    res_dyn = client.get("/api/pnr/7788990011")
    assert res_dyn.status_code == 200
    dyn = res_dyn.json()
    assert dyn["pnr"] == "7788990011"
    assert dyn["train_number"]
    assert dyn["train_name"]
    assert dyn["coach"]
    assert dyn["next_station"]


def test_3_english_and_hinglish_text_triage():
    res_sec = client.post(
        "/api/triage/text",
        json={"text": "A person snatched my bag in coach S4", "pnr": "6729401835"},
    )
    assert res_sec.status_code == 200
    sec = res_sec.json()
    assert sec["type"] == "Security"
    assert sec["subtype"] == "Theft of Passengers Belongings/Snatching"
    assert sec["department"] == "Security"
    assert sec["severity"] in ["high", "critical"]
    assert sec["sla_minutes"] in [15, 30]

    res_ac = client.post(
        "/api/triage/text",
        json={"text": "Mere B4 coach mein AC bilkul kaam nahi kar raha hai", "pnr": "2458916302"},
    )
    assert res_ac.status_code == 200
    ac = res_ac.json()
    assert ac["type"] == "Electrical Equipment"
    assert ac["subtype"] == "Air Conditioner"
    assert ac["department"] == "Electrical Engineering"
    assert ac["language_detected"] == "Hindi / Hinglish"

    res_legacy = client.post(
        "/cat_text",
        data={"text": "Mere B4 coach mein AC bilkul kaam nahi kar raha hai"},
    )
    assert res_legacy.status_code == 200
    leg = res_legacy.json()
    assert leg["type"] == "Electrical Equipment"
    assert leg["subtype"] == "Air Conditioner"
    assert leg["department"] == "Electrical Engineering"

    res_med = client.post(
        "/api/triage/text",
        json={"text": "Passenger having severe chest pain and doctor needed urgently"},
    )
    assert res_med.status_code == 200
    med = res_med.json()
    assert med["type"] == "Medical Assistance"
    assert med["department"] == "Medical"
    assert med["severity"] == "critical"


def test_4_multimodal_image_triage():
    img = Image.new("RGB", (160, 160), color=(45, 95, 185))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    image_bytes = buf.getvalue()

    res_img = client.post(
        "/api/triage/image",
        files={"image": ("coach_ac_vent.jpg", image_bytes, "image/jpeg")},
        data={"caption": "AC vent broken and not cooling in B4"},
    )
    assert res_img.status_code == 200
    data_img = res_img.json()
    assert data_img["type"] == "Electrical Equipment"
    assert data_img["subtype"] == "Air Conditioner"
    assert data_img["department"] == "Electrical Engineering"
    assert data_img["severity"] in ["critical", "high", "medium", "low"]
    assert data_img["details"]

    res_legacy_img = client.post(
        "/cat_img",
        files={"image": ("test_upload.jpg", image_bytes, "image/jpeg")},
    )
    assert res_legacy_img.status_code == 200
    leg_img = res_legacy_img.json()
    assert leg_img["type"] != "0"
    assert leg_img["type"]
    assert leg_img["subtype"]
    assert leg_img["department"]
    assert leg_img["details"]


def test_5_complaint_creation_clustering_and_admin_override():
    payload_1 = {
        "passenger_name": "Test Passenger One",
        "pnr": "4190827364",
        "train_number": "12002",
        "coach": "C9",
        "description": "Paani nahi aa raha hai washbasin mein",
    }
    res1 = client.post("/api/complaints", json=payload_1)
    assert res1.status_code == 200
    c1 = res1.json()["complaint"]
    assert c1["category_type"] == "Water Availability"
    assert c1["department"] == "Facilities Management"

    payload_2 = {
        "passenger_name": "Test Passenger Two",
        "pnr": "4190827364",
        "train_number": "12002",
        "coach": "C9",
        "description": "No water in coach C9 toilet and washbasin",
    }
    res2 = client.post("/api/complaints", json=payload_2)
    assert res2.status_code == 200
    c2 = res2.json()["complaint"]

    assert c2["clustered"] is True
    assert c2["cluster_id"] == c1["cluster_id"]
    assert c2["upvotes"] >= 2
    assert c2["severity_rank"] <= c1["severity_rank"]

    cid = c2["complaint_id"]
    res_patch = client.patch(
        f"/api/complaints/{cid}",
        json={
            "status": 1,
            "severity": "critical",
            "department": "Facilities Management",
            "admin_notes": "Emergency watering team dispatched at Agra Cantt.",
        },
    )
    assert res_patch.status_code == 200
    patched = res_patch.json()["complaint"]
    assert patched["status"] == 1
    assert patched["severity"] == "critical"
    assert patched["severity_rank"] == 1

    res_status = client.post("/status", json={"complaint_id": cid, "status": 2})
    assert res_status.status_code == 200
    assert res_status.json()["success"] is True

    res_save = client.post(
        "/save_changes",
        json={
            "complaint_id": cid,
            "type": "Water Availability",
            "severity": "high",
            "department": "Facilities Management",
        },
    )
    assert res_save.status_code == 200
    assert res_save.json()["success"] is True

    res_analytics = client.get("/api/analytics")
    assert res_analytics.status_code == 200
    analytics = res_analytics.json()
    assert analytics["total_complaints"] >= 10
    assert analytics["database_engine"]["explicit_index_count"] == 5


def test_6_no_hardcoded_credentials_in_driver():
    driver_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "driver.py"))
    with open(driver_path, "r", encoding="utf-8") as f:
        content = f.read()
    assert "mongodb+srv://" not in content
    assert "m7E9EiYSSDHhI3z9" not in content


def test_7_role_based_profiles_and_auth_login():
    # 1. Verify GET /api/auth/profiles returns 6 pre-seeded profiles (2 admins + 4 passengers)
    res_profiles = client.get("/api/auth/profiles")
    assert res_profiles.status_code == 200
    data = res_profiles.json()
    assert data["total"] == 6
    assert len(data["admins"]) == 2
    assert len(data["passengers"]) == 4

    # 2. Verify POST /api/auth/login for passenger Aarav Sharma
    res_login_pass = client.post(
        "/api/auth/login",
        json={"email": "aarav.sharma@email.com"},
    )
    assert res_login_pass.status_code == 200
    aarav = res_login_pass.json()["profile"]
    assert aarav["id"] == "usr-aarav"
    assert aarav["role"] == "passenger"
    assert aarav["pnr"] == "2458916302"

    # 3. Verify POST /api/auth/login for Railway Officer Vikram Rathore
    res_login_admin = client.post(
        "/api/auth/login",
        json={"profile_id": "admin-1"},
    )
    assert res_login_admin.status_code == 200
    vikram = res_login_admin.json()["profile"]
    assert vikram["id"] == "admin-1"
    assert vikram["role"] == "admin"

    # 4. Verify passenger-scoped complaints query
    res_aarav_tickets = client.get("/api/complaints?user_id=usr-aarav")
    assert res_aarav_tickets.status_code == 200
    aarav_tickets = res_aarav_tickets.json()["complaints"]
    assert len(aarav_tickets) >= 2
    assert all(t["user_id"] == "usr-aarav" for t in aarav_tickets)


def test_8_dynamic_api_key_lookup(monkeypatch):
    from api.services.ai_triage import _get_api_key, get_cascade_status

    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    monkeypatch.delenv("API_KEY", raising=False)
    monkeypatch.setenv("GEMINI_API_KEY", "test-dynamic-gemini-key")

    assert _get_api_key() == "test-dynamic-gemini-key"
    status = get_cascade_status()
    assert status["api_key_configured"] is True
