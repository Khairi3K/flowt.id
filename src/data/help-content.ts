import { isPseudoLocale, pseudoLocalize } from "@/i18n/pseudo";

export type HelpArticle = { id: string; topic: string; title: string; body: string };

const articles: Record<"id" | "en", HelpArticle[]> = {
  id: [
    { id: "getting-started", topic: "Memulai", title: "Mulai menggunakan Flowt", body: "Tambahkan akun dan saldo awal, lalu catat transaksi agar ringkasan keuanganmu mulai terisi." },
    { id: "account-balance", topic: "Akun dan saldo", title: "Bagaimana saldo dihitung?", body: "Saldo berasal dari saldo awal ditambah pemasukan, dikurangi pengeluaran, dan disesuaikan oleh transfer masuk atau keluar." },
    { id: "transactions", topic: "Transaksi", title: "Mencatat transaksi", body: "Pilih pemasukan, pengeluaran, atau transfer. Isi nominal, tanggal, akun, lalu simpan catatan." },
    { id: "budget", topic: "Budget", title: "Memahami budget dan sisa harian", body: "Budget mengelompokkan batas pengeluaran per bulan. Sisa harian membagi sisa budget dengan hari yang masih ada termasuk hari ini." },
    { id: "bills-goals", topic: "Tagihan dan target", title: "Mengelola tagihan dan target", body: "Tagihan dibayar dengan membuat transaksi pengeluaran. Setoran target hanya mencatat alokasi dan tidak mengurangi saldo lagi." },
    { id: "assistant", topic: "Flowt AI", title: "Apa yang dilakukan Flowt AI?", body: "Flowt AI membantu membaca ringkasan dan membuat draf. Transaksi atau perubahan lain baru dicatat setelah kamu menyetujuinya." },
    { id: "imports", topic: "Upload dan impor", title: "Mengimpor transaksi", body: "Pilih berkas CSV atau Excel, periksa hasil pemetaan dan duplikat, lalu simpan transaksi yang kamu pilih." },
    { id: "premium", topic: "Premium", title: "Paket Gratis dan Premium", body: "Batas fitur mengikuti paket. Data tetap milikmu dan ekspor data selalu tersedia." },
    { id: "privacy", topic: "Keamanan dan privasi", title: "Data tersimpan di perangkat", body: "Versi ini menyimpan data secara lokal di browser. Kunci aplikasi membantu saat perangkat dipinjam, tetapi bukan pengganti autentikasi server." },
    { id: "backup", topic: "Data dan ekspor", title: "Membuat cadangan data", body: "Ekspor cadangan sebelum berpindah perangkat. Pastikan berkas disimpan di tempat yang aman." },
  ],
  en: [
    { id: "getting-started", topic: "Getting started", title: "Getting started with Flowt", body: "Add an account and its opening balance, then record a transaction to fill your financial summary." },
    { id: "account-balance", topic: "Accounts and balances", title: "How is my balance calculated?", body: "Your balance starts with the opening amount, adds income, subtracts expenses, and includes incoming or outgoing transfers." },
    { id: "transactions", topic: "Transactions", title: "Record a transaction", body: "Choose income, expense, or transfer. Enter the amount, date, and account, then save." },
    { id: "budget", topic: "Budget", title: "Budgets and daily allowance", body: "A budget sets monthly spending limits. Your daily allowance divides what remains by the days left in the month, including today." },
    { id: "bills-goals", topic: "Bills and goals", title: "Manage bills and goals", body: "Pay a bill by recording an expense. A goal contribution tracks an allocation and does not subtract from your balance again." },
    { id: "assistant", topic: "Flowt AI", title: "What can Flowt AI do?", body: "Flowt AI can summarize your data and prepare drafts. It records a transaction or change only after you approve it." },
    { id: "imports", topic: "Uploads and imports", title: "Import transactions", body: "Choose a CSV or Excel file, review the mapped rows and duplicates, then save the transactions you want." },
    { id: "premium", topic: "Premium", title: "Free and Premium plans", body: "Feature limits depend on your plan. Your data stays yours, and data export is always available." },
    { id: "privacy", topic: "Security and privacy", title: "Data stored on this device", body: "This version stores data in your browser. An app lock helps when you lend your device, but it does not replace server authentication." },
    { id: "backup", topic: "Data and export", title: "Back up your data", body: "Export a backup before switching devices. Keep the file somewhere safe." },
  ],
};

export function getHelpContent(locale: "id" | "en") {
  const localized = articles[locale].map((article) => isPseudoLocale() ? Object.fromEntries(Object.entries(article).map(([key, value]) => [key, key === "id" ? value : pseudoLocalize(value)])) as HelpArticle : article);
  return { articles: localized, topics: [...new Set(localized.map((article) => article.topic))] };
}

export function hasCompleteHelpTranslations() {
  return articles.id.length === articles.en.length && articles.id.every((article, index) => article.id === articles.en[index]?.id);
}
