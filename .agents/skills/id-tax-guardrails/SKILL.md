---
name: id-tax-guardrails
description: Use when Flowt Bisnis touches Indonesian tax or accounting standards, tax estimates, compliance wording, tax dates, or legal claims. Verify current rules from official Indonesian sources before every claim.
---

# Indonesia tax and accounting guardrails

Use only current official materials from DJP (`pajak.go.id`), Ministry of Finance/JDIH and official legal repositories (`jdih.kemenkeu.go.id`, `peraturan.go.id`), or IAI (`iaiglobal.or.id`). Never infer a regulation number or rely on remembered thresholds. Record the exact source and access date in `docs/biz/tax-assumptions.md`.

## Product rules

- This product is not a licensed tax or accounting adviser.
- Never claim tax compliance, audit readiness, or official e-Faktur/Coretax functionality.
- Display all tax calculations as **Estimasi** with a short reminder to verify with a qualified tax professional.
- Keep rates, thresholds, eligibility, and effective dates in source-traceable configuration data, not component code.
- If an official current rule cannot be confirmed, store `TODO-verify`; do not substitute a remembered value.
- Do not turn an estimate into a filing, payment, or posting action without explicit user confirmation.
- Provide equivalent Indonesian and English disclaimers.

## Verification checklist

For each tax assumption, record the jurisdiction, subject/entity scope, rate or threshold, effective date, official source URL, publication date if available, access date, and uncertainty. Check whether later amendments exist. Distinguish VAT registration thresholds from eligibility for an income-tax regime.

Verify SAK EP/SAK EMKM scope and effective dates through IAI. Verify PPN, PPh final, PKP threshold, Coretax, retention, and accounting-language rules through current official government or IAI sources. Research conducted for one release must not be treated as permanently current.

## Copy patterns

Indonesian: “Estimasi untuk membantu pencatatan. Periksa kewajiban dan nilai final dengan konsultan pajak.”

English: “Estimate for record keeping only. Confirm your final obligations and amounts with a qualified tax professional.”

Avoid wording such as “sesuai peraturan”, “siap audit”, “pasti”, “resmi”, “legal”, or “sudah memenuhi kewajiban”.
