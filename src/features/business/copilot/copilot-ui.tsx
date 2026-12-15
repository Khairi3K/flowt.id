"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleAlert, Copy, Grid2X2, Link2, MoreVertical, Plus, RotateCcw, Send, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Robot } from "@/components/illustrations/robot";
import { useLocale } from "@/i18n/use-locale";
import type { BusinessDataset } from "@/domain/business/types";
import { formatMoney } from "@/lib/money";
import { buildIncomeStatement, buildTrialBalance } from "@/domain/business/accounting";
import { c } from "./messages";
import { changesForScenario, denseWorkbookFixture, FIXTURE_TODAY, workbookById, workbookFixtures, type CellChange, type CopilotScenario, type CopilotState, type Permission, type WorkbookFixture, type WorkbookStatus } from "./fixtures";
import { useCopilotState } from "./storage";

function useStateStore() {
  return useCopilotState();
}

function IconSheet({ small = false }: { small?: boolean }) {
  return <span className={`copilot-sheet-icon${small ? " copilot-sheet-icon--small" : ""}`} aria-hidden="true"><Grid2X2 /></span>;
}

function StatusLabel({ status }: { status: WorkbookStatus }) {
  const locale = useLocale();
  const labels: Record<WorkbookStatus, string> = { fresh: c(locale, "fresh"), syncing: c(locale, "syncing"), stale: c(locale, "stale"), attention: c(locale, "attention"), disconnected: c(locale, "disconnected"), expired: c(locale, "expired"), conflict: c(locale, "conflict") };
  return <span className={`copilot-status copilot-status--${status}`}><span aria-hidden="true" />{labels[status]}</span>;
}

export function LinkChip({ workbook, status = "fresh", href }: { workbook: string; status?: WorkbookStatus; href?: string }) {
  const locale = useLocale();
  const content = <><IconSheet small /><span className="truncate">{workbook}</span><StatusLabel status={status} /></>;
  return href ? <Link className="copilot-link-chip" href={href} aria-label={`${workbook} Â· ${c(locale, status === "fresh" ? "syncTime" : status)}`}>{content}</Link> : <span className="copilot-link-chip">{content}</span>;
}

function SourceChip({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="copilot-source-chip" onClick={onClick}><BookOpen size={14} aria-hidden="true" />{label}</button>;
}

function SheetPreview({ workbook, compact = false, range }: { workbook: WorkbookFixture; compact?: boolean; range?: string }) {
  const [activeTabId, setActiveTabId] = useState(workbook.tabs[0]?.id ?? "");
  const activeTab = workbook.tabs.find((tab) => tab.id === activeTabId) ?? workbook.tabs[0];
  const rows = activeTab?.rows ?? [];
  function navigate(event: KeyboardEvent<HTMLTableCellElement>) {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const cells = Array.from(event.currentTarget.closest("table")?.querySelectorAll<HTMLElement>("[role=gridcell]") ?? []);
    const index = cells.indexOf(event.currentTarget);
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? 5 : -5;
    cells[index + offset]?.focus();
    event.preventDefault();
  }
  return <div className={`copilot-grid-scroll${compact ? " copilot-grid-scroll--compact" : ""}`} tabIndex={0} aria-label={`${workbook.name} Â· ${workbook.tabs[0]?.name ?? ""}`}>
    <div className="copilot-tabs" role="tablist" aria-label={workbook.name}>{workbook.tabs.map((tab) => <button role="tab" aria-selected={tab.id === activeTabId} type="button" key={tab.id} onClick={() => setActiveTabId(tab.id)}>{tab.name}</button>)}</div>
    <table role="grid" aria-label={`${workbook.name} Â· ${activeTab?.name ?? ""}`} aria-rowcount={Math.max(rows.length, 8) + 1} aria-colcount={6}>
      <thead><tr role="row"><th role="columnheader" scope="col">#</th>{["A", "B", "C", "D", "E"].map((letter) => <th role="columnheader" scope="col" key={letter}>{letter}</th>)}</tr></thead>
      <tbody>{rows.slice(0, compact ? 5 : 8).map((row, rowIndex) => <tr role="row" key={`${workbook.id}-${rowIndex}`}><th role="rowheader" scope="row">{rowIndex + 1}</th>{[...row.slice(0, 5), ...Array(Math.max(0, 5 - row.length)).fill("")].map((value, columnIndex) => {
        const address = `${String.fromCharCode(65 + columnIndex)}${rowIndex + 1}`;
        const highlighted = range?.includes(address) ?? false;
        return <td key={address} role="gridcell" tabIndex={rowIndex === 0 && columnIndex === 0 ? 0 : -1} aria-label={`${address}, ${row[0] ?? ""}, ${value || "kosong"}`} title={`${address} Â· ${row[0] ?? ""} Â· ${value}`} aria-selected={highlighted} onKeyDown={navigate} className={highlighted ? "copilot-grid-cell--selected" : ""}>{value}</td>;
      })}</tr>)}</tbody>
    </table>
  </div>;
}

function SourceTray({ workspace, state, onConnect, onOpen }: { workspace: string; state: CopilotState; onConnect: () => void; onOpen: (id: string) => void }) {
  const locale = useLocale();
  return <div className="copilot-source-tray" aria-label={c(locale, "sources")}>
    <span className="copilot-source-book"><BookOpen size={16} aria-hidden="true" />{c(locale, "sourceBook", { name: workspace })}<i aria-hidden="true" /></span>
    {state.connections.map((connection) => { const workbook = workbookById(connection.workbookId); if (!workbook) return null; return <button className="copilot-source-book" type="button" key={workbook.id} onClick={() => onOpen(workbook.id)}><IconSheet small />{workbook.name}<StatusLabel status={connection.status} /></button>; })}
    <button type="button" className="copilot-source-add" onClick={onConnect}><Plus size={15} aria-hidden="true" />{c(locale, "addSource")}</button>
  </div>;
}

function SourcesSheet({ workspace, state, open, onOpenChange, onConnect, onOpenWorkbook }: { workspace: string; state: CopilotState; open: boolean; onOpenChange: (value: boolean) => void; onConnect: () => void; onOpenWorkbook: (id: string) => void }) {
  const locale = useLocale();
  return <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={c(locale, "sources")}><div className="grid gap-3"><div className="copilot-picker-row"><BookOpen /><span className="flex-1">{c(locale, "sourceBook", { name: workspace })}</span><StatusLabel status="fresh" /></div>{state.connections.map((connection) => { const workbook = workbookById(connection.workbookId); return workbook ? <button type="button" className="copilot-picker-row" key={workbook.id} onClick={() => { onOpenChange(false); onOpenWorkbook(workbook.id); }}><IconSheet /><span className="flex-1 text-left">{workbook.name}<small className="block">{c(locale, connection.permission === "approval" ? "approval" : "readOnly")}</small></span><StatusLabel status={connection.status} /><ChevronRight /></button> : null; })}<Button onClick={() => { onOpenChange(false); onConnect(); }}><Plus size={17} />{c(locale, "connect")}</Button></div></ResponsiveDialog>;
}

function ConnectSheet({ open, onOpenChange, onConnect, workspaceId }: { open: boolean; onOpenChange: (value: boolean) => void; onConnect: (id: string, permission: Permission) => void; workspaceId: string }) {
  const locale = useLocale();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState(workbookFixtures[0]?.id ?? "budget-2026");
  const [savedState] = useCopilotState();
  const [permissionChoice, setPermissionChoice] = useState<Permission | null>(null);
  const permission = permissionChoice ?? savedState.defaultPermission ?? "read";
  const [connectedWorkbook, setConnectedWorkbook] = useState<WorkbookFixture | null>(null);
  const workbook = workbookById(selected) ?? workbookFixtures[0]!;
  const finish = () => { onConnect(selected, permission); setConnectedWorkbook(workbook); };
  return <ResponsiveDialog open={open} onOpenChange={(value) => { if (!value) setStep(1); onOpenChange(value); }} title={c(locale, "connect")}>
    {connectedWorkbook ? <section className="grid gap-4 py-8 text-center" role="status"><IconSheet /><h2 className="font-title">{c(locale, "connectedTitle", { name: connectedWorkbook.name })}</h2><p className="text-body-sm text-muted">{c(locale, "success")}</p><div className="grid gap-2"><Link className="copilot-text-action justify-center" href={`/biz/${workspaceId}/ai`}>{c(locale, "askAI")}</Link><Button onClick={() => { setConnectedWorkbook(null); setStep(1); setPermissionChoice(null); onOpenChange(false); }}>{c(locale, "done")}</Button></div></section> : <><div className="copilot-stepper" role="group" aria-label={`${c(locale, "continue")} ${step} / 4`}>{[1, 2, 3, 4].map((n) => <span key={n} className={n <= step ? "is-current" : ""} />)}</div>
    {step === 1 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "chooseSource")}</h2>{(["Excel", "Google Sheets"] as const).map((source) => <button key={source} className="copilot-picker-row" onClick={() => setStep(2)} type="button"><IconSheet />{source}<ChevronRight size={18} /></button>)}<button className="copilot-picker-row" onClick={() => setStep(2)} type="button"><Plus />{c(locale, "uploadWorkbook")}<ChevronRight size={18} /></button></section>}
    {step === 2 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "chooseFile")}</h2>{workbookFixtures.map((file) => <button key={file.id} type="button" aria-pressed={selected === file.id} className="copilot-picker-row" onClick={() => setSelected(file.id)}><IconSheet /><span className="min-w-0 flex-1 text-left"><strong className="block truncate">{file.name}</strong><small>{file.owner} Â· {c(locale, "fileChanged", { when: file.changed[locale] })}</small></span>{selected === file.id && <Check size={18} />}</button>)}</section>}
    {step === 3 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "chooseTab")}</h2>{workbook.tabs.map((tab) => <label className="copilot-picker-row" key={tab.id}><input type="checkbox" defaultChecked={tab.id !== "notes"} />{tab.name}</label>)}</section>}
    {step === 4 && <section className="grid gap-4"><h2 className="font-title">{c(locale, "permissions")}</h2><label className="copilot-permission"><input type="radio" name="copilot-permission" checked={permission === "read"} onChange={() => setPermissionChoice("read")} />{c(locale, "readOnly")}</label><label className="copilot-permission"><input type="radio" name="copilot-permission" checked={permission === "approval"} onChange={() => setPermissionChoice("approval")} />{c(locale, "approval")}</label><p className="text-body-sm text-muted">{c(locale, "sharing")}</p><p className="text-caption text-muted">{c(locale, "cannotDelete")}</p></section>}
    <div className="mt-auto grid grid-cols-2 gap-2 pt-6">{step > 1 && <Button variant="outline" onClick={() => setStep(step - 1)}>{c(locale, "back")}</Button>}<Button className={step === 1 ? "col-span-2" : ""} onClick={step === 4 ? finish : () => setStep(step + 1)}>{step === 4 ? c(locale, "connect") : c(locale, "continue")}</Button></div></>}
  </ResponsiveDialog>;
}

