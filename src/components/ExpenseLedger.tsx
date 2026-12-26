"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  ExternalLink,
  Receipt,
  Building2,
  Calendar,
  Layers,
  Filter,
} from "lucide-react";
import { SeedCampaign, SeedExpense } from "@/data/seed-data";
import { formatWeiToEth, formatDate } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useWeb3 } from "@/context/Web3Context";

interface ExpenseLedgerProps {
  campaign: SeedCampaign;
}

export function ExpenseLedger({ campaign }: ExpenseLedgerProps) {
  const { role, recordExpense } = useWeb3();
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [selectedReceipt, setSelectedReceipt] = useState<SeedExpense | null>(null);

  // Log Expense Modal State
  const [isLogExpenseOpen, setIsLogExpenseOpen] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    campaign.milestones.find((m) => m.status === "RELEASED")?.id || campaign.milestones[0]?.id || ""
  );
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseDesc, setExpenseDesc] = useState("");
  const [expenseCategory, setExpenseCategory] = useState<SeedExpense["category"]>("SUPPLIES_MATERIALS");
  const [expenseAmountEth, setExpenseAmountEth] = useState("0.5");
  const [vendorName, setVendorName] = useState("");
  const [vendorContact, setVendorContact] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [isLogging, setIsLogging] = useState(false);

  const allExpenses: (SeedExpense & { milestoneTitle: string; milestoneIndex: number })[] = [];
  campaign.milestones.forEach((m) => {
    m.expenses.forEach((e) => {
      allExpenses.push({
        ...e,
        milestoneTitle: m.title,
        milestoneIndex: m.onChainIndex,
      });
    });
  });

  const filteredExpenses =
    categoryFilter === "ALL"
      ? allExpenses
      : allExpenses.filter((e) => e.category === categoryFilter);

  const releasedMilestones = campaign.milestones.filter((m) => m.status === "RELEASED");

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMilestoneId || !expenseTitle || !expenseAmountEth || !vendorName) return;

    setIsLogging(true);
    try {
      const res = await recordExpense(campaign.slug, selectedMilestoneId, {
        title: expenseTitle,
        description: expenseDesc,
        category: expenseCategory,
        amountEth: expenseAmountEth,
        vendorName,
        vendorContact,
        invoiceNumber,
        receiptUrl: receiptUrl || "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80",
      });

      if (res.success) {
        setIsLogExpenseOpen(false);
        setExpenseTitle("");
        setExpenseDesc("");
        setVendorName("");
        setInvoiceNumber("");
        setReceiptUrl("");
      }
    } finally {
      setIsLogging(false);
    }
  };

  const getCategoryBadgeVariant = (category: SeedExpense["category"]) => {
    switch (category) {
      case "MEDICAL":
        return "destructive";
      case "LOGISTICS_TRANSPORT":
        return "info";
      case "SUPPLIES_MATERIALS":
        return "success";
      case "EQUIPMENT":
        return "purple";
      case "LABOR_CONTRACTORS":
        return "warning";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls: Category Filter & Log Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Filter:
          </span>
          {["ALL", "SUPPLIES_MATERIALS", "LOGISTICS_TRANSPORT", "MEDICAL", "EQUIPMENT", "LABOR_CONTRACTORS"].map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                  categoryFilter === cat
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat === "ALL" ? "All Categories" : cat.replace("_", " ")}
              </button>
            )
          )}
        </div>

        {role === "NGO_ADMIN" && (
          <Button
            size="sm"
            onClick={() => setIsLogExpenseOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1.5 h-8"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Record Vendor Expense</span>
          </Button>
        )}
      </div>

      {/* Expenses Table */}
      {filteredExpenses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 text-xs">
          <Receipt className="h-8 w-8 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-slate-700">No expenses recorded for this filter yet.</p>
          <p className="text-slate-400 mt-0.5">
            Expenses are logged by the NGO against verified released milestone tranches.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50 text-xs">
              <TableRow>
                <TableHead className="font-bold text-slate-700">Expense Item</TableHead>
                <TableHead className="font-bold text-slate-700">Category</TableHead>
                <TableHead className="font-bold text-slate-700">Vendor / Recipient</TableHead>
                <TableHead className="font-bold text-slate-700">Milestone Tranche</TableHead>
                <TableHead className="font-bold text-slate-700 text-right">Amount (ETH)</TableHead>
                <TableHead className="font-bold text-slate-700 text-center">Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              {filteredExpenses.map((exp) => (
                <TableRow key={exp.id} className="hover:bg-slate-50/80">
                  <TableCell className="font-semibold text-slate-900 max-w-[220px]">
                    <div>{exp.title}</div>
                    <div className="text-[11px] font-normal text-slate-500 truncate">{exp.description}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getCategoryBadgeVariant(exp.category)}>
                      {exp.category.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-700">
                    <div className="font-medium">{exp.vendorName}</div>
                    {exp.invoiceNumber && (
                      <div className="text-[10px] font-mono text-slate-400">Inv: {exp.invoiceNumber}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    <div className="font-medium truncate max-w-[150px]">{exp.milestoneTitle}</div>
                    <div className="text-[10px] text-slate-400">{formatDate(exp.spentAt)}</div>
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-slate-900">
                    {formatWeiToEth(exp.amountWei)} ETH
                  </TableCell>
                  <TableCell className="text-center">
                    {exp.receiptUrl ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-emerald-700 hover:text-emerald-800 gap-1 px-2"
                        onClick={() => setSelectedReceipt(exp)}
                      >
                        <FileText className="h-3 w-3" />
                        <span>View</span>
                      </Button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono">None</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* View Receipt Image Modal */}
      {selectedReceipt && (
        <Dialog open={!!selectedReceipt} onOpenChange={() => setSelectedReceipt(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Receipt className="h-5 w-5 text-emerald-600" />
                <span>Vendor Invoice Receipt: {selectedReceipt.title}</span>
              </DialogTitle>
              <DialogDescription>
                Vendor: <strong>{selectedReceipt.vendorName}</strong> | Amount: <strong>{formatWeiToEth(selectedReceipt.amountWei)} ETH</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              {selectedReceipt.receiptUrl && (
                <div className="rounded-lg overflow-hidden border border-slate-200 max-h-[300px] flex items-center justify-center bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedReceipt.receiptUrl}
                    alt={selectedReceipt.title}
                    className="max-h-[300px] w-full object-cover"
                  />
                </div>
              )}

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Invoice Number:</span>
                  <span className="font-mono font-semibold">{selectedReceipt.invoiceNumber || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date Paid:</span>
                  <span>{formatDate(selectedReceipt.spentAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Recorded By Wallet:</span>
                  <span className="font-mono text-[11px] text-slate-600">{selectedReceipt.recordedByWallet}</span>
                </div>
                {selectedReceipt.receiptIpfsHash && (
                  <div className="flex justify-between border-t border-slate-200 pt-1">
                    <span className="text-slate-500">IPFS Hash:</span>
                    <span className="font-mono text-[10px] text-slate-500">{selectedReceipt.receiptIpfsHash}</span>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Record Expense Modal (for NGO Admin) */}
      {isLogExpenseOpen && (
        <Dialog open={isLogExpenseOpen} onOpenChange={setIsLogExpenseOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Record Vendor Expense</DialogTitle>
              <DialogDescription>
                Log a direct expense line-item against released milestone tranches with invoice documentation.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleRecordExpense} className="space-y-3 py-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Milestone Tranche</label>
                <select
                  value={selectedMilestoneId}
                  onChange={(e) => setSelectedMilestoneId(e.target.value)}
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {campaign.milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({formatWeiToEth(m.targetAmountWei)} ETH - {m.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Expense Title / Item</label>
                <Input
                  required
                  type="text"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  placeholder="e.g. 500 Vials Polyvalent Anti-Venom"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="SUPPLIES_MATERIALS">Supplies & Materials</option>
                    <option value="LOGISTICS_TRANSPORT">Logistics & Transport</option>
                    <option value="MEDICAL">Medical Supplies</option>
                    <option value="EQUIPMENT">Equipment & Hardware</option>
                    <option value="LABOR_CONTRACTORS">Labor & Contractors</option>
                    <option value="ADMINISTRATIVE">Administrative</option>
                    <option value="FOOD_WATER">Food & Water</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Amount (ETH)</label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    min="0.001"
                    value={expenseAmountEth}
                    onChange={(e) => setExpenseAmountEth(e.target.value)}
                    className="text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Vendor / Payee</label>
                  <Input
                    required
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    placeholder="e.g. Apex Surgical Ltd"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Invoice Number</label>
                  <Input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="INV-2026-001"
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Receipt / Invoice Document URL</label>
                <Input
                  type="url"
                  value={receiptUrl}
                  onChange={(e) => setReceiptUrl(e.target.value)}
                  placeholder="https://..."
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsLogExpenseOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLogging} className="bg-slate-900 text-white">
                  {isLogging ? "Logging on ledger..." : "Record Expense"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
