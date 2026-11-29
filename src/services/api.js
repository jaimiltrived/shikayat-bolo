/**
 * API client for Shikayat Bolo Python FastAPI backend.
 * Includes a lightweight local fallback if backend is unreachable.
 */

export async function extractFromBackend(payload) {
  const res = await fetch('/api/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Extract failed: ${res.status}`);
  }
  return res.json();
}

export async function generateLetterFromBackend(data) {
  const res = await fetch('/api/letter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consumer_no: data.consumerNo,
      month: data.month,
      current_amount: Number(data.currentAmount),
      usual_amount: Number(data.usualAmount),
      meter_reading: data.meterReading || null,
      reason: data.reason || 'other',
      
      reason_detail: data.reasonDetail || '',
    }),
  });
  if (!res.ok) {
    throw new Error(`Letter generation failed: ${res.status}`);
  }
  return res.json();
}

export async function submitComplaintToBackend(data, letter, lang) {
  const res = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consumer_no: data.consumerNo,
      month: data.month,
      current_amount: Number(data.currentAmount),
      usual_amount: Number(data.usualAmount),
      meter_reading: data.meterReading || null,
      reason: data.reason || 'other',
      reason_detail: data.reasonDetail || '',
      letter,
      lang,
    }),
  });
  if (!res.ok) {
    throw new Error(`Submit failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchComplaintStatus(complaintId) {
  const res = await fetch(`/api/status/${encodeURIComponent(complaintId)}`);
  if (!res.ok) {
    throw new Error(`Status check failed: ${res.status}`);
  }
  return res.json();
}

export async function ocrBillFromBackend(filename, imageBase64 = null) {
  const res = await fetch('/api/ocr-bill', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename, image_base64: imageBase64 }),
  });
  if (!res.ok) {
    throw new Error(`OCR failed: ${res.status}`);
  }
  return res.json();
}

export async function analyzeComplaintFromBackend(data, billScanned = false) {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consumer_no: data.consumerNo || null,
      month: data.month || null,
      current_amount: data.currentAmount != null ? Number(data.currentAmount) : null,
      usual_amount: data.usualAmount != null ? Number(data.usualAmount) : null,
      meter_reading: data.meterReading || null,
      reason: data.reason || null,
      bill_scanned: billScanned,
      confirmed: true,
    }),
  });
  if (!res.ok) {
    throw new Error(`Analyze failed: ${res.status}`);
  }
  return res.json();
}