function DiffCard({ changes, allowOverwrite, setAllowOverwrite, applied, undone, onApply, onPreview, onCancel, onUndo }: { changes: CellChange[]; allowOverwrite: boolean; setAllowOverwrite: (value: boolean) => void; applied: boolean; undone: boolean; onApply: () => void; onPreview: () => void; onCancel: () => void; onUndo: () => void }) {
  const locale = useLocale();
  const scopeRef = useRef<HTMLParagraphElement>(null);
  const [scopeVisible, setScopeVisible] = useState(false);
  const workbook = workbookById("budget-2026")!;
  const overwriteCount = changes.filter((change) => change.overwrite).length;
  const visibleChanges = changes.filter((change) => !change.overwrite || allowOverwrite);
  if (undone) return <Card className="copilot-diff copilot-diff--undone"><p className="flex items-center gap-2"><RotateCcw size={17} />{c(locale, "undone")}</p></Card>;
  if (applied) return <Card className="copilot-diff copilot-diff--applied"><p className="flex items-center gap-2"><Check size={18} />{c(locale, "applied", { count: visibleChanges.length, workbook: workbook.name, tab: "Realisasi" })}</p><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={onUndo}><RotateCcw size={16} />{c(locale, "undo")}</Button><Button variant="ghost" onClick={onPreview}>{c(locale, "openWorkbook")}</Button></div></Card>;
  return <Card className="copilot-diff"><header><IconSheet /><span>{workbook.name} â€º Realisasi</span></header><p className="text-body-sm" ref={scopeRef}>{c(locale, "scopeLine", { count: visibleChanges.length, workbook: workbook.name, tab: "Realisasi" })}</p><p className="text-caption text-muted">{visibleChanges.length} {c(locale, "filled")} Â· {allowOverwrite ? overwriteCount : 0} {c(locale, "overwritten")}</p>
    {overwriteCount > 0 && <label className="copilot-overwrite"><input type="checkbox" checked={allowOverwrite} onChange={(event) => setAllowOverwrite(event.target.checked)} />{c(locale, "overwriteToggle", { count: overwriteCount })}<span>{c(locale, "overwriteWarning")}</span></label>}
    <div className="copilot-diff-table-wrap"><table className="copilot-diff-table"><thead><tr><th>{c(locale, "cell")}</th><th>{c(locale, "description")}</th><th>{c(locale, "changed")}</th><th>{c(locale, "newValue")}</th></tr></thead><tbody>{changes.slice(0, 4).map((change) => <tr key={change.address} className={change.overwrite ? "copilot-row-overwrite" : ""}><td>{change.address}</td><td>{change.label}</td><td>{change.before}</td><td>{change.after}</td></tr>)}</tbody></table></div>
    <button type="button" className="copilot-text-action" onClick={onPreview}>{c(locale, "previewAll", { count: visibleChanges.length })}<ChevronRight size={16} /></button>
    <div className="flex flex-wrap gap-2"><SourceChip label={changes[0]?.source ?? c(locale, "sourceJournal")} onClick={onPreview} /><SourceChip label="Anggaran!C5" onClick={onPreview} /></div>
    <p className="text-caption text-muted">{c(locale, "applyHint")}</p><div className="flex flex-wrap gap-2"><Button onClick={onApply} disabled={visibleChanges.length === 0 || !scopeVisible} aria-label={c(locale, "safeApply", { count: visibleChanges.length })}>{c(locale, "apply")}</Button><Button variant="outline" onClick={onPreview}>{c(locale, "preview")}</Button><Button variant="ghost" onClick={onCancel}>{c(locale, "cancel")}</Button></div>
    <ScopeObserver target={scopeRef} onVisible={setScopeVisible} />
  </Card>;
}

