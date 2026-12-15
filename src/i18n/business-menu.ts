export type BusinessMenuKey = "cashBank" | "contacts" | "moveTransaction" | "items" | "journal" | "chartOfAccounts" | "periods" | "tax" | "ownerFlow" | "assistant" | "team" | "settings" | "workbooks";

export const businessMenuCopy: Record<"id" | "en", { groups: Record<"operations" | "accounting" | "owner" | "other", string>; descriptions: Record<BusinessMenuKey, string>; workbookTitle: string; workbookDescription: string }> = {
  id: {
    groups: { operations: "Operasional", accounting: "Akuntansi", owner: "Pemilik", other: "Lainnya" },
    descriptions: { cashBank: "Lihat saldo dan pergerakan kas.", contacts: "Kelola pelanggan dan pemasok.", moveTransaction: "Salin transaksi Pribadi sebagai draf.", items: "Kelola produk, jasa, dan harga.", journal: "Tinjau jurnal yang sudah terposting.", chartOfAccounts: "Lihat kelompok akun usaha.", periods: "Atur periode pembukuan.", tax: "Lihat pengaturan pajak estimasi.", ownerFlow: "Catat setoran modal atau prive.", assistant: "Tanya tentang catatan usaha.", team: "Atur akses anggota usaha.", settings: "Pilih mode dan data demo.", workbooks: "Hubungkan lembar kerja dengan persetujuan." },
    workbookTitle: "Pusat Lembar Kerja", workbookDescription: "Hubungkan lembar kerja dan tinjau sumber data.",
  },
  en: {
    groups: { operations: "Operations", accounting: "Accounting", owner: "Owner", other: "Other" },
    descriptions: { cashBank: "Review account balances and cash activity.", contacts: "Manage customers and suppliers.", moveTransaction: "Copy a Personal transaction as a draft.", items: "Manage products, services, and prices.", journal: "Review posted journal entries.", chartOfAccounts: "Browse business account groups.", periods: "Manage bookkeeping periods.", tax: "Review estimated tax settings.", ownerFlow: "Record an owner contribution or withdrawal.", assistant: "Ask about business records.", team: "Manage business member access.", settings: "Choose a mode and demo data.", workbooks: "Connect a workbook with approval." },
    workbookTitle: "Workbook center", workbookDescription: "Connect workbooks and review their sources.",
  },
};
