"""
Multilingual NLU & Rule-Based Fallback Engine for Shikayat Bolo.
Supports Gujarati, Hindi, English, and mixed-language (code-switched) transcripts.
"""

from __future__ import annotations

import re
from datetime import date
from typing import Any

# Normalize Gujarati (૦-૯) and Devanagari (०-९) digits to ASCII 0-9
_DIGIT_TRANS = str.maketrans("૦૧૨૩૪૫૬૭૮૯०१२३४५६७८९", "01234567890123456789")

# Single digits in Gujarati, Hindi, English (native script + Romanized)
SINGLE_DIGIT_WORDS: dict[str, str] = {
    # 0
    "0": "0", "zero": "0", "shunya": "0", "sunna": "0", "sifar": "0",
    "શૂન્ય": "0", "મીંડું": "0", "शून्य": "0", "सिफर": "0",
    # 1
    "1": "1", "one": "1", "ek": "1", "એક": "1", "एक": "1",
    # 2
    "2": "2", "two": "2", "be": "2", "bay": "2", "do": "2",
    "બે": "2", "दो": "2",
    # 3
    "3": "3", "three": "3", "tran": "3", "teen": "3", "tin": "3",
    "ત્રણ": "3", "तीन": "3",
    # 4
    "4": "4", "four": "4", "chaar": "4", "char": "4",
    "ચાર": "4", "चार": "4",
    # 5
    "5": "5", "five": "5", "paanch": "5", "panch": "5",
    "પાંચ": "5", "पांच": "5", "पाँच": "5",
    # 6
    "6": "6", "six": "6", "chha": "6", "chhe": "6", "che": "6", "chhah": "6",
    "છ": "6", "छह": "6", "छ": "6",
    # 7
    "7": "7", "seven": "7", "saat": "7", "sat": "7",
    "સાત": "7", "सात": "7",
    # 8
    "8": "8", "eight": "8", "aath": "8", "ath": "8",
    "આઠ": "8", "आठ": "8",
    # 9
    "9": "9", "nine": "9", "nau": "9", "nav": "9", "no": "9",
    "નવ": "9", "नौ": "9",
}

# Compound & cardinal number words for amounts (Gujarati, Hindi, English)
NUMBER_WORDS: dict[str, int] = {
    "zero": 0, "shunya": 0, "શૂન્ય": 0, "शून्य": 0,
    "one": 1, "ek": 1, "એક": 1, "एक": 1,
    "two": 2, "be": 2, "do": 2, "બે": 2, "दो": 2,
    "three": 3, "tran": 3, "teen": 3, "tin": 3, "ત્રણ": 3, "तीन": 3,
    "four": 4, "chaar": 4, "char": 4, "ચાર": "4" if False else 4, "ચાર": 4, "चार": 4,
    "five": 5, "paanch": 5, "panch": 5, "પાંચ": 5, "पांच": 5, "पाँच": 5,
    "six": 6, "chha": 6, "chhe": 6, "छह": 6, "છ": 6,
    "seven": 7, "saat": 7, "sat": 7, "સાત": 7, "सात": 7,
    "eight": 8, "aath": 8, "ath": 8, "આઠ": 8, "आठ": 8,
    "nine": 9, "nau": 9, "nav": 9, "નવ": 9, "नौ": 9,
    "ten": 10, "das": 10, "દસ": 10, "दस": 10,
    "twenty": 20, "vis": 20, "bees": 20, "વીસ": 20, "बीस": 20,
    "thirty": 30, "tris": 30, "tees": 30, "ત્રીસ": 30, "तीस": 30,
    "forty": 40, "chalis": 40, "ચાલીસ": 40, "चालीस": 40,
    "fifty": 50, "pachas": 50, "પચાસ": 50, "पचास": 50,
    "sixty": 60, "saith": 60, "sath": 60, "સાઠ": 60, "साठ": 60,
    "seventy": 70, "sitter": 70, "sattar": 70, "સિત્તેર": 70, "सत्तर": 70,
    "eighty": 80, "ensi": 80, "assi": 80, "એંસી": 80, "अस्सी": 80,
    "ninety": 90, "nevu": 90, "nabbe": 90, "નેવું": 90, "नब्बे": 90,
    # Common Gujarati/Hindi hundreds
    "sau": 100, "so": 100, "hundred": 100, "સો": 100, "सौ": 100,
    "basso": 200, "baso": 200, "બસ્સો": 200,
    "transo": 300, "ત્રણસો": 300,
    "chaarso": 400, "charso": 400, "ચારસો": 400,
    "paanchso": 500, "panchso": 500, "પાંચસો": 500,
    "chhaso": 600, "chheso": 600, "છસ્સો": 600, "छहसौ": 600,
    "saatso": 700, "satso": 700, "સાતસો": 700,
    "aathso": 800, "athso": 800, "આઠસો": 800,
    "nauso": 900, "navso": 900, "નવસો": 900,
    "hajar": 1000, "hazaar": 1000, "thousand": 1000, "હજાર": 1000, "हजार": 1000, "हज़ार": 1000,
    "atthavis": 28, "अट्ठाईस": 28, "અઠ્ઠાવીસ": 28,
}

