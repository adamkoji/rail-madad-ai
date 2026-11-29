"""
Clean diagnostic helper for Rail Madad AI Triage Engine.
Uses the 3-node Gemini REST cascade and deterministic fallback without legacy SDK dependencies.
"""

from __future__ import annotations

from api.services.ai_triage import get_cascade_status, triage_complaint_text

if __name__ == "__main__":
    print("Gemini Cascade Status:", get_cascade_status())
    sample = triage_complaint_text("Mere B4 coach mein AC bilkul kaam nahi kar raha hai")
    print("Sample Triage Output:", sample)
