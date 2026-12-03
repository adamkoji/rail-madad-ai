"""
FastAPI Backend for Rail Madad: AI-Powered Real-Time Railway Grievance Triage
& Operations Management Platform.
Includes Modern REST API endpoints (/api/*), Role-Based Multi-Profile Authentication
(/api/auth/profiles, /api/auth/login), and 100% Legacy Route Compatibility
(/cat_text, /cat_img, /add_complaint, /status, /save_changes, /static/categories.json).
"""

from __future__ import annotations

import os
import sys
from typing import Any, Dict, Optional

_CURRENT_API_DIR = os.path.dirname(os.path.abspath(__file__))
if _CURRENT_API_DIR not in sys.path:
    sys.path.insert(0, _CURRENT_API_DIR)

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from services.ai_triage import (
        CATEGORIES_LIST,
        CATEGORIES_PATH,
        DEPARTMENTS_LIST,
        TYPE_TO_DEPARTMENT_MAP,
        get_cascade_status,
        get_taxonomy_payload,
        triage_complaint_image,
        triage_complaint_text,
    )
    from services.db_manager import db_manager
except ImportError:
    from api.services.ai_triage import (
        CATEGORIES_LIST,
        CATEGORIES_PATH,
        DEPARTMENTS_LIST,
        TYPE_TO_DEPARTMENT_MAP,
        get_cascade_status,
        get_taxonomy_payload,
        triage_complaint_image,
        triage_complaint_text,
    )
    from api.services.db_manager import db_manager

