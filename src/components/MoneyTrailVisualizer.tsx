"use client";

import React from "react";
import { ArrowRight, Lock, ShieldCheck, CheckCircle2, DollarSign, Wallet, FileText, Building2 } from "lucide-react";
import { formatWeiToEth } from "@/lib/money";
import { SeedCampaign } from "@/data/seed-data";
import { Badge } from "@/components/ui/badge";

interface MoneyTrailProps {
  campaign: SeedCampaign;
}

export function MoneyTrailVisualizer({ campaign }: MoneyTrailProps) {
  const raisedEth = formatWeiToEth(campaign.raisedAmountWei);
  const releasedEth = formatWeiToEth(campaign.releasedAmountWei);
  const spentEth = formatWeiToEth(campaign.spentAmountWei);
  
  const raisedWei = BigInt(campaign.raisedAmountWei);
  const releasedWei = BigInt(campaign.releasedAmountWei);
  const escrowLockedWei = raisedWei > releasedWei ? raisedWei - releasedWei : 0n;
  const escrowLockedEth = formatWeiToEth(escrowLockedWei);

  // Milestone counts
  const totalMilestones = campaign.milestones.length;
  const releasedMilestones = campaign.milestones.filter((m) => m.status === "RELEASED").length;
  const approvedMilestones = campaign.milestones.filter((m) => m.status === "APPROVED").length;
  const submittedMilestones = campaign.milestones.filter((m) => m.status === "SUBMITTED").length;

  // Expenses count
  const allExpenses = campaign.milestones.flatMap((m) => m.expenses);
  const totalExpenseItems = allExpenses.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
              $
            </span>
            <span>Interactive Money Trail Flow</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Follow pooled donor funds from smart contract escrow through verified milestone releases to vendor expenses.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Verifiable On-Chain Pipeline</span>
        </div>
      </div>

      {/* Visual Pipeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
        {/* Node 1: Donors & Pooled Escrow */}
        <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-blue-100 text-blue-700">
                <Wallet className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">1. Total Donated</span>
            </div>
            <Badge variant="info">{campaign.donations.length} Donors</Badge>
          </div>

          <div>
            <div className="text-2xl font-extrabold text-slate-900">{raisedEth} <span className="text-sm font-normal text-slate-500">ETH</span></div>
            <div className="text-[11px] text-slate-500 mt-0.5">Pooled across all public contributors</div>
          </div>

          <div className="pt-2 border-t border-blue-100 text-[11px] text-blue-800 font-medium">
            100% deposited into contract
          </div>
        </div>

        {/* Node 2: Locked in Escrow */}
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-amber-100 text-amber-700">
                <Lock className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">2. In Escrow Vault</span>
            </div>
            <Badge variant="warning">Locked</Badge>
          </div>

          <div>
            <div className="text-2xl font-extrabold text-amber-900">{escrowLockedEth} <span className="text-sm font-normal text-slate-500">ETH</span></div>
            <div className="text-[11px] text-slate-500 mt-0.5">Awaiting milestone criteria & audits</div>
          </div>

          <div className="pt-2 border-t border-amber-100 text-[11px] text-amber-800 font-medium">
            NGO cannot withdraw lump sums
          </div>
        </div>

        {/* Node 3: Released Tranches */}
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">3. Released Tranches</span>
            </div>
            <Badge variant="success">{releasedMilestones}/{totalMilestones} Milestones</Badge>
          </div>

          <div>
            <div className="text-2xl font-extrabold text-emerald-900">{releasedEth} <span className="text-sm font-normal text-slate-500">ETH</span></div>
            <div className="text-[11px] text-slate-500 mt-0.5">Approved by {campaign.verifierName.split(" ")[0]}</div>
          </div>

          <div className="pt-2 border-t border-emerald-100 text-[11px] text-emerald-800 font-medium">
            Transferred to NGO operational wallet
          </div>
        </div>

        {/* Node 4: Documented Spending */}
        <div className="rounded-lg border border-purple-200 bg-purple-50/50 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-purple-100 text-purple-700">
                <FileText className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">4. Verified Spent</span>
            </div>
            <Badge variant="purple">{totalExpenseItems} Line Items</Badge>
          </div>

          <div>
            <div className="text-2xl font-extrabold text-purple-900">{spentEth} <span className="text-sm font-normal text-slate-500">ETH</span></div>
            <div className="text-[11px] text-slate-500 mt-0.5">Documented vendor payments & invoices</div>
          </div>

          <div className="pt-2 border-t border-purple-100 text-[11px] text-purple-800 font-medium">
            Accounted with receipt hashes
          </div>
        </div>
      </div>

      {/* Visual Flow Arrows & Accounting Callout */}
      <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <span className="text-emerald-700">Accounting Model:</span>
          <span>Proportional allocation of pooled escrow tranches against verified deliverables.</span>
        </div>
        <div className="font-mono text-[11px] text-slate-500">
          Smart Contract: {campaign.contractAddress.slice(0, 10)}...{campaign.contractAddress.slice(-6)}
        </div>
      </div>
    </div>
  );
}
