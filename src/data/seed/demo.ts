import type {
  Account,
  AppData,
  Bill,
  Budget,
  Goal,
  Transaction,
} from "@/domain/types";
import { seededRandom } from "@/lib/random";
import { convertToIdr } from "@/lib/money";
import { jakartaDate } from "@/lib/dates";
import { categories } from "./categories";

const accounts: Account[] = [
  {
    id: "acc-bca",
    name: "Tabungan utama",
    institutionId: "bca",
    type: "bank",
    currency: "IDR",
    openingBalanceMinor: 8_450_000,
    color: "blue",
  },
  {
    id: "acc-mandiri",
    name: "Dana bulanan",
    institutionId: "mandiri",
    type: "bank",
    currency: "IDR",
    openingBalanceMinor: 8_500_000,
    color: "navy",
  },
  {
    id: "acc-gopay",
    name: "GoPay",
    institutionId: "gopay",
    type: "ewallet",
    currency: "IDR",
    openingBalanceMinor: 5_000_000,
    color: "cyan",
  },
  {
    id: "acc-cash",
    name: "Tunai",
    institutionId: "cash",
    type: "cash",
    currency: "IDR",
    openingBalanceMinor: 1_500_000,
    color: "gray",
  },
  {
    id: "acc-wise",
    name: "Wise USD",
    institutionId: "wise",
    type: "other",
    currency: "USD",
    openingBalanceMinor: 125_00,
    color: "green",
  },
  {
    id: "acc-credit",
    name: "Kartu Kredit",
    institutionId: "bca",
    type: "credit",
    currency: "IDR",
    openingBalanceMinor: -1_250_000,
    color: "gray",
  },
];
const merchants = [
  "Indomaret",
  "GoFood",
  "PLN",
  "Shopee",
  "Tokopedia",
  "Pertamina",
  "Transjakarta",
  "Kopi Kenangan",
  "Superindo",
  "Netflix",
];
const kinds = [
  "exp-dining",
  "exp-ride",
  "exp-online",
  "exp-utilities",
  "exp-home",
  "exp-health",
  "exp-subscriptions",
  "exp-other",
] as const;
const merchantCategories: Record<string, string> = {
  "Kopi Kenangan": "exp-coffee", GoFood: "exp-dining", "Pertamina": "exp-fuel",
  Transjakarta: "exp-transit", PLN: "exp-utilities", Netflix: "exp-subscriptions",
  Spotify: "exp-subscriptions", Indomaret: "exp-groceries", Superindo: "exp-groceries",
  Shopee: "exp-online", Tokopedia: "exp-online",
};

function buildTransactions(now: string): Transaction[] {
  const random = seededRandom(20261208);
  const result: Transaction[] = [];
  const [year, month, day] = now.split("-").map(Number);
  const start = new Date(Date.UTC(year!, month! - 7, 1));
  const end = new Date(Date.UTC(year!, month! - 1, day!));
  for (
    let date = start;
    date <= end;
    date = new Date(date.getTime() + 86_400_000)
  ) {
    if (random() < 0.47) {
      const iso = date.toISOString().slice(0, 10);
      const accountRoll = random();
      const account = accountRoll < 0.1
        ? accounts[5]!
        : accountRoll < 0.38
          ? accounts[2]!
          : accountRoll < 0.68
            ? accounts[0]!
            : accounts[1]!;
      const kind = kinds[Math.floor(random() * kinds.length)]!;
      const merchant = merchants[Math.floor(random() * merchants.length)]!;
      const amount = merchant === "Netflix" ? 65_000 : Math.round((35_000 + random() * 410_000) / 1_000) * 1_000;
      result.push({
        id: `tx-${iso}-${result.length}`,
        accountId: account.id,
        type: "expense",
        amountMinor: amount,
        currency: account.currency,
        date: iso,
        createdAt: `${iso}T12:00:00.000+07:00`,
        merchant: result.length % 31 === 0 ? "" : merchant,
        categoryId: merchantCategories[merchant] ?? kind,
        note: "",
      });
    }
    if (date.getUTCDate() === 6) {
      const iso = date.toISOString().slice(0, 10);
      result.push({
        id: "expense-usd-" + iso,
        accountId: accounts[4]!.id,
        type: "expense",
        amountMinor: 1_250,
        currency: "USD",
        date: iso,
        createdAt: iso + "T18:00:00.000+07:00",
        merchant: "Spotify",
        categoryId: "exp-subscriptions",
        note: "",
      });
    }
    if (date.getUTCDate() === 8 || date.getUTCDate() === 22) {
      const iso = date.toISOString().slice(0, 10);
      const from = date.getUTCDate() === 8 ? accounts[0]! : accounts[1]!;
      const to = date.getUTCDate() === 8 ? accounts[1]! : accounts[2]!;
      result.push({
        id: `transfer-${iso}`,
        accountId: from.id,
        type: "transfer",
        amountMinor: 150_000,
        currency: from.currency,
        date: iso,
        createdAt: `${iso}T16:30:00.000+07:00`,
        merchant: "Transfer",
        categoryId: null,
        note: "Pindah saldo",
        fromAccountId: from.id,
        toAccountId: to.id,
      });
    }
    if (date.getUTCDate() === 25 || (date.getUTCDate() === 1 && date.toISOString().slice(0, 7) === now.slice(0, 7))) {
      const iso = date.toISOString().slice(0, 10);
      result.push({
        id: `salary-${iso}`,
        accountId: accounts[0]!.id,
        type: "income",
        amountMinor: 9_250_000,
        currency: "IDR",
        date: iso,
        createdAt: `${iso}T09:00:00.000+07:00`,
        merchant: "Gaji bulanan",
        categoryId: "inc-salary",
        note: "",
      });
    }
  }
  return result;
}

