import React from "react";
import Link from "next/link";
import { ShieldCheck, Search, Filter, ArrowRight, CheckCircle2, Lock, Sparkles, Building2 } from "lucide-react";
import { getCampaigns } from "@/app/actions/campaigns";
import { formatWeiToEth } from "@/lib/money";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CampaignImage } from "@/components/CampaignImage";

export default async function CampaignsExplorerPage() {
  const campaigns = await getCampaigns();

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800 mb-2">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>100% Escrow-Gated Campaigns</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Explore Social Impact Campaigns</h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse verified initiatives with on-chain milestone escrow protection and public expense ledgers.
          </p>
        </div>

        <Link href="/ngo/campaigns/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 gap-1.5">
            <span>Launch New Campaign</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {campaigns.map((campaign) => {
          const targetEth = formatWeiToEth(campaign.targetAmountWei);
          const raisedEth = formatWeiToEth(campaign.raisedAmountWei);
          const releasedEth = formatWeiToEth(campaign.releasedAmountWei);
          
          const raisedWei = BigInt(campaign.raisedAmountWei);
          const targetWei = BigInt(campaign.targetAmountWei);
          const percentFunded = Number((raisedWei * 100n) / (targetWei > 0n ? targetWei : 1n));
          
          const releasedMilestones = campaign.milestones.filter((m) => m.status === "RELEASED").length;
          const totalMilestones = campaign.milestones.length;

          return (
            <Card key={campaign.id} className="border-slate-200 flex flex-col overflow-hidden hover:shadow-md transition-shadow">
              {/* Banner Image */}
              <div className="relative h-44 w-full bg-slate-900">
                <CampaignImage
                  src={campaign.bannerUrl}
                  alt={campaign.title}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="success" className="bg-emerald-600 text-white font-semibold">
                    {campaign.category.replace("_", " ")}
                  </Badge>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge variant="secondary" className="bg-slate-900/80 text-white font-mono text-[10px]">
                    {campaign.milestones.length} Milestones
                  </Badge>
                </div>
              </div>

              <CardHeader className="p-5 pb-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-700">{campaign.organizationName}</span>
                </div>
                <CardTitle className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                  {campaign.title}
                </CardTitle>
                <CardDescription className="text-xs text-slate-600 line-clamp-2 mt-1">
                  {campaign.summary}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 pt-0 flex-1 space-y-4">
                {/* Funding Progress Bar */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-900">{raisedEth} ETH</span>
                    <span className="text-slate-500">of {targetEth} ETH goal</span>
                  </div>
                  <Progress value={Math.min(percentFunded, 100)} indicatorColor="bg-emerald-600" />
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{percentFunded}% Raised</span>
                    <span className="text-emerald-700 font-semibold">{releasedMilestones}/{totalMilestones} Milestones Released</span>
                  </div>
                </div>

                {/* Auditor Info Pill */}
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                    <span className="truncate max-w-[170px]">{campaign.verifierName}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                    Audited
                  </span>
                </div>
              </CardContent>

              <CardFooter className="p-5 pt-0 border-t border-slate-100 mt-auto">
                <Link href={`/campaigns/${campaign.slug}`} className="w-full">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold h-9 gap-1">
                    <span>View Transparency Hub</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
