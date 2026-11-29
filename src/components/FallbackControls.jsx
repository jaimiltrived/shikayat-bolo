import React, { useState } from 'react';
import { MESSAGES } from '../i18n/messages';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export default function FallbackControls({
  step,
  lang,
  awaitingConfirm,
  awaitingChangeTarget,
  onConfirm,
  onSelectLanguage,
  onSubmitNumber,
  onSelectMonth,
  onSkipMeter,
  onSelectReason,
  onSelectChangeTarget,
}) {
  const t = MESSAGES[lang] || MESSAGES.gu;
  const [numInput, setNumInput] = useState('');

  if (awaitingChangeTarget) {
    return (
      <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
        {t.changeOptions.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onSelectChangeTarget(opt.key)}
            className="min-h-[64px] px-3 py-2 rounded-2xl bg-amber-100 border-2 border-amber-400 text-stone-900 font-bold text-lg active:scale-95 transition"
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  if (awaitingConfirm) {
    return (
      <div className="grid grid-cols-2 gap-3 w-full mt-2">
        <button
          type="button"
          onClick={() => onConfirm('yes')}
          className="min-h-[64px] rounded-2xl bg-emerald-700 text-white font-bold text-xl shadow active:scale-95 transition"
        >
          {t.yesBtn}
        </button>
        <button
          type="button"
          onClick={() => onConfirm('no')}
          className="min-h-[64px] rounded-2xl bg-red-600 text-white font-bold text-xl shadow active:scale-95 transition"
        >
          {t.noBtn}
        </button>
      </div>
    );
  }

  if (step === 'LANGUAGE') {
    return (
      <div className="grid grid-cols-3 gap-2.5 w-full mt-2">
        <button
          type="button"
          onClick={() => onSelectLanguage('gu')}
          className="min-h-[64px] rounded-2xl bg-emerald-700 text-white font-bold text-lg active:scale-95 transition"
        >
          ગુજરાતી
        </button>
        <button
          type="button"
          onClick={() => onSelectLanguage('hi')}
          className="min-h-[64px] rounded-2xl bg-emerald-700 text-white font-bold text-lg active:scale-95 transition"
        >
          हिन्दी
        </button>
        <button
          type="button"
          onClick={() => onSelectLanguage('en')}
          className="min-h-[64px] rounded-2xl bg-emerald-700 text-white font-bold text-lg active:scale-95 transition"
        >
          English
        </button>
      </div>
    );
  }

  if (step === 'BILL_AMOUNTS' || step === 'CONSUMER_NO' || step === 'METER') {
    return (
      <div className="w-full mt-2 bg-white border-2 border-stone-300 rounded-2xl p-3 space-y-2.5">
        <div className="min-h-[48px] px-3 py-2 rounded-xl bg-stone-100 text-2xl font-extrabold tracking-wider text-center text-stone-900">
          {numInput || '—'}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DIGITS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setNumInput((prev) => prev + d)}
              className="min-h-[64px] rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-900 font-bold text-2xl active:scale-95 transition"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setNumInput((prev) => prev.slice(0, -1))}
            className="min-h-[64px] rounded-xl bg-amber-100 border border-amber-400 text-stone-900 font-bold text-base active:scale-95 transition"
          >
            {t.clearBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              if (numInput) {
                onSubmitNumber(numInput);
                setNumInput('');
              }
            }}
            className="min-h-[64px] rounded-xl bg-emerald-700 text-white font-bold text-lg active:scale-95 transition"
          >
            {t.doneBtn}
          </button>
        </div>
        {step === 'METER' && (
          <button
            type="button"
            onClick={onSkipMeter}
            className="w-full min-h-[64px] rounded-xl bg-stone-700 text-white font-bold text-lg active:scale-95 transition"
          >
            {t.skipBtn}
          </button>
        )}
      </div>
    );
  }

  if (step === 'MONTH') {
    const months = ['August 2026', 'September 2026', 'October 2026', 'November 2026'];
    return (
      <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
        {months.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onSelectMonth(m)}
            className="min-h-[64px] px-2 rounded-2xl bg-emerald-700 text-white font-bold text-base active:scale-95 transition"
          >
            {m}
          </button>
        ))}
      </div>
    );
  }

  if (step === 'REASON') {
    return (
      <div className="grid grid-cols-1 gap-2.5 w-full mt-2">
        {Object.entries(t.reasons).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectReason(key, label)}
            className="min-h-[64px] px-4 rounded-2xl bg-emerald-700 text-white font-bold text-lg active:scale-95 transition"
          >
            {label}
          </button>
        ))}
      </div>
    );
  }

  return null;
}