export function createDemoData(now = jakartaDate()): AppData {
  const currentMonth = now.slice(0, 7);
  const rates = [
    { currency: "IDR" as const, idrPerUnit: 1, asOfDate: now },
    { currency: "USD" as const, idrPerUnit: 15_900, asOfDate: now },
    { currency: "SGD" as const, idrPerUnit: 11_850, asOfDate: now },
    { currency: "MYR" as const, idrPerUnit: 3_550, asOfDate: now },
  ];
  const transactions = buildTransactions(now);
  const yesterday = new Date(`${now}T12:00:00.000Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayDate = yesterday.toISOString().slice(0, 10);
  if (!transactions.some((transaction) => transaction.date === yesterdayDate)) {
    transactions.push({
      id: `demo-recent-${yesterdayDate}`,
      accountId: accounts[2]!.id,
      type: "expense",
      amountMinor: 28_000,
      currency: accounts[2]!.currency,
      date: yesterdayDate,
      createdAt: `${yesterdayDate}T17:00:00.000+07:00`,
      merchant: "Kopi Kenangan",
      categoryId: "exp-coffee",
      note: "Kopi sore",
    });
  }
  const recapUtilityDate = new Date(`${now}T12:00:00.000Z`);
  recapUtilityDate.setUTCDate(recapUtilityDate.getUTCDate() - 7);
  const recapUtilityIso = recapUtilityDate.toISOString().slice(0, 10);
  transactions.push({
    id: `demo-recap-utility-${recapUtilityIso}`,
    accountId: "acc-bca",
    type: "expense",
    amountMinor: 750_000,
    currency: "IDR",
    date: recapUtilityIso,
    createdAt: `${recapUtilityIso}T10:00:00.000+07:00`,
    merchant: "PLN",
    categoryId: "exp-utilities",
    note: "Tagihan listrik dan air",
  });
  transactions.push({
    id: `demo-uncategorized-${currentMonth}`,
    accountId: "acc-cash",
    type: "expense",
    amountMinor: 85_000,
    currency: "IDR",
    date: `${currentMonth}-04`,
    createdAt: `${currentMonth}-04T11:00:00.000+07:00`,
    merchant: "Warung Tunai",
    categoryId: null,
    note: "Belanja tanpa kategori",
  });
  const monthlySpend = (month: string) => transactions.filter((item) => item.type === "expense" && item.date.startsWith(month));
  const roundUp = (amount: number) => Number(((BigInt(amount) + BigInt(9_999)) / BigInt(10_000)) * BigInt(10_000));
  const allocationsFor = (month: string, isCurrent: boolean): Budget[] => {
    const spend = new Map<string, number>();
    for (const transaction of monthlySpend(month)) {
      if (!transaction.categoryId) continue;
      const rate = rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
      spend.set(transaction.categoryId, (spend.get(transaction.categoryId) ?? 0) + convertToIdr(transaction.amountMinor, transaction.currency, rate));
    }
    const active = [...spend.entries()].filter(([, amount]) => amount > 0).toSorted((a, b) => b[1] - a[1]).map(([categoryId]) => categoryId);
    const categoryIds = [...new Set([...active.slice(0, isCurrent ? 3 : 5), "exp-dining", "exp-ride", "exp-online", "exp-utilities", "exp-subscriptions"])].slice(0, 5);
    return categoryIds.map((categoryId, index) => {
      const spent = spend.get(categoryId) ?? 0;
      let limitMinor: number;
      if (isCurrent && index === 0 && spent > 0) limitMinor = Math.max(1, Number((BigInt(spent) * BigInt(90)) / BigInt(100)));
      else if (isCurrent && index === 1 && spent > 0) limitMinor = Number((BigInt(spent) * BigInt(100) + BigInt(89)) / BigInt(90));
      else if (isCurrent && index === 2 && spent > 0) limitMinor = Number(BigInt(spent) * BigInt(3));
      else limitMinor = Math.max(100_000, roundUp(Number(BigInt(spent) * BigInt(2))));
      return { id: `budget-${month}-${categoryId}`, categoryId, month, limitMinor: roundUp(limitMinor), currency: "IDR" };
    });
  };
  const budgets: Budget[] = [];
  for (const offset of [-3, -2, -1, 0]) {
    const date = new Date(Date.UTC(Number(currentMonth.slice(0, 4)), Number(currentMonth.slice(5, 7)) - 1 + offset, 1));
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const allocations = allocationsFor(month, offset === 0);
    const allocatedLimit = allocations.reduce((sum, budget) => sum + budget.limitMinor, 0);
    const allocatedCategories = new Set(allocations.map((budget) => budget.categoryId));
    let uncategorizedSpend = 0;
    let spentTotal = 0;
    for (const transaction of monthlySpend(month)) {
      const rate = rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
      const amount = convertToIdr(transaction.amountMinor, transaction.currency, rate);
      spentTotal += amount;
      if (!transaction.categoryId || !allocatedCategories.has(transaction.categoryId)) uncategorizedSpend += amount;
    }
    const totalLimit = roundUp(Math.max(spentTotal + 400_000, allocatedLimit + uncategorizedSpend + 300_000));
    budgets.push({ id: `budget-${month}-total`, categoryId: null, month, limitMinor: totalLimit, currency: "IDR" }, ...allocations);
  }
  const dueDate = (day: number) => `${currentMonth}-${String(Math.min(day, new Date(Date.UTC(Number(currentMonth.slice(0, 4)), Number(currentMonth.slice(5, 7)), 0)).getUTCDate())).padStart(2, "0")}`;
  const bills: Bill[] = [
    {
      id: "bill-internet",
      name: "Internet rumah",
      dueDate: dueDate(12),
      amountMinor: 385_000,
      currency: "IDR",
      accountId: "acc-bca",
      recurrence: "monthly",
      categoryId: "exp-utilities",
      reminderDaysBefore: 3,
      anchorDay: 12,
    },
    {
      id: "bill-listrik",
      name: "Listrik",
      dueDate: dueDate(18),
      amountMinor: 420_000,
      currency: "IDR",
      accountId: "acc-mandiri",
      recurrence: "monthly",
      categoryId: "exp-utilities",
      reminderDaysBefore: 3,
      anchorDay: 18,
    },
    {
      id: "bill-stream",
      name: "Streaming",
      dueDate: dueDate(22),
      amountMinor: 65_000,
      currency: "IDR",
      accountId: "acc-bca",
      recurrence: "monthly",
      categoryId: "exp-subscriptions",
      reminderDaysBefore: 1,
      anchorDay: 22,
    },
    {
      id: "bill-bpjs",
      name: "BPJS Kesehatan",
      dueDate: dueDate(5),
      amountMinor: 150_000,
      currency: "IDR",
      accountId: "acc-bca",
      recurrence: "monthly",
      categoryId: "exp-health",
      reminderDaysBefore: 3,
      anchorDay: 5,
    },
    {
      id: "bill-netflix",
      name: "Netflix",
      dueDate: dueDate(26),
      amountMinor: 186_000,
      currency: "IDR",
      accountId: "acc-mandiri",
      recurrence: "monthly",
      categoryId: "exp-subscriptions",
      reminderDaysBefore: 2,
      anchorDay: 26,
    },
  ];
  const goalDate = (monthsAhead: number) => {
    const date = new Date(Date.UTC(Number(currentMonth.slice(0, 4)), Number(currentMonth.slice(5, 7)) - 1 + monthsAhead, 1));
    date.setUTCDate(Math.min(31, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()));
    return date.toISOString().slice(0, 10);
  };
  const goals: Goal[] = [
    {
      id: "goal-travel",
      name: "Liburan",
      targetAmountMinor: 12_000_000,
      currency: "IDR",
      dueDate: goalDate(6),
      accountId: "acc-bca",
    },
    {
      id: "goal-emergency",
      name: "Dana darurat",
      targetAmountMinor: 30_000_000,
      currency: "IDR",
      dueDate: goalDate(12),
      accountId: "acc-mandiri",
    },
  ];
  return {
    profile: { id: "user-demo", name: "Kak Dita", onboardedAt: null },
    accounts,
    categories,
    transactions,
    budgets,
    bills,
    goals,
    goalContributions: [
      { id: "contribution-travel-opening", goalId: "goal-travel", date: now, amountMinor: 4_850_000, currency: "IDR", note: "Saldo awal" },
      { id: "contribution-emergency-opening", goalId: "goal-emergency", date: now, amountMinor: 11_200_000, currency: "IDR", note: "Saldo awal" },
    ],
    rates,
  };
}
