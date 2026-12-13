---
name: flowt-biz-domain
description: Use when creating or changing Flowt Bisnis domain models, journal posting, invoice/payment calculations, business reports, seeds, or repository contracts. Keep financial rules pure, integer based, and covered by unit tests.
---

# Flowt Bisnis domain rules

Use this skill for code under `src/domain/business/`, business seed data, financial reporting, or business repository contracts. Read `docs/biz/spec.md` and `docs/adr/0007-business-workspace.md` first when present.

## Core invariants

- Store IDR amounts as integer rupiah (`amountMinor`); never use floating point for money.
- Posted journals are immutable. Correct a posted journal with a balanced reversal.
- Each posted journal has at least two positive lines and equal debit/credit totals.
- Account balances, invoice balances, payable balances, invoice status, and aging are derived from source entries.
- Reports use accrual accounting. `owner_flow` is equity movement and never revenue or expense.
- Workspace data is isolated by `workspaceId`; personal data is never read to answer a business question.
- Locked periods reject posting and explain the reason to the UI.
- Dates use the local Jakarta calendar date (`YYYY-MM-DD`) and must not shift through UTC conversion.

## Journal mapping

| Event | Debit | Credit |
| --- | --- | --- |
| Sales invoice | Accounts receivable | Revenue; output VAT when configured |
| Invoice payment | Cash/bank | Accounts receivable |
| Cash sale | Cash/bank | Revenue; output VAT when configured |
| Purchase bill | Expense or inventory; input VAT when configured | Accounts payable |
| Bill payment | Accounts payable | Cash/bank |
| Cash expense | Expense | Cash/bank |
| Owner contribution | Cash/bank | Owner equity |
| Owner withdrawal | Owner draw | Cash/bank |
| Cash account transfer | Destination cash/bank | Source cash/bank |
| Bank fee | Bank fee expense | Bank |

Use stable account IDs and templates for trading, services, food service, and freelancer businesses. A category-to-account mapping must be explicit and reviewable.

## Required pure functions and tests

Keep business calculations framework independent. Cover journal validation/posting/reversal, invoice status and partial payment, tax rounding, receivable/payable aging, income statement, balance sheet, trial balance, ledger, cash summary, locked-period checks, owner flows, move-transaction drafts, and role permission checks.

Use `formatMoneyAccounting` for formal statements: negative values are enclosed in parentheses, e.g. `Rp(1.000.000)`. Test zero, positive, negative, large, and integer-boundary values.

## Tax and report limits

Tax rates and thresholds are configuration data, never UI constants. Label calculated tax `Estimasi`, retain the source and access date, and follow `id-tax-guardrails`. Do not state that output is compliant, audit-ready, or an official tax invoice.

Before completion, run the relevant domain tests and check all seed journals and report invariants.
