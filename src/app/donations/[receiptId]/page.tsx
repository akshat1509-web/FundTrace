import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Printer,
  Share2,
  Wallet,
  Coins,
  Building2,
  FileText,
} from "lucide-react";
import { getDonorReceiptAction } from "@/app/actions/campaigns";
import { formatWeiToEth, formatDate, formatDateTime } from "@/lib/money";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { truncateAddress } from "@/lib/utils";

interface PageProps {
  params: {
    receiptId: string;
  };
}

export default async function DonorReceiptPage({ params }: PageProps) {
  const data = await getDonorReceiptAction(params.receiptId);

  if (!data) {
    notFound();
  }

  const { donation, campaign, allocation } = data;
  const donAmountEth = formatWeiToEth(donation.amountWei);
  const campRaisedEth = formatWeiToEth(campaign.raisedAmountWei);
  const donorInEscrowEth = formatWeiToEth(allocation.donorInEscrowWei);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-4xl space-y-8">
      {/* Back to Campaign link */}
      <div className="flex items-center justify-between text-xs">
        <Link
          href={`/campaigns/${campaign.slug}`}
          className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
        >
          <span>← Back to Campaign Transparency Hub</span>
        </Link>
        <span className="text-slate-400 font-mono">Receipt: {donation.receiptNumber}</span>
      </div>

      {/* Official Verifiable Certificate Layout */}
      <div className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg overflow-hidden p-6 sm:p-10 space-y-8">
        {/* Certificate Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                FundTrace Protocol
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                Verifiable Donation Certificate
              </h1>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs text-slate-400">Certificate Reference</div>
            <div className="font-mono font-bold text-sm text-emerald-700">{donation.receiptNumber}</div>
            <div className="text-[11px] text-slate-500">{formatDateTime(donation.timestamp)}</div>
          </div>
        </div>

        {/* Contribution Summary Block */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl bg-slate-50 p-5 border border-slate-200">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Donor</span>
            <div className="font-bold text-base text-slate-900 mt-0.5">
              {donation.isAnonymous ? "Anonymous Philanthropist" : donation.donorName || "Verified Supporter"}
            </div>
            <div className="font-mono text-xs text-slate-500">{truncateAddress(donation.donorWallet, 6)}</div>
          </div>

          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Contribution</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {donAmountEth} <span className="text-sm font-normal text-slate-500">{donation.currencySymbol}</span>
            </div>
            <div className="text-xs text-emerald-700 font-medium">
              Representing {allocation.donorSharePercentage.toFixed(2)}% of total campaign funds
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Campaign Escrow</span>
            <div className="font-semibold text-sm text-slate-900 mt-0.5 truncate">{campaign.title}</div>
            <div className="text-xs text-slate-500">{campaign.organizationName}</div>
          </div>
        </div>

        {/* Proportional Allocation Explainer */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Coins className="h-4 w-4 text-emerald-600" />
                <span>Your Proportional Escrow & Milestone Allocation</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Because campaign donations are pooled in smart contract escrow, your contribution is tracked mathematically across released milestone tranches and remaining escrow balance.
              </p>
            </div>
          </div>

          {/* Table of Allocations */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-slate-50 text-xs">
                <TableRow>
                  <TableHead className="font-bold">Stage / Milestone</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="font-bold text-right">Campaign Tranche</TableHead>
                  <TableHead className="font-bold text-right text-emerald-700">Your Allocation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs">
                {/* 1. Remaining in Escrow */}
                <TableRow className="bg-amber-50/40">
                  <TableCell className="font-semibold text-slate-900 flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    <div>
                      <div>Currently Locked in Escrow Vault</div>
                      <div className="text-[11px] font-normal text-slate-500">Awaiting auditor verification of future milestones</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="warning">Locked in Escrow</Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-slate-600">
                    {formatWeiToEth(allocation.campaignEscrowBalanceWei)} ETH
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-amber-900">
                    {donorInEscrowEth} ETH
                  </TableCell>
                </TableRow>

                {/* 2. Individual Milestones */}
                {allocation.milestoneAllocations.map((m, idx) => {
                  const mTargetEth = formatWeiToEth(m.targetAmountWei);
                  const mAllocatedEth = formatWeiToEth(m.donorAllocatedWei);

                  return (
                    <TableRow key={m.milestoneId} className="hover:bg-slate-50">
                      <TableCell className="font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="h-5 w-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <div>{m.milestoneTitle}</div>
                            <div className="text-[10px] font-normal text-slate-500">
                              {m.isReleased ? "Funds released to NGO and spent on verified line items" : "Milestone in progress"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {m.isReleased ? (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Released & Spent</span>
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-500">
                            Pending Release
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono text-slate-600">
                        {mTargetEth} ETH
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-emerald-800">
                        {m.isReleased ? `${mAllocatedEth} ETH` : "0.00 ETH"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Cryptographic Transaction Stamp */}
        <div className="rounded-xl bg-slate-900 text-white p-5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">On-Chain Transaction Reference:</span>
            <span className="text-emerald-400 font-mono text-[11px]">Status: Confirmed</span>
          </div>
          <div className="font-mono text-[11px] text-slate-300 break-all bg-slate-950 p-2.5 rounded border border-slate-800">
            {donation.txHash}
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 pt-1">
            <span>Escrow Smart Contract: {campaign.contractAddress}</span>
            <span>Audited by: {campaign.verifierName}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <Link href={`/campaigns/${campaign.slug}`}>
            <Button variant="outline" className="gap-1.5 text-xs font-semibold">
              <span>View Full Campaign Transparency Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.print();
                }
              }}
            >
              <Printer className="h-3.5 w-3.5 mr-1.5" />
              <span>Print Receipt</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
