import { INITIAL_SEED_CAMPAIGNS, SeedCampaign, SeedDonation, SeedExpense, SeedMilestone, SeedVerificationLog } from "@/data/seed-data";

/**
 * DataStore is a reactive data access layer for FundTrace.
 * Provides high-speed access to campaigns, milestones, donations,
 * expense ledgers, and verifications.
 */

class FundTraceStore {
  private campaigns: Map<string, SeedCampaign> = new Map();

  constructor() {
    this.reset();
  }

  public reset() {
    this.campaigns.clear();
    // Deep clone initial seed data
    INITIAL_SEED_CAMPAIGNS.forEach((c) => {
      this.campaigns.set(c.slug, JSON.parse(JSON.stringify(c)));
      this.campaigns.set(c.id, this.campaigns.get(c.slug)!);
    });
  }

  public getAllCampaigns(): SeedCampaign[] {
    // Return unique campaigns (slug-keyed)
    const unique = new Map<string, SeedCampaign>();
    this.campaigns.forEach((c) => unique.set(c.id, c));
    return Array.from(unique.values());
  }

  public getCampaignBySlug(slug: string): SeedCampaign | undefined {
    return this.campaigns.get(slug);
  }

  public getCampaignById(id: string): SeedCampaign | undefined {
    return this.campaigns.get(id);
  }

  public createCampaign(campaignData: Omit<SeedCampaign, "id" | "raisedAmountWei" | "releasedAmountWei" | "spentAmountWei" | "donations">): SeedCampaign {
    const id = `camp_${Date.now()}`;
    const newCampaign: SeedCampaign = {
      ...campaignData,
      id,
      raisedAmountWei: "0",
      releasedAmountWei: "0",
      spentAmountWei: "0",
      donations: [],
    };

    this.campaigns.set(newCampaign.slug, newCampaign);
    this.campaigns.set(newCampaign.id, newCampaign);
    return newCampaign;
  }

