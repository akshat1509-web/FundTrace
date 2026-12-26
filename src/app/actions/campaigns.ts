"use server";

import { revalidatePath } from "next/cache";
import { store } from "@/lib/data-store";
import { calculateDonorAllocation, DonorProportionalAllocation } from "@/lib/money";
import { SeedCampaign, SeedDonation, SeedExpense, SeedMilestone } from "@/data/seed-data";

export async function getCampaigns(): Promise<SeedCampaign[]> {
  return store.getAllCampaigns();
}

export async function getCampaignBySlug(slug: string): Promise<SeedCampaign | null> {
  const c = store.getCampaignBySlug(slug);
  return c ? JSON.parse(JSON.stringify(c)) : null;
}

export async function createCampaignAction(campaignData: {
  organizationName: string;
  organizationSlug: string;
  organizationWallet: string;
  organizationLogo?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerUrl: string;
  category: SeedCampaign["category"];
  targetAmountWei: string;
  verifierWallet: string;
  verifierName: string;
  milestones: {
    title: string;
    description: string;
    deliverablesSummary: string;
    targetAmountWei: string;
    percentageBasisPts: number;
    deadline: string;
  }[];
}) {
  const initialMilestones: SeedMilestone[] = campaignData.milestones.map((m, idx) => ({
    id: `ms_${Date.now()}_${idx}`,
    onChainIndex: idx,
    title: m.title,
    description: m.description,
    deliverablesSummary: m.deliverablesSummary,
    targetAmountWei: m.targetAmountWei,
    percentageBasisPts: m.percentageBasisPts,
    releasedAmountWei: "0",
    deadline: m.deadline,
    status: "PENDING",
    expenses: [],
    verificationLogs: [],
  }));

  const newCampaign = store.createCampaign({
    organizationId: `org_${campaignData.organizationSlug}`,
    organizationName: campaignData.organizationName,
    organizationSlug: campaignData.organizationSlug,
    organizationLogo: campaignData.organizationLogo || "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=150&auto=format&fit=crop&q=80",
    organizationWallet: campaignData.organizationWallet,
    title: campaignData.title,
    slug: campaignData.slug,
    summary: campaignData.summary,
    description: campaignData.description,
    bannerUrl: campaignData.bannerUrl,
    category: campaignData.category,
    targetAmountWei: campaignData.targetAmountWei,
    currencySymbol: "ETH",
    status: "ACTIVE",
    contractAddress: `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
    creationTxHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
    verifierWallet: campaignData.verifierWallet,
    verifierName: campaignData.verifierName,
    startDate: new Date().toISOString(),
    milestones: initialMilestones,
  });

  revalidatePath("/campaigns");
  revalidatePath("/ngo");
  return { success: true, campaign: newCampaign };
}

export async function donateAction(
  campaignSlug: string,
  donation: {
    donorWallet: string;
    donorName?: string;
    donorEmail?: string;
    amountWei: string;
    message?: string;
    isAnonymous?: boolean;
    txHash?: string;
  }
) {
  const result = store.addDonation(campaignSlug, donation);
  if (!result) {
    return { success: false, error: "Campaign not found" };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/campaigns");
  return { success: true, donation: result.donation, campaign: result.campaign };
}

export async function submitEvidenceAction(
  campaignSlug: string,
  milestoneId: string,
  data: {
    evidenceDescription: string;
    evidenceDocUrl: string;
    evidenceIpfsHash?: string;
  }
) {
  const updated = store.submitMilestoneEvidence(campaignSlug, milestoneId, data);
  if (!updated) {
    return { success: false, error: "Failed to submit evidence" };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/ngo");
  revalidatePath("/verifier");
  return { success: true, milestone: updated };
}

export async function verifyMilestoneAction(
  campaignSlug: string,
  milestoneId: string,
  verification: {
    verifierWallet: string;
    decision: "APPROVED" | "REJECTED";
    comments: string;
    txHash?: string;
  }
) {
  const updated = store.verifyMilestone(campaignSlug, milestoneId, verification);
  if (!updated) {
    return { success: false, error: "Failed to verify milestone" };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/ngo");
  revalidatePath("/verifier");
  return { success: true, milestone: updated };
}

export async function releaseMilestoneAction(
  campaignSlug: string,
  milestoneId: string,
  txHash?: string
) {
  const result = store.releaseMilestoneFunds(campaignSlug, milestoneId, txHash);
  if (!result) {
    return { success: false, error: "Failed to release milestone funds" };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/ngo");
  revalidatePath("/verifier");
  return { success: true, milestone: result.milestone, campaign: result.campaign };
}

export async function recordExpenseAction(
  campaignSlug: string,
  milestoneId: string,
  expenseData: {
    title: string;
    description: string;
    category: SeedExpense["category"];
    amountWei: string;
    vendorName: string;
    vendorContact?: string;
    invoiceNumber?: string;
    receiptUrl?: string;
    recordedByWallet: string;
  }
) {
  const result = store.recordExpense(campaignSlug, milestoneId, expenseData);
  if (!result) {
    return { success: false, error: "Failed to record expense" };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/ngo");
  return { success: true, expense: result.expense, campaign: result.campaign };
}

export async function getDonorReceiptAction(receiptNumber: string): Promise<{
  donation: SeedDonation;
  campaign: SeedCampaign;
  allocation: DonorProportionalAllocation;
} | null> {
  const result = store.getReceiptByNumber(receiptNumber);
  if (!result) return null;

  const { donation, campaign } = result;

  // Calculate mathematically consistent proportional allocation
  const allocation = calculateDonorAllocation(
    BigInt(donation.amountWei),
    BigInt(campaign.raisedAmountWei),
    campaign.milestones.map((m) => ({
      id: m.id,
      title: m.title,
      onChainIndex: m.onChainIndex,
      targetAmountWei: BigInt(m.targetAmountWei),
      releasedAmountWei: BigInt(m.releasedAmountWei),
      isReleased: m.status === "RELEASED",
    }))
  );

  return {
    donation,
    campaign,
    allocation,
  };
}

export async function getDonorDonationsAction(walletAddress: string) {
  return store.getDonationsByWallet(walletAddress);
}