function ScopeObserver({ target, onVisible }: { target: React.RefObject<HTMLParagraphElement | null>; onVisible: (value: boolean) => void }) {
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === "undefined") { onVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => onVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.75)), { threshold: [0, 0.75, 1] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [onVisible, target]);
  return null;
}

function AgentSteps({ open, count = 12 }: { open: boolean; count?: number }) {
  const locale = useLocale();
  return <div className="copilot-agent-steps"><Robot variant="avatar-thinking" size={28} /><details open={open}><summary className="text-body-sm">{c(locale, "steps")}</summary><ol><li><Check size={14} />{c(locale, "opening")}</li><li><Check size={14} />{c(locale, "matching", { count })}</li><li><span className="copilot-step-static" />{c(locale, "preparing")}</li></ol></details></div>;
}

function TableAnswer({ onSource, actualRevenue }: { onSource: (label: string) => void; actualRevenue: number }) {
  const locale = useLocale();
  const actualProducts = Math.floor(actualRevenue * 55 / 100);
  const actualServices = actualRevenue - actualProducts;
  const rows = [[c(locale, "sales"), 28500000, actualRevenue], [c(locale, "products"), 17000000, actualProducts], [c(locale, "services"), 11500000, actualServices]] as const;
  return <Card className="copilot-answer"><h3 className="font-title">{c(locale, "compare")}</h3><div className="copilot-answer-scroll"><table><thead><tr><th>{c(locale, "description")}</th><th>{c(locale, "target")}</th><th>{c(locale, "actual")}</th><th>{c(locale, "difference")}</th></tr></thead><tbody>{rows.map(([name, target, actual]) => <tr key={name}><th>{name}</th><td><button onClick={() => onSource("Target Penjualan!B2")} type="button">{formatMoney(target)}</button></td><td><button onClick={() => onSource("Jurnal 4-1000")} type="button">{formatMoney(actual)}</button></td><td className={actual >= target ? "is-positive" : "is-warning"}>{formatMoney(actual - target)}</td></tr>)}<tr className="copilot-total"><th>{c(locale, "total")}</th><td>{formatMoney(28500000)}</td><td>{formatMoney(actualRevenue)}</td><td className={actualRevenue >= 28500000 ? "is-positive" : "is-warning"}>{formatMoney(actualRevenue - 28500000)}</td></tr></tbody></table></div><div className="flex gap-2"><SourceChip label={c(locale, "workbookCell")} onClick={() => onSource("Target Penjualan!B2")} /><SourceChip label={c(locale, "sourceJournal")} onClick={() => onSource("Jurnal 4-1000")} /></div></Card>;
}

function changesFromBooks(dataset: BusinessDataset, workspaceId: string, overwrite: boolean): CellChange[] {
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  if (!accounts.length) return changesForScenario(overwrite ? "overwrite" : "fill");
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const balances = buildTrialBalance(journals);
  return accounts.slice(0, 12).map((account, index) => {
    const row = balances[account.code] ?? { debitMinor: 0, creditMinor: 0 };
    const normalDebit = account.type === "asset" || account.type === "expense" || account.type === "ownerDraw";
    const amount = normalDebit ? row.debitMinor - row.creditMinor : row.creditMinor - row.debitMinor;
    const formatted = formatMoney(Math.abs(amount), "IDR");
    const isOverwrite = overwrite && index < 3;
    return { address: `C${index + 2}`, label: account.name, before: isOverwrite ? formatMoney(Math.max(0, Math.abs(amount) - 10000), "IDR") : "â€”", after: formatted, source: `Jurnal ${account.code}`, ...(isOverwrite ? { overwrite: true } : {}) };
  });
}

function MappingCard({ onSave, count = 4 }: { onSave: () => void; count?: number }) {
  const locale = useLocale();
  const rows = [["4-1000", c(locale, "sales"), c(locale, "sales"), true], ["5-1000", c(locale, "operatingExpenses"), c(locale, "operatingExpenses"), true], ["5-2000", c(locale, "payroll"), c(locale, "payroll"), true], ["5-3000", c(locale, "marketing"), c(locale, "otherExpenses"), false]] as const;
  return <Card className="copilot-mapping"><h3 className="font-title">{c(locale, "mapping")}</h3><ul>{rows.map(([code, account, row, matched]) => <li key={code}><span><small>{code}</small>{account}</span><ChevronRight size={15} /><button type="button">{row}</button><span className={`copilot-match${matched ? "" : " copilot-match--review"}`}>{matched ? c(locale, "matched") : c(locale, "review")}</span></li>)}</ul><p className="text-caption text-muted">{c(locale, "showAll", { count })}</p><Button variant="outline" onClick={onSave}>{c(locale, "saveMapping")}</Button></Card>;
}

function AttentionCard({ scenario, onAction }: { scenario: "structure" | "permission" | "conflict"; onAction: () => void }) {
  const locale = useLocale();
  const key = scenario === "structure" ? "attentionStructure" : scenario === "permission" ? "attentionPermission" : "attentionConflict";
  const action = scenario === "permission" ? "connectAgain" : scenario === "conflict" ? "refreshPreview" : "preview";
  return <Card className="copilot-attention"><CircleAlert size={19} /><div><p>{c(locale, key)}</p><Button variant="outline" onClick={onAction}>{c(locale, action)}</Button></div></Card>;
}

function LinkCard({ onActivate, onCancel, active }: { onActivate: () => void; onCancel: () => void; active: boolean }) {
  const locale = useLocale();
  const [frequency, setFrequency] = useState("manual");
  return <Card className="copilot-link-card"><h3><Link2 size={18} />{c(locale, "reportProfit")} â†’ Anggaran 2026 â€º Ringkasan!B2:B6</h3><LinkChip workbook="Anggaran 2026" status={active ? "fresh" : "stale"} /><label className="grid gap-1 text-body-sm">{c(locale, "frequency")}<select value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="manual">{c(locale, "manual")}</option><option value="daily">{c(locale, "daily")}</option><option value="transaction">{c(locale, "transaction")}</option></select></label><div className="flex flex-wrap gap-2"><Button onClick={onActivate}>{active ? c(locale, "update") : c(locale, "activateLink")}</Button><Button variant="outline" onClick={onCancel}>{c(locale, "cancel")}</Button></div>{active && <p role="status" className="text-body-sm">{c(locale, "linked")} ? {c(locale, "fresh")}</p>}</Card>;
}

