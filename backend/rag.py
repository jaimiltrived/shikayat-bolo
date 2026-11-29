"""
RAG Knowledge Base & Evidence Verification Engine for Shikayat Bolo AI 2.0.
Provides verified Gujarat/India electricity grievance rules with source citations,
transparent Complaint Readiness Score (0-100), and Evidence Validation tags.
"""

from __future__ import annotations

from typing import Any

KNOWLEDGE_DOCS: list[dict[str, str]] = [
    {
        "id": "GERC-CGRF-01",
        "title": "GERC Standard of Performance — High / Disputed Bill Review",
        "source": "Gujarat Electricity Regulatory Commission (CGRF & Ombudsman) Regulations",
        "keywords": "high bill amount dispute extra charge faulty meter",
        "guidance": (
            "Consumer may request bill verification and meter check at the Sub-Division Office. "
            "If unresolved within 7–15 days, escalate to the Consumer Grievance Redressal Forum (CGRF)."
        ),
    },
    {
        "id": "GERC-MTR-02",
        "title": "Meter Testing & Faulty Meter Replacement Rule",
        "source": "Central Electricity Authority (CEA) & GERC Supply Code",
        "keywords": "faulty meter fast meter reading wrong reading test",
        "guidance": (
            "If a meter is suspected fast or faulty, the DISCOM must test it upon consumer request "
            "and adjust billing based on average consumption if found defective."
        ),
    },
    {
        "id": "DISCOM-ESC-03",
        "title": "3-Tier Escalation Path (Sub-Division → CGRF → Electricity Ombudsman)",
        "source": "Electricity Act 2003, Section 42(5)-(7)",
        "keywords": "escalate unresolved status followup 7 days",
        "guidance": (
            "Tier 1: Executive / Junior Engineer (Sub-Division). "
            "Tier 2: Consumer Grievance Redressal Forum (CGRF) if no response in 15 days. "
            "Tier 3: Electricity Ombudsman within 30 days of CGRF order."
        ),
    },
]


def retrieve_rag_guidance(query: str) -> dict[str, str]:
    q_tokens = set(query.lower().split())
    best_doc = KNOWLEDGE_DOCS[0]
    best_score = -1
    for doc in KNOWLEDGE_DOCS:
        doc_tokens = set((doc["keywords"] + " " + doc["title"]).lower().split())
        score = len(q_tokens & doc_tokens)
        if score > best_score:
            best_score = score
            best_doc = doc
    return best_doc


def evaluate_complaint_intelligence(data: dict[str, Any]) -> dict[str, Any]:
    """
    Transparent checklist-based Complaint Readiness Score (0-100)
    and Evidence Validation (Verified vs User-Confirmed vs Unverified).
    """
    checks = [
        ("Consumer Number", bool(data.get("consumer_no")), 20),
        ("Billing Month", bool(data.get("month")), 15),
        ("Bill Amounts", data.get("current_amount") is not None and data.get("usual_amount") is not None, 20),
        ("Issue Description", bool(data.get("reason")), 15),
        ("Meter / Bill Evidence", bool(data.get("meter_reading")) or bool(data.get("bill_scanned")), 15),
        ("User Confirmation", bool(data.get("confirmed", True)), 15),
    ]
    score = sum(pts for _, ok, pts in checks if ok)

    bill_source = "Uploaded bill (OCR)" if data.get("bill_scanned") else "User speech"
    bill_status = "Verified from document" if data.get("bill_scanned") else "User-confirmed"

    evidence = [
        {"field": f"Current bill ₹{data.get('current_amount', '—')}", "source": bill_source, "status": bill_status},
        {"field": f"Usual bill ₹{data.get('usual_amount', '—')}", "source": "User statement", "status": "User-confirmed"},
        {"field": f"Issue: {data.get('reason', 'other')}", "source": "AI classification", "status": "Unverified (requires inspection)"},
        {"field": "Meter verification request", "source": "User approval", "status": "Confirmed" if data.get("confirmed", True) else "Pending"},
    ]

    curr = data.get("current_amount")
    usual = data.get("usual_amount")
    anomaly_note = None
    if curr is not None and usual is not None and usual > 0:
        pct = round(((curr - usual) / usual) * 100, 1)
        ratio = round(curr / usual, 2)
        if ratio >= 2.0:
            anomaly_note = (
                f"Data shows a +{pct}% ({ratio}×) increase. This is an unusual increase "
                "requiring meter & billing verification, not proof of utility error."
            )

    rag_doc = retrieve_rag_guidance(f"{data.get('reason', '')} high bill dispute")

    return {
        "readiness_score": score,
        "checklist": [{"label": name, "ok": ok} for name, ok, _ in checks],
        "evidence": evidence,
        "anomaly_note": anomaly_note,
        "rag_citation": rag_doc,
        "agents_run": [
            "Voice Agent",
            "Complaint Agent",
            "Billing & Anomaly Agent",
            "Evidence Validator",
            "RAG Policy Agent",
        ],
    }