app = FastAPI(
    title="Rail Madad AI Grievance Triage & Operations Platform",
    description=(
        "Production-grade Railway Grievance Triage & Operations Management Platform "
        "with Indexed Relational SQLite Engine (B-Tree Composite Indexes), "
        "3-Node Gemini Multimodal Failover Cascade, Smart PNR Context Resolution, "
        "Role-Based Passenger & Officer Workspaces, and Automated Coach Incident Clustering."
    ),
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STATIC_DIR = os.path.join(ROOT_DIR, "static")


class AuthLoginRequest(BaseModel):
    email: Optional[str] = None
    password: Optional[str] = None
    profile_id: Optional[str] = None


class TextTriageRequest(BaseModel):
    text: str
    pnr: Optional[str] = None


class ComplaintCreateRequest(BaseModel):
    user_id: Optional[str] = None
    passenger_name: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    pnr: Optional[str] = "2458916302"
    train_number: Optional[str] = None
    train_name: Optional[str] = None
    coach: Optional[str] = None
    berth: Optional[str] = None
    next_station: Optional[str] = None
    incident_date_time: Optional[str] = None
    incidentDateTime: Optional[str] = None
    category_type: Optional[str] = None
    type: Optional[str] = None
    sub_type: Optional[str] = None
    subType: Optional[str] = None
    subtype: Optional[str] = None
    description: Optional[str] = None
    message: Optional[str] = None
    details: Optional[str] = None
    ai_summary: Optional[str] = None
    severity: Optional[str] = None
    department: Optional[str] = None
    status: Optional[int] = 0
    sla_minutes: Optional[int] = None
    ai_confidence: Optional[float] = None
    ai_source: Optional[str] = None
    has_image: Optional[bool] = False
    image_analysis: Optional[str] = None
    admin_notes: Optional[str] = None


class ComplaintPatchRequest(BaseModel):
    status: Optional[int] = None
    severity: Optional[str] = None
    department: Optional[str] = None
    category_type: Optional[str] = None
    type: Optional[str] = None
    sub_type: Optional[str] = None
    admin_notes: Optional[str] = None


def _build_health_payload() -> Dict[str, Any]:
    db_schema = db_manager.get_database_schema_and_indexes()
    cascade = get_cascade_status()
    return {
        "status": "ok",
        "service": "Rail Madad AI Grievance Triage & Operations Platform",
        "version": "2.1.0",
        "categories_loaded": len(CATEGORIES_LIST),
        "subtypes_loaded": sum(len(c["subtype"]) for c in CATEGORIES_LIST),
        "departments_loaded": len(DEPARTMENTS_LIST),
        "database": db_schema,
        "btree_indexes_active": db_schema["explicit_index_count"],
        "gemini_cascade": cascade,
    }


@app.get("/")
async def root_status() -> Dict[str, Any]:
    return _build_health_payload()


@app.get("/api/health")
async def api_health() -> Dict[str, Any]:
    return _build_health_payload()


@app.get("/api/auth/profiles")
async def api_auth_profiles() -> Dict[str, Any]:
    profiles = db_manager.list_profiles()
    return {
        "total": len(profiles),
        "profiles": profiles,
        "admins": [p for p in profiles if p["role"] == "admin"],
        "passengers": [p for p in profiles if p["role"] == "passenger"],
    }


@app.post("/api/auth/login")
async def api_auth_login(payload: AuthLoginRequest) -> Dict[str, Any]:
    profile = db_manager.authenticate_profile(
        email=payload.email,
        profile_id=payload.profile_id,
    )
    return {
        "success": True,
        "profile": profile,
    }


@app.get("/api/taxonomy")
async def api_taxonomy() -> Dict[str, Any]:
    return get_taxonomy_payload()


@app.get("/api/pnr/{pnr}")
async def api_resolve_pnr(pnr: str) -> Dict[str, Any]:
    return db_manager.resolve_pnr(pnr)


@app.post("/api/triage/text")
async def api_triage_text(payload: TextTriageRequest) -> Dict[str, Any]:
    result = triage_complaint_text(payload.text, pnr=payload.pnr)
    if payload.pnr:
        result["pnr_context"] = db_manager.resolve_pnr(payload.pnr)
    return result


@app.post("/api/triage/image")
async def api_triage_image(request: Request) -> Dict[str, Any]:
    content_type = request.headers.get("content-type", "")
    image_bytes: Optional[bytes] = None
    filename = ""
    caption = ""
    preset_id = ""

    if "application/json" in content_type:
        body = await request.json()
        preset_id = str(body.get("preset_id") or "")
        caption = str(body.get("caption") or "")
        filename = str(body.get("filename") or "")
    else:
        form = await request.form()
        caption = str(form.get("caption") or "")
        preset_id = str(form.get("preset_id") or "")
        upload = form.get("image")
        if upload is not None and hasattr(upload, "read"):
            filename = getattr(upload, "filename", "") or "uploaded.jpg"
            image_bytes = await upload.read()

    if image_bytes is None and not preset_id and not caption:
        raise HTTPException(status_code=400, detail="Provide an image file upload or preset_id/caption.")

    try:
        return triage_complaint_image(
            image_bytes=image_bytes,
            filename=filename,
            caption=caption,
            preset_id=preset_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/complaints")
async def api_create_complaint(payload: ComplaintCreateRequest) -> Dict[str, Any]:
    data = payload.model_dump(exclude_none=True)

    raw_text = (
        data.get("description")
        or data.get("message")
        or data.get("details")
        or ""
    ).strip()

    if not data.get("category_type") and not data.get("type"):
        triaged = triage_complaint_text(raw_text, pnr=data.get("pnr"))
        data["category_type"] = triaged["type"]
        data["sub_type"] = data.get("sub_type") or data.get("subType") or triaged["subtype"]
        data["department"] = data.get("department") or triaged["department"]
        data["severity"] = data.get("severity") or triaged["severity"]
        data["ai_summary"] = data.get("ai_summary") or triaged["details"]
        data["ai_confidence"] = data.get("ai_confidence") or triaged["confidence"]
        data["ai_source"] = data.get("ai_source") or triaged["ai_source"]
    else:
        cat = data.get("category_type") or data.get("type") or "Miscellaneous"
        if not data.get("department") or data.get("department") == "Pending Analysis":
            if cat in TYPE_TO_DEPARTMENT_MAP:
                data["department"] = TYPE_TO_DEPARTMENT_MAP[cat]
            else:
                triaged = triage_complaint_text(f"{cat}: {raw_text}", pnr=data.get("pnr"))
                data["department"] = triaged["department"]
        if not data.get("severity") or data.get("severity") == "Pending Analysis":
            triaged = triage_complaint_text(f"{cat}: {raw_text}", pnr=data.get("pnr"))
            data["severity"] = triaged["severity"]
            data["ai_summary"] = data.get("ai_summary") or triaged["details"]
            data["ai_confidence"] = data.get("ai_confidence") or triaged["confidence"]
            data["ai_source"] = data.get("ai_source") or triaged["ai_source"]

    created = db_manager.add_complaint(data)
    return {"success": True, "complaint_id": created["complaint_id"], "complaint": created}


@app.get("/api/complaints")
async def api_list_complaints(
    status: Optional[int] = Query(default=None),
    severity: Optional[str] = Query(default=None),
    department: Optional[str] = Query(default=None),
    category_type: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    user_id: Optional[str] = Query(default=None),
    email: Optional[str] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
) -> Dict[str, Any]:
    items = db_manager.list_complaints(
        status=status,
        severity=severity,
        department=department,
        category_type=category_type,
        search=search,
        user_id=user_id,
        email=email,
        limit=limit,
    )
    return {"total": len(items), "complaints": items}


@app.patch("/api/complaints/{complaint_id}")
async def api_patch_complaint(complaint_id: str, payload: ComplaintPatchRequest) -> Dict[str, Any]:
    updates = payload.model_dump(exclude_none=True)
    updated = db_manager.update_complaint(complaint_id, updates)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Complaint '{complaint_id}' not found.")
    return {"success": True, "complaint": updated}


@app.get("/api/analytics")
async def api_analytics() -> Dict[str, Any]:
    return db_manager.get_operations_analytics()


# =====================================================================
# Legacy Route Compatibility (100% backward-compatible with driver.py)
# =====================================================================


@app.post("/cat_text")
async def legacy_cat_text(request: Request) -> JSONResponse:
    content_type = request.headers.get("content-type", "")
    text_val = ""
    pnr_val = None

    if "application/json" in content_type:
        body = await request.json()
        text_val = str(body.get("text") or "").strip()
        pnr_val = body.get("pnr")
    else:
        form = await request.form()
        text_val = str(form.get("text") or "").strip()
        pnr_val = form.get("pnr")

    if not text_val:
        return JSONResponse({"type": "0", "error": "No text received or text is empty."})

    res = triage_complaint_text(text_val, pnr=str(pnr_val) if pnr_val else None)
    return JSONResponse(res)


@app.post("/cat_img")
async def legacy_cat_img(request: Request) -> JSONResponse:
    content_type = request.headers.get("content-type", "")
    image_bytes: Optional[bytes] = None
    filename = ""
    caption = ""
    preset_id = ""

    if "application/json" in content_type:
        body = await request.json()
        preset_id = str(body.get("preset_id") or "")
        caption = str(body.get("caption") or "")
    else:
        form = await request.form()
        upload = form.get("image")
        caption = str(form.get("caption") or "")
        preset_id = str(form.get("preset_id") or "")
        if upload is None or not hasattr(upload, "read"):
            return JSONResponse({"type": "0", "error": "No image file received."})
        filename = getattr(upload, "filename", "") or ""
        if filename == "" and not preset_id:
            return JSONResponse({"type": "0", "error": "No image selected."})
        image_bytes = await upload.read()

    try:
        res = triage_complaint_image(
            image_bytes=image_bytes,
            filename=filename,
            caption=caption,
            preset_id=preset_id,
        )
        return JSONResponse(res)
    except Exception as exc:
        return JSONResponse({"type": "0", "error": f"Invalid image file: {exc}"})


@app.post("/add_complaint")
async def legacy_add_complaint(request: Request) -> JSONResponse:
    try:
        data = await request.json()
    except Exception:
        form = await request.form()
        data = dict(form)

    cat = data.get("type") or data.get("category_type")
    msg = data.get("message") or data.get("description") or ""
    if not cat or not data.get("severity") or not data.get("department"):
        triaged = triage_complaint_text(f"{cat or ''}: {msg}", pnr=data.get("pnr"))
        data.setdefault("category_type", cat or triaged["type"])
        data.setdefault("sub_type", data.get("subType") or triaged["subtype"])
        data.setdefault("severity", triaged["severity"])
        data.setdefault("department", triaged["department"])
        data.setdefault("ai_summary", triaged["details"])
        data.setdefault("ai_confidence", triaged["confidence"])
        data.setdefault("ai_source", triaged["ai_source"])

    created = db_manager.add_complaint(data)
    return JSONResponse(
        {
            "success": True,
            "complaint_id": created["complaint_id"],
            "ticket_code": created["ticket_code"],
            "cluster_id": created["cluster_id"],
            "upvotes": created["upvotes"],
            "severity": created["severity"],
            "department": created["department"],
        }
    )


@app.post("/status")
async def legacy_status_update(request: Request) -> JSONResponse:
    data = await request.json()
    complaint_id = data.get("complaint_id")
    new_status = data.get("status")
    if not complaint_id or new_status not in [0, 1, 2, 3]:
        return JSONResponse({"success": False, "message": "Invalid data"}, status_code=400)

    updated = db_manager.update_complaint(str(complaint_id), {"status": int(new_status)})
    if not updated:
        return JSONResponse(
            {"success": False, "message": "Complaint not found or no update made"},
            status_code=404,
        )
    return JSONResponse({"success": True, "complaint": updated})


@app.post("/save_changes")
async def legacy_save_changes(request: Request) -> JSONResponse:
    data = await request.json()
    complaint_id = data.get("complaint_id")
    if not complaint_id:
        return JSONResponse({"success": False, "message": "Missing complaint_id"}, status_code=400)

    updated = db_manager.update_complaint(
        str(complaint_id),
        {
            "category_type": data.get("type") or data.get("category_type"),
            "severity": data.get("severity"),
            "department": data.get("department"),
            "admin_notes": data.get("admin_notes"),
        },
    )
    if not updated:
        return JSONResponse({"success": False, "message": "No matching document found"}, status_code=404)
    return JSONResponse({"success": True, "complaint": updated})


@app.get("/static/categories.json")
async def legacy_static_categories() -> FileResponse:
    static_cat = os.path.join(STATIC_DIR, "categories.json")
    if os.path.exists(static_cat):
        return FileResponse(static_cat, media_type="application/json")
    return FileResponse(CATEGORIES_PATH, media_type="application/json")


if os.path.isdir(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