DIGIT_SPOKEN_WORDS = {
    "gu": {
        "0": "શૂન્ય", "1": "એક", "2": "બે", "3": "ત્રણ", "4": "ચાર",
        "5": "પાંચ", "6": "છ", "7": "સાત", "8": "આઠ", "9": "નવ",
    },
    "hi": {
        "0": "शून्य", "1": "एक", "2": "दो", "3": "तीन", "4": "चार",
        "5": "पाँच", "6": "छह", "7": "सात", "8": "आठ", "9": "नौ",
    },
    "en": {
        "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
        "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
    },
}

MONTH_MAP: list[tuple[str, str]] = [
    ("january|januari|jan|જાન્યુઆરી|जनवरी", "January"),
    ("february|februari|feb|ફેબ્રુઆરી|फरवरी", "February"),
    ("march|mar|માર્ચ|मार्च", "March"),
    ("april|apr|એપ્રિલ|अप्रैल", "April"),
    ("may|મે|मई", "May"),
    ("june|jun|જૂન|जून", "June"),
    ("july|jul|જુલાઈ|जुलाई", "July"),
    ("august|aug|ઓગસ્ટ|अगस्त", "August"),
    ("september|sept|sep|સપ્ટેમ્બર|सितंबर|सितम्बर", "September"),
    ("october|oct|ઓક્ટોબર|अक्टूबर", "October"),
    ("november|nov|નવેમ્બર|नवंबर|नवम्बर", "November"),
    ("december|dec|ડિસેમ્બર|दिसंबर|दिसम्बर", "December"),
]


def normalize_digits(text: str) -> str:
    return text.translate(_DIGIT_TRANS)


def detect_language(text: str) -> str | None:
    t = text.lower()
    if any(k in t for k in ["gujarati", "gujrati", "ગુજરાતી", "गुजराती"]):
        return "gu"
    if any(k in t for k in ["hindi", "હિન્દી", "हिन्दी", "हिंदी"]):
        return "hi"
    if any(k in t for k in ["english", "ઇંગ્લિશ", "અંગ્રેજી", "इंग्लिश", "अंग्रेजी"]):
        return "en"
    # Script-based detection
    if re.search(r"[\u0A80-\u0AFF]", text):
        return "gu"
    if re.search(r"[\u0900-\u097F]", text):
        return "hi"
    return None


def detect_yes_no(text: str) -> str | None:
    t = normalize_digits(text).lower().strip()
    yes_words = [
        "ha", "haa", "han", "haan", "yes", "yeah", "yep", "ok", "okay",
        "barabar", "sahi", "thik", "theek", "right", "correct", "confirm",
        "send", "submit", "moklo", "bhejo",
        "હા", "બરાબર", "સાચું", "મોકલો", "हां", "हाँ", "सही", "ठीक", "जी", "भेजो",
    ]
    no_words = [
        "na", "naa", "nahi", "nahin", "nathi", "no", "nope", "wrong", "galat", "khottu", "change", "badlo",
        "ના", "નથી", "ખોટું", "બદલો", "नहीं", "ना", "गलत", "बदलें",
    ]
    tokens = re.findall(r"[\w\u0A80-\u0AFF\u0900-\u097F]+", t)
    for tok in tokens:
        if tok in no_words:
            return "no"
    for tok in tokens:
        if tok in yes_words:
            return "yes"
    return None


