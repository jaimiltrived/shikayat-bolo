/**
 * Multilingual messages & prompts for Shikayat Bolo.
 * Tone: Warm, slow, respectful, like a helpful elder in the family.
 * Short sentences (< 12 words), using "tame" (Gujarati) / "aap" (Hindi).
 */

export const LANG_CODES = {
  gu: 'gu-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

export const LANG_LABELS = {
  gu: 'ગુજ',
  hi: 'हिं',
  en: 'EN',
};

export const MESSAGES = {
  gu: {
    appTitle: 'શિકાયત બોલો',
    appSubtitle: 'બોલીને વીજળી બિલની ફરિયાદ નોંધાવો',
    repeat: 'ફરીથી સાંભળો',
    startOver: 'ફરીથી શરૂ કરો',
    demoBtn: 'ડેમો',
    demoPlaying: 'ડેમો ચાલે છે',
    stopDemo: 'ડેમો બંધ કરો',
    tapToSpeak: 'બોલવા માટે માઇક દબાવો',
    listening: 'હું સાંભળું છું... બોલો',
    speaking: 'સાંભળો...',
    processing: 'સમજું છું...',
    submitting: 'ફરિયાદ મોકલું છું...',
    quietHint: 'મહેરબાની કરીને શાંત જગ્યાએ જઈને ફરી બોલો.',
    micBlocked: 'માઇક ચાલુ નથી. ડેમો મોડ શરૂ કર્યો છે.',
    pausedHint: 'હું રાહ જોઉં છું. તૈયાર હો ત્યારે માઇક દબાવો.',

    // Prompts per step
    askLanguage: 'નમસ્તે. ગુજરાતી, હિન્દી કે ઇંગ્લિશ? બોલો.',
    askBillAmounts: 'તમારો બિલ કેટલાનો આવ્યો, અને પહેલા કેટલાનો આવતો?',
    askBillAmountsOneByOne: 'પહેલા ફક્ત અત્યારના બિલની રકમ બોલો.',
    askConsumerNo: 'તમારો કન્ઝ્યુમર નંબર ધીરે ધીરે બોલો.',
    askConsumerNoOneByOne: 'એક સમયે એક જ આંકડો ધીરેથી બોલો.',
    askMonth: 'આ બિલ કયા મહિનાનું છે?',
    askMeter: 'મીટરમાં કેટલા નંબર દેખાય છે? ના ખબર હોય તો "ખબર નથી" બોલો.',
    askReason: 'શું લાગે છે, મીટર ખરાબ છે, વધારે ચાર્જ લાગ્યો, કે બીજું કંઈ?',
    askChangeWhich: 'શું બદલવું છે? બિલ, નંબર, મહિનો, મીટર કે કારણ?',
    askReviewConfirm: 'આ બરાબર છે? હા કે ના બોલો.',

    // Confirmations & Errors
    lowConfidence: 'અવાજ બરાબર નથી આવ્યો, ફરીથી બોલો.',
    didNotUnderstand: 'આ મને સમજાયું નહીં. ફરીથી સરળ રીતે બોલો.',
    silencePause: 'હું રાહ જોઉં છું, જ્યારે તૈયાર હો ત્યારે માઇક દબાવો.',
    confirmYesNo: 'બરાબર? હા કે ના બોલો.',
    confirmBill: (curr, usual) =>
      `બિલ ${curr} રૂપિયા, પહેલા ${usual} રૂપિયા. બરાબર?`,
    confirmConsumer: (groupedWords) =>
      `નંબર ${groupedWords}. બરાબર?`,
    confirmMonth: (monthStr) =>
      `મહિનો ${monthStr}. બરાબર?`,
    confirmMeter: (reading) =>
      reading ? `મીટર રીડિંગ ${reading}. બરાબર?` : 'મીટર રીડિંગ છોડી દીધું. બરાબર?',
    confirmReason: (reasonLabel) =>
      `કારણ: ${reasonLabel}. બરાબર?`,
    reviewSummary: (data) =>
      `તમારો નંબર ${data.consumerNo}, ${data.month} નો બિલ ${data.currentAmount} રૂપિયા. આ બરાબર છે? હા કે ના બોલો.`,

    // Submitted
    submittedSpeak: (idSpoken) =>
      `તમારી ફરિયાદ નોંધાઈ ગઈ છે. નંબર ${idSpoken}. હું ૭ દિવસ પછી સ્ટેટસ વિશે જણાવીશ.`,
    submittedTitle: 'ફરિયાદ નોંધાઈ ગઈ!',
    complaintNoLabel: 'ફરિયાદ નંબર',
    followupNote: 'હું ૭ દિવસ પછી સ્ટેટસ વિશે જણાવીશ.',
    whatsappBtn: 'WhatsApp પર કોપી મોકલો',
    statusCallBtn: '૭ દિવસ પછીનો કોલ સાંભળો (ડેમો)',
    statusCallMsg: (id) =>
      `નમસ્તે. તમારી ફરિયાદ નંબર ${id} પર કામ ચાલુ છે. ઓફિસર ટૂંક સમયમાં મીટર તપાસશે.`,
    newComplaintBtn: 'નવી ફરિયાદ નોંધાવો',

    // Reason labels
    reasons: {
      faulty_meter: 'મીટર ખરાબ છે',
      extra_charge: 'વધારે ચાર્જ લાગ્યો છે',
      wrong_reading: 'ખોટું રીડિંગ લખાયું છે',
      other: 'અન્ય કારણ',
    },

    // Fallback buttons
    yesBtn: 'હા (બરાબર)',
    noBtn: 'ના (બદલો)',
    skipBtn: 'ખબર નથી / છોડો',
    doneBtn: 'થઈ ગયું',
    clearBtn: 'ભૂંસો',
    changeOptions: [
      { key: 'BILL_AMOUNTS', label: 'બિલ રકમ' },
      { key: 'CONSUMER_NO', label: 'નંબર' },
      { key: 'MONTH', label: 'મહિનો' },
      { key: 'METER', label: 'મીટર' },
      { key: 'REASON', label: 'કારણ' },
    ],
  },

  hi: {
    appTitle: 'शिकायत बोलो',
    appSubtitle: 'बोलकर बिजली बिल की शिकायत दर्ज करें',
    repeat: 'फिर से सुनें',
    startOver: 'फिर से शुरू करें',
    demoBtn: 'डेमो',
    demoPlaying: 'डेमो चल रहा है',
    stopDemo: 'डेमो रोकें',
    tapToSpeak: 'बोलने के लिए माइक दबाएं',
    listening: 'मैं सुन रहा हूँ... बोलिए',
    speaking: 'सुनिए...',
    processing: 'समझ रहा हूँ...',
    submitting: 'शिकायत भेज रहा हूँ...',
    quietHint: 'कृपया शांत जगह पर जाकर फिर से बोलें।',
    micBlocked: 'माइक चालू नहीं है। डेमो मोड शुरू किया गया है।',
    pausedHint: 'मैं इंतज़ार कर रहा हूँ। तैयार हों तो माइक दबाएं।',

    askLanguage: 'नमस्ते। गुजराती, हिंदी या इंग्लिश? बोलिए।',
    askBillAmounts: 'आपका बिल कितने का आया, और पहले कितने का आता था?',
    askBillAmountsOneByOne: 'पहले सिर्फ अभी के बिल की रकम बोलिए।',
    askConsumerNo: 'अपना कंज्यूमर नंबर धीरे-धीरे बोलिए।',
    askConsumerNoOneByOne: 'एक बार में एक ही अंक धीरे से बोलिए।',
    askMonth: 'यह बिल किस महीने का है?',
    askMeter: 'मीटर में कितने नंबर दिख रहे हैं? न पता हो तो "पता नहीं" बोलिए।',
    askReason: 'क्या लगता है, मीटर खराब है, ज्यादा चार्ज लगा है, या कुछ और?',
    askChangeWhich: 'क्या बदलना है? बिल, नंबर, महीना, मीटर या कारण?',
    askReviewConfirm: 'क्या यह सही है? हाँ या ना बोलिए।',

    lowConfidence: 'आवाज़ साफ़ नहीं आई, फिर से बोलिए।',
    didNotUnderstand: 'यह मुझे समझ नहीं आया। कृपया आसान शब्दों में बोलें।',
    silencePause: 'मैं इंतज़ार कर रहा हूँ, तैयार होने पर माइक दबाएं।',
    confirmYesNo: 'सही है? हाँ या ना बोलिए।',
    confirmBill: (curr, usual) =>
      `बिल ${curr} रुपये, पहले ${usual} रुपये। सही है?`,
    confirmConsumer: (groupedWords) =>
      `नंबर ${groupedWords}। सही है?`,
    confirmMonth: (monthStr) =>
      `महीना ${monthStr}। सही है?`,
    confirmMeter: (reading) =>
      reading ? `मीटर रीडिंग ${reading}। सही है?` : 'मीटर रीडिंग छोड़ दिया। सही है?',
    confirmReason: (reasonLabel) =>
      `कारण: ${reasonLabel}। सही है?`,
    reviewSummary: (data) =>
      `आपका नंबर ${data.consumerNo}, ${data.month} का बिल ${data.currentAmount} रुपये। क्या यह सही है? हाँ या ना बोलिए।`,

    submittedSpeak: (idSpoken) =>
      `आपकी शिकायत दर्ज हो गई है। नंबर ${idSpoken}। मैं 7 दिन बाद स्टेटस बताऊँगा।`,
    submittedTitle: 'शिकायत दर्ज हो गई!',
    complaintNoLabel: 'शिकायत नंबर',
    followupNote: 'मैं 7 दिन बाद स्टेटस के बारे में बताऊँगा।',
    whatsappBtn: 'WhatsApp पर कॉपी भेजें',
    statusCallBtn: '7 दिन बाद की कॉल सुनें (डेमो)',
    statusCallMsg: (id) =>
      `नमस्ते। आपकी शिकायत नंबर ${id} पर काम चल रहा है। अधिकारी जल्द ही मीटर जांचेंगे।`,
    newComplaintBtn: 'नई शिकायत दर्ज करें',

    reasons: {
      faulty_meter: 'मीटर खराब है',
      extra_charge: 'ज्यादा चार्ज लगा है',
      wrong_reading: 'गलत रीडिंग लिखी है',
      other: 'अन्य कारण',
    },

    yesBtn: 'हाँ (सही है)',
    noBtn: 'ना (बदलें)',
    skipBtn: 'पता नहीं / छोड़ें',
    doneBtn: 'हो गया',
    clearBtn: 'मिटाएं',
    changeOptions: [
      { key: 'BILL_AMOUNTS', label: 'बिल रकम' },
      { key: 'CONSUMER_NO', label: 'नंबर' },
      { key: 'MONTH', label: 'महीना' },
      { key: 'METER', label: 'मीटर' },
      { key: 'REASON', label: 'कारण' },
    ],
  },

  en: {
    appTitle: 'Shikayat Bolo',
    appSubtitle: 'File your electricity bill complaint by voice',
    repeat: 'Repeat',
    startOver: 'Start over',
    demoBtn: 'Demo',
    demoPlaying: 'Demo running',
    stopDemo: 'Stop Demo',
    tapToSpeak: 'Tap mic to speak',
    listening: 'Listening... please speak',
    speaking: 'Listen...',
    processing: 'Understanding...',
    submitting: 'Sending complaint...',
    quietHint: 'Please move to a quieter place and speak again.',
    micBlocked: 'Microphone unavailable. Switched to Demo Mode.',
    pausedHint: 'I am waiting. Tap the mic when you are ready.',

    askLanguage: 'Namaste. Gujarati, Hindi or English? Please speak.',
    askBillAmounts: 'How much is your current bill, and what was your usual bill?',
    askBillAmountsOneByOne: 'First, please say only your current bill amount.',
    askConsumerNo: 'Please say your consumer number slowly.',
    askConsumerNoOneByOne: 'Please say one digit at a time slowly.',
    askMonth: 'Which month is this bill for?',
    askMeter: 'What number is shown on your meter? Say "don\'t know" to skip.',
    askReason: 'What seems wrong: faulty meter, extra charge, or something else?',
    askChangeWhich: 'What should we change? Bill, number, month, meter, or reason?',
    askReviewConfirm: 'Is this correct? Say Yes or No.',

    lowConfidence: 'Voice was not clear. Please speak again.',
    didNotUnderstand: 'I did not understand that. Please say it simply.',
    silencePause: 'I am waiting. Tap the mic when ready.',
    confirmYesNo: 'Is that right? Say Yes or No.',
    confirmBill: (curr, usual) =>
      `Bill is ${curr} rupees, usual was ${usual} rupees. Correct?`,
    confirmConsumer: (groupedWords) =>
      `Number is ${groupedWords}. Correct?`,
    confirmMonth: (monthStr) =>
      `Month is ${monthStr}. Correct?`,
    confirmMeter: (reading) =>
      reading ? `Meter reading is ${reading}. Correct?` : 'Skipped meter reading. Correct?',
    confirmReason: (reasonLabel) =>
      `Reason: ${reasonLabel}. Correct?`,
    reviewSummary: (data) =>
      `Consumer number ${data.consumerNo}, ${data.month} bill ${data.currentAmount} rupees. Is this correct? Say Yes or No.`,

    submittedSpeak: (idSpoken) =>
      `Your complaint is filed. Number ${idSpoken}. I will update you after 7 days.`,
    submittedTitle: 'Complaint Filed!',
    complaintNoLabel: 'Complaint Number',
    followupNote: 'I will check and update you on status after 7 days.',
    whatsappBtn: 'Send copy on WhatsApp',
    statusCallBtn: 'Hear 7-day status call (Demo)',
    statusCallMsg: (id) =>
      `Namaste. Your complaint ${id} is under review. An officer will inspect your meter soon.`,
    newComplaintBtn: 'New complaint',

    reasons: {
      faulty_meter: 'Faulty meter',
      extra_charge: 'Extra charge',
      wrong_reading: 'Wrong meter reading',
      other: 'Other issue',
    },

    yesBtn: 'Yes (Correct)',
    noBtn: 'No (Change)',
    skipBtn: "Don't know / Skip",
    doneBtn: 'Done',
    clearBtn: 'Clear',
    changeOptions: [
      { key: 'BILL_AMOUNTS', label: 'Bill amount' },
      { key: 'CONSUMER_NO', label: 'Consumer No' },
      { key: 'MONTH', label: 'Month' },
      { key: 'METER', label: 'Meter' },
      { key: 'REASON', label: 'Reason' },
    ],
  },
};

export const STEP_LABELS = {
  LANGUAGE: { gu: 'ભાષા', hi: 'भाषा', en: 'Language' },
  BILL_AMOUNTS: { gu: 'બિલની રકમ', hi: 'बिल रकम', en: 'Bill Amounts' },
  CONSUMER_NO: { gu: 'કન્ઝ્યુમર નંબર', hi: 'कंज्यूमर नंबर', en: 'Consumer No' },
  MONTH: { gu: 'મહિનો', hi: 'महीना', en: 'Month' },
  METER: { gu: 'મીટર રીડિંગ', hi: 'मीटर रीडिंग', en: 'Meter' },
  REASON: { gu: 'કારણ', hi: 'कारण', en: 'Reason' },
  REVIEW: { gu: 'તપાસ અને મંજૂરી', hi: 'जाँच और पुष्टि', en: 'Review' },
  SUBMITTED: { gu: 'ફરિયાદ નોંધાઈ', hi: 'शिकायत दर्ज', en: 'Submitted' },
};