  public addDonation(
    campaignSlugOrId: string,
    donation: {
      donorWallet: string;
      donorName?: string;
      donorEmail?: string;
      amountWei: string;
      message?: string;
      isAnonymous?: boolean;
      txHash?: string;
    }
  ): { donation: SeedDonation; campaign: SeedCampaign } | null {
    const campaign = this.campaigns.get(campaignSlugOrId);
    if (!campaign) return null;

    const receiptNumber = `FT-${new Date().getFullYear()}-${campaign.slug.slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const txHash =
      donation.txHash ||
      `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;

    const newDonation: SeedDonation = {
      id: `don_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      donorWallet: donation.donorWallet,
      donorName: donation.donorName,
      donorEmail: donation.donorEmail,
      amountWei: donation.amountWei,
      currencySymbol: campaign.currencySymbol || "ETH",
      txHash,
      receiptNumber,
      message: donation.message,
      isAnonymous: !!donation.isAnonymous,
      timestamp: new Date().toISOString(),
    };

    // Update campaign financials
    const currentRaised = BigInt(campaign.raisedAmountWei);
    const addedAmount = BigInt(donation.amountWei);
    campaign.raisedAmountWei = (currentRaised + addedAmount).toString();
    campaign.donations.unshift(newDonation);

    return { donation: newDonation, campaign };
  }

  public submitMilestoneEvidence(
    campaignSlugOrId: string,
    milestoneId: string,
    data: {
      evidenceDescription: string;
      evidenceDocUrl: string;
      evidenceIpfsHash?: string;
    }
  ): SeedMilestone | null {
    const campaign = this.campaigns.get(campaignSlugOrId);
    if (!campaign) return null;

    const milestone = campaign.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return null;

    milestone.status = "SUBMITTED";
    milestone.evidenceDescription = data.evidenceDescription;
    milestone.evidenceDocUrl = data.evidenceDocUrl;
    milestone.evidenceIpfsHash =
      data.evidenceIpfsHash ||
      `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    milestone.submissionDate = new Date().toISOString();

    return milestone;
  }

  public verifyMilestone(
    campaignSlugOrId: string,
    milestoneId: string,
    verification: {
      verifierWallet: string;
      decision: "APPROVED" | "REJECTED";
      comments: string;
      txHash?: string;
    }
  ): SeedMilestone | null {
    const campaign = this.campaigns.get(campaignSlugOrId);
    if (!campaign) return null;

    const milestone = campaign.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return null;

    milestone.status = verification.decision === "APPROVED" ? "APPROVED" : "REJECTED";
    if (verification.decision === "APPROVED") {
      milestone.approvalDate = new Date().toISOString();
    }

    const log: SeedVerificationLog = {
      id: `vlog_${Date.now()}`,
      verifierWallet: verification.verifierWallet,
      decision: verification.decision,
      comments: verification.comments,
      txHash:
        verification.txHash ||
        `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      createdAt: new Date().toISOString(),
    };

    milestone.verificationLogs.unshift(log);
    return milestone;
  }

  public releaseMilestoneFunds(
    campaignSlugOrId: string,
    milestoneId: string,
    txHash?: string
  ): { milestone: SeedMilestone; campaign: SeedCampaign } | null {
    const campaign = this.campaigns.get(campaignSlugOrId);
    if (!campaign) return null;

    const milestone = campaign.milestones.find((m) => m.id === milestoneId);
    if (!milestone || milestone.status !== "APPROVED") return null;

    milestone.status = "RELEASED";
    milestone.releasedAmountWei = milestone.targetAmountWei;
    milestone.releaseTxHash =
      txHash ||
      `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;

    // Update campaign released total
    const currentReleased = BigInt(campaign.releasedAmountWei);
    const targetWei = BigInt(milestone.targetAmountWei);
    campaign.releasedAmountWei = (currentReleased + targetWei).toString();

    // Check if campaign is completed
    const allReleased = campaign.milestones.every((m) => m.status === "RELEASED");
    if (allReleased) {
      campaign.status = "COMPLETED";
    }

    return { milestone, campaign };
  }

  public recordExpense(
    campaignSlugOrId: string,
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
  ): { expense: SeedExpense; campaign: SeedCampaign } | null {
    const campaign = this.campaigns.get(campaignSlugOrId);
    if (!campaign) return null;

    const milestone = campaign.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return null;

    const newExpense: SeedExpense = {
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: expenseData.title,
      description: expenseData.description,
      category: expenseData.category,
      amountWei: expenseData.amountWei,
      currencySymbol: campaign.currencySymbol || "ETH",
      vendorName: expenseData.vendorName,
      vendorContact: expenseData.vendorContact,
      invoiceNumber: expenseData.invoiceNumber,
      receiptUrl: expenseData.receiptUrl,
      receiptIpfsHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      spentAt: new Date().toISOString(),
      recordedByWallet: expenseData.recordedByWallet,
    };

    milestone.expenses.unshift(newExpense);

    // Update campaign spent total
    const currentSpent = BigInt(campaign.spentAmountWei);
    const addedSpent = BigInt(expenseData.amountWei);
    campaign.spentAmountWei = (currentSpent + addedSpent).toString();

    return { expense: newExpense, campaign };
  }

  public getReceiptByNumber(receiptNumber: string): { donation: SeedDonation; campaign: SeedCampaign } | null {
    for (const campaign of this.getAllCampaigns()) {
      const don = campaign.donations.find(
        (d) => d.receiptNumber.toLowerCase() === receiptNumber.toLowerCase() || d.id === receiptNumber
      );
      if (don) {
        return { donation: don, campaign };
      }
    }
    return null;
  }

  public getDonationsByWallet(walletAddress: string): { donation: SeedDonation; campaign: SeedCampaign }[] {
    const results: { donation: SeedDonation; campaign: SeedCampaign }[] = [];
    const normalized = walletAddress.toLowerCase();

    for (const campaign of this.getAllCampaigns()) {
      for (const don of campaign.donations) {
        if (don.donorWallet.toLowerCase() === normalized) {
          results.push({ donation: don, campaign });
        }
      }
    }
    return results;
  }
}

// Global Singleton to preserve in-memory state across Next.js API/Server Action invocations
declare global {
  // eslint-disable-next-line no-var
  var fundTraceStore: FundTraceStore | undefined;
}

export const store = globalThis.fundTraceStore ?? new FundTraceStore();

if (process.env.NODE_ENV !== "production") {
  globalThis.fundTraceStore = store;
}
