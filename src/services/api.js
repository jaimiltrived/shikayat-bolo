/**
 * API client for Shikayat Bolo Python FastAPI backend.
 * Automatically falls back to in-browser NLU/OCR/RAG when deployed as a
 * static site (e.g. GitHub Pages).
 */

import {
  localAnalyze,
  localExtract,
  localGenerateLetter,
  localOcrBill,
  localStatus,
  localSubmit,
} from './localFallback';

async function postJsonOrFallback(url, body, fallbackFn) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return fallbackFn();
  }
}

export function extractFromBackend(payload) {
  return postJsonOrFallback('/api/extract', payload, () => localExtract(payload));
}

export function generateLetterFromBackend(data) {
  return postJsonOrFallback(
    '/api/letter',
    {
      consumer_no: data.consumerNo,
      month: data.month,
      current_amount: Number(data.currentAmount),
      usual_amount: Number(data.usualAmount),
      meter_reading: data.meterReading || null,
      reason: data.reason || 'other',
      reason_detail: data.reasonDetail || '',
    },
    () => localGenerateLetter(data)
  );
}

export function submitComplaintToBackend(data, letter, lang) {
  return postJsonOrFallback(
    '/api/submit',
    {
      consumer_no: data.consumerNo,
      month: data.month,
      current_amount: Number(data.currentAmount),
      usual_amount: Number(data.usualAmount),
      meter_reading: data.meterReading || null,
      reason: data.reason || 'other',
      reason_detail: data.reasonDetail || '',
      letter,
      lang,
    },
    () => localSubmit()
  );
}

export async function fetchComplaintStatus(complaintId) {
  try {
    const res = await fetch(`/api/status/${encodeURIComponent(complaintId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return localStatus(complaintId);
  }
}

export function ocrBillFromBackend(filename, imageBase64 = null) {
  return postJsonOrFallback(
    '/api/ocr-bill',
    { filename, image_base64: imageBase64 },
    () => localOcrBill()
  );
}

export function analyzeComplaintFromBackend(data, billScanned = false) {
  return postJsonOrFallback(
    '/api/analyze',
    {
      consumer_no: data.consumerNo || null,
      month: data.month || null,
      current_amount: data.currentAmount != null ? Number(data.currentAmount) : null,
      usual_amount: data.usualAmount != null ? Number(data.usualAmount) : null,
      meter_reading: data.meterReading || null,
      reason: data.reason || null,
      bill_scanned: billScanned,
      confirmed: true,
    },
    () => localAnalyze(data, billScanned)
  );
}
