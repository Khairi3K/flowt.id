import { isPseudoLocale, pseudoLocalize } from "./pseudo";

export const businessMessages = {
  id: {
    brand: "Flowt Bisnis", brandBusiness: "Flowt for Business", personal: "Pribadi", switchPersonal: "Flowt", switchWorkspace: "Ganti ruang kerja", chooseWorkspace: "Pilih Flowt atau Flowt Bisnis.", myBusinesses: "Bisnis saya", addBusiness: "Tambah bisnis", workspaceSwitch: "Ganti ruang kerja",
    newBusiness: "Buat bisnis", wizardTitle: "Mulai ruang kerja bisnis", wizardIntro: "Pisahkan catatan usaha dari keuangan pribadi Anda.",
    stepOne: "Profil", stepTwo: "Bidang", stepThree: "Pajak", stepFour: "Mode", stepFive: "Ringkasan",
    businessName: "Nama usaha", entity: "Bentuk usaha", industry: "Bidang usaha", pkp: "Status PKP", unknown: "Belum tahu",
    yes: "Ya", no: "Tidak", mode: "Mode tampilan", simpleMode: "Sederhana", accountingMode: "Akuntansi",
    startingCash: "Saldo awal kas", template: "Template bagan akun", templateIndustry: "Sesuai bidang usaha", templateStandard: "Bagan akun dasar", profileSummary: "Periksa ringkasan usaha",
    continue: "Lanjut", back: "Kembali", create: "Buat ruang kerja", requiredName: "Masukkan nama usaha.",
    dashboard: "Beranda", sales: "Penjualan", add: "Tambah", purchases: "Pembelian", reports: "Laporan", more: "Lainnya",
    cashBank: "Kas & Bank", contacts: "Kontak", items: "Produk & Jasa", accounting: "Akuntansi", journal: "Jurnal", chartOfAccounts: "Bagan Akun",
    periods: "Periode", tax: "Pajak", assistant: "Flowt AI", team: "Tim", settings: "Pengaturan", plan: "Paket",
    cashTotal: "Kas & bank", monthlyProfit: "Laba bulan ini", overdueReceivables: "Piutang jatuh tempo", overdueBills: "Utang jatuh tempo",
    cashflow: "Arus kas 30 hari", actionNeeded: "Perlu tindakan", setup: "Selesaikan pengaturan usaha", recent: "Aktivitas terbaru",
    quickActions: "Akses cepat", noBusiness: "Workspace bisnis tidak ditemukan.", backPersonal: "Kembali ke Pribadi",
    loadDemo: "Isi data awal", clearDemo: "Kosongkan", demoLoaded: "Data awal dimuat.", demoCleared: "Data bisnis dikosongkan.", searchContacts: "Cari kontak", contactType: "Jenis kontak", searchItems: "Cari produk atau jasa", itemType: "Jenis item", allItems: "Semua", noMatchingContacts: "Tidak ada kontak yang cocok.", noMatchingItems: "Tidak ada produk atau jasa yang cocok.", selectBusiness: "Pilih bisnis", activeBusiness: "Aktif",
    estimate: "Estimasi. Periksa kewajiban dan nilai final dengan konsultan pajak.", noTaxAdvice: "Flowt bukan penasihat pajak atau akuntansi berlisensi.",
    draft: "Draf", confirmed: "Dikonfirmasi", sent: "Terkirim", partial: "Sebagian", overdue: "Terlambat", paid: "Lunas", cancelled: "Batal", dueToday: "Jatuh tempo hari ini", noRecords: "Belum ada catatan.",
    setupEmpty: "Usaha Anda siap diatur", setupHint: "Catat transaksi pertama untuk mulai melihat aktivitas usaha.",
    salesNew: "Faktur baru", quickSale: "Penjualan tunai", expenseNew: "Catat biaya", paymentNew: "Terima pembayaran",
    amount: "Nominal", date: "Tanggal", dueDate: "Jatuh tempo", contact: "Pelanggan atau pemasok", save: "Simpan", recordExpense: "Catat biaya",
    ownerFlow: "Setoran modal / prive", ownerContribution: "Setoran modal", ownerWithdrawal: "Prive", personalAccount: "Akun Pribadi", recordOwnerFlow: "Catat arus pemilik", ownerFlowSaved: "Arus pemilik tersimpan di kedua workspace.",
    moveTransaction: "Pindah transaksi", createMoveDraft: "Pindahkan sebagai draf", confirmMove: "Konfirmasi ke jurnal bisnis", moveDraftCreated: "Draf pindahan dibuat.", moveDraftConfirmed: "Transaksi masuk ke jurnal bisnis.",
    typeCustomer: "Pelanggan", typeSupplier: "Pemasok", typeBoth: "Pelanggan & pemasok", contactName: "Nama kontak", itemName: "Nama produk atau jasa", email: "Email", phone: "Telepon", service: "Jasa", product: "Produk", quantity: "Stok", price: "Harga satuan", cashAccounts: "Akun kas dan bank", accountCode: "Kode akun", accountName: "Nama akun", accountType: "Jenis akun", currentBalance: "Saldo saat ini", addContact: "Tambah kontak", addItem: "Tambah produk atau jasa",
    invoices: "Faktur", bills: "Tagihan", receivable: "Piutang usaha", payable: "Utang usaha", viewAll: "Lihat semua",
    switchMode: "Simpan mode", lockedThrough: "Periode dikunci sampai", unlockPeriod: "Buka periode", journalDate: "Tanggal jurnal", journalMemo: "Keterangan", debit: "Debit", credit: "Kredit", source: "Sumber", reverseJournal: "Buat jurnal pembalik", journalReversed: "Jurnal pembalik dibuat.", reportProfit: "Laba rugi", reportPosition: "Posisi keuangan", reportCash: "Arus kas", reportReceivable: "Umur piutang", reportPayable: "Umur utang", reportExpenses: "Beban per kategori", reportNoChartData: "Belum ada data untuk grafik.", taxReference: "Sumber acuan", mockAssistant: "Tanya Flowt AI", send: "Kirim", askAssistant: "Tanyakan tentang catatan bisnis", sourceEntries: "Buka jurnal sumber",
    lockedReason: "Periode ini terkunci. Buka periode atau pilih tanggal lain.", permissionReason: "Peran Anda tidak memiliki izin untuk tindakan ini.",
  },
  en: {
    brand: "Flowt for Business", brandBusiness: "Flowt for Business", personal: "Personal", switchPersonal: "Flowt", switchWorkspace: "Switch workspace", chooseWorkspace: "Choose Flowt or Flowt for Business.", myBusinesses: "My businesses", addBusiness: "Add business", workspaceSwitch: "Switch workspace",
    newBusiness: "Create business", wizardTitle: "Start a business workspace", wizardIntro: "Keep business records separate from personal finances.",
    stepOne: "Profile", stepTwo: "Industry", stepThree: "Tax", stepFour: "Mode", stepFive: "Summary",
    businessName: "Business name", entity: "Business type", industry: "Industry", pkp: "VAT registration status", unknown: "Not sure yet",
    yes: "Yes", no: "No", mode: "Display mode", simpleMode: "Simple", accountingMode: "Accounting",
    startingCash: "Opening cash balance", template: "Chart of accounts template", templateIndustry: "Industry-specific template", templateStandard: "Basic chart of accounts", profileSummary: "Review your business profile",
    continue: "Continue", back: "Back", create: "Create workspace", requiredName: "Enter a business name.",
    dashboard: "Overview", sales: "Sales", add: "Add", purchases: "Purchases", reports: "Reports", more: "More",
    cashBank: "Cash & bank", contacts: "Contacts", items: "Products & services", accounting: "Accounting", journal: "Journal", chartOfAccounts: "Chart of accounts",
    periods: "Periods", tax: "Tax", assistant: "Flowt AI", team: "Team", settings: "Settings", plan: "Plan",
    cashTotal: "Cash & bank", monthlyProfit: "Profit this month", overdueReceivables: "Overdue receivables", overdueBills: "Overdue bills",
    cashflow: "Cash flow · 30 days", actionNeeded: "Needs attention", setup: "Finish business setup", recent: "Recent activity",
    quickActions: "Quick access", noBusiness: "Business workspace not found.", backPersonal: "Back to Personal",
    loadDemo: "Load starter data", clearDemo: "Clear data", demoLoaded: "Starter data loaded.", demoCleared: "Business data cleared.", searchContacts: "Search contacts", contactType: "Contact type", searchItems: "Search products or services", itemType: "Item type", allItems: "All", noMatchingContacts: "No matching contacts.", noMatchingItems: "No matching products or services.", selectBusiness: "Choose a business", activeBusiness: "Active",
    estimate: "Estimate only. Confirm final obligations and amounts with a qualified tax professional.", noTaxAdvice: "Flowt is not a licensed tax or accounting adviser.",
    draft: "Draft", confirmed: "Confirmed", sent: "Sent", partial: "Partially paid", overdue: "Overdue", paid: "Paid", cancelled: "Cancelled", dueToday: "Due today", noRecords: "No records yet.",
    setupEmpty: "Your business is ready for setup", setupHint: "Record your first transaction to start seeing business activity.",
    salesNew: "New invoice", quickSale: "Cash sale", expenseNew: "Record expense", paymentNew: "Receive payment",
    amount: "Amount", date: "Date", dueDate: "Due date", contact: "Customer or supplier", save: "Save", recordExpense: "Record expense",
    ownerFlow: "Owner contribution / withdrawal", ownerContribution: "Owner contribution", ownerWithdrawal: "Owner withdrawal", personalAccount: "Personal account", recordOwnerFlow: "Record owner flow", ownerFlowSaved: "Owner flow saved in both workspaces.",
    moveTransaction: "Move a transaction", createMoveDraft: "Move as a draft", confirmMove: "Confirm to business journal", moveDraftCreated: "Move draft created.", moveDraftConfirmed: "Transaction posted to the business journal.",
    typeCustomer: "Customer", typeSupplier: "Supplier", typeBoth: "Customer & supplier", contactName: "Contact name", itemName: "Product or service name", email: "Email", phone: "Phone", service: "Service", product: "Product", quantity: "Stock", price: "Unit price", cashAccounts: "Cash and bank accounts", accountCode: "Account code", accountName: "Account name", accountType: "Account type", currentBalance: "Current balance", addContact: "Add contact", addItem: "Add product or service",
    invoices: "Invoices", bills: "Bills", receivable: "Accounts receivable", payable: "Accounts payable", viewAll: "View all",
    switchMode: "Save mode", lockedThrough: "Period locked through", unlockPeriod: "Unlock period", journalDate: "Journal date", journalMemo: "Description", debit: "Debit", credit: "Credit", source: "Source", reverseJournal: "Create reversal journal", journalReversed: "Reversal journal created.", reportProfit: "Profit and loss", reportPosition: "Financial position", reportCash: "Cash flow", reportReceivable: "Receivable aging", reportPayable: "Payable aging", reportExpenses: "Expenses by category", reportNoChartData: "No chart data available.", taxReference: "Reference source", mockAssistant: "Ask Flowt AI", askAssistant: "Ask about business records", sourceEntries: "Open source journal",
    send: "Send", lockedReason: "This period is locked. Reopen it or choose another date.", permissionReason: "Your role does not allow this action.",
  },
} as const;

export type BusinessMessageKey = keyof typeof businessMessages.id;

export function translateBusiness(locale: "id" | "en", key: BusinessMessageKey): string {
  const value: string = businessMessages[locale][key];
  return isPseudoLocale() ? pseudoLocalize(value) : value;
}
