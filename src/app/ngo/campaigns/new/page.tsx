"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Building2,
  Lock,
  CheckCircle2,
  Coins,
} from "lucide-react";
import { parseEther } from "viem";
import { toast } from "sonner";
import { createCampaignAction } from "@/app/actions/campaigns";
import { useWeb3 } from "@/context/Web3Context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MilestoneDraft {
  title: string;
  description: string;
  deliverablesSummary: string;
  targetEth: string;
  deadline: string;
}

export default function CreateCampaignPage() {
  const router = useRouter();
  const { account, role } = useWeb3();

  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("Solar Microgrid for Primary Health Clinic");
  const [organizationName, setOrganizationName] = useState("SolHealth Global Initiative");
  const [organizationSlug, setOrganizationSlug] = useState("solhealth-global");
  const [category, setCategory] = useState<any>("HEALTHCARE");
  const [summary, setSummary] = useState(
    "Providing continuous 24/7 off-grid solar power for emergency maternal care and vaccine refrigeration in rural clinic."
  );
  const [description, setDescription] = useState(
    "Rural health clinics face severe blackouts causing maternal complications and vaccine spoilage. This project installs a 12kW solar array, 20kWh lithium battery storage, and smart telemetry."
  );
  const [bannerUrl, setBannerUrl] = useState(
    "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=80"
  );
  const [verifierWallet, setVerifierWallet] = useState("0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC");
  const [verifierName, setVerifierName] = useState("Bureau Veritas Humanitarian Audit Board");

  // Milestones
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([
    {
      title: "Phase 1: Solar Panel Racking & Battery Cabinet Installation",
      description: "Installation of 24 monocrystalline panels and 20kWh lithium storage bank.",
      deliverablesSummary: "Electrical safety inspection report, structural load certification, and live telemetry log.",
      targetEth: "3.0",
      deadline: "2026-09-15",
    },
    {
      title: "Phase 2: Medical Vaccine Refrigeration & Operating Room LED Lighting",
      description: "WHO-standard solar direct drive vaccine refrigerators and medical suite lighting.",
      deliverablesSummary: "CMO hospital acceptance sign-off and continuous 7-day temperature logging.",
      targetEth: "2.0",
      deadline: "2026-10-15",
    },
  ]);

  const totalTargetEth = milestones.reduce((sum, m) => sum + (parseFloat(m.targetEth) || 0), 0);

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      {
        title: `Phase ${milestones.length + 1}: Additional Deliverables`,
        description: "Milestone description...",
        deliverablesSummary: "Required evidence...",
        targetEth: "1.0",
        deadline: "2026-11-01",
      },
    ]);
  };

  const removeMilestone = (index: number) => {
    if (milestones.length <= 1) {
      toast.error("Campaign must contain at least 1 milestone");
      return;
    }
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: keyof MilestoneDraft, value: string) => {
    const updated = [...milestones];
    updated[index] = { ...updated[index], [field]: value };
    setMilestones(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totalTargetEth <= 0) {
      toast.error("Total campaign target must be greater than 0 ETH");
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      const formattedMilestones = milestones.map((m) => {
        const mEth = parseFloat(m.targetEth) || 0;
        const percentageBasisPts = Math.round((mEth / totalTargetEth) * 10000);
        return {
          title: m.title,
          description: m.description,
          deliverablesSummary: m.deliverablesSummary,
          targetAmountWei: parseEther(m.targetEth).toString(),
          percentageBasisPts,
          deadline: new Date(m.deadline).toISOString(),
        };
      });

      const res = await createCampaignAction({
        organizationName,
        organizationSlug,
        organizationWallet: account || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        title,
        slug,
        summary,
        description,
        bannerUrl,
        category,
        targetAmountWei: parseEther(totalTargetEth.toString()).toString(),
        verifierWallet,
        verifierName,
        milestones: formattedMilestones,
      });

      if (res.success && res.campaign) {
        toast.success("Campaign & Smart Contract Escrow deployed successfully!");
        router.push(`/campaigns/${res.campaign.slug}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create campaign");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-4xl space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/ngo" className="text-xs text-slate-500 hover:text-slate-800">
            ← Back to NGO Dashboard
          </Link>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Create Milestone-Gated Campaign
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Define your campaign goals and immutable milestone tranches. Funds will lock into on-chain escrow upon donation.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-3 gap-2">
        <div
          className={`p-3 rounded-lg border text-xs font-semibold ${
            step === 1
              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          1. Campaign Details
        </div>
        <div
          className={`p-3 rounded-lg border text-xs font-semibold ${
            step === 2
              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          2. Auditor & Escrow
        </div>
        <div
          className={`p-3 rounded-lg border text-xs font-semibold ${
            step === 3
              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          3. Milestone Tranches
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 1 && (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-bold">Campaign General Information</CardTitle>
              <CardDescription className="text-xs">
                Provide public details about your social impact initiative.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Campaign Title</label>
                <Input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Clean Water Wells in Turkana"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Organization Name</label>
                  <Input
                    required
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="HEALTHCARE">Healthcare & Clinics</option>
                    <option value="ENVIRONMENT">Clean Water & Environment</option>
                    <option value="DISASTER_RELIEF">Disaster & Emergency Relief</option>
                    <option value="EDUCATION">Education & Schools</option>
                    <option value="COMMUNITY_DEVELOPMENT">Community Development</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Short Summary</label>
                <Input
                  required
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="1-2 sentences summarizing the impact..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Detailed Narrative & Execution Plan</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Banner Image URL</label>
                <Input
                  required
                  type="url"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1"
                >
                  <span>Next: Auditor & Escrow</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-bold">Independent Auditor & Key Authorization</CardTitle>
              <CardDescription className="text-xs">
                Bind the authorized verifier wallet that will inspect milestone evidence before funds can unlock.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Auditing Organization Name</label>
                <Input
                  required
                  type="text"
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  placeholder="e.g. Bureau Veritas / Red Cross Auditor"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Authorized Verifier Wallet Address</label>
                <Input
                  required
                  type="text"
                  value={verifierWallet}
                  onChange={(e) => setVerifierWallet(e.target.value)}
                  placeholder="0x..."
                  className="text-xs font-mono"
                />
                <p className="text-[11px] text-slate-500">
                  This public address will be hard-coded into the smart contract escrow contract.
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>On-Chain Escrow Parameters</span>
                </div>
                <div className="text-slate-600">
                  Total Target: <strong>{totalTargetEth} ETH</strong> across {milestones.length} milestones.
                </div>
                <div className="text-slate-600">
                  Operational NGO Wallet: <span className="font-mono">{account}</span>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="text-xs">
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={() => setStep(3)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1"
                >
                  <span>Next: Define Milestones</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Milestone Tranches Definition</h3>
                <p className="text-xs text-slate-500">
                  Define the sequential stages, deliverables criteria, and tranche allocations.
                </p>
              </div>
              <Button
                type="button"
                onClick={addMilestone}
                variant="outline"
                size="sm"
                className="text-xs border-emerald-600 text-emerald-700 gap-1 h-8"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Milestone</span>
              </Button>
            </div>

            <div className="space-y-4">
              {milestones.map((m, index) => (
                <Card key={index} className="border-slate-200 shadow-sm p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Milestone #{index + 1}</span>
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(index)}
                        className="text-slate-400 hover:text-red-600 text-xs p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-600 font-medium">Milestone Title</label>
                    <Input
                      required
                      type="text"
                      value={m.title}
                      onChange={(e) => updateMilestone(index, "title", e.target.value)}
                      className="text-xs font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 font-medium">Tranche Amount (ETH)</label>
                      <Input
                        required
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={m.targetEth}
                        onChange={(e) => updateMilestone(index, "targetEth", e.target.value)}
                        className="text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-600 font-medium">Target Deadline</label>
                      <Input
                        required
                        type="date"
                        value={m.deadline}
                        onChange={(e) => updateMilestone(index, "deadline", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-600 font-medium">Required Deliverables Summary for Auditor</label>
                    <Input
                      required
                      type="text"
                      value={m.deliverablesSummary}
                      onChange={(e) => updateMilestone(index, "deliverablesSummary", e.target.value)}
                      placeholder="e.g. Lab water safety test report, photos of drilled well..."
                      className="text-xs"
                    />
                  </div>
                </Card>
              ))}
            </div>

            {/* Total Summary Footer */}
            <div className="rounded-xl bg-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">Total Campaign Target</div>
                <div className="text-2xl font-black text-emerald-400">{totalTargetEth.toFixed(2)} ETH</div>
                <div className="text-[11px] text-slate-300">Sum of {milestones.length} milestone allocations</div>
              </div>

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="text-slate-900 text-xs">
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || totalTargetEth <= 0}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-6 gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{isSubmitting ? "Deploying Smart Contract Escrow..." : "Deploy Campaign & Escrow"}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
