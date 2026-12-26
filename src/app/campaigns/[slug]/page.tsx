import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  Building2,
  Lock,
  ArrowRight,
  ExternalLink,
  Users,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
} from "lucide-react";
import { getCampaignBySlug } from "@/app/actions/campaigns";
import { formatWeiToEth, formatDate } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoneyTrailVisualizer } from "@/components/MoneyTrailVisualizer";
import { MilestoneTimeline } from "@/components/MilestoneTimeline";
import { ExpenseLedger } from "@/components/ExpenseLedger";
import { DonationBox } from "@/components/DonationBox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { truncateAddress } from "@/lib/utils";
import { CampaignImage } from "@/components/CampaignImage";

interface PageProps {
  params: {
    slug: string;
  };
}

export default async function CampaignTransparencyPage({ params }: PageProps) {
  const campaign = await getCampaignBySlug(params.slug);

  if (!campaign) {
    notFound();
  }

  const targetEth = formatWeiToEth(campaign.targetAmountWei);
  const raisedEth = formatWeiToEth(campaign.raisedAmountWei);
  const releasedEth = formatWeiToEth(campaign.releasedAmountWei);
  const spentEth = formatWeiToEth(campaign.spentAmountWei);

  const raisedWei = BigInt(campaign.raisedAmountWei);
  const releasedWei = BigInt(campaign.releasedAmountWei);
  const escrowLockedWei = raisedWei > releasedWei ? raisedWei - releasedWei : 0n;
  const escrowLockedEth = formatWeiToEth(escrowLockedWei);

  const percentFunded = Number((raisedWei * 100n) / BigInt(campaign.targetAmountWei));

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 space-y-8 max-w-7xl">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/campaigns" className="hover:text-slate-900 transition-colors">
          Campaigns
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate max-w-[300px]">{campaign.title}</span>
      </div>

      {/* Hero Header */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="relative h-48 sm:h-64 w-full bg-slate-900">
          <CampaignImage
            src={campaign.bannerUrl}
            alt={campaign.title}
            className="h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="success" className="bg-emerald-500 text-white font-semibold">
                  {campaign.category.replace("_", " ")}
                </Badge>
                <span className="text-xs text-slate-300 font-mono">
                  Escrow Contract: {truncateAddress(campaign.contractAddress, 6)}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {campaign.title}
              </h1>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 shrink-0">
              <CampaignImage
                src={campaign.organizationLogo}
                alt={campaign.organizationName}
                className="h-10 w-10 rounded-lg object-cover border border-white/20"
              />
              <div className="text-xs">
                <div className="text-slate-300">Organized by</div>
                <div className="font-bold text-white flex items-center gap-1">
                  <span>{campaign.organizationName}</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Financial Invariant Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 border-t border-slate-200 bg-slate-50/50">
          <div className="p-5">
            <div className="text-xs text-slate-500 font-medium">Total Raised</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {raisedEth} <span className="text-sm font-normal text-slate-500">{campaign.currencySymbol}</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
              {percentFunded}% of {targetEth} ETH Goal
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              <span>In Escrow Vault</span>
            </div>
            <div className="text-2xl font-extrabold text-amber-900 mt-1">
              {escrowLockedEth} <span className="text-sm font-normal text-slate-500">{campaign.currencySymbol}</span>
            </div>
            <div className="text-[11px] text-amber-800 font-medium mt-0.5">
              Locked until milestone approval
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Released Tranches</span>
            </div>
            <div className="text-2xl font-extrabold text-emerald-900 mt-1">
              {releasedEth} <span className="text-sm font-normal text-slate-500">{campaign.currencySymbol}</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
              Verified by {campaign.verifierName.split(" ")[0]}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-purple-600" />
              <span>Documented Expenses</span>
            </div>
            <div className="text-2xl font-extrabold text-purple-900 mt-1">
              {spentEth} <span className="text-sm font-normal text-slate-500">{campaign.currencySymbol}</span>
            </div>
            <div className="text-[11px] text-purple-700 font-medium mt-0.5">
              {campaign.milestones.flatMap((m) => m.expenses).length} Verified invoices
            </div>
          </div>
        </div>
      </div>

      {/* Hero Visualizer: Interactive Money Trail */}
      <MoneyTrailVisualizer campaign={campaign} />

      {/* Main Grid: Left Content (Tabs) & Right Sidebar (Donation Box & Verifier Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2-Columns: Tabs for Milestones, Expenses, Donations, Contract */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="milestones" className="w-full">
            <TabsList className="grid grid-cols-4 w-full h-11 bg-slate-100 p-1 border border-slate-200">
              <TabsTrigger value="milestones" className="text-xs font-semibold">
                Milestones ({campaign.milestones.length})
              </TabsTrigger>
              <TabsTrigger value="expenses" className="text-xs font-semibold">
                Expenses ({campaign.milestones.flatMap((m) => m.expenses).length})
              </TabsTrigger>
              <TabsTrigger value="donations" className="text-xs font-semibold">
                Donors ({campaign.donations.length})
              </TabsTrigger>
              <TabsTrigger value="contract" className="text-xs font-semibold">
                On-Chain Audit
              </TabsTrigger>
            </TabsList>

            {/* 1. Milestones Tab */}
            <TabsContent value="milestones" className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Milestone-Gated Tranches</h3>
                  <p className="text-xs text-slate-500">
                    Funds unlock strictly as planned deliverables are verified by independent auditors.
                  </p>
                </div>
              </div>
              <MilestoneTimeline campaign={campaign} />
            </TabsContent>

            {/* 2. Expenses Tab */}
            <TabsContent value="expenses" className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Granular Expense Ledger</h3>
                  <p className="text-xs text-slate-500">
                    Public line-item accounting of all payments made to contractors and suppliers.
                  </p>
                </div>
              </div>
              <ExpenseLedger campaign={campaign} />
            </TabsContent>

            {/* 3. Donations Tab */}
            <TabsContent value="donations" className="space-y-4 pt-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Public Donation Records</h3>
                <p className="text-xs text-slate-500">
                  Every donor contribution generates an on-chain receipt and proportional allocation trail.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50 text-xs">
                    <TableRow>
                      <TableHead className="font-bold">Donor</TableHead>
                      <TableHead className="font-bold">Message</TableHead>
                      <TableHead className="font-bold">Date</TableHead>
                      <TableHead className="font-bold text-right">Amount</TableHead>
                      <TableHead className="font-bold text-center">Receipt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-xs">
                    {campaign.donations.map((don) => (
                      <TableRow key={don.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium text-slate-900">
                          {don.isAnonymous ? (
                            <span className="italic text-slate-400">Anonymous Donor</span>
                          ) : (
                            <div>
                              <span className="font-semibold">{don.donorName || "Supporter"}</span>
                              <div className="text-[10px] font-mono text-slate-400">
                                {truncateAddress(don.donorWallet, 4)}
                              </div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600 max-w-[200px] truncate">
                          {don.message || "—"}
                        </TableCell>
                        <TableCell className="text-slate-500">{formatDate(don.timestamp)}</TableCell>
                        <TableCell className="text-right font-mono font-bold text-slate-900">
                          {formatWeiToEth(don.amountWei)} {don.currencySymbol}
                        </TableCell>
                        <TableCell className="text-center">
                          <Link
                            href={`/donations/${don.receiptNumber}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline"
                          >
                            <span>Receipt</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* 4. On-Chain Contract & Audit Trail Tab */}
            <TabsContent value="contract" className="space-y-4 pt-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 text-xs">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>On-Chain Escrow Specifications</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 text-[11px]">Contract Address:</span>
                    <div className="font-mono font-semibold break-all text-slate-900 mt-0.5">
                      {campaign.contractAddress}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 text-[11px]">Deployment Tx:</span>
                    <div className="font-mono font-semibold break-all text-slate-900 mt-0.5">
                      {campaign.creationTxHash}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 text-[11px]">Authorized NGO Wallet:</span>
                    <div className="font-mono font-semibold break-all text-slate-900 mt-0.5">
                      {campaign.organizationWallet}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 text-[11px]">Authorized Verifier Wallet:</span>
                    <div className="font-mono font-semibold break-all text-slate-900 mt-0.5">
                      {campaign.verifierWallet}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                  <span className="font-bold">Financial Invariants Hard-Coded in Contract:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-emerald-800">
                    <li>Milestone allocations sum exactly to the {targetEth} ETH campaign target.</li>
                    <li>Funds can only be released in tranches once verified by the designated auditor.</li>
                    <li>No milestone can be released twice; NGO cannot withdraw general balances.</li>
                  </ul>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Donation Box & Stakeholder Trust Cards */}
        <div className="space-y-6">
          <DonationBox
            campaignSlug={campaign.slug}
            campaignTitle={campaign.title}
            currencySymbol={campaign.currencySymbol}
          />

          {/* Independent Auditor Verification Card */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold">Independent Auditor</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-xs space-y-2 text-slate-600">
              <div className="font-semibold text-slate-900 text-sm">{campaign.verifierName}</div>
              <p>
                Authorized entity holding the on-chain cryptographic key required to inspect deliverables and unlock escrow tranches.
              </p>
              <div className="font-mono text-[11px] text-slate-400 pt-1">
                Verifier Wallet: {truncateAddress(campaign.verifierWallet, 6)}
              </div>
            </CardContent>
          </Card>

          {/* About NGO Organization */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <Building2 className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold">About the Organization</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-xs space-y-2 text-slate-600">
              <div className="font-semibold text-slate-900 text-sm">{campaign.organizationName}</div>
              <p>
                Registered non-profit organization. All campaign receipts and vendor expenses are publicly indexed on this ledger.
              </p>
              <div className="font-mono text-[11px] text-slate-400 pt-1">
                NGO Wallet: {truncateAddress(campaign.organizationWallet, 6)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
