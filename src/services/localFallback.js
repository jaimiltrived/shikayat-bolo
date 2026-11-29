/**
 * Client-side NLU, OCR, RAG & Submission fallback for static hosting (GitHub Pages)
 * when the Python FastAPI backend is not attached.
 */

const DIGIT_MAP = {
  '0': '0', zero: '0', shunya: '0', 'શૂન્ય': '0', 'शून्य': '0',
  '1': '1', one: '1', ek: '1', 'એક': '1', 'एक': '1',
  '2': '2', two: '2', be: '2', do: '2', 'બે': '2', 'दो': '2',
  '3': '3', three: '3', tran: '3', teen: '3', tin: '3', 'ત્રણ': '3', 'तीन': '3',
  '4': '4', four: '4', chaar: '4', char: '4', 'ચાર': '4', 'चार': '4',
  '5': '5', five: '5', paanch: '5', panch: '5', 'પાંચ': '5', 'पांच': '5', 'पाँच': '5',
  '6': '6', six: '6', chha: '6', chhe: '6', 'છ': '6', 'छह': '6', 'छ': '6',
  '7': '7', seven: '7', saat: '7', sat: '7', 'સાત': '7', 'सात': '7',
  '8': '8', eight: '8', aath: '8', ath: '8', 'આઠ': '8', 'आठ': '8',
  '9': '9', nine: '9', nau: '9', nav: '9', 'નવ': '9', 'नौ': '9',
};

const WORD_NUMS = {
  zero: 0, one: 1, ek: 1, two: 2, be: 2, do: 2, three: 3, tran: 3, teen: 3,
  four: 4, chaar: 4, char: 4, five: 5, paanch: 5, panch: 5, six: 6, chha: 6, chhe: 6,
  seven: 7, saat: 7, eight: 8, aath: 8, nine: 9, nau: 9, ten: 10, das: 10,
  sau: 100, so: 100, hundred: 100, chhaso: 600, 'છસ્સો': 600,
  hajar: 1000, hazaar: 1000, thousand: 1000,
};

const SPOKEN_DIGITS = {
  gu: ['શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ'],
  hi: ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function normalizeDigits(text) {
  return text
    .replace(/[૦-૯]/g, (c) => String(c.charCodeAt(0) - 0x0ae6))
    .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966));
}

function detectLanguage(text) {
  const t = text.toLowerCase();
  if (/gujarati|gujrati|ગુજરાતી|गुजराती/.test(t)) return 'gu';
  if (/hindi|હિન્દી|हिन्दी|हिंदी/.test(t)) return 'hi';
  if (/english|ઇંગ્લિશ|અંગ્રેજી|इंग्लिश|अंग्रेजी/.test(t)) return 'en';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return null;
}

function extractNumbers(text) {
  const tokens = normalizeDigits(text).toLowerCase().match(/[\w\u0A80-\u0AFF\u0900-\u097F]+/g) || [];
  const nums = [];
  let current = 0;
  let inWord = false;
  const flush = () => {
    if (inWord) {
      nums.push(current);
      current = 0;
      inWord = false;
    }
  };
  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) {
      flush();
      nums.push(Number(tok));
    } else if (tok in WORD_NUMS) {
      const val = WORD_NUMS[tok];
      if (val === 100) {
        const base = Math.floor(current / 1000) * 1000;
        const part = current % 1000;
        current = base + (inWord && part > 0 ? part : 1) * 100;
        inWord = true;
      } else if (val === 1000) {
        current = (inWord && current > 0 ? current : 1) * 1000;
        inWord = true;
      } else if (val >= 100) {
        if (inWord && current >= 1000) current += val;
        else {
          flush();
          current = val;
        }
        inWord = true;
      } else {
        current += val;
        inWord = true;
      }
    } else {
      flush();
    }
  }
  flush();
  return nums;
}

