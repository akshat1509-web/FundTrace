"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Upload,
  Coins,
} from "lucide-react";
import { SeedCampaign, SeedMilestone } from "@/data/seed-data";
import { formatWeiToEth, formatDate } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWeb3 } from "@/context/Web3Context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface MilestoneTimelineProps {
  campaign: SeedCampaign;
}

export function MilestoneTimeline({ campaign }: MilestoneTimelineProps) {
  const { role, releaseFunds, submitEvidence } = useWeb3();
  const [selectedEvidenceMilestone, setSelectedEvidenceMilestone] = useState<SeedMilestone | null>(null);

  // Submit Evidence Modal state (for NGO)
  const [submitMilestoneModal, setSubmitMilestoneModal] = useState<SeedMilestone | null>(null);
  const [evidenceDesc, setEvidenceDesc] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReleasing, setIsReleasing] = useState<string | null>(null);

  const handleRelease = async (milestone: SeedMilestone) => {
    setIsReleasing(milestone.id);
    try {
      await releaseFunds(campaign.slug, milestone.id);
    } finally {
      setIsReleasing(null);
    }
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitMilestoneModal || !evidenceDesc || !evidenceUrl) return;

    setIsSubmitting(true);
    try {
      const res = await submitEvidence(
        campaign.slug,
        submitMilestoneModal.id,
        evidenceDesc,
        evidenceUrl
      );
      if (res.success) {
        setSubmitMilestoneModal(null);
        setEvidenceDesc("");
        setEvidenceUrl("");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {campaign.milestones.map((m, index) => {
        const targetEth = formatWeiToEth(m.targetAmountWei);
        const releasedEth = formatWeiToEth(m.releasedAmountWei);
        const percent = (m.percentageBasisPts / 100).toFixed(0);

        return (
          <div
            key={m.id}
            className={`rounded-xl border p-5 transition-all ${
              m.status === "RELEASED"
                ? "border-emerald-200 bg-emerald-50/20 shadow-sm"
                : m.status === "APPROVED"
                ? "border-blue-200 bg-blue-50/20 shadow-sm"
                : m.status === "SUBMITTED"
                ? "border-amber-200 bg-amber-50/20 shadow-sm"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* Header / Title Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    m.status === "RELEASED"
                      ? "bg-emerald-600 text-white"
                      : m.status === "APPROVED"
                      ? "bg-blue-600 text-white"
                      : m.status === "SUBMITTED"
                      ? "bg-amber-500 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-bold text-base text-slate-900">{m.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span>Tranche Allocation: <strong>{targetEth} ETH ({percent}%)</strong></span>
                    <span>•</span>
                    <span>Target Date: {formatDate(m.deadline)}</span>
                  </div>
                </div>
              </div>

              <div>
                {m.status === "RELEASED" && (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Funds Released ({releasedEth} ETH)</span>
                  </Badge>
                )}
                {m.status === "APPROVED" && (
                  <Badge variant="info" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Audit Approved • Releasable</span>
                  </Badge>
                )}
                {m.status === "SUBMITTED" && (
                  <Badge variant="warning" className="gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Under Auditor Review</span>
                  </Badge>
                )}
                {m.status === "IN_PROGRESS" && (
                  <Badge variant="secondary" className="gap-1">
                    <Clock className="h-3 w-3" />
                    <span>In Progress</span>
                  </Badge>
                )}
                {m.status === "PENDING" && (
                  <Badge variant="outline" className="gap-1 text-slate-500">
                    <Lock className="h-3 w-3" />
                    <span>Locked in Escrow</span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Deliverables Description */}
            <div className="py-3 text-xs sm:text-sm text-slate-600 space-y-2">
              <p>{m.description}</p>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                <span className="font-semibold text-slate-800">Required Deliverables: </span>
                <span className="text-slate-600">{m.deliverablesSummary}</span>
              </div>
            </div>

            {/* Evidence & Verification Logs Section */}
            {(m.evidenceDescription || m.verificationLogs.length > 0) && (
              <div className="mt-2 pt-3 border-t border-slate-100 space-y-2.5">
                {m.evidenceDescription && (
                  <div className="flex items-start justify-between gap-4 p-3 rounded-lg bg-slate-100/70 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <FileText className="h-3.5 w-3.5 text-blue-600" />
                        <span>Submitted Milestone Evidence:</span>
                      </div>
                      <p className="text-slate-600">{m.evidenceDescription}</p>
                      {m.evidenceIpfsHash && (
                        <div className="font-mono text-[10px] text-slate-400">
                          IPFS Integrity Hash: {m.evidenceIpfsHash}
                        </div>
                      )}
                    </div>

                    {m.evidenceDocUrl && (
                      <a
                        href={m.evidenceDocUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline shrink-0"
                      >
                        <span>Inspect Proof</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {/* Auditor Verification Stamp */}
                {m.verificationLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">Auditor Verification Stamp:</span>
                        <span className="font-mono text-[11px] text-emerald-800">
                          ({log.verifierWallet.slice(0, 6)}...{log.verifierWallet.slice(-4)})
                        </span>
                        <span className="text-[10px] text-emerald-700">{formatDate(log.createdAt)}</span>
                      </div>
                      <p className="text-emerald-800">{log.comments}</p>
                      {log.txHash && (
                        <div className="font-mono text-[10px] text-emerald-600">
                          On-Chain Stamp: {log.txHash}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Action Bar for Release or NGO Submission */}
            <div className="mt-3 pt-2 flex items-center justify-between">
              <div className="text-xs text-slate-500 font-mono">
                {m.releaseTxHash ? (
                  <span className="text-emerald-700 font-semibold">
                    Release Tx: {m.releaseTxHash.slice(0, 16)}...
                  </span>
                ) : (
                  <span>Escrow Tranche: {targetEth} ETH</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* NGO Action: Submit Evidence if Pending/Rejected */}
                {(m.status === "PENDING" || m.status === "IN_PROGRESS" || m.status === "REJECTED") && role === "NGO_ADMIN" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs border-emerald-600 text-emerald-700 hover:bg-emerald-50 gap-1.5"
                    onClick={() => setSubmitMilestoneModal(m)}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Submit Evidence</span>
                  </Button>
                )}

                {/* Release Trigger: If Approved & Not Released */}
                {m.status === "APPROVED" && (
                  <Button
                    size="sm"
                    disabled={isReleasing === m.id}
                    onClick={() => handleRelease(m)}
                    className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    <span>{isReleasing === m.id ? "Releasing on-chain..." : `Release Tranche (${targetEth} ETH)`}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Submit Evidence Modal (NGO) */}
      {submitMilestoneModal && (
        <Dialog open={!!submitMilestoneModal} onOpenChange={() => setSubmitMilestoneModal(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Submit Milestone Completion Evidence</DialogTitle>
              <DialogDescription>
                Provide proof of completed deliverables for <strong>{submitMilestoneModal.title}</strong>. Independent auditors will review this on-chain.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmitEvidence} className="space-y-4 py-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Completion Summary & Metrics</label>
                <textarea
                  required
                  rows={3}
                  value={evidenceDesc}
                  onChange={(e) => setEvidenceDesc(e.target.value)}
                  placeholder="Describe the work completed, inspection dates, and contractor sign-offs..."
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Proof Document / Image / IPFS URL</label>
                <Input
                  required
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://ipfs.io/ipfs/... or https://..."
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitMilestoneModal(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  {isSubmitting ? "Submitting..." : "Submit for Auditor Review"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
