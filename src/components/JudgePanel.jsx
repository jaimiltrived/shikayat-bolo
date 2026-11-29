import React from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Cpu,
  PhoneForwarded,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

export default function JudgePanel({
  step,
  lang,
  data,
  lastNluJson,
  intelligence,
  onSimulateVoice,
  onSimulateNoise,
  onSampleBillScan,
}) {
  const hasAmounts = data.currentAmount != null && data.usualAmount != null;
  const overcharge = hasAmounts ? Math.max(0, data.currentAmount - data.usualAmount) : 0;
  const pct =
    hasAmounts && data.usualAmount > 0
      ? (((data.currentAmount - data.usualAmount) / data.usualAmount) * 100).toFixed(1)
      : null;
  const ratio =
    hasAmounts && data.usualAmount > 0
      ? (data.currentAmount / data.usualAmount).toFixed(1)
      : null;

  return (
    <aside className="hidden lg:flex flex-col w-[420px] gap-4 text-stone-900">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white p-5 shadow-xl border border-emerald-700">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-amber-400 text-stone-950 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Hackathon Judge View
          </span>
          <span className="text-xs font-mono text-emerald-200">
            FastAPI + Web Speech + Claude
          </span>
        </div>
        <h2 className="text-2xl font-extrabold mt-3">
          Shikayat Bolo — AI Grievance Companion
        </h2>
        <p className="text-sm text-emerald-100 mt-1">
          Your voice. Your complaint. Your right. Zero typing required.
        </p>
      </div>

      {/* Bill Anomaly Detector */}
      <div className="rounded-2xl bg-white border border-stone-300 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Bill Anomaly Detector
          </span>
          {ratio && Number(ratio) >= 2 && (
            <span className="text-xs font-extrabold bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full">
              +{pct}% ({ratio}× Spike)
            </span>
          )}
        </div>
        {hasAmounts ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-stone-100 p-2.5">
              <p className="text-[11px] font-semibold text-stone-500">Current Bill</p>
              <p className="text-lg font-extrabold text-red-700">₹{data.currentAmount}</p>
            </div>
            <div className="rounded-xl bg-stone-100 p-2.5">
              <p className="text-[11px] font-semibold text-stone-500">Usual Bill</p>
              <p className="text-lg font-extrabold text-emerald-800">₹{data.usualAmount}</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5">
              <p className="text-[11px] font-semibold text-amber-800">Overcharge</p>
              <p className="text-lg font-extrabold text-amber-900">+₹{overcharge}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-stone-500">
            Waiting for bill amounts (e.g., ₹2,800 vs ₹600)...
          </p>
        )}
      </div>

      {/* Live FastAPI NLU JSON */}
      <div className="rounded-2xl bg-stone-900 text-emerald-300 p-4 shadow-sm border border-stone-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-400" />
            Live FastAPI /api/extract
          </span>
          <span className="text-xs font-mono text-amber-300">
            state: {step} ({lang})
          </span>
        </div>
        <pre className="text-xs font-mono overflow-x-auto leading-relaxed max-h-32">
          {JSON.stringify(
            lastNluJson || {
              step,
              lang,
              status: 'awaiting_voice_input',
            },
            null,
            2
          )}
        </pre>
      </div>

      {/* Complaint Readiness Score + Evidence Validation + RAG Citation */}
      {intelligence && (
        <div className="rounded-2xl bg-white border border-stone-300 p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Readiness &amp; Evidence Engine
            </span>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
              {intelligence.readiness_score}/100 Ready
            </span>
          </div>

          <div className="space-y-1 text-xs">
            {intelligence.evidence?.map((ev) => (
              <div
                key={ev.field}
                className="flex items-center justify-between gap-2 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5"
              >
                <span className="font-semibold text-stone-800 truncate">{ev.field}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    ev.status.includes('Verified') || ev.status === 'Confirmed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ev.status.includes('User-confirmed')
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {ev.status}
                </span>
              </div>
            ))}
          </div>

          {intelligence.rag_citation && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs space-y-0.5">
              <p className="font-bold text-emerald-900 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                RAG Policy ({intelligence.rag_citation.id})
              </p>
              <p className="text-emerald-950">{intelligence.rag_citation.guidance}</p>
              <p className="text-[10px] text-emerald-700 font-semibold">
                Source: {intelligence.rag_citation.source}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Quick Edge-Case Simulator for Judges */}
      <div className="rounded-2xl bg-white border border-stone-300 p-4 shadow-sm space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-emerald-700" />
          Quick Edge-Case Simulators (No Mic Needed)
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSimulateVoice('Mane 2800 no bill aavyo, pehla chhaso aavto', 0.94)}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 transition"
          >
            Mixed Lang: &quot;2800 ane chhaso&quot;
          </button>
          <button
            type="button"
            onClick={() => onSimulateVoice('chaar ek paanch saat aath be', 0.92)}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 transition"
          >
            Spoken Digits: &quot;4-1-5-7-8-2&quot;
          </button>
          <button
            type="button"
            onClick={onSimulateNoise}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 transition"
          >
            Test Noise (&lt;0.6 conf)
          </button>
          <button
            type="button"
            onClick={() => onSimulateVoice('na', 0.95)}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-900 transition"
          >
            Say &quot;Na&quot; (Correction)
          </button>
          <button
            type="button"
            onClick={onSampleBillScan}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 transition"
          >
            Scan Sample PGVCL Bill (OCR)
          </button>
        </div>
      </div>

      {/* Pilot & Impact Metrics */}
      <div className="rounded-2xl bg-white border border-stone-300 p-4 shadow-sm space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-700" />
          Gujarat Pilot &amp; Social Impact
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 flex items-start gap-2">
            <Users className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-stone-900">5,000 Households</p>
              <p className="text-stone-600">2 Gujarat talukas pilot</p>
            </div>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 flex items-start gap-2">
            <PhoneForwarded className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-stone-900">Next: Toll-Free IVR</p>
              <p className="text-stone-600">Feature-phone voice scale</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-stone-600 pt-1">
          Saves <strong>₹50–100</strong> typist fee + half-day daily wage per complaint. Targets <strong>80%+ completion</strong> &amp; <strong>95%+ number accuracy</strong> via read-back.
        </p>
      </div>
    </aside>
  );
}
