# UX-4 screen and route inventory

Generated from `src/app/**/page.tsx`. Route groups are removed; dynamic segments use `:name`.

| Route | Source | State / companion views |
|---|---|---|
| `/` | `src/app/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/accounts` | `src/app/(main)/accounts/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/accounts/:id` | `src/app/(main)/accounts/[id]/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/accounts/new` | `src/app/(focus)/accounts/new/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/add` | `src/app/(focus)/add/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/add/review` | `src/app/(focus)/add/review/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/assistant` | `src/app/(focus)/assistant/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/bills` | `src/app/(main)/bills/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/bills/:billId` | `src/app/(main)/bills/[billId]/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/budget` | `src/app/(main)/budget/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/budget/:budgetId` | `src/app/(main)/budget/[budgetId]/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/daftar` | `src/app/(onboarding)/daftar/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/dev/components` | `src/app/(dev)/dev/components/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/dev/directions` | `src/app/(dev)/dev/directions/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/dev/expenses-preview` | `src/app/(dev)/dev/expenses-preview/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/dev/home-preview` | `src/app/(dev)/dev/home-preview/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/dev/transactions-preview` | `src/app/(dev)/dev/transactions-preview/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/expenses` | `src/app/(main)/expenses/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/help` | `src/app/(main)/help/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/home` | `src/app/(main)/home/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/login` | `src/app/(onboarding)/login/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/lupa-password` | `src/app/(onboarding)/lupa-password/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/masuk` | `src/app/(onboarding)/masuk/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/onboarding` | `src/app/(onboarding)/onboarding/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/premium` | `src/app/(main)/premium/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/recap` | `src/app/(main)/recap/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/reports` | `src/app/(main)/reports/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/settings` | `src/app/(main)/settings/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/settings/about` | `src/app/(main)/settings/about/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/shared` | `src/app/(main)/shared/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/shared/view/:token` | `src/app/(main)/shared/view/[token]/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/targets` | `src/app/(main)/targets/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/transactions` | `src/app/(main)/transactions/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/transactions/:id` | `src/app/(main)/transactions/[id]/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |
| `/welcome` | `src/app/(onboarding)/welcome/page.tsx` | loading, error, empty, populated, dialogs / sheets as applicable |

## Interactive surfaces to capture

- Add transaction: type, category, account, bill, date, merchant, import upload and review.
- Assistant: empty chat, history, model picker, premium prompt, streaming, draft review, attachment picker.
- Settings: locale, currency, reminders, data import/demo/clear, logout confirmation.
- Transactions: filters, search, no results, empty state, detail and delete confirmation.
- Accounts, budgets, bills and goals: empty list, create/edit dialogs, detail and history.
- Authentication: welcome, onboarding, login, registration, reset, loading and validation errors.
- Shared view: invite, settings, public token view and invalid token.
- Global: loading, API error, offline, 404 and PIN lock where routes are present.

See `coverage.json` for the concrete viewport/locale screenshot inventory and missing combinations.
