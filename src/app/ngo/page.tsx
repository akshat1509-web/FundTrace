import React from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Lock,
  Receipt,
  FileText,
} from "lucide-react";
import { getCampaigns } from "@/app/actions/campaigns";
import { formatWeiToEth } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function NGOPortalPage() {
  const campaigns = await getCampaigns();

  // Aggregate stats across all campaigns
  let totalRaisedWei = 0n;
  let totalReleasedWei = 0n;
  let totalSpentWei = 0n;
  let totalPendingMilestones = 0;

  campaigns.forEach((c) => {
    totalRaisedWei += BigInt(c.raisedAmountWei);
    totalReleasedWei += BigInt(c.releasedAmountWei);
    totalSpentWei += BigInt(c.spentAmountWei);
    totalPendingMilestones += c.milestones.filter((m) => m.status === "PENDING" || m.status === "IN_PROGRESS").length;
  });

  const totalEscrowLockedWei = totalRaisedWei > totalReleasedWei ? totalRaisedWei - totalReleasedWei : 0n;

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="success">NGO Administrator Portal</Badge>
            <span className="text-xs text-slate-500 font-mono">Organization Verified</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Campaign Management & Escrow</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your campaigns, submit milestone completion proof for auditor verification, and log vendor expenses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/ngo/campaigns/new">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold h-9 gap-1.5 shadow-sm">
              <Plus className="h-4 w-4" />
              <span>Create New Campaign</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Financial Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-slate-500">Total Funds Raised</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-extrabold text-slate-900">{formatWeiToEth(totalRaisedWei)} ETH</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Across {campaigns.length} active campaigns</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              <span>In Escrow Vault</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-extrabold text-amber-900">{formatWeiToEth(totalEscrowLockedWei)} ETH</div>
            <div className="text-[11px] text-amber-800 mt-0.5">Pending milestone deliverables</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Released Tranches</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-extrabold text-emerald-900">{formatWeiToEth(totalReleasedWei)} ETH</div>
            <div className="text-[11px] text-emerald-700 mt-0.5">Available in operational wallet</div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Receipt className="h-3.5 w-3.5 text-purple-600" />
              <span>Documented Spend</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-extrabold text-purple-900">{formatWeiToEth(totalSpentWei)} ETH</div>
            <div className="text-[11px] text-purple-700 mt-0.5">Accounted on public ledger</div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Your Active Campaigns</h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50 text-xs">
              <TableRow>
                <TableHead className="font-bold">Campaign</TableHead>
                <TableHead className="font-bold">Category</TableHead>
                <TableHead className="font-bold text-right">Raised</TableHead>
                <TableHead className="font-bold text-right">Released</TableHead>
                <TableHead className="font-bold">Milestones Status</TableHead>
                <TableHead className="font-bold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              {campaigns.map((camp) => {
                const targetEth = formatWeiToEth(camp.targetAmountWei);
                const raisedEth = formatWeiToEth(camp.raisedAmountWei);
                const releasedEth = formatWeiToEth(camp.releasedAmountWei);
                const releasedMilestones = camp.milestones.filter((m) => m.status === "RELEASED").length;

                return (
                  <TableRow key={camp.id} className="hover:bg-slate-50">
                    <TableCell className="font-semibold text-slate-900 max-w-[280px]">
                      <div>{camp.title}</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        Contract: {camp.contractAddress.slice(0, 10)}...
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{camp.category.replace("_", " ")}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-slate-900">
                      {raisedEth} / {targetEth} ETH
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-emerald-800">
                      {releasedEth} ETH
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{releasedMilestones}/{camp.milestones.length} Released</span>
                        {camp.milestones.some((m) => m.status === "SUBMITTED") && (
                          <Badge variant="warning" className="text-[10px] py-0">Review Pending</Badge>
                        )}
                        {camp.milestones.some((m) => m.status === "APPROVED") && (
                          <Badge variant="info" className="text-[10px] py-0">Releasable</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/campaigns/${camp.slug}`}>
                        <Button size="sm" variant="outline" className="h-7 text-xs font-semibold gap-1">
                          <span>Manage & Submit Evidence</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