def detect_skip(text: str) -> bool:
    t = text.lower()
    skip_phrases = [
        "khabar nathi", "nathi khabar", "nahi pata", "pata nahi", "maloom nahi",
        "don't know", "dont know", "do not know", "skip", "pass", "no idea",
        "ખબર નથી", "નથી ખબર", "છોડો", "पता नहीं", "मालूम नहीं", "छोड़ें",
    ]
    return any(p in t for p in skip_phrases)


def extract_numbers_from_text(text: str) -> list[int]:
    """
    Extract numeric amounts from mixed Gujarati/Hindi/English text.
    Handles e.g. '2800', 'be hajar aathso', 'chhaso', 'chhe sau', 'six hundred'.
    """
    cleaned = normalize_digits(text).lower()
    tokens = re.findall(r"[\w\u0A80-\u0AFF\u0900-\u097F]+", cleaned)

    results: list[int] = []
    current = 0
    in_word_num = False

    def flush_word():
        nonlocal current, in_word_num
        if in_word_num:
            results.append(current)
            current = 0
            in_word_num = False

    for tok in tokens:
        if tok.isdigit():
            flush_word()
            results.append(int(tok))
            continue

        if tok in NUMBER_WORDS:
            val = NUMBER_WORDS[tok]
            if val == 100:
                thousands_base = (current // 1000) * 1000
                sub_part = current % 1000
                current = thousands_base + (sub_part if in_word_num and sub_part > 0 else 1) * 100
                in_word_num = True
            elif val == 1000:
                current = (current if in_word_num and current > 0 else 1) * 1000
                in_word_num = True
            elif val >= 100:
                # e.g. chhaso (600), aathso (800)
                if in_word_num and current >= 1000:
                    current += val
                else:
                    flush_word()
                    current = val
                in_word_num = True
            else:
                current += val
                in_word_num = True
        else:
            flush_word()

    flush_word()
    return results


def extract_bill_amounts(text: str) -> dict[str, Any]:
    nums = extract_numbers_from_text(text)
    if len(nums) >= 2:
        return {"current_amount": nums[0], "usual_amount": nums[1]}
    if len(nums) == 1:
        return {"current_amount": nums[0], "usual_amount": None}
    return {"current_amount": None, "usual_amount": None}


def extract_consumer_digits(text: str) -> str:
    cleaned = normalize_digits(text).lower()
    tokens = re.findall(r"[\w\u0A80-\u0AFF\u0900-\u097F]+", cleaned)
    digits: list[str] = []
    for tok in tokens:
        if tok.isdigit():
            digits.append(tok)
        elif tok in SINGLE_DIGIT_WORDS:
            digits.append(SINGLE_DIGIT_WORDS[tok])
    return "".join(digits)


def group_digits_spoken(digits: str, lang: str = "gu") -> str:
    """Format digits in groups of 3 using spoken number words in the user's language."""
    word_map = DIGIT_SPOKEN_WORDS.get(lang, DIGIT_SPOKEN_WORDS["gu"])
    groups = [digits[i : i + 3] for i in range(0, len(digits), 3)]
    spoken_groups = []
    for grp in groups:
        spoken_groups.append("-".join(word_map.get(ch, ch) for ch in grp))
    return ", ".join(spoken_groups)


def extract_month_year(text: str) -> str | None:
    cleaned = normalize_digits(text).lower()
    found_month = None
    for pattern, name in MONTH_MAP:
        if re.search(rf"\b({pattern})\b", cleaned) or any(
            alt in cleaned for alt in pattern.split("|") if not alt.isascii()
        ):
            found_month = name
            break

    if not found_month:
        if any(p in cleaned for p in ["gaya mahina", "pichle mahine", "last month", "ગયા મહિના", "पिछले महीने"]):
            today = date.today()
            prev_month_idx = (today.month - 2) % 12
            months = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December",
            ]
            found_month = months[prev_month_idx]

    if not found_month:
        return None

    year_match = re.search(r"\b(20\d{2})\b", cleaned)
    year = year_match.group(1) if year_match else str(date.today().year)
    return f"{found_month} {year}"


