from fastapi.testclient import TestClient

from backend.main import app
from backend.nlu import (
    classify_reason,
    extract_bill_amounts,
    extract_consumer_digits,
    extract_month_year,
    group_digits_spoken,
)

client = TestClient(app)


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_extract_bill_mixed_languages():
    res = extract_bill_amounts("Mane 2800 no bill aavyo, pehla chhaso aavto")
    assert res["current_amount"] == 2800
    assert res["usual_amount"] == 600

    res2 = extract_bill_amounts("दो हजार आठ सौ और पहले छह सौ")
    assert res2["current_amount"] == 2800
    assert res2["usual_amount"] == 600


def test_extract_consumer_digits_and_grouping():
    digits = extract_consumer_digits("chaar ek paanch saat aath be")
    assert digits == "415782"
    grouped = group_digits_spoken(digits, "gu")
    assert "ચાર-એક-પાંચ" in grouped
    assert "સાત-આઠ-બે" in grouped


def test_extract_month_year():
    assert extract_month_year("October 2026 no bill che") == "October 2026"
    assert "October" in extract_month_year("ઓક્ટોબર મહિનાનું બિલ")


def test_classify_reason():
    assert classify_reason("meter kharab che")["reason"] == "faulty_meter"
    assert classify_reason("extra charge lagyo")["reason"] == "extra_charge"
    assert classify_reason("wrong reading")["reason"] == "wrong_reading"


def test_api_extract_and_letter_and_submit():
    r1 = client.post("/api/extract", json={"step": "BILL_AMOUNTS", "transcript": "2800 ane pehla 600", "lang": "gu"})
    assert r1.status_code == 200
    assert r1.json()["current_amount"] == 2800
    assert r1.json()["usual_amount"] == 600

    r2 = client.post(
        "/api/letter",
        json={
            "consumer_no": "415782",
            "month": "October 2026",
            "current_amount": 2800,
            "usual_amount": 600,
            "meter_reading": "14520",
            "reason": "faulty_meter",
            "reason_detail": "Meter kharab che",
        },
    )
    assert r2.status_code == 200
    letter = r2.json()["letter"]
    assert "Executive Engineer" in letter
    assert "415782" in letter
    assert "2800" in letter

    r3 = client.post(
        "/api/submit",
        json={
            "consumer_no": "415782",
            "month": "October 2026",
            "current_amount": 2800,
            "usual_amount": 600,
            "reason": "faulty_meter",
            "letter": letter,
            "lang": "gu",
        },
    )
    assert r3.status_code == 200
    cid = r3.json()["complaint_id"]
    assert cid.startswith("SB-")
    assert r3.json()["overcharge_amount"] == 2200
    assert r3.json()["spike_ratio"] == 4.7

    r4 = client.get(f"/api/status/{cid}")
    assert r4.status_code == 200
    assert r4.json()["complaint_id"] == cid
    assert len(r4.json()["timeline"]) == 4

    r5 = client.post("/api/ocr-bill", json={"filename": "pgvcl_bill.jpg"})
    assert r5.status_code == 200
    assert r5.json()["current_amount"] == 2800
    assert r5.json()["flagged"] is True

    r6 = client.post(
        "/api/analyze",
        json={
            "consumer_no": "415782",
            "month": "October 2026",
            "current_amount": 2800,
            "usual_amount": 600,
            "meter_reading": "14520",
            "reason": "faulty_meter",
            "bill_scanned": True,
            "confirmed": True,
        },
    )
    assert r6.status_code == 200
    assert r6.json()["readiness_score"] == 100
    assert r6.json()["rag_citation"]["id"].startswith("GERC-") or r6.json()["rag_citation"]["id"].startswith("DISCOM-")
