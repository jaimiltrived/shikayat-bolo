import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  MessageCircle,
  Mic,
  PhoneCall,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import FallbackControls from './components/FallbackControls';
import JudgePanel from './components/JudgePanel';
import SplashScreen from './components/SplashScreen';
import Waveform from './components/Waveform';
import { LANG_LABELS, MESSAGES, STEP_LABELS } from './i18n/messages';
import {
  analyzeComplaintFromBackend,
  extractFromBackend,
  fetchComplaintStatus,
  generateLetterFromBackend,
  ocrBillFromBackend,
  submitComplaintToBackend,
} from './services/api';
import { DEMO_SCRIPT } from './services/demoScript';
import {
  isSpeechRecognitionSupported,
  speakText,
  startListening,
  stopSpeaking,
} from './services/speech';

const STEPS = [
  'LANGUAGE',
  'BILL_AMOUNTS',
  'CONSUMER_NO',
  'MONTH',
  'METER',
  'REASON',
  'REVIEW',
  'SUBMITTED',
];

const INITIAL_DATA = {
  currentAmount: null,
  usualAmount: null,
  consumerNo: '',
  spokenConsumerNo: '',
  month: '',
  meterReading: '',
  reason: 'other',
  reasonDetail: '',
  letter: '',
  complaintId: '',
};

function speakDigitsList(idStr, lang) {
  const digitsOnly = idStr.replace(/[^0-9]/g, '');
  const map = {
    gu: ['શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ'],
    hi: ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'],
    en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
  };
  const words = map[lang] || map.gu;
  return 'S B, ' + digitsOnly.split('').map((d) => words[Number(d)] || d).join(', ');
}

