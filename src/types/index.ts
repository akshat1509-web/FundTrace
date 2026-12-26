export type Role = "DONOR" | "NGO_ADMIN" | "VERIFIER" | "AUDITOR";

export type CampaignCategory =
  | "HEALTHCARE"
  | "EDUCATION"
  | "ENVIRONMENT"
  | "DISASTER_RELIEF"
  | "COMMUNITY_DEVELOPMENT"
  | "EMERGENCY_AID";

export type CampaignStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "CANCELLED";

export type MilestoneStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "APPROVED"
  | "RELEASED"
  | "REJECTED";

export type ExpenseCategory =
  | "SUPPLIES_MATERIALS"
  | "LOGISTICS_TRANSPORT"
  | "LABOR_CONTRACTORS"
  | "EQUIPMENT"
  | "ADMINISTRATIVE"
  | "MEDICAL"
  | "FOOD_WATER"
  | "OTHER";

export interface CampaignSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  bannerUrl?: string | null;
  category: CampaignCategory;
  targetAmountWei: bigint;
  raisedAmountWei: bigint;
  releasedAmountWei: bigint;
  spentAmountWei: bigint;
  currencySymbol: string;
  status: CampaignStatus;
  contractAddress?: string | null;
  creationTxHash?: string | null;
  verifierWallet: string;
  organizationName: string;
  organizationSlug: string;
  organizationLogo?: string | null;
  milestonesCount: number;
  completedMilestonesCount: number;
}
