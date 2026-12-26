"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  FileText,
  Building2,
  Lock,
  ArrowRight,
  Filter,
  Sparkles,
} from "lucide-react";
import { getCampaigns } from "@/app/actions/campaigns";
import { SeedCampaign, SeedMilestone } from "@/data/seed-data";
import { formatWeiToEth, formatDate } from "@/lib/money";
import { useWeb3 } from "@/context/Web3Context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function VerifierHubPage() {
  const { role, verifyMilestone, accountName } = useWeb3();
  const [campaigns, setCampaigns] = useState<SeedCampaign[]>([]);
  const [filter, setFilter] = useState<"PENDING_AUDIT" | "ALL">("PENDING_AUDIT");

  // Verify Modal State
  const [selectedAudit, setSelectedAudit] = useState<{
    campaign: SeedCampaign;
    milestone: SeedMilestone;
  } | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [auditNotes, setAuditNotes] = useState(
    "Inspected field logs and supplier invoices. Water/electrical deliverables meet safety standards."
  );
  const [isVerifying, setIsVerifying] = useState(false);

  const loadData = async () => {
    const data = await getCampaigns();
    setCampaigns(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExecuteVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAudit || !auditNotes) return;

    setIsVerifying(true);
    try {
      const res = await verifyMilestone(
        selectedAudit.campaign.slug,
        selectedAudit.milestone.id,
        decision,
        auditNotes
      );

      if (res.success) {
        setSelectedAudit(null);
        await loadData();
      }
    } finally {
      setIsVerifying(false);
    }
  };

  // Extract all submitted claims
  const allSubmissions: { campaign: SeedCampaign; milestone: SeedMilestone }[] = [];
  campaigns.forEach((c) => {
    c.milestones.forEach((m) => {
      if (filter === "PENDING_AUDIT" && m.status === "SUBMITTED") {
        allSubmissions.push({ campaign: c, milestone: m });
      } else if (filter === "ALL") {
        allSubmissions.push({ campaign: c, milestone: m });
      }
    });
  });

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="purple">Independent Auditor Hub</Badge>
            <span className="text-xs text-slate-500 font-mono">Role: {accountName}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Milestone Verification & Audit Queue
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review submitted evidence from NGOs, inspect completion deliverables, and submit cryptographic on-chain approvals to unlock escrow funds.
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter("PENDING_AUDIT")}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === "PENDING_AUDIT"
                ? "bg-purple-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Pending Review ({campaigns.flatMap((c) => c.milestones.filter((m) => m.status === "SUBMITTED")).length})
          </button>
          <button
            onClick={() => setFilter("ALL")}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === "ALL"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Milestones
          </button>
        </div>
      </div>

      {/* Review Cards */}
      {allSubmissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          <CheckCircle2 className="h-10 w-10 mx-auto text-emerald-500 mb-3" />
          <h3 className="font-bold text-base text-slate-900">Audit Queue is Clear</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            All submitted milestone claims have been audited and stamped on-chain. When NGOs submit new completion evidence, they will appear here for review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {allSubmissions.map(({ campaign, milestone }) => {
            const targetEth = formatWeiToEth(milestone.targetAmountWei);
            const isPendingAudit = milestone.status === "SUBMITTED";

            return (
              <Card
                key={milestone.id}
                className={`border transition-all ${
                  isPendingAudit
                    ? "border-purple-300 bg-purple-50/20 shadow-md ring-1 ring-purple-200"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {campaign.category.replace("_", " ")}
                        </Badge>
                        <span className="text-xs font-semibold text-slate-500">{campaign.title}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{milestone.title}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-xs text-slate-400">Tranche Value</div>
                        <div className="font-mono font-bold text-slate-900">{targetEth} ETH</div>
                      </div>
                      <Badge
                        variant={
                          milestone.status === "SUBMITTED"
                            ? "warning"
                            : milestone.status === "APPROVED"
                            ? "info"
                            : milestone.status === "RELEASED"
                            ? "success"
                            : "outline"
                        }
                      >
                        {milestone.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Side-by-side comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Left: Expected Deliverables */}
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-slate-700">
                        <FileText className="h-3.5 w-3.5 text-blue-600" />
                        <span>Contract Deliverables Baseline:</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{milestone.deliverablesSummary}</p>
                      <div className="text-[11px] text-slate-400 pt-1">
                        Deadline: {formatDate(milestone.deadline)}
                      </div>
                    </div>

                    {/* Right: Submitted Evidence */}
                    <div className="p-3.5 rounded-lg bg-white border border-purple-200 space-y-1.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-purple-900">
                          <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                          <span>Submitted Proof from NGO:</span>
                        </div>
                        {milestone.evidenceDocUrl && (
                          <a
                            href={milestone.evidenceDocUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 font-semibold underline"
                          >
                            <span>Inspect File</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        {milestone.evidenceDescription || "No evidence description submitted yet."}
                      </p>
                      {milestone.evidenceIpfsHash && (
                        <div className="font-mono text-[10px] text-slate-400 pt-1">
                          Hash: {milestone.evidenceIpfsHash.slice(0, 24)}...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-slate-500 font-mono">
                      Authorized Auditor Wallet: {campaign.verifierWallet.slice(0, 8)}...
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/campaigns/${campaign.slug}`}>
                        <Button size="sm" variant="outline" className="text-xs h-8">
                          View Campaign Hub
                        </Button>
                      </Link>

                      {isPendingAudit && (
                        <Button
                          size="sm"
                          onClick={() => setSelectedAudit({ campaign, milestone })}
                          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs h-8 gap-1.5 shadow-sm"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Audit & Sign Decision</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Audit Decision Modal */}
      {selectedAudit && (
        <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-purple-600" />
                <span>Auditor Verification: {selectedAudit.milestone.title}</span>
              </DialogTitle>
              <DialogDescription>
                Campaign: <strong>{selectedAudit.campaign.title}</strong> ({formatWeiToEth(selectedAudit.milestone.targetAmountWei)} ETH Tranche)
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleExecuteVerification} className="space-y-4 py-2">
              {/* Decision Radio */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Audit Determination</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDecision("APPROVED")}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                      decision === "APPROVED"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Approve Milestone</div>
                      <div className="text-[10px] text-slate-500">Unlocks tranche for release</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDecision("REJECTED")}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                      decision === "REJECTED"
                        ? "border-red-600 bg-red-50 text-red-900 ring-1 ring-red-600"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Reject Evidence</div>
                      <div className="text-[10px] text-slate-500">Requires NGO resubmission</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Audit Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Public Audit Report & Comments</label>
                <textarea
                  required
                  rows={3}
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
                <span className="font-semibold text-slate-900">On-Chain Verifier Role:</span>
                <p className="text-[11px] text-slate-500">
                  Your decision will be stamped onto the `FundTraceEscrow` smart contract with your verifier wallet address.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setSelectedAudit(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isVerifying}
                  className={`${
                    decision === "APPROVED" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
                  } text-white font-semibold text-xs`}
                >
                  {isVerifying ? "Signing on-chain..." : `Sign ${decision === "APPROVED" ? "Approval" : "Rejection"}`}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
