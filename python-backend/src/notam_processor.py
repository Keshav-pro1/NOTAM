import re
import os
from groq import Groq, RateLimitError
from dotenv import load_dotenv
from tenacity import retry, wait_exponential, stop_after_attempt, retry_if_exception_type
from src.config import CHAT_MODEL, NOTAM_BATCH_SIZE

load_dotenv()
client = Groq(api_key=os.environ["GROQ_API_KEY"])

# --- Local abbreviation expansion (FREE — no LLM tokens spent on this) --------
ABBREVIATIONS = {
    r"\bRWY\b": "Runway", r"\bTWY\b": "Taxiway", r"\bAVBL\b": "Available",
    r"\bU/S\b": "Unserviceable", r"\bCLSD\b": "Closed", r"\bMAINT\b": "Maintenance",
    r"\bWIP\b": "Work In Progress", r"\bLGT\b": "Light", r"\bAPN\b": "Apron",
    r"\bACFT\b": "Aircraft", r"\bOPR\b": "Operate/Operator", r"\bEXER CTN\b": "Exercise Caution",
    r"\bDRG\b": "During", r"\bFM\b": "From", r"\bBTN\b": "Between", r"\bHGT\b": "Height",
    r"\bDIST\b": "Distance", r"\bRCL\b": "Runway Centreline", r"\bTKOF\b": "Takeoff",
    r"\bLDG\b": "Landing", r"\bAPCH\b": "Approach", r"\bDEP\b": "Departure",
    r"\bARR\b": "Arrival", r"\bTWR\b": "Tower", r"\bAPP\b": "Approach Control",
    r"\bSMC\b": "Surface Movement Control", r"\bILS\b": "Instrument Landing System",
    r"\bVOR\b": "VHF Omnidirectional Range", r"\bDME\b": "Distance Measuring Equipment",
    r"\bPAPI\b": "Precision Approach Path Indicator", r"\bNR\b": "Number",
    r"\bAVDGS\b": "Advanced Visual Docking Guidance System", r"\bEST\b": "Estimated",
    r"\bPERM\b": "Permanent", r"\bH24\b": "24 hours", r"\bDLY\b": "Daily",
    r"\bSFC\b": "Surface", r"\bAGL\b": "Above Ground Level", r"\bAMSL\b": "Above Mean Sea Level",
    r"\bSKED\b": "Scheduled", r"\bNON-SKED\b": "Non-Scheduled", r"\bAD\b": "Aerodrome",
    r"\bPRKG\b": "Parking",
}
_COMPILED_ABBR = [(re.compile(pat, re.IGNORECASE), repl) for pat, repl in ABBREVIATIONS.items()]


def expand_abbreviations(text: str) -> str:
    """Replace known ICAO/AAI abbreviations with plain English — zero LLM tokens."""
    for pattern, replacement in _COMPILED_ABBR:
        text = pattern.sub(replacement, text)
    return text


# --- Groq call with automatic retry/backoff on rate limits --------------------
@retry(
    retry=retry_if_exception_type(RateLimitError),
    wait=wait_exponential(multiplier=1, min=2, max=30),
    stop=stop_after_attempt(5),
    reraise=True,
)
def _call_groq_with_retry(prompt: str, max_tokens: int):
    return client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=max_tokens,
    )


# --- Batched Groq decoding: N NOTAMs per call instead of 1 per call -----------
BATCH_PROMPT = """You are an aviation NOTAM expert for Indian airspace (AAI).
Below are {count} NOTAMs, each starting with an ID line like "###1###".
For EACH one, write a short plain-language summary (2-3 sentences max) covering:
location, effective period, what changed, and operational impact on pilots.
Abbreviations are already expanded — do not re-explain them.

Reply in EXACTLY this format, one block per NOTAM, nothing else:
###1###
<summary>
###2###
<summary>
(etc.)

NOTAMs:
{notams_block}
"""


def decode_notams_batch(notam_texts: list[str]) -> list[str]:
    """
    Decode multiple NOTAMs in a single Groq call.
    Returns a list of summaries in the same order as notam_texts.
    """
    if not notam_texts:
        return []

    expanded = [expand_abbreviations(t)[:1200] for t in notam_texts]  # cap length per NOTAM
    notams_block = "\n\n".join(f"###{i+1}###\n{t}" for i, t in enumerate(expanded))

    prompt = BATCH_PROMPT.format(count=len(expanded), notams_block=notams_block)

    response = _call_groq_with_retry(prompt, max_tokens=120 * len(expanded))

    raw = response.choices[0].message.content.strip()

    # Parse "###N###\n<summary>" blocks back into an ordered list
    parts = re.split(r"###(\d+)###", raw)
    results = {}
    for i in range(1, len(parts), 2):
        idx = int(parts[i])
        summary = parts[i + 1].strip()
        results[idx] = summary

    # Fallback for any NOTAM the model skipped/mis-formatted
    return [results.get(i + 1, "Summary unavailable — see raw NOTAM text.") for i in range(len(notam_texts))]


def decode_notam(notam_text: str) -> str:
    """Single-NOTAM decode — kept for compatibility, but prefer decode_notams_batch."""
    return decode_notams_batch([notam_text])[0]


# --- Field parsing (unchanged, no LLM involved) --------------------------------
AAI_HEADER_RE = re.compile(
    r"^([A-Z]\d{4}/\d{2})\s+(\d{10})\s*/\s*(\d{10}(?:EST)?)"
)


def parse_notam_fields(raw_text: str) -> dict[str, str]:
    fields = {}
    lines = raw_text.strip().splitlines()

    if lines:
        m = AAI_HEADER_RE.match(lines[0].strip())
        if m:
            fields["NOTAM_ID"] = m.group(1)
            fields["B"] = m.group(2)
            fields["C"] = m.group(3)
            rest = lines[1:]
            desc_lines = [line.strip() for line in rest if line.strip()]
            if desc_lines:
                fields["E"] = " ".join(desc_lines)
            return fields

    icao_patterns = {
        "Q": r"(?:^|\n)Q\)\s*(.+)", "A": r"(?:^|\n)A\)\s*(.+)", "B": r"(?:^|\n)B\)\s*(.+)",
        "C": r"(?:^|\n)C\)\s*(.+)", "D": r"(?:^|\n)D\)\s*(.+)", "E": r"(?:^|\n)E\)\s*(.+)",
        "F": r"(?:^|\n)F\)\s*(.+)", "G": r"(?:^|\n)G\)\s*(.+)",
    }
    for key, pattern in icao_patterns.items():
        match = re.search(pattern, raw_text, re.IGNORECASE | re.MULTILINE)
        if match:
            fields[key] = match.group(1).strip()

    return fields


def build_enriched_document(raw_notam: str, simplified: str) -> str:
    fields = parse_notam_fields(raw_notam)
    parts = ["=== RAW NOTAM ===", raw_notam.strip()]

    if fields:
        parts.append("\n=== PARSED FIELDS ===")
        labels = {
            "NOTAM_ID": "NOTAM ID", "Q": "Qualifier", "A": "Location", "B": "Start (UTC)",
            "C": "End (UTC)", "D": "Schedule", "E": "Description", "F": "Lower limit", "G": "Upper limit",
        }
        for key, label in labels.items():
            if key in fields:
                parts.append(f"{label}: {fields[key]}")

    parts.append("\n=== SIMPLIFIED EXPLANATION ===")
    parts.append(simplified)
    return "\n".join(parts)