function WorkbookDetailSheet({ workbook, permission, status = "fresh", onConnect, onDisconnect, onPreview, open, setOpen }: { workbook: WorkbookFixture; permission: Permission | null; status?: WorkbookStatus; onConnect?: () => void; onDisconnect: () => void; onPreview: () => void; open: boolean; setOpen: (value: boolean) => void }) {
  const locale = useLocale();
  return <ResponsiveDialog open={open} onOpenChange={setOpen} title={workbook.name}><div className="grid gap-4"><LinkChip workbook={workbook.name} status={status} /><p className="text-body-sm">{c(locale, "permission")}: {c(locale, permission === "approval" ? "approval" : "readOnly")}</p><p className="text-body-sm text-muted">{c(locale, "syncTime")}</p><h3 className="font-title">{c(locale, "tabsRead")}</h3>{workbook.tabs.map((tab) => <label className="copilot-permission" key={tab.id}><input type="checkbox" defaultChecked />{tab.name}</label>)}<Button variant="outline" onClick={onPreview}>{c(locale, "previewWorkbook")}</Button>{permission ? <Button variant="ghost" onClick={onDisconnect}><Unplug size={16} />{c(locale, "unlinkWorkbook")}</Button> : <Button onClick={onConnect}>{c(locale, "connect")}</Button>}</div></ResponsiveDialog>;
}

function LinkFlow({ open, setOpen, source, state, setState, accountCount = 4 }: { open: boolean; setOpen: (value: boolean) => void; source: string; state: CopilotState; setState: React.Dispatch<React.SetStateAction<CopilotState>>; accountCount?: number }) {
  const locale = useLocale();
  const sourceLabel = source === "Penjualan" ? c(locale, "sales") : source === "Pembelian" ? c(locale, "purchases") : source.startsWith("Bagan Akun") ? `${c(locale, "accountChart")}${source.slice("Bagan Akun".length)}` : source.startsWith("Laporan") ? `${c(locale, "report")}${source.slice("Laporan".length)}` : source;
  const needsMapping = source.startsWith("Bagan Akun");
  const lastStep = needsMapping ? 4 : 3;
  const [step, setStep] = useState(1);
  const [workbookId, setWorkbookId] = useState(state.connections[0]?.workbookId ?? workbookFixtures[0]?.id ?? "budget-2026");
  const [frequency, setFrequency] = useState<"manual" | "daily" | "transaction">("manual");
  const [tabId, setTabId] = useState(workbookById(workbookId)?.tabs[0]?.id ?? "summary");
  const [range, setRange] = useState("B2:B6");
  const workbook = workbookById(workbookId) ?? workbookFixtures[0]!;
  const finish = () => {
    const link = { id: `link-${source.replaceAll("/", "-")}`, workbookId, dataset: sourceLabel, tabId, range, frequency, status: "fresh" as const };
    setState({ ...state, links: [...state.links.filter((item) => item.id !== link.id), link] }); setOpen(false); setStep(1);
  };
  return <ResponsiveDialog open={open} onOpenChange={(value) => { if (!value) setStep(1); setOpen(value); }} title={c(locale, "linkToWorkbook")}><div data-copilot-mode="mock" data-workbook-mode="mock"><div className="copilot-stepper" role="group" aria-label={`${step} / ${lastStep}`}>{Array.from({ length: lastStep }, (_item, index) => <span key={index} className={index + 1 <= step ? "is-current" : ""} />)}</div>
    {step === 1 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "chooseSource")}</h2><p>{c(locale, "sourceData")}: {sourceLabel}</p></section>}
    {step === 2 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "chooseFile")}</h2>{workbookFixtures.map((file) => <button key={file.id} type="button" className="copilot-picker-row" aria-pressed={file.id === workbookId} onClick={() => { setWorkbookId(file.id); setTabId(file.tabs[0]?.id ?? "summary"); }}><IconSheet />{file.name}</button>)}<label className="grid gap-1 text-body-sm">{c(locale, "chooseTab")}<select value={tabId} onChange={(event) => setTabId(event.target.value)}>{workbook.tabs.map((tab) => <option key={tab.id} value={tab.id}>{tab.name}</option>)}</select></label></section>}
    {step === 3 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "preview")}: {workbook.name} â€º {workbook.tabs.find((tab) => tab.id === tabId)?.name}!{range.split(":")[0]}</h2><SheetPreview workbook={workbook} compact range={range.split(":")[0]}/><label className="grid gap-1 text-body-sm">{c(locale, "startCell")}<input aria-label={c(locale, "startCell")} value={range} onChange={(event) => setRange(event.target.value)} /></label><label className="grid gap-1 text-body-sm">{c(locale, "howOften")}<select value={frequency} onChange={(event) => setFrequency(event.target.value as typeof frequency)}><option value="manual">{c(locale, "manual")}</option><option value="daily">{c(locale, "daily")}</option><option value="transaction">{c(locale, "transaction")}</option></select></label><p className="text-caption text-muted">{c(locale, "scopeLine", { count: 5, workbook: workbook.name, tab: workbook.tabs.find((item) => item.id === tabId)?.name ?? "" })}</p></section>}
    {step === 4 && <section className="grid gap-3"><h2 className="font-title">{c(locale, "mapping")}</h2><MappingCard count={accountCount} onSave={() => undefined} /></section>}
    <div className="mt-auto grid grid-cols-2 gap-2 pt-6">{step > 1 && <Button variant="outline" onClick={() => setStep(step - 1)}>{c(locale, "back")}</Button>}<Button className={step === 1 ? "col-span-2" : ""} onClick={step === lastStep ? finish : () => setStep(step + 1)}>{step === lastStep ? c(locale, "link") : c(locale, "continue")}</Button></div></div>
  </ResponsiveDialog>;
}