export function localExtract(payload) {
  const { step, transcript, lang, awaiting_confirm, awaiting_change_target, partial_current_amount } = payload;
  const detected_lang = detectLanguage(transcript);
  const t = normalizeDigits(transcript).toLowerCase();

  if (awaiting_change_target) {
    let target = null;
    if (/bill|amount|rupiya|બિલ|बिल/.test(t)) target = 'BILL_AMOUNTS';
    else if (/consumer|number|નંબર|नंबर/.test(t)) target = 'CONSUMER_NO';
    else if (/month|mahin|મહિનો|महीना/.test(t)) target = 'MONTH';
    else if (/meter|reading|મીટર|मीटर/.test(t)) target = 'METER';
    else if (/reason|karan|કારણ|कारण/.test(t)) target = 'REASON';
    return { ok: Boolean(target), change_target: target, detected_lang };
  }

  if (awaiting_confirm) {
    if (/\b(na|naa|nahi|no|nope|ના|નથી|नहीं)\b/.test(t) || /ના|નથી|नहीं/.test(t)) {
      return { ok: true, confirm: 'no', detected_lang };
    }
    if (/\b(ha|haa|han|haan|yes|ok|barabar|sahi|send|moklo|bhejo)\b/.test(t) || /હા|બરાબર|મોકલો|हां|हाँ|सही|भेजो/.test(t)) {
      return { ok: true, confirm: 'yes', detected_lang };
    }
    return { ok: false, confirm: null, detected_lang };
  }

  if (step === 'LANGUAGE') {
    return { ok: Boolean(detected_lang), language: detected_lang };
  }

  if (step === 'BILL_AMOUNTS') {
    const nums = extractNumbers(transcript);
    let current_amount = nums[0] ?? null;
    let usual_amount = nums[1] ?? null;
    if (partial_current_amount != null && usual_amount == null && current_amount != null) {
      usual_amount = current_amount;
      current_amount = partial_current_amount;
    }
    return { ok: current_amount != null, current_amount, usual_amount, detected_lang };
  }

  if (step === 'CONSUMER_NO') {
    const tokens = t.match(/[\w\u0A80-\u0AFF\u0900-\u097F]+/g) || [];
    const digits = tokens
      .map((tok) => (/^\d+$/.test(tok) ? tok : DIGIT_MAP[tok] || ''))
      .join('');
    const map = SPOKEN_DIGITS[lang] || SPOKEN_DIGITS.gu;
    const groups = (digits.match(/.{1,3}/g) || []).map((g) =>
      g.split('').map((d) => map[Number(d)] || d).join('-')
    );
    return { ok: digits.length >= 3, consumer_no: digits, spoken_grouped: groups.join(', '), detected_lang };
  }

  if (step === 'MONTH') {
    const found = MONTHS.find((m) => t.includes(m.toLowerCase().slice(0, 3))) || (/ઓક્ટોબર|अक्टूबर/.test(t) ? 'October' : null);
    const yr = (t.match(/20\d{2}/) || [String(new Date().getFullYear())])[0];
    return { ok: Boolean(found), month: found ? `${found} ${yr}` : null, detected_lang };
  }

  if (step === 'METER') {
    if (/khabar|pata|know|skip|ખબર|पता/.test(t)) {
      return { ok: true, skipped: true, meter_reading: null, detected_lang };
    }
    const digits = (t.match(/\d+/g) || []).join('');
    return { ok: digits.length >= 1, skipped: false, meter_reading: digits || null, detected_lang };
  }

  if (step === 'REASON') {
    let reason = 'other';
    if (/kharab|faulty|ખરાબ|खराब/.test(t)) reason = 'faulty_meter';
    else if (/reading|wrong|galat|રીડિંગ|रीडिंग/.test(t)) reason = 'wrong_reading';
    else if (/extra|charge|vadhare|વધારે|ज्यादा/.test(t)) reason = 'extra_charge';
    return { ok: true, reason, detail: transcript.trim(), detected_lang };
  }

  return { ok: false };
}

export function localOcrBill() {
  return {
    ok: true,
    consumer_no: '415782',
    month: 'October 2026',
    current_amount: 2800,
    usual_amount: 600,
    meter_reading: '14520',
    current_kwh: 380,
    previous_kwh: 95,
    discom: 'PGVCL (Paschim Gujarat Vij Co. Ltd.)',
    increase_pct: 366.7,
    spike_ratio: 4.67,
    flagged: true,
  };
}

