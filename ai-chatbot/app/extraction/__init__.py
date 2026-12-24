"""Conservative extraction of explicitly printed medical values."""
from __future__ import annotations

import re
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from ..repositories.json_store import extract_date


class MedicalObservation(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid", allow_inf_nan=False)

    test_name: str = Field(alias="testName", min_length=1, max_length=120)
    raw_value: str | None = Field(alias="rawValue", default=None, max_length=100)
    numeric_value: float | None = Field(alias="numericValue", default=None)
    unit: str | None = Field(default=None, max_length=40)
    reference_range: str | None = Field(alias="referenceRange", default=None, max_length=100)
    date: str | None = None
    page_number: int = Field(alias="pageNumber", gt=0)
    evidence: str = Field(min_length=1, max_length=500)
    confidence: float | None = Field(default=None, ge=0, le=1)
    method: str | None = Field(default=None, max_length=100)
    laboratory_method: str | None = Field(alias="laboratoryMethod", default=None, max_length=100)
    source_document: str | None = Field(alias="sourceDocument", default=None, max_length=180)
    issues: list[Literal["VALUE_MISSING", "VALUE_AMBIGUOUS", "LOW_CONFIDENCE"]] = Field(default_factory=list, max_length=3)
    review_required: bool = Field(alias="reviewRequired")

    @field_validator("date")
    @classmethod
    def validate_iso_date(cls, value: str | None) -> str | None:
        if value is not None:
            date.fromisoformat(value)
        return value


class MedicalExtraction(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    document_type: Literal["LAB_REPORT", "PRESCRIPTION", "DISCHARGE_SUMMARY", "OTHER"] = Field(alias="documentType")
    observations: list[MedicalObservation]
    review_required: bool = Field(alias="reviewRequired")


class TrendResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    status: Literal["COMPARED", "UNAVAILABLE"]
    reason: str | None = None
    test_name: str = Field(alias="testName")
    unit: str | None = None
    observations: list[MedicalObservation]
    change: float | None = None
    summary: str | None = None


_VALUE = re.compile(r"(?P<raw>(?:[<>≤≥]=?)?\s*-?\d+(?:[.,]\d+)?)\s*(?P<unit>[a-zA-Zµμ/%][a-zA-Z0-9µμ/%^.*-]*)?")
_RANGE = re.compile(
    r"(?:ref(?:erence)?\s*(?:range)?\s*[:=]?\s*)?(?P<range>(?:"
    r"(?:less\s+than|greater\s+than|below|above|[<>≤≥]=?)\s*-?\d+(?:[.,]\d+)?"
    r"|-?\d+(?:[.,]\d+)?\s*(?:-|–|·|\uFFFD|to)\s*(?:[<>≤≥]=?\s*)?-?\d+(?:[.,]\d+)?))",
    re.I,
)
_UNIT = re.compile(
    r"(?<![\w])(?:10\^?\d+\s*/\s*(?:µ|u)?L|cells?\s*/\s*(?:µ|u)?L|g\s*/\s*dL|g\s*/\s*L|"
    r"mg\s*/\s*dL|mmol\s*/\s*L|µmol\s*/\s*L|umol\s*/\s*L|mIU\s*/\s*L|"
    r"U\s*/\s*L|IU\s*/\s*L|ng\s*/\s*mL|pg\s*/\s*mL|fL|pg|%|mmHg)(?![\w])",
    re.IGNORECASE,
)
_LAB_METHOD = re.compile(r"\b(?:assay|laboratory\s+method|test\s+method|method)\s*[:=]\s*([^\n;]{1,100})", re.I)
_ANALYTES = (
    ("Hemoglobin", ("hemoglobin", "haemoglobin", "hb", "हीमोग्लोबिन", "हिमोग्लोबिन")),
    ("WBC", ("white blood cells", "wbc", "total leukocyte count", "श्वेत रक्त कोशिका", "पांढऱ्या पेशी", "श्वेत रक्तपेशी")),
    ("Platelets", ("platelet count", "platelets", "प्लेटलेट्स", "प्लेटलेट काउंट", "प्लेटलेट संख्या")),
    ("RBC", ("red blood cells", "rbc", "erythrocyte count", "लाल रक्त कोशिका", "लाल रक्तपेशी")),
    ("Glucose", ("blood glucose", "fasting glucose", "glucose", "रक्त शर्करा", "रक्तातील साखर")),
    ("Creatinine", ("serum creatinine", "creatinine", "क्रिएटिनिन")),
    ("Urea", ("blood urea", "urea", "युरिया")),
    ("TSH", ("thyroid stimulating hormone", "tsh", "थायरॉइड उत्तेजक संप्रेरक", "थायरॉईड")),
    ("Direct Bilirubin", ("direct bilirubin", "conjugated bilirubin")),
    ("Indirect Bilirubin", ("indirect bilirubin", "unconjugated bilirubin")),
    ("Total Bilirubin", ("total bilirubin", "bilirubin")),
    ("Alkaline Phosphatase", ("alkaline phosphatase", "alp")),
    ("Albumin", ("serum albumin", "albumin")),
    ("Total Protein", ("total protein",)),
    ("GGT", ("gamma glutamyl transferase", "ggt")),
    ("HDL Cholesterol", ("hdl cholesterol", "hdl")),
    ("LDL Cholesterol", ("ldl cholesterol", "ldl")),
    ("VLDL Cholesterol", ("vldl cholesterol", "vldl")),
    ("Sodium", ("serum sodium", "sodium")),
    ("Potassium", ("serum potassium", "potassium")),
    ("Calcium", ("serum calcium", "calcium")),
    ("MCV", ("mean corpuscular volume", "mcv")),
    ("MCH", ("mean corpuscular hemoglobin", "mch")),
    ("Hematocrit", ("hematocrit", "haematocrit", "packed cell volume", "pcv")),
    ("ALT", ("alanine aminotransferase", "sgpt", "alt")),
    ("AST", ("aspartate aminotransferase", "sgot", "ast")),
    ("Total Cholesterol", ("total cholesterol", "cholesterol")),
    ("Triglycerides", ("triglycerides", "triglyceride")),
)


def classify_document(filename: str, text: str) -> Literal["LAB_REPORT", "PRESCRIPTION", "DISCHARGE_SUMMARY", "OTHER"]:
    # Classify from extracted document evidence only; filenames are user-controlled.
    haystack = text[:4000].casefold()
    if not haystack.strip():
        return "OTHER"
    if any(term in haystack for term in (
        "discharge summary", "discharged", "hospital course", "डिस्चार्ज सारांश", "रुग्णालयातून सुट्टी",
        "रुग्णालयातून डिस्चार्ज",
    )):
        return "DISCHARGE_SUMMARY"
    if any(term in haystack for term in (
        "prescription", "dosage", "tablet", "take once", "medicine", "औषध", "प्रिस्क्रिप्शन", "गोळी", "औषधाची चिठ्ठी",
    )):
        return "PRESCRIPTION"
    if any(term in haystack for term in (
        "laboratory", "lab report", "complete blood count", "cbc", "haemoglobin", "hemoglobin",
        "creatinine", "tsh", "lipid profile", "प्रयोगशाळा अहवाल", "रक्त तपासणी", "हीमोग्लोबिन",
        "हिमोग्लोबिन", "क्रिएटिनिन", "रक्त चाचणी", "प्रयोगशाळा अहवाल",
    )):
        return "LAB_REPORT"
    return "OTHER"


def _number(value: str) -> float | None:
    if any(char in value for char in "<>≤≥"):
        return None
    value = value.translate(str.maketrans("०१२३४५६७८९", "0123456789"))
    try:
        return float(value.replace(",", "."))
    except ValueError:
        return None


def extract_structured(pages: list[dict], filename: str) -> MedicalExtraction:
    full_text = "\n".join(str(page.get("text", "")) for page in pages)
    document_type = classify_document(filename, full_text)
    date_text = extract_date(full_text)
    report_date = None
    if date_text:
        date_text = date_text.translate(str.maketrans("०१२३४५६७८९", "0123456789"))
        for format_string in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y", "%d %b %Y", "%d %B %Y"):
            try:
                report_date = datetime.strptime(date_text.title(), format_string).date().isoformat()
                break
            except ValueError:
                continue

    observations: list[MedicalObservation] = []
    document_method_match = _LAB_METHOD.search(full_text)
    document_method = document_method_match.group(1).strip()[:100] if document_method_match else None
    for page in pages:
        page_number = int(page.get("page", 1))
        page_text = str(page.get("text", ""))
        page_confidence = page.get("ocrConfidence")
        confidence = float(page_confidence) if page_confidence is not None else None
        uncertain_page = bool(page.get("uncertain", False)) or (confidence is not None and confidence < 0.6)
        for canonical, aliases in _ANALYTES:
            for line in page_text.splitlines():
                folded = line.casefold()
                matched_alias = next((alias for alias in aliases if re.search(rf"(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])", folded)), None)
                if not matched_alias:
                    continue
                if canonical == "Total Bilirubin" and any(term in folded for term in ("direct bilirubin", "indirect bilirubin", "conjugated bilirubin", "unconjugated bilirubin")):
                    continue
                if canonical == "Total Cholesterol" and any(term in folded for term in ("hdl", "ldl", "vldl")):
                    continue
                match = re.search(re.escape(matched_alias), line, re.I)
                tail = line[match.end():] if match else line
                value_match = _VALUE.search(tail)
                raw_value = value_match.group("raw").strip() if value_match else None
                unit = value_match.group("unit") if value_match else None
                remaining = tail[value_match.end():] if value_match else tail
                if value_match and not unit:
                    unit_match = _UNIT.search(remaining)
                    unit = unit_match.group(0).strip() if unit_match else None
                numeric_value = _number(raw_value.replace(" ", "")) if raw_value else None
                range_match = _RANGE.search(remaining)
                reference_range = range_match.group("range").strip() if range_match else None
                value_tail = remaining
                if range_match:
                    value_tail = remaining[:range_match.start()] + " " + remaining[range_match.end():]
                if unit:
                    value_tail = re.sub(re.escape(unit), " ", value_tail, count=1, flags=re.I)
                ambiguous = raw_value is not None and _VALUE.search(value_tail) is not None
                issues: list[str] = []
                if raw_value is None:
                    issues.append("VALUE_MISSING")
                if ambiguous:
                    issues.append("VALUE_AMBIGUOUS")
                    raw_value = None
                    numeric_value = None
                    unit = None
                if uncertain_page:
                    issues.append("LOW_CONFIDENCE")
                evidence = line.strip()[:500]
                observations.append(MedicalObservation(
                    testName=canonical,
                    rawValue=raw_value,
                    numericValue=numeric_value,
                    unit=unit,
                    referenceRange=reference_range,
                    date=report_date,
                    pageNumber=page_number,
                    evidence=evidence,
                    confidence=confidence,
                    method=page.get("method"),
                    laboratoryMethod=document_method,
                    sourceDocument=filename[:180],
                    issues=issues,
                    reviewRequired=uncertain_page or raw_value is None or ambiguous,
                ))
                break

    review_required = (
        any(item.review_required for item in observations)
        or any(bool(page.get("uncertain")) for page in pages)
        or (document_type == "LAB_REPORT" and not observations)
    )
    return MedicalExtraction(
        documentType=document_type,
        observations=observations,
        reviewRequired=review_required,
    )


def compare_trend(observations: list[MedicalObservation]) -> TrendResult:
    if not observations:
        return TrendResult(status="UNAVAILABLE", reason="No observations were provided.", testName="Unknown", observations=[])
    test_name = observations[0].test_name
    unit = observations[0].unit
    if len(observations) < 2:
        return TrendResult(status="UNAVAILABLE", reason="At least two dated results are needed.", testName=test_name, unit=unit, observations=observations)
    if any(item.test_name.casefold() != test_name.casefold() for item in observations):
        return TrendResult(status="UNAVAILABLE", reason="The reports do not contain the same analyte.", testName=test_name, unit=unit, observations=observations)
    canonical_unit = _canonical_unit(unit)
    if canonical_unit is None or any(_canonical_unit(item.unit) != canonical_unit for item in observations):
        return TrendResult(status="UNAVAILABLE", reason="The units are missing or incompatible.", testName=test_name, unit=unit, observations=observations)
    if any(item.numeric_value is None for item in observations):
        return TrendResult(status="UNAVAILABLE", reason="One or more values are missing or include an inequality that cannot be compared safely.", testName=test_name, unit=unit, observations=observations)
    if any(not item.date for item in observations):
        return TrendResult(status="UNAVAILABLE", reason="A report date is missing.", testName=test_name, unit=unit, observations=observations)
    laboratory_methods = [item.laboratory_method.strip().casefold() if item.laboratory_method else None for item in observations]
    provided_methods = {method for method in laboratory_methods if method is not None}
    if provided_methods and (len(provided_methods) != 1 or any(method is None for method in laboratory_methods)):
        return TrendResult(status="UNAVAILABLE", reason="The laboratory methods differ.", testName=test_name, unit=unit, observations=observations)
    dates = [item.date for item in observations]
    if len(set(dates)) != len(dates):
        return TrendResult(status="UNAVAILABLE", reason="The observations do not have distinct dates.", testName=test_name, unit=unit, observations=observations)
    ordered = sorted(observations, key=lambda item: item.date or "")
    earliest = ordered[0]
    change = float(ordered[-1].numeric_value) - float(ordered[0].numeric_value)
    latest = ordered[-1]
    range_statements = []
    if earliest.reference_range:
        range_statements.append(f"Earliest report range: {earliest.reference_range}.")
    if latest.reference_range:
        range_statements.append(f"Latest report range: {latest.reference_range}.")
    summary = (
        f"Earliest observed {test_name}: {earliest.raw_value} {unit} on {earliest.date}, page {earliest.page_number}. "
        f"Latest observed {test_name}: {latest.raw_value} {unit} on {latest.date}, page {latest.page_number}. "
        f"Difference (latest minus earliest): {change:g} {unit}. "
        + " ".join(range_statements) + " "
        "This is a comparison of reported values, not a diagnosis."
    )
    return TrendResult(status="COMPARED", reason=None, testName=test_name, unit=unit, observations=ordered, change=change, summary=summary)


def _canonical_unit(unit: str | None) -> str | None:
    if unit is None or not unit.strip():
        return None
    # Normalize spacing/case only; never convert units or compare different scales.
    return re.sub(r"\s+", "", unit).casefold()


def summarize_extraction(extraction: MedicalExtraction, source_document: str | None = None) -> str:
    """Create a fact-only summary from validated extracted fields; no clinical inference."""
    if not extraction.observations:
        return "No structured laboratory values could be extracted. Review the source document text and image quality."
    rows = []
    for item in extraction.observations:
        if item.raw_value is None:
            if "VALUE_AMBIGUOUS" in item.issues:
                rows.append(f"{item.test_name}: multiple possible values appear on page {item.page_number}; human review is required.")
            else:
                rows.append(f"{item.test_name}: no readable value was found on page {item.page_number}; human review is required.")
            continue
        value = f"Observed: {item.raw_value} {item.unit}".strip()
        range_text = f" Reported reference range: {item.reference_range}." if item.reference_range else " No reference range was extracted."
        date_text = f" Date: {item.date}." if item.date else " Date not identified."
        document_text = f" Source: {item.source_document or source_document};" if (item.source_document or source_document) else ""
        rows.append(f"{item.test_name}:{document_text} {value}.{range_text}{date_text} Page {item.page_number}.")
    prefix = "This is a transcription summary, not a diagnosis. Verify values against the original report. "
    if extraction.review_required:
        prefix += "Some extracted fields need review. "
    return prefix + " ".join(rows)