export function LinkToSheetButton({ workspaceId, source, accountCount = 4 }: { workspaceId: string; source: string; accountCount?: number }) {
  const locale = useLocale();
  const [state, setState] = useCopilotState();
  const [open, setOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const existingLink = state.links.find((item) => item.dataset === source || item.id === `link-${source.replaceAll("/", "-")}`);
  const connect = (id: string, permission: Permission) => {
    setState((current) => ({ ...current, connections: [...current.connections.filter((item) => item.workbookId !== id), { workbookId: id, permission, status: "fresh", connectedAt: FIXTURE_TODAY }] }));
    setOpen(true);
  };
  return <>{existingLink ? <LinkChip workbook={workbookById(existingLink.workbookId)?.name ?? c(locale, "workbook")} status={existingLink.status} href={`/biz/${workspaceId}/workbooks/link/${existingLink.id}`} /> : <Button variant="outline" data-copilot-mode="mock" data-workbook-mode="mock" data-workspace-id={workspaceId} onClick={() => state.connections.length ? setOpen(true) : setConnectOpen(true)}><Link2 size={17} />{c(locale, "link")}</Button>}<ConnectSheet open={connectOpen} onOpenChange={setConnectOpen} onConnect={connect} workspaceId={workspaceId} /><LinkFlow open={open} setOpen={setOpen} source={source} state={state} setState={setState} accountCount={accountCount} /></>;
}

export function CopilotHomeStatus({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const [state] = useCopilotState();
  const count = state.connections.length;
  return <Link href={`/biz/${workspaceId}/ai`} data-copilot-mode="mock" data-workbook-mode="mock" className="copilot-home-status">{count ? c(locale, "workbookStatus", { count }) : c(locale, "connectEmptyHome")}</Link>;
}

export function WorkbookSettings({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const [state, setState] = useCopilotState();
  return <section className="copilot-settings" data-copilot-mode="mock" data-workbook-mode="mock"><h2>{c(locale, "workbook")}</h2><label className="grid gap-2 text-body-sm">{c(locale, "defaultPermission")}<select value={state.defaultPermission ?? "read"} onChange={(event) => setState((current) => ({ ...current, defaultPermission: event.target.value === "approval" ? "approval" : "read" }))}><option value="read">{c(locale, "readOnly")}</option><option value="approval">{c(locale, "approval")}</option></select></label><Button variant="outline" onClick={() => { if (state.connections.length && window.confirm(c(locale, "disconnectPrompt"))) setState((current) => ({ ...current, connections: [], links: [] })); }}>{c(locale, "disconnectAll")}</Button><Link className="copilot-text-action" href={`/biz/${workspaceId}/workbooks`}>{c(locale, "workbooks")}</Link></section>;
}

export function BusinessCopilotChat({ workspaceId, workspaceName, dataset }: { workspaceId: string; workspaceName: string; dataset: BusinessDataset }) {
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useStateStore();
  const [connectOpen, setConnectOpen] = useState(false);
  const [preview, setPreview] = useState<WorkbookFixture | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [scenario, setScenario] = useState<CopilotScenario | null>(null);
  const [steps, setSteps] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [applied, setApplied] = useState(false);
  const [undone, setUndone] = useState(false);
  const [linkActive, setLinkActive] = useState(false);
  const [notice, setNotice] = useState("");
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const actualRevenue = buildIncomeStatement(journals).revenueMinor;
  const changes = scenario === "fill" || scenario === "overwrite" ? changesFromBooks(dataset, workspaceId, scenario === "overwrite") : [];
  const connected = state.connections.length > 0;
  const workspaceAccounts = useMemo(() => dataset.accountsByWorkspace[workspaceId] ?? [], [dataset.accountsByWorkspace, workspaceId]);
  const activeDetail = detailId ? workbookById(detailId) : undefined;
  const runScenario = (next: CopilotScenario) => { setScenario(next); setSteps(next === "fill" || next === "overwrite"); setApplied(false); setUndone(false); setOverwrite(false); setNotice(""); if (next === "fill" || next === "overwrite") window.setTimeout(() => setSteps(false), 4000); };
  const connect = (id: string, permission: Permission) => setState({ ...state, connections: [...state.connections.filter((item) => item.workbookId !== id), { workbookId: id, permission, status: "fresh", connectedAt: FIXTURE_TODAY }] });
  const closeScenario = () => { setScenario(null); setSteps(false); setApplied(false); setUndone(false); };
  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const text = input.toLowerCase(); setInput("");
    if (text.includes("target") || text.includes("sales target")) runScenario("compare");
    else if (text.includes("laba") || text.includes("profit") || text.includes("pendapatan") || text.includes("revenue")) runScenario("profit");
    else if (text.includes("isi") || text.includes("fill")) runScenario(text.includes("terisi") || text.includes("occupied") ? "overwrite" : "fill");
    else if (text.includes("tautkan") || text.includes("link")) runScenario("link");
    else runScenario("fill");
  };
  const openSource = (label: string) => { setNotice(label); if (label.startsWith("Jurnal")) { router.push(`/biz/${workspaceId}/accounting/journal`); return; } setPreview(workbookById(label.includes("Target") ? "sales-target" : "budget-2026") ?? null); };
  const apply = () => { const safeChanges = changes.filter((change) => !change.overwrite || overwrite); if (!safeChanges.length) return; if (state.connections.some((connection) => connection.permission === "read")) { setPermissionOpen(true); return; } completeApply(safeChanges); };
  const completeApply = (safeChanges = changes.filter((change) => !change.overwrite || overwrite)) => { if (!safeChanges.length) return; setApplied(true); setState((current) => ({ ...current, applied: safeChanges, undone: false })); };
  const undo = () => { setApplied(false); setUndone(true); setState({ ...state, applied: [], undone: true }); };
  const statusMessages = ["structure", "permission", "conflict"].filter((item) => scenario === item) as Array<"structure" | "permission" | "conflict">;
  return <main data-template="T5" data-ai-mode="mock" data-copilot-mode="mock" data-workbook-mode="mock" className="biz-assistant-chat copilot-chat">
    <header className="biz-assistant-header"><Link href={`/biz/${workspaceId}`} aria-label={locale === "id" ? "Kembali" : "Back"}><ArrowLeft aria-hidden="true" /></Link><div><strong>Flowt AI</strong><span className="copilot-model">Flowt 4.5 Â· <button type="button" onClick={() => setSourceOpen(true)}>{state.connections.length + 1} {c(locale, "sources")}</button></span></div><button type="button" aria-label={c(locale, "workbooks")} onClick={() => setMenuOpen(!menuOpen)}><MoreVertical aria-hidden="true" /></button></header>
    {menuOpen && <nav className="copilot-header-menu" aria-label={c(locale, "workbooks")}><Link href={`/biz/${workspaceId}/ai`} onClick={() => setMenuOpen(false)}>{c(locale, "newConversation")}</Link><Link href={`/biz/${workspaceId}/workbooks`} onClick={() => setMenuOpen(false)}>{c(locale, "workbooks")}</Link><Link href={`/biz/${workspaceId}/workbooks#activity`} onClick={() => setMenuOpen(false)}>{c(locale, "activity")}</Link><Link href={`/biz/${workspaceId}/workbooks#activity`} onClick={() => setMenuOpen(false)}>{c(locale, "history")}</Link></nav>}
    <div className="biz-assistant-thread copilot-thread" role="log" aria-label={c(locale, "assistant")}>
      {scenario === null ? <div className="biz-assistant-welcome"><Robot variant="bust" size={128} /><h1>{c(locale, "greeting", { name: workspaceName })}</h1><p>{c(locale, "startPrompt")}</p>{!connected && !state.hiddenOnboarding && <Card className="copilot-onboarding"><h2>{c(locale, "onboarding")}</h2><ul>{(["onboardingRead", "onboardingFill", "onboardingApproval"] as const).map((key) => <li key={key}><Check size={16} />{c(locale, key)}</li>)}</ul><Button onClick={() => setConnectOpen(true)}>{c(locale, "connect")}</Button><button className="copilot-text-action" type="button" onClick={() => setState({ ...state, hiddenOnboarding: true })}>{c(locale, "later")}</button></Card>}</div> : <div className="copilot-conversation">
        <p className="copilot-user-question">{c(locale, scenario === "compare" ? "compare" : scenario === "link" ? "linkSuggestion" : scenario === "overwrite" ? "overwrite" : scenario === "structure" ? "attentionStructure" : scenario === "permission" ? "attentionPermission" : scenario === "conflict" ? "attentionConflict" : scenario === "profit" ? "profitQuestion" : "fill")}</p>
        {(scenario === "fill" || scenario === "overwrite") && <><AgentSteps open={steps} count={workspaceAccounts.length} /><DiffCard changes={changes} allowOverwrite={overwrite} setAllowOverwrite={setOverwrite} applied={applied} undone={undone} onApply={apply} onPreview={() => setPreview(workbookById("budget-2026") ?? null)} onCancel={closeScenario} onUndo={undo} /></>}
        {scenario === "compare" && <TableAnswer onSource={openSource} actualRevenue={actualRevenue} />}
        {scenario === "profit" && <Card className="copilot-answer"><p>{c(locale, "profitAnswer", { amount: formatMoney(buildIncomeStatement(journals).profitMinor) })}</p><SourceChip label={c(locale, "sourceJournal")} onClick={() => openSource("Jurnal 4-1000")} /></Card>}
        {scenario === "link" && <><LinkCard active={linkActive} onCancel={() => { setLinkActive(false); setState((current) => ({ ...current, links: current.links.filter((item) => item.id !== "profit-loss-budget") })); }} onActivate={() => { setLinkActive(true); setState((current) => ({ ...current, links: [...current.links.filter((item) => item.id !== "profit-loss-budget"), { id: "profit-loss-budget", workbookId: "budget-2026", dataset: "Laba rugi", tabId: "summary", range: "B2:B6", frequency: "manual", status: "fresh" }] })); }} /><MappingCard count={workspaceAccounts.length} onSave={() => setNotice(c(locale, "success"))} /></>}
        {statusMessages.map((item) => <AttentionCard key={item} scenario={item} onAction={() => item === "permission" ? setConnectOpen(true) : item === "conflict" ? setNotice(c(locale, "conflictUpdated")) : setPreview(workbookById("budget-2026") ?? null)} />)}
    {scenario === "compare" && <p className="copilot-citation"><SourceChip label={c(locale, "sourceJournal")} onClick={() => openSource("Jurnal 4-1000")} /><SourceChip label={c(locale, "workbookCell")} onClick={() => openSource("Target Penjualan!B2")} /></p>}
        {notice && <p role="status" className="text-body-sm text-muted">{notice}</p>}
        <button className="biz-assistant-copy" type="button" onClick={() => void navigator.clipboard.writeText("Flowt AI Â· Copilot")}><Copy size={14} aria-hidden="true" />{c(locale, "copy")}</button>
      </div>}
    </div>
    <SourceTray workspace={workspaceName} state={state} onConnect={() => setConnectOpen(true)} onOpen={setDetailId} />
    <SourcesSheet workspace={workspaceName} state={state} open={sourceOpen} onOpenChange={setSourceOpen} onConnect={() => setConnectOpen(true)} onOpenWorkbook={setDetailId} />
    <div className="copilot-suggestions" aria-label={c(locale, "allStates")}>{(["fill", "compare", "linkSuggestion", "inspect"] as const).map((key, index) => { const actions: CopilotScenario[] = ["fill", "compare", "link", "structure"]; const action = actions[index] ?? "fill"; return <button type="button" key={key} onClick={() => connected ? runScenario(action) : setConnectOpen(true)}>{c(locale, key)}</button>; })}<button type="button" onClick={() => runScenario("overwrite")}>{c(locale, "overwrite")}</button><button type="button" onClick={() => runScenario("permission")}>{c(locale, "expired")}</button><button type="button" onClick={() => runScenario("conflict")}>{c(locale, "conflict")}</button></div>
    <form className="biz-assistant-composer copilot-composer" onSubmit={send}><button type="button" aria-label={c(locale, "addSource")} onClick={() => setConnectOpen(true)}><Plus size={18} /></button><label className="sr-only" htmlFor="copilot-input">{c(locale, "placeholder")}</label><textarea id="copilot-input" aria-label={c(locale, "businessPrompt")} value={input} onChange={(event) => setInput(event.target.value)} placeholder={c(locale, "placeholder")} rows={1} /><Button type="submit" disabled={!input.trim()} aria-label={c(locale, "send")}><Send size={18} /></Button></form>
    <ConnectSheet open={connectOpen} onOpenChange={setConnectOpen} onConnect={connect} workspaceId={workspaceId} />
    <ResponsiveDialog open={permissionOpen} onOpenChange={setPermissionOpen} title={c(locale, "approval")}><div className="grid gap-3"><p className="text-body-sm">{c(locale, "sharing")}</p><Button onClick={() => { const next = { ...state, connections: state.connections.map((connection) => ({ ...connection, permission: "approval" as const })) }; setState(next); setPermissionOpen(false); completeApply(); }}>{c(locale, "approval")}</Button><Button variant="outline" onClick={() => setPermissionOpen(false)}>{c(locale, "cancel")}</Button></div></ResponsiveDialog>
    {activeDetail && <WorkbookDetailSheet workbook={activeDetail} permission={state.connections.find((item) => item.workbookId === activeDetail.id)?.permission ?? null} status={state.connections.find((item) => item.workbookId === activeDetail.id)?.status ?? "disconnected"} onConnect={() => connect(activeDetail.id, "read")} open setOpen={(value) => { if (!value) setDetailId(null); }} onPreview={() => { setPreview(activeDetail); setDetailId(null); }} onDisconnect={() => { setState({ ...state, connections: state.connections.filter((item) => item.workbookId !== activeDetail.id) }); setDetailId(null); }} />}
    <ResponsiveDialog open={Boolean(preview)} onOpenChange={(value) => { if (!value) setPreview(null); }} title={preview?.name ?? c(locale, "preview")} contentClassName="copilot-preview-dialog">{preview && <><div className="copilot-tabs">{preview.tabs.map((tab) => <span key={tab.id}>{tab.name}</span>)}</div><SheetPreview workbook={preview} range={notice.includes("!") ? notice.split("!")[1] : "C2"} /><p className="text-caption text-muted">{c(locale, "readAt")}</p></>}</ResponsiveDialog>
    <div className="sr-only" aria-live="polite">{dataset.journalsByWorkspace[workspaceId]?.length ?? 0} Â· {workspaceAccounts.length} Â· {state.applied.length}</div>
  </main>;
}

function WorkbookCard({ workbook, state, onOpen }: { workbook: WorkbookFixture; state: CopilotState; onOpen: () => void }) {
  const locale = useLocale();
  const connection = state.connections.find((item) => item.workbookId === workbook.id);
  const links = state.links.filter((item) => item.workbookId === workbook.id);
  return <button type="button" className="copilot-workbook-card" onClick={onOpen}><IconSheet /><span className="min-w-0 flex-1 text-left"><strong className="block truncate">{workbook.name}</strong><small>{workbook.tabs.length} {c(locale, "tabs")} Â· {links.length} {c(locale, "linksCount")}</small></span><span className="grid justify-items-end gap-1"><StatusLabel status={connection?.status ?? "disconnected"} /><small>{c(locale, connection?.permission === "approval" ? "approval" : "readOnly")}</small></span><ChevronRight /></button>;
}

export function WorkbookCenter({ workspaceId, workspaceName }: { workspaceId: string; workspaceName: string }) {
  const locale = useLocale();
  const [state, setState] = useCopilotState();
  const [connectOpen, setConnectOpen] = useState(false);
  const [opened, setOpened] = useState<WorkbookFixture | null>(null);
  const [preview, setPreview] = useState<WorkbookFixture | null>(null);
  const connect = (id: string, permission: Permission) => setState((previous) => ({ ...previous, connections: [...previous.connections.filter((item) => item.workbookId !== id), { workbookId: id, permission, status: "fresh", connectedAt: FIXTURE_TODAY }] }));
  const stateCount = state.connections.filter((item) => ["attention", "stale", "expired", "conflict"].includes(item.status)).length;
  return <main className="copilot-center" data-copilot-mode="mock" data-workbook-mode="mock"><header><div><h1>{c(locale, "workbooks")}</h1><p>{workspaceName}</p></div><Link href={`/biz/${workspaceId}/ai`} className="copilot-text-action"><ArrowLeft size={16} />Flowt AI</Link></header>
    <Card className="copilot-center-summary"><div><strong>{state.connections.length}</strong><span>{c(locale, "workbooksConnected")}</span></div><div><strong>{state.links.length}</strong><span>{c(locale, "linksCount")}</span></div><div><strong>{stateCount}</strong><span>{c(locale, "needsAttention")}</span></div></Card>
    <section><h2>{c(locale, "workbook")}</h2>{workbookFixtures.map((workbook) => <div className="grid gap-1" key={workbook.id}><WorkbookCard workbook={workbook} state={state} onOpen={() => setOpened(workbook)} /><Link className="copilot-text-action pl-3" href={`/biz/${workspaceId}/workbooks/${workbook.id}`}>{c(locale, "openWorkbookPage")}</Link></div>)}</section>
    <section><h2>{c(locale, "dataLinks")}</h2>{state.links.length ? state.links.map((item) => <Link key={item.id} className="copilot-data-link" href={`/biz/${workspaceId}/workbooks/link/${item.id}`}><Link2 /><span>{item.dataset} â†’ {workbookById(item.workbookId)?.name} â€º {item.tabId}!{item.range}</span><StatusLabel status={item.status} /></Link>) : <p className="text-body-sm text-muted">{c(locale, "noActivity")}</p>}</section>
    <section id="activity"><h2>{c(locale, "activity")}</h2>{state.applied.length ? <div className="copilot-activity"><Check />{c(locale, "applied", { count: state.applied.length, workbook: "Anggaran 2026", tab: "Realisasi" })}<span>{c(locale, "activityBy")}</span></div> : <p className="text-body-sm text-muted">{c(locale, "noActivity")}</p>}</section>
    <Button onClick={() => setConnectOpen(true)}><Plus size={17} />{c(locale, "connect")}</Button>
    <ConnectSheet open={connectOpen} onOpenChange={setConnectOpen} onConnect={connect} workspaceId={workspaceId} />
    {opened && <WorkbookDetailSheet workbook={opened} permission={state.connections.find((item) => item.workbookId === opened.id)?.permission ?? null} status={state.connections.find((item) => item.workbookId === opened.id)?.status ?? "disconnected"} onConnect={() => connect(opened.id, "read")} open setOpen={(value) => { if (!value) setOpened(null); }} onPreview={() => { setPreview(opened); setOpened(null); }} onDisconnect={() => { setState((current) => ({ ...current, connections: current.connections.filter((item) => item.workbookId !== opened.id) })); setOpened(null); }} />}
    {preview && <ResponsiveDialog open onOpenChange={(value) => { if (!value) setPreview(null); }} title={preview.name} contentClassName="copilot-preview-dialog"><SheetPreview workbook={preview} /></ResponsiveDialog>}
  </main>;
}

export function WorkbookLinkDetail({ workspaceId, linkId }: { workspaceId: string; linkId: string }) {
  const locale = useLocale();
  const [state, setState] = useCopilotState();
  const link = state.links.find((item) => item.id === linkId);
  const workbook = link && workbookById(link.workbookId);
  if (!link || !workbook) return <main className="grid gap-4" data-copilot-mode="mock" data-workbook-mode="mock"><Card><p>{c(locale, "noActivity")}</p><Link href={`/biz/${workspaceId}/workbooks`}>{c(locale, "workbooks")}</Link></Card></main>;
  return <main className="grid gap-4" data-copilot-mode="mock" data-workbook-mode="mock"><h1 className="text-h2 font-h2">{link.dataset} ? {workbook.name} ? {link.tabId}!{link.range}</h1><LinkChip workbook={workbook.name} status={link.status} /><SheetPreview workbook={workbook} range="B2"/><label className="grid gap-1 text-body-sm">{c(locale, "frequency")}<select value={link.frequency} onChange={(event) => setState((previous) => ({ ...previous, links: previous.links.map((item) => item.id === link.id ? { ...item, frequency: event.target.value as typeof link.frequency } : item) }))}><option value="manual">{c(locale, "manual")}</option><option value="daily">{c(locale, "daily")}</option><option value="transaction">{c(locale, "transaction")}</option></select></label><Button variant="outline" onClick={() => setState((previous) => ({ ...previous, links: previous.links.map((item) => item.id === link.id ? { ...item, status: "fresh" } : item) }))}>{c(locale, "syncNow")}</Button><Button variant="ghost" onClick={() => setState((previous) => ({ ...previous, links: previous.links.filter((item) => item.id !== link.id) }))}>{c(locale, "unlink")}</Button></main>;
}

export function WorkbookDetailPage({ workspaceId, workbookId }: { workspaceId: string; workbookId: string }) {
  const locale = useLocale();
  const [state, setState] = useCopilotState();
  const [preview, setPreview] = useState(false);
  const workbook = workbookById(workbookId);
  const connection = state.connections.find((item) => item.workbookId === workbookId);
  if (!workbook) return <Card><p>{c(locale, "noWorkbook")}</p></Card>;
  const update = (next: CopilotState) => setState(next);
  return <main className="grid gap-4" data-copilot-mode="mock" data-workbook-mode="mock"><header className="flex items-center gap-3"><IconSheet /><div><h1 className="text-h2 font-h2">{workbook.name}</h1><p className="text-body-sm text-muted">{workbook.provider}</p></div></header><Card className="grid gap-3"><LinkChip workbook={workbook.name} status={connection?.status ?? "disconnected"} /><p>{c(locale, "permission")}: {c(locale, connection?.permission === "approval" ? "approval" : "readOnly")}</p><p className="text-body-sm text-muted">{c(locale, "syncTime")}</p><Button variant="outline" onClick={() => update({ ...state, connections: state.connections.map((item) => item.workbookId === workbookId ? { ...item, status: "fresh" } : item) })}>{c(locale, "syncNow")}</Button></Card><section className="grid gap-2"><h2 className="font-title">{c(locale, "tabsRead")}</h2>{workbook.tabs.map((tab) => <label className="copilot-permission" key={tab.id}><input type="checkbox" defaultChecked />{tab.name}</label>)}</section><section className="grid gap-2"><h2 className="font-title">{c(locale, "dataLinks")}</h2>{state.links.filter((item) => item.workbookId === workbookId).map((item) => <Link className="copilot-data-link" key={item.id} href={`/biz/${workspaceId}/workbooks/link/${item.id}`}><Link2 />{item.dataset} â€º {item.tabId}!{item.range}</Link>)}</section><Button variant="outline" onClick={() => setPreview(true)}>{c(locale, "previewWorkbook")}</Button>{connection ? <Button variant="ghost" onClick={() => update({ ...state, connections: state.connections.filter((item) => item.workbookId !== workbookId) })}>{c(locale, "unlinkWorkbook")}</Button> : <Button onClick={() => update({ ...state, connections: [...state.connections, { workbookId, permission: "read", status: "fresh", connectedAt: FIXTURE_TODAY }] })}>{c(locale, "connect")}</Button>}<ResponsiveDialog open={preview} onOpenChange={setPreview} title={workbook.name} contentClassName="copilot-preview-dialog"><div className="copilot-tabs">{workbook.tabs.map((tab) => <span key={tab.id}>{tab.name}</span>)}</div><SheetPreview workbook={workbook} /></ResponsiveDialog></main>;
}

export function CopilotStatesGallery() {
  const locale = useLocale();
  const [state, setState, reset] = useStateStore();
  const [scenario, setScenario] = useState<CopilotScenario>("fill");
  const [overwrite, setOverwrite] = useState(false);
  const changes = changesForScenario(scenario === "overwrite" ? "overwrite" : "fill");
  const connect = (id: string, permission: Permission) => setState({ ...state, connections: [...state.connections, { workbookId: id, permission, status: "fresh", connectedAt: FIXTURE_TODAY }] });
  return <main className="copilot-gallery" data-copilot-mode="mock" data-workbook-mode="mock"><header><h1>{c(locale, "gallery")}</h1><p>{c(locale, "allStates")}</p></header><div className="flex flex-wrap gap-2">{(["fill", "overwrite", "compare", "link", "structure", "permission", "conflict"] as const).map((item) => <Button key={item} variant={scenario === item ? "primary" : "outline"} onClick={() => setScenario(item)}>{c(locale, item === "fill" ? "fill" : item === "overwrite" ? "overwrite" : item === "compare" ? "compare" : item === "link" ? "linkSuggestion" : item === "structure" ? "attention" : item === "permission" ? "expired" : "conflict")}</Button>)}</div>
    <div className="copilot-gallery-grid"><section><h2>{c(locale, "sources")}</h2><SourceTray workspace="Studio Lentera" state={state} onConnect={() => connect("budget-2026", "read")} onOpen={() => undefined} /><div className="grid gap-3">{(["fresh", "syncing", "stale", "attention", "expired", "disconnected", "conflict"] as const).map((status) => <LinkChip key={status} workbook="Anggaran 2026" status={status} />)}</div></section>
      <section><h2>{c(locale, "onboarding")}</h2><Card className="copilot-onboarding"><h3>{c(locale, "onboarding")}</h3><p>{c(locale, "onboardingRead")}</p><Button>{c(locale, "connect")}</Button></Card><h2>{c(locale, "steps")}</h2><AgentSteps open /></section>
      <section><h2>{c(locale, "scope")} Â· {c(locale, "draftState")}</h2><DiffCard changes={changes} allowOverwrite={overwrite} setAllowOverwrite={setOverwrite} applied={false} undone={false} onApply={() => setState((current) => ({ ...current, applied: changes.filter((change) => !change.overwrite || overwrite) }))} onPreview={() => undefined} onCancel={() => undefined} onUndo={reset} /><h2>{c(locale, "appliedState")}</h2><DiffCard changes={changes} allowOverwrite={true} setAllowOverwrite={setOverwrite} applied undone={false} onApply={() => undefined} onPreview={() => undefined} onCancel={() => undefined} onUndo={reset} /><h2>{c(locale, "undoneState")}</h2><DiffCard changes={changes} allowOverwrite={false} setAllowOverwrite={setOverwrite} applied={false} undone onApply={() => undefined} onPreview={() => undefined} onCancel={() => undefined} onUndo={reset} /><h2>{c(locale, "mapping")}</h2><MappingCard onSave={() => undefined} /><p>{c(locale, "cancelledState")} Â· {c(locale, "failedState")}</p></section>
      <section><h2>{c(locale, "compare")}</h2><TableAnswer onSource={() => undefined} actualRevenue={29760000} /><h2>{c(locale, "linkSuggestion")}</h2><LinkCard active={false} onActivate={() => undefined} onCancel={() => undefined} /></section>
      <section><h2>{c(locale, "attention")}</h2>{(["structure", "permission", "conflict"] as const).map((item) => <AttentionCard key={item} scenario={item} onAction={() => undefined} />)}<h2>{c(locale, "previewWorkbook")}</h2><SheetPreview workbook={workbookFixtures[0]!} compact range="C2" /><h2>{c(locale, "denseState")}</h2><p className="text-caption text-muted">{c(locale, "denseFixture", { cells: 200, tabs: 40 })} Â· {denseWorkbookFixture.name}</p><SheetPreview workbook={denseWorkbookFixture} /></section>
      <section><h2>{c(locale, "emptyState")} Â· {c(locale, "loadingState")} Â· {c(locale, "failedState")}</h2><Card><p>{c(locale, "noWorkbook")}</p></Card><div className="copilot-state-skeleton" aria-label={c(locale, "loadingState")} /><p role="alert">{c(locale, "error")}</p></section>
    </div><Button variant="outline" onClick={reset}>{c(locale, "reset")}</Button>
  </main>;
}