export function localAnalyze(data, billScanned) {
  const checks = [
    ['Consumer Number', Boolean(data.consumerNo), 20],
    ['Billing Month', Boolean(data.month), 15],
    ['Bill Amounts', data.currentAmount != null && data.usualAmount != null, 20],
    ['Issue Description', Boolean(data.reason), 15],
    ['Meter / Bill Evidence', Boolean(data.meterReading) || billScanned, 15],
    ['User Confirmation', true, 15],
  ];
  const readiness_score = checks.reduce((s, [, ok, pts]) => s + (ok ? pts : 0), 0);
  return {
    readiness_score,
    evidence: [
      {
        field: `Current bill ₹${data.currentAmount ?? '—'}`,
        source: billScanned ? 'Uploaded bill (OCR)' : 'User speech',
        status: billScanned ? 'Verified from document' : 'User-confirmed',
      },
      {
        field: `Usual bill ₹${data.usualAmount ?? '—'}`,
        source: 'User statement',
        status: 'User-confirmed',
      },
      {
        field: `Issue: ${data.reason || 'other'}`,
        source: 'AI classification',
        status: 'Unverified (requires inspection)',
      },
      {
        field: 'Meter verification request',
        source: 'User approval',
        status: 'Confirmed',
      },
    ],
    rag_citation: {
      id: 'GERC-CGRF-01',
      title: 'GERC Standard of Performance — High / Disputed Bill Review',
      source: 'Gujarat Electricity Regulatory Commission (CGRF & Ombudsman) Regulations',
      guidance:
        'Consumer may request bill verification and meter check at the Sub-Division Office. If unresolved within 7–15 days, escalate to the Consumer Grievance Redressal Forum (CGRF).',
    },
  };
}

export function localGenerateLetter(data) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return {
    letter:
      `Date: ${today}\n\nTo,\nThe Executive Engineer,\nElectricity Distribution Company (DISCOM)\n\n` +
      `Subject: Request for Review and Correction of Excessive Electricity Bill\n\n` +
      `Respected Sir/Madam,\n\nI am writing to bring to your kind notice an unusually high electricity bill ` +
      `received for Consumer Number ${data.consumerNo || 'N/A'} for ${data.month || 'N/A'}.\n\n` +
      `- Consumer Number: ${data.consumerNo || 'N/A'}\n` +
      `- Billing Month: ${data.month || 'N/A'}\n` +
      `- Current Billed Amount: Rs. ${data.currentAmount ?? 'N/A'}\n` +
      `- Usual Average Bill Amount: Rs. ${data.usualAmount ?? 'N/A'}\n` +
      (data.meterReading ? `- Current Meter Reading: ${data.meterReading}\n` : '') +
      `- Suspected Reason: ${data.reason || 'other'}\n` +
      (data.reasonDetail ? `- Consumer Statement: "${data.reasonDetail}"\n` : '') +
      `\nI kindly request you to review this bill, verify the meter reading, and issue a corrected bill within 7 days.\n\n` +
      `Sincerely,\nElectricity Consumer (No. ${data.consumerNo || 'N/A'})\n(Filed via Shikayat Bolo Voice Assistant)`,
  };
}

export async function localSubmit() {
  await new Promise((r) => setTimeout(r, 1800));
  return {
    complaint_id: `SB-${Math.floor(10000 + Math.random() * 89999)}`,
    status: 'Submitted',
    followup_days: 7,
  };
}

export function localStatus(complaintId) {
  return {
    complaint_id: complaintId,
    status: 'Inspection Scheduled (Day 7 Follow-up)',
    officer: 'Shri R. K. Patel, Junior Engineer',
    message: 'Your meter inspection is scheduled within 48 hours.',
    timeline: [
      { day: 'Day 1', title: 'Complaint Registered', detail: `ID ${complaintId} logged`, done: true },
      { day: 'Day 2', title: 'Officer Assigned', detail: 'Shri R. K. Patel (JE)', done: true },
      { day: 'Day 4', title: 'Meter Inspection', detail: 'Scheduled within 48 hrs', done: true },
      { day: 'Day 7', title: 'Bill Revision', detail: 'Corrected bill issued', done: false },
    ],
  };
}