def classify_reason(text: str) -> dict[str, str]:
    t = text.lower()
    if any(k in t for k in [
        "kharab", "kharaab", "faulty", "broken", "band", "fast", "tez",
        "ખરાબ", "બગડેલું", "खराब", "तेज", "बंद",
    ]):
        return {"reason": "faulty_meter", "detail": text.strip()}
    if any(k in t for k in [
        "reading", "riiding", "galat", "khottu", "wrong", "લખ્યું", "રીડિંગ",
        "रीडिंग", "गलत",
    ]):
        return {"reason": "wrong_reading", "detail": text.strip()}
    if any(k in t for k in [
        "extra", "charge", "vadhare", "zyada", "jyada", "penalty", "fine", "arrear",
        "વધારે", "ચાર્જ", "ज्यादा", "चार्ज", "अतिरिक्त",
    ]):
        return {"reason": "extra_charge", "detail": text.strip()}
    return {"reason": "other", "detail": text.strip()}


def detect_change_target(text: str) -> str | None:
    t = text.lower()
    if any(k in t for k in ["bill", "amount", "rupiya", "rupaye", "બિલ", "રકમ", "बिल", "रकम"]):
        return "BILL_AMOUNTS"
    if any(k in t for k in ["consumer", "number", "no", "નંબર", "नंबर"]):
        return "CONSUMER_NO"
    if any(k in t for k in ["month", "mahina", "mahino", "મહિનો", "महीना"]):
        return "MONTH"
    if any(k in t for k in ["meter", "reading", "મીટર", "मीटर"]):
        return "METER"
    if any(k in t for k in ["reason", "karan", "kaaran", "કારણ", "कारण"]):
        return "REASON"
    return None


def generate_formal_letter(data: dict[str, Any]) -> str:
    today_str = date.today().strftime("%d %B %Y")
    reason_text_map = {
        "faulty_meter": "Suspected faulty/fast electricity meter",
        "extra_charge": "Unexplained extra charges / arrears added to the bill",
        "wrong_reading": "Incorrect meter reading recorded",
        "other": "Excessive billing discrepancy",
    }
    reason_key = data.get("reason") or "other"
    reason_desc = reason_text_map.get(reason_key, "Excessive billing discrepancy")
    detail = data.get("reason_detail") or ""
    meter_line = (
        f"Current Meter Reading Observed: {data['meter_reading']}\n"
        if data.get("meter_reading")
        else ""
    )

    return (
        f"Date: {today_str}\n\n"
        f"To,\n"
        f"The Executive Engineer,\n"
        f"Electricity Distribution Company (DISCOM)\n\n"
        f"Subject: Request for Review and Correction of Excessive Electricity Bill\n\n"
        f"Respected Sir/Madam,\n\n"
        f"I am writing to bring to your kind notice an unusually high electricity bill "
        f"received for Consumer Number {data.get('consumer_no', 'N/A')} for the billing "
        f"month of {data.get('month', 'N/A')}.\n\n"
        f"Details of the Billing Discrepancy:\n"
        f"- Consumer Number: {data.get('consumer_no', 'N/A')}\n"
        f"- Billing Month: {data.get('month', 'N/A')}\n"
        f"- Current Billed Amount: Rs. {data.get('current_amount', 'N/A')}\n"
        f"- Usual Average Bill Amount: Rs. {data.get('usual_amount', 'N/A')}\n"
        f"{meter_line}"
        f"- Suspected Reason: {reason_desc}\n"
        + (f"- Consumer Statement: \"{detail}\"\n" if detail else "")
        + f"\nI kindly request you to review this bill, verify the meter reading/condition, "
        f"and issue a corrected bill within 7 days.\n\n"
        f"Thanking you,\n"
        f"Sincerely,\n"
        f"Electricity Consumer (No. {data.get('consumer_no', 'N/A')})\n"
        f"(Filed via Shikayat Bolo Voice Assistant)"
    )
