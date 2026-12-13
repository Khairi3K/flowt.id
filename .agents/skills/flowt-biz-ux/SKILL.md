---
name: flowt-biz-ux
description: Use when designing, implementing, or reviewing Flowt Bisnis screens, navigation, workspace switching, accounting modes, business tables, invoices, reports, or business AI drafts.
---

# Flowt Bisnis UX

Read `docs/biz/ia.md`, `docs/biz/glossary.md`, `docs/biz/individual-integration.md`, and `docs/design/biz/direction-biz.md` when present. Use existing Flowt components and tokens; the active references and `AGENTS.md` take precedence over generic design advice.

## Mode and context

- Always show the active business name and business context. Personal and business data remain isolated.
- **Simple mode** is the default. Use plain phrases such as money in/out, unpaid by customers, and supplier bills. Keep debit/credit behind the collapsed “Detail akuntansi”.
- **Accounting mode** exposes journals, chart of accounts, accounting periods, and formal reports.
- Switching modes changes presentation only, never stored data.
- Every blocked action has a visible reason. Client-side role checks are only a preview; the server must enforce them later.

## Layout and interaction

- Reuse the Flowt color, type, spacing, radius, and elevation tokens. Do not create a new business palette.
- Keep no more than four KPIs above the fold. Use one primary action per screen.
- On mobile, convert dense tables into grouped label/value lists. Use semantic tables at desktop widths only when useful.
- Tap targets are at least 44px. Forms label every control, summarize errors above the form, and focus the first invalid field.
- Keep totals visible without covering the keyboard or safe area. Dialogs and sheets restore focus and support Escape where appropriate.
- Respect reduced motion. Use icons with text for invoice status; color is never the only signal.

## Required states

Review loading, empty with one clear action, error with retry, normal, dense data, filter no-results, and permission-denied states where relevant. Every new UI string belongs in both `id` and `en`. Include long names, long numbers, offline, and small viewport behavior in review.

## Financial language and AI

- Formal report negatives use `formatMoneyAccounting`; amounts use tabular numerals.
- Tax figures carry the `Estimasi` label and follow `id-tax-guardrails`.
- AI creates drafts only. Numbered answers link to source reports or transactions. Show “Perlu dicek” and a reason instead of a confidence percentage.
- Never make a personal/business total appear combined unless the user explicitly asks for a combined view.
