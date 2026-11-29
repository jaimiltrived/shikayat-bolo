/**
 * Pre-scripted Demo Mode conversation for judges.
 * Runs the entire voice flow without requiring a microphone.
 */

export const DEMO_SCRIPT = [
  { step: 'LANGUAGE', awaitingConfirm: false, transcript: 'Gujarati' },
  { step: 'BILL_AMOUNTS', awaitingConfirm: false, transcript: 'મને 2800 નો બિલ આવ્યો, પહેલા 600 આવતો' },
  { step: 'BILL_AMOUNTS', awaitingConfirm: true, transcript: 'હા' },
  { step: 'CONSUMER_NO', awaitingConfirm: false, transcript: '4 1 5 7 8 2' },
  { step: 'CONSUMER_NO', awaitingConfirm: true, transcript: 'હા બરાબર' },
  { step: 'MONTH', awaitingConfirm: false, transcript: 'October 2026' },
  { step: 'MONTH', awaitingConfirm: true, transcript: 'હા' },
  { step: 'METER', awaitingConfirm: false, transcript: '14520' },
  { step: 'METER', awaitingConfirm: true, transcript: 'હા' },
  { step: 'REASON', awaitingConfirm: false, transcript: 'મીટર ખરાબ છે' },
  { step: 'REASON', awaitingConfirm: true, transcript: 'હા' },
  { step: 'REVIEW', awaitingConfirm: true, transcript: 'હા' },
];