export default function App() {
  const [lang, setLang] = useState('gu');
  const [step, setStep] = useState('LANGUAGE');
  const [data, setData] = useState(INITIAL_DATA);

  const [assistantMsg, setAssistantMsg] = useState(MESSAGES.gu.askLanguage);
  const [transcript, setTranscript] = useState('');
  const [statusMode, setStatusMode] = useState('idle');
  const [quietHint, setQuietHint] = useState(false);
  const [notice, setNotice] = useState('');

  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const [awaitingChangeTarget, setAwaitingChangeTarget] = useState(false);
  const [returnToReview, setReturnToReview] = useState(false);

  const [failCount, setFailCount] = useState(0);
  const [correctionCount, setCorrectionCount] = useState(0);
  const [partialCurrentAmount, setPartialCurrentAmount] = useState(null);

  const [demoMode, setDemoMode] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [statusCallText, setStatusCallText] = useState('');
  const [statusTimeline, setStatusTimeline] = useState([]);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [lastNluJson, setLastNluJson] = useState(null);
  const [billScanned, setBillScanned] = useState(false);
  const [intelligence, setIntelligence] = useState(null);
  const [showSplash, setShowSplash] = useState(true);

  const stopListeningRef = useRef(null);
  const stopSpeakingRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const silenceStageRef = useRef(0);
  const demoTimerRef = useRef(null);

  const t = MESSAGES[lang] || MESSAGES.gu;

  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (demoTimerRef.current) {
      clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    clearTimers();
    stopListeningRef.current?.();
    stopListeningRef.current = null;
    stopSpeakingRef.current?.();
    stopSpeakingRef.current = null;
    stopSpeaking();
  }, [clearTimers]);

  const getPromptForStep = useCallback(
    (targetStep, activeLang, corrCount = 0) => {
      const m = MESSAGES[activeLang] || MESSAGES.gu;
      switch (targetStep) {
        case 'LANGUAGE':
          return m.askLanguage;
        case 'BILL_AMOUNTS':
          return corrCount >= 2 ? m.askBillAmountsOneByOne : m.askBillAmounts;
        case 'CONSUMER_NO':
          return corrCount >= 2 ? m.askConsumerNoOneByOne : m.askConsumerNo;
        case 'MONTH':
          return m.askMonth;
        case 'METER':
          return m.askMeter;
        case 'REASON':
          return m.askReason;
        default:
          return m.askLanguage;
      }
    },
    []
  );

  const beginListeningRef = useRef(null);

  const say = useCallback(
    (text, activeLang, { autoListen = true } = {}) => {
      stopAllAudio();
      setAssistantMsg(text);
      setStatusMode('speaking');

      stopSpeakingRef.current = speakText(text, activeLang, {
        onStart: () => setStatusMode('speaking'),
        onEnd: () => {
          if (autoListen && !demoMode) {
            beginListeningRef.current?.(activeLang);
          } else {
            setStatusMode('idle');
          }
        },
      });
    },
    [demoMode, stopAllAudio]
  );

  const scheduleSilenceWatch = useCallback(
    (activeLang, currentPrompt) => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        stopListeningRef.current?.();
        const m = MESSAGES[activeLang] || MESSAGES.gu;
        if (silenceStageRef.current === 0) {
          silenceStageRef.current = 1;
          say(currentPrompt, activeLang, { autoListen: true });
        } else {
          silenceStageRef.current = 0;
          setStatusMode('paused');
          say(m.silencePause, activeLang, { autoListen: false });
        }
      }, 6000);
    },
    [say]
  );

  const enterReviewStep = useCallback(
    async (updatedData, activeLang) => {
      setStep('REVIEW');
      setAwaitingConfirm(false);
      setAwaitingChangeTarget(false);
      setFailCount(0);
      setCorrectionCount(0);
      setStatusMode('processing');

      let letterText = '';
      try {
        const res = await generateLetterFromBackend(updatedData);
        letterText = res.letter;
      } catch {
        letterText = `Date: ${new Date().toLocaleDateString('en-IN')}\n\nTo,\nThe Executive Engineer,\nElectricity Distribution Company\n\nSubject: Wrong Electricity Bill Complaint (Consumer No: ${updatedData.consumerNo})\n\nRespected Sir/Madam,\nMy bill for ${updatedData.month} is Rs. ${updatedData.currentAmount}, whereas my usual bill is Rs. ${updatedData.usualAmount}. Please review and correct it within 7 days.\n\nSincerely,\nConsumer ${updatedData.consumerNo}`;
      }

      const nextData = { ...updatedData, letter: letterText };
      setData(nextData);
      setAwaitingConfirm(true);
      const m = MESSAGES[activeLang] || MESSAGES.gu;
      say(m.reviewSummary(nextData), activeLang, { autoListen: true });
    },
    [say]
  );

  const submitComplaintNow = useCallback(
    async (currentData, activeLang) => {
      stopAllAudio();
      setStep('SUBMITTED');
      setStatusMode('submitting');
      const m = MESSAGES[activeLang] || MESSAGES.gu;
      setAssistantMsg(m.submitting);

      let complaintId = `SB-${Math.floor(10000 + Math.random() * 89999)}`;
      try {
        const res = await submitComplaintToBackend(currentData, currentData.letter, activeLang);
        if (res?.complaint_id) complaintId = res.complaint_id;
      } catch {
        // Fallback already has SB-XXXXX
      }

      setData((prev) => ({ ...prev, complaintId }));
      setStatusMode('idle');
      const spokenId = speakDigitsList(complaintId, activeLang);
      say(m.submittedSpeak(spokenId), activeLang, { autoListen: false });
    },
    [say, stopAllAudio]
  );

  const advanceToStep = useCallback(
    (nextStep, activeLang, nextData = data) => {
      if (returnToReview && nextStep !== 'REVIEW' && nextStep !== 'SUBMITTED') {
        setReturnToReview(false);
        enterReviewStep(nextData, activeLang);
        return;
      }
      setStep(nextStep);
      setAwaitingConfirm(false);
      setAwaitingChangeTarget(false);
      setFailCount(0);
      setCorrectionCount(0);
      setPartialCurrentAmount(null);
      setQuietHint(false);
      setTranscript('');
      const prompt = getPromptForStep(nextStep, activeLang, 0);
      say(prompt, activeLang, { autoListen: true });
    },
    [data, enterReviewStep, getPromptForStep, returnToReview, say]
  );

  const handleLowConfidenceOrFailure = useCallback(
    (activeLang, isUnclear = false) => {
      const m = MESSAGES[activeLang] || MESSAGES.gu;
      const nextFails = failCount + 1;
      setFailCount(nextFails);
      setQuietHint(true);
      const msg = isUnclear ? m.didNotUnderstand : m.lowConfidence;
      say(msg, activeLang, { autoListen: nextFails < 3 });
    },
    [failCount, say]
  );

  const processTranscript = useCallback(
    async (spokenText, confidence = 0.95) => {
      if (!spokenText || confidence < 0.6) {
        setLastNluJson({ ok: false, confidence, reason: 'low_confidence_or_noise' });
        handleLowConfidenceOrFailure(lang, false);
        return;
      }

      setStatusMode('processing');
      setQuietHint(false);

      let res;
      try {
        res = await extractFromBackend({
          step,
          transcript: spokenText,
          lang,
          awaiting_confirm: awaitingConfirm,
          awaiting_change_target: awaitingChangeTarget,
          partial_current_amount: partialCurrentAmount,
        });
        setLastNluJson(res);
      } catch {
        handleLowConfidenceOrFailure(lang, true);
        return;
      }

      const activeLang =
        step !== 'LANGUAGE' && res.detected_lang && res.detected_lang !== lang
          ? res.detected_lang
          : lang;
      if (activeLang !== lang) {
        setLang(activeLang);
      }
      const m = MESSAGES[activeLang] || MESSAGES.gu;

      if (awaitingChangeTarget) {
        if (!res.ok || !res.change_target) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        setAwaitingChangeTarget(false);
        setReturnToReview(true);
        const target = res.change_target;
        setStep(target);
        setFailCount(0);
        setCorrectionCount(0);
        say(getPromptForStep(target, activeLang, 0), activeLang, { autoListen: true });
        return;
      }

      if (awaitingConfirm) {
        if (!res.ok) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        if (res.confirm === 'yes') {
          setAwaitingConfirm(false);
          setFailCount(0);
          setCorrectionCount(0);
          if (step === 'REVIEW') {
            await submitComplaintNow(data, activeLang);
            return;
          }
          const idx = STEPS.indexOf(step);
          const nextStep = STEPS[idx + 1];
          if (nextStep === 'REVIEW') {
            await enterReviewStep(data, activeLang);
          } else {
            advanceToStep(nextStep, activeLang, data);
          }
        } else {
          setAwaitingConfirm(false);
          if (step === 'REVIEW') {
            setAwaitingChangeTarget(true);
            setFailCount(0);
            say(m.askChangeWhich, activeLang, { autoListen: true });
            return;
          }
          const nextCorr = correctionCount + 1;
          setCorrectionCount(nextCorr);
          setPartialCurrentAmount(null);
          say(getPromptForStep(step, activeLang, nextCorr), activeLang, {
            autoListen: true,
          });
        }
        return;
      }

      if (step === 'LANGUAGE') {
        if (!res.ok || !res.language) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        const chosen = res.language;
        setLang(chosen);
        setStep('BILL_AMOUNTS');
        setFailCount(0);
        say(MESSAGES[chosen].askBillAmounts, chosen, { autoListen: true });
        return;
      }

      if (step === 'BILL_AMOUNTS') {
        if (!res.ok || res.current_amount == null) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        if (res.usual_amount == null) {
          setPartialCurrentAmount(res.current_amount);
          say(
            activeLang === 'gu'
              ? `અત્યારનું બિલ ${res.current_amount} રૂપિયા. પહેલા કેટલાનો આવતો?`
              : activeLang === 'hi'
              ? `अभी का बिल ${res.current_amount} रुपये। पहले कितने का आता था?`
              : `Current bill ${res.current_amount} rupees. What was your usual bill?`,
            activeLang,
            { autoListen: true }
          );
          return;
        }
        const nextData = {
          ...data,
          currentAmount: res.current_amount,
          usualAmount: res.usual_amount,
        };
        setData(nextData);
        setPartialCurrentAmount(null);
        setAwaitingConfirm(true);
        setFailCount(0);
        say(m.confirmBill(res.current_amount, res.usual_amount), activeLang, {
          autoListen: true,
        });
        return;
      }

      if (step === 'CONSUMER_NO') {
        if (!res.ok || !res.consumer_no) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        const nextData = {
          ...data,
          consumerNo: res.consumer_no,
          spokenConsumerNo: res.spoken_grouped || res.consumer_no,
        };
        setData(nextData);
        setAwaitingConfirm(true);
        setFailCount(0);
        say(m.confirmConsumer(nextData.spokenConsumerNo), activeLang, {
          autoListen: true,
        });
        return;
      }

      if (step === 'MONTH') {
        if (!res.ok || !res.month) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        const nextData = { ...data, month: res.month };
        setData(nextData);
        setAwaitingConfirm(true);
        setFailCount(0);
        say(m.confirmMonth(res.month), activeLang, { autoListen: true });
        return;
      }

      if (step === 'METER') {
        if (!res.ok) {
          handleLowConfidenceOrFailure(activeLang, true);
          return;
        }
        const reading = res.skipped ? '' : res.meter_reading || '';
        const nextData = { ...data, meterReading: reading };
        setData(nextData);
        setAwaitingConfirm(true);
        setFailCount(0);
        say(m.confirmMeter(reading), activeLang, { autoListen: true });
        return;
      }

      if (step === 'REASON') {
        const reasonKey = res.reason || 'other';
        const nextData = {
          ...data,
          reason: reasonKey,
          reasonDetail: res.detail || spokenText,
        };
        setData(nextData);
        setAwaitingConfirm(true);
        setFailCount(0);
        say(m.confirmReason(m.reasons[reasonKey] || m.reasons.other), activeLang, {
          autoListen: true,
        });
      }
    },
    [
      advanceToStep,
      awaitingChangeTarget,
      awaitingConfirm,
      correctionCount,
      data,
      enterReviewStep,
      getPromptForStep,
      handleLowConfidenceOrFailure,
      lang,
      partialCurrentAmount,
      say,
      step,
      submitComplaintNow,
    ]
  );

  useEffect(() => {
    beginListeningRef.current = (activeLang) => {
      if (demoMode || step === 'SUBMITTED') return;

      if (!isSpeechRecognitionSupported()) {
        setNotice((MESSAGES[activeLang] || MESSAGES.gu).micBlocked);
        setDemoMode(true);
        setDemoIndex(0);
        return;
      }

      stopListeningRef.current?.();
      setTranscript('');
      setStatusMode('listening');

      const currentPrompt = assistantMsg;
      scheduleSilenceWatch(activeLang, currentPrompt);

      stopListeningRef.current = startListening({
        lang: activeLang,
        onStart: () => {
          setStatusMode('listening');
        },
        onInterim: (interim) => {
          silenceStageRef.current = 0;
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          setTranscript(interim);
        },
        onResult: (finalText, confidence) => {
          silenceStageRef.current = 0;
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          setTranscript(finalText);
          processTranscript(finalText, confidence);
        },
        onError: (err) => {
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          if (err === 'mic_blocked' || err === 'unsupported') {
            setNotice((MESSAGES[activeLang] || MESSAGES.gu).micBlocked);
            setDemoMode(true);
            setDemoIndex(0);
          } else if (err === 'no_speech') {
            handleLowConfidenceOrFailure(activeLang, false);
          } else {
            setStatusMode('idle');
          }
        },
        onEnd: () => {},
      });
    };
  }, [
    assistantMsg,
    demoMode,
    handleLowConfidenceOrFailure,
    processTranscript,
    scheduleSilenceWatch,
    step,
  ]);

  useEffect(() => {
    if (showSplash) return;
    const timer = setTimeout(() => {
      say(MESSAGES.gu.askLanguage, 'gu', { autoListen: false });
    }, 250);
    return () => {
      clearTimeout(timer);
      stopAllAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSplash]);

  const processTranscriptRef = useRef(processTranscript);
  useEffect(() => {
    processTranscriptRef.current = processTranscript;
  }, [processTranscript]);

  useEffect(() => {
    if (!demoMode) return;
    if (demoIndex >= DEMO_SCRIPT.length || step === 'SUBMITTED') {
      setDemoMode(false);
      return;
    }

    const item = DEMO_SCRIPT[demoIndex];
    demoTimerRef.current = setTimeout(() => {
      setTranscript(item.transcript);
      processTranscriptRef.current(item.transcript, 0.99).then(() => {
        setDemoIndex((i) => i + 1);
      });
    }, 2400);

    return () => {
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    };
  }, [demoIndex, demoMode, step]);

  const handleMicClick = () => {
    if (demoMode) return;
    if (statusMode === 'speaking') {
      stopSpeakingRef.current?.();
      stopSpeaking();
      beginListeningRef.current?.(lang);
      return;
    }
    if (statusMode === 'listening') {
      stopAllAudio();
      setStatusMode('idle');
      return;
    }
    silenceStageRef.current = 0;
    beginListeningRef.current?.(lang);
  };

  const handleRepeat = () => {
    if (demoMode) return;
    say(assistantMsg, lang, { autoListen: step !== 'SUBMITTED' });
  };

  useEffect(() => {
    let active = true;
    analyzeComplaintFromBackend(data, billScanned)
      .then((res) => {
        if (active) setIntelligence(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [data, billScanned]);

  const handleStartOver = () => {
    stopAllAudio();
    setDemoMode(false);
    setDemoIndex(0);
    setStep('LANGUAGE');
    setData(INITIAL_DATA);
    setTranscript('');
    setAwaitingConfirm(false);
    setAwaitingChangeTarget(false);
    setReturnToReview(false);
    setFailCount(0);
    setCorrectionCount(0);
    setPartialCurrentAmount(null);
    setQuietHint(false);
    setNotice('');
    setStatusCallText('');
    setStatusTimeline([]);
    setLastNluJson(null);
    setBillScanned(false);
    say(MESSAGES[lang].askLanguage, lang, { autoListen: false });
  };

  const toggleDemoMode = () => {
    if (demoMode) {
      stopAllAudio();
      setDemoMode(false);
      setStatusMode('idle');
    } else {
      handleStartOver();
      setDemoMode(true);
      setDemoIndex(0);
    }
  };

  const handleLanguageSwitch = (newLang) => {
    stopAllAudio();
    setLang(newLang);
    if (step === 'LANGUAGE') {
      setStep('BILL_AMOUNTS');
      say(MESSAGES[newLang].askBillAmounts, newLang, { autoListen: false });
    } else if (step !== 'SUBMITTED') {
      say(getPromptForStep(step, newLang, correctionCount), newLang, {
        autoListen: false,
      });
    }
  };

  const handleSevenDayStatusCall = async () => {
    let msg = t.statusCallMsg(data.complaintId || 'SB-48213');
    try {
      const res = await fetchComplaintStatus(data.complaintId || 'SB-48213');
      if (res?.timeline) {
        setStatusTimeline(res.timeline);
      }
      if (res?.officer && lang === 'en') {
        msg = `${res.status}. ${res.officer}. ${res.message}`;
      }
    } catch {
      // use localized message
    }
    setStatusCallText(msg);
    say(msg, lang, { autoListen: false });
  };

  const fileInputRef = useRef(null);

  const handleBillScan = async (filename = 'pgvcl_bill.jpg', imageBase64 = null) => {
    stopAllAudio();
    setStatusMode('processing');
    try {
      const ocr = await ocrBillFromBackend(filename, imageBase64);
      setLastNluJson(ocr);
      setBillScanned(true);
      const nextData = {
        ...data,
        currentAmount: ocr.current_amount,
        usualAmount: ocr.usual_amount,
        consumerNo: ocr.consumer_no,
        month: ocr.month,
        meterReading: ocr.meter_reading || '',
      };
      setData(nextData);
      setStep('REASON');
      setAwaitingConfirm(false);
      setFailCount(0);
      const alertMsg =
        lang === 'gu'
          ? `બિલ સ્કેન થયું: ${ocr.current_amount} રૂપિયા, જે ${ocr.spike_ratio} ગણું વધારે છે. શું કારણ લાગે છે?`
          : lang === 'hi'
          ? `बिल स्कैन हुआ: ${ocr.current_amount} रुपये, जो ${ocr.spike_ratio} गुना ज्यादा है। क्या कारण लगता है?`
          : `Bill scanned: Rs. ${ocr.current_amount}, which is ${ocr.spike_ratio} times higher. What seems wrong?`;
      say(alertMsg, lang, { autoListen: true });
    } catch {
      setStatusMode('idle');
    }
  };

  const handleBillFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleBillScan(file.name, typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopyLetter = async () => {
    if (!data.letter) return;
    try {
      await navigator.clipboard.writeText(data.letter);
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadLetter = () => {
    if (!data.letter) return;
    const blob = new Blob([`Complaint ID: ${data.complaintId}\n\n${data.letter}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.complaintId || 'shikayat-bolo'}-letter.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const showFallback = failCount >= 3 || awaitingChangeTarget;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Shikayat Bolo Complaint (${data.complaintId})\n\n${data.letter}`
  )}`;

  const stepIdx = STEPS.indexOf(step);
  const progressPct = Math.round(((stepIdx + 1) / STEPS.length) * 100);
  const spikeRatio =
    data.currentAmount && data.usualAmount > 0
      ? (data.currentAmount / data.usualAmount).toFixed(1)
      : null;

  return (
    <div className="min-h-screen bg-stone-200 flex justify-center items-start gap-8 px-2 sm:py-6">
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        /* 360px Mobile-First Phone Screen */
        <main className="w-full max-w-[360px] min-h-screen sm:min-h-[780px] bg-stone-50 text-stone-900 sm:rounded-[32px] sm:shadow-2xl sm:border-4 border-stone-800/10 flex flex-col justify-between p-4 gap-3">
        {/* Top Header + Progress Bar */}
        <header className="space-y-2 border-b border-stone-200 pb-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <div>
              <h1 className="text-lg font-extrabold text-emerald-900 leading-tight">
                {t.appTitle}
              </h1>
              <p className="text-xs font-medium text-stone-600">
                {STEP_LABELS[step]?.[lang] || step} ({stepIdx + 1}/{STEPS.length})
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex rounded-xl bg-stone-200 p-0.5" role="group" aria-label="Language">
                {(['gu', 'hi', 'en']).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLanguageSwitch(code)}
                    className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                      lang === code
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'text-stone-700 hover:bg-stone-300'
                    }`}
                  >
                    {LANG_LABELS[code]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleDemoMode}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                  demoMode
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-stone-800 text-white hover:bg-stone-700'
                }`}
              >
                {demoMode ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {demoMode ? t.stopDemo : t.demoBtn}
              </button>
            </div>
          </div>

          {/* Step Progress Bar */}
          <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-700 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Live Captured Summary Pills */}
          {(data.currentAmount || data.consumerNo || data.month) && step !== 'SUBMITTED' && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {data.currentAmount && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                  ₹{data.currentAmount} vs ₹{data.usualAmount}
                  {spikeRatio && Number(spikeRatio) >= 2 ? ` (${spikeRatio}×)` : ''}
                </span>
              )}
              {data.consumerNo && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                  #{data.consumerNo}
                </span>
              )}
              {data.month && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-800">
                  {data.month}
                </span>
              )}
            </div>
          )}
        </header>

        {/* Notice / Quiet Hint */}
        {(notice || quietHint) && (
          <div className="rounded-2xl bg-amber-100 border border-amber-400 px-3 py-2 text-sm font-bold text-amber-950">
            {notice || t.quietHint}
          </div>
        )}

        {/* Main Conversation Area */}
        <section className="flex-1 flex flex-col justify-between gap-3">
          {/* Assistant Prompt Card */}
          <div className="rounded-2xl bg-white border-2 border-stone-300 p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
              <Volume2 className="w-4 h-4" />
              <span>
                {statusMode === 'speaking'
                  ? t.speaking
                  : statusMode === 'listening'
                  ? t.listening
                  : statusMode === 'processing'
                  ? t.processing
                  : statusMode === 'submitting'
                  ? t.submitting
                  : t.tapToSpeak}
              </span>
            </div>
            <p className="text-[22px] leading-snug font-bold text-stone-950">
              {assistantMsg}
            </p>
          </div>

          {/* Live Transcript */}
          {step !== 'SUBMITTED' && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 min-h-[72px] flex items-center justify-center text-center">
              <p className="text-[24px] leading-snug font-semibold text-emerald-950">
                {transcript || (statusMode === 'listening' ? '...' : '')}
              </p>
            </div>
          )}

          {/* Review Letter Preview */}
          {step === 'REVIEW' && data.letter && (
            <div className="rounded-2xl bg-white border border-stone-300 p-3 max-h-44 overflow-y-auto text-xs font-mono whitespace-pre-wrap text-stone-800 leading-relaxed">
              {data.letter}
            </div>
          )}

          {/* Submitted Screen */}
          {step === 'SUBMITTED' && (
            <div className="rounded-2xl bg-emerald-900 text-white p-4 space-y-2.5 shadow-md">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-300 shrink-0" />
                <div>
                  <p className="text-xs text-emerald-200 font-semibold">
                    {t.complaintNoLabel}
                  </p>
                  <p className="text-3xl font-extrabold tracking-wider">
                    {data.complaintId}
                  </p>
                </div>
              </div>
              <p className="text-sm font-medium text-emerald-100">
                {t.followupNote}
              </p>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[64px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-base flex items-center justify-center gap-2 px-4 transition"
              >
                <MessageCircle className="w-6 h-6" />
                {t.whatsappBtn}
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyLetter}
                  className="min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 px-2 transition"
                >
                  {copiedLetter ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedLetter ? 'Copied!' : 'Copy Letter'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadLetter}
                  className="min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 px-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Save Letter
                </button>
              </div>

              <button
                type="button"
                onClick={handleSevenDayStatusCall}
                className="w-full min-h-[64px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm flex items-center justify-center gap-2 px-4 transition"
              >
                <PhoneCall className="w-5 h-5" />
                {t.statusCallBtn}
              </button>

              {statusCallText && (
                <div className="rounded-xl bg-emerald-950/80 p-3 space-y-2 text-xs text-emerald-100">
                  <p className="font-semibold">{statusCallText}</p>
                  {statusTimeline.length > 0 && (
                    <div className="space-y-1 border-t border-emerald-800 pt-2">
                      {statusTimeline.map((item) => (
                        <div key={item.day} className="flex items-center justify-between gap-2">
                          <span className="font-bold text-amber-300">{item.day}</span>
                          <span className="flex-1 text-emerald-100">{item.title}</span>
                          <span>{item.done ? '✅' : '⏳'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Fallback Controls */}
          {showFallback && step !== 'SUBMITTED' && (
            <FallbackControls
              step={step}
              lang={lang}
              awaitingConfirm={awaitingConfirm}
              awaitingChangeTarget={awaitingChangeTarget}
              onConfirm={(yn) => processTranscript(yn === 'yes' ? 'yes' : 'no', 1)}
              onSelectLanguage={(l) =>
                processTranscript(l === 'gu' ? 'Gujarati' : l === 'hi' ? 'Hindi' : 'English', 1)
              }
              onSubmitNumber={(num) => processTranscript(num, 1)}
              onSelectMonth={(m) => processTranscript(m, 1)}
              onSkipMeter={() => processTranscript('khabar nathi', 1)}
              onSelectReason={(_k, label) => processTranscript(label, 1)}
              onSelectChangeTarget={(targetKey) => {
                const map = {
                  BILL_AMOUNTS: 'bill',
                  CONSUMER_NO: 'number',
                  MONTH: 'month',
                  METER: 'meter',
                  REASON: 'reason',
                };
                processTranscript(map[targetKey] || 'bill', 1);
              }}
            />
          )}

          {/* Waveform & Large Circular Mic Button */}
          {step !== 'SUBMITTED' && (
            <div className="flex flex-col items-center gap-3 py-1">
              <Waveform
                active={statusMode === 'listening' || statusMode === 'speaking'}
                mode={statusMode === 'speaking' ? 'speaking' : 'listening'}
              />

              <div className="relative flex items-center justify-center">
                {statusMode === 'listening' && (
                  <span className="absolute w-36 h-36 rounded-full bg-emerald-500/40 mic-pulse-ring" />
                )}
                <button
                  type="button"
                  onClick={handleMicClick}
                  aria-label={statusMode === 'listening' ? 'Stop listening' : 'Speak'}
                  className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center shadow-xl border-4 border-white transition-transform active:scale-95 ${
                    statusMode === 'listening'
                      ? 'bg-red-600 text-white'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  }`}
                >
                  {statusMode === 'listening' ? (
                    <Square className="w-12 h-12 fill-current" />
                  ) : (
                    <Mic className="w-14 h-14" />
                  )}
                </button>
              </div>

              {/* Optional Bill Photo Scan (OCR) */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleBillFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition"
              >
                <Camera className="w-3.5 h-3.5" />
                {lang === 'gu'
                  ? 'બિલનો ફોટો સ્કેન કરો (વૈકલ્પિક)'
                  : lang === 'hi'
                  ? 'बिल की फोटो स्कैन करें (वैकल्पिक)'
                  : 'Scan Bill Photo (Optional)'}
              </button>
            </div>
          )}
        </section>

        {/* Bottom Action Buttons (at least 64px tall) */}
        <footer className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleRepeat}
            className="min-h-[64px] rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-900 font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Volume2 className="w-6 h-6" />
            {t.repeat}
          </button>

          <button
            type="button"
            onClick={handleStartOver}
            className="min-h-[64px] rounded-2xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RotateCcw className="w-6 h-6" />
            {step === 'SUBMITTED' ? t.newComplaintBtn : t.startOver}
          </button>
        </footer>
      </main>
      )}

      {/* Desktop-Only Hackathon Judge & Live AI Pipeline Panel */}
      <JudgePanel
        step={step}
        lang={lang}
        data={data}
        lastNluJson={lastNluJson}
        intelligence={intelligence}
        onSimulateVoice={(text, conf) => {
          setTranscript(text);
          processTranscript(text, conf);
        }}
        onSimulateNoise={() => {
          setTranscript('');
          processTranscript('', 0.35);
        }}
        onSampleBillScan={() => handleBillScan('pgvcl_october_bill.jpg', null)}
      />
    </div>
  );
}
