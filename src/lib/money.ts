import { formatEther, parseEther } from "viem";

/**
 * Money Utility Library for FundTrace
 * Enforces integer-safe arithmetic in smallest units (wei) and handles
 * proportional pooled donor allocation calculations.
 */

export interface DonorProportionalAllocation {
  donorContributionWei: bigint;
  campaignRaisedWei: bigint;
  campaignEscrowBalanceWei: bigint;
  donorSharePercentage: number; // e.g. 5.25%
  donorInEscrowWei: bigint;
  milestoneAllocations: {
    milestoneId: string;
    milestoneTitle: string;
    onChainIndex: number;
    targetAmountWei: bigint;
    releasedAmountWei: bigint;
    donorAllocatedWei: bigint; // Donor's proportional portion of this milestone
    isReleased: boolean;
  }[];
}

/**
 * Formats a Date object or ISO string cleanly for presentation.
 */
export function formatDate(date: Date | string): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Formats a Date object or ISO string with time.
 */
export function formatDateTime(date: Date | string): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Converts wei (BigInt or numeric string) into a formatted ETH string for presentation.
 */
export function formatWeiToEth(wei: bigint | string | number, decimals = 4): string {
  try {
    const weiBigInt = typeof wei === "bigint" ? wei : BigInt(String(wei).split(".")[0] || "0");
    const ethStr = formatEther(weiBigInt);
    const num = parseFloat(ethStr);
    if (isNaN(num)) return "0.00";
    
    // For very small amounts (>0 but < 0.0001)
    if (num > 0 && num < 0.0001) {
      return "< 0.0001";
    }
    
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: decimals,
    });
  } catch (err) {
    return "0.00";
  }
}

/**
 * Safely parses human ETH decimal input string into exact wei BigInt.
 */
export function parseEthToWei(ethStr: string): bigint {
  try {
    const sanitized = ethStr.trim().replace(/,/g, "");
    if (!sanitized || isNaN(Number(sanitized))) return 0n;
    return parseEther(sanitized);
  } catch (err) {
    return 0n;
  }
}

/**
 * Calculates the exact proportional allocation of a donor's contribution
 * across pooled campaign escrow and milestone releases.
 */
export function calculateDonorAllocation(
  donorContributionWei: bigint,
  campaignRaisedWei: bigint,
  milestones: {
    id: string;
    title: string;
    onChainIndex: number;
    targetAmountWei: bigint;
    releasedAmountWei: bigint;
    isReleased: boolean;
  }[]
): DonorProportionalAllocation {
  if (campaignRaisedWei <= 0n || donorContributionWei <= 0n) {
    return {
      donorContributionWei,
      campaignRaisedWei,
      campaignEscrowBalanceWei: 0n,
      donorSharePercentage: 0,
      donorInEscrowWei: 0n,
      milestoneAllocations: milestones.map((m) => ({
        milestoneId: m.id,
        milestoneTitle: m.title,
        onChainIndex: m.onChainIndex,
        targetAmountWei: m.targetAmountWei,
        releasedAmountWei: m.releasedAmountWei,
        donorAllocatedWei: 0n,
        isReleased: m.isReleased,
      })),
    };
  }

  // Total released across all milestones
  const totalReleasedWei = milestones.reduce((sum, m) => sum + m.releasedAmountWei, 0n);
  const campaignEscrowBalanceWei = campaignRaisedWei > totalReleasedWei ? campaignRaisedWei - totalReleasedWei : 0n;

  // Donor share of the campaign: (donorContribution / campaignRaised) * 100
  // Scaled by 10,000 for precision
  const shareBasisPoints = Number((donorContributionWei * 10000n) / campaignRaisedWei);
  const donorSharePercentage = shareBasisPoints / 100;

  // Donor's remaining portion in escrow
  const donorInEscrowWei = (donorContributionWei * campaignEscrowBalanceWei) / campaignRaisedWei;

  // Milestone allocations
  const milestoneAllocations = milestones.map((m) => {
    // Proportional formula: (Donor Contribution * Milestone Released Amount) / Campaign Total Raised
    const donorAllocatedWei =
      m.releasedAmountWei > 0n
        ? (donorContributionWei * m.releasedAmountWei) / campaignRaisedWei
        : 0n;

    return {
      milestoneId: m.id,
      milestoneTitle: m.title,
      onChainIndex: m.onChainIndex,
      targetAmountWei: m.targetAmountWei,
      releasedAmountWei: m.releasedAmountWei,
      donorAllocatedWei,
      isReleased: m.isReleased,
    };
  });

  return {
    donorContributionWei,
    campaignRaisedWei,
    campaignEscrowBalanceWei,
    donorSharePercentage,
    donorInEscrowWei,
    milestoneAllocations,
  };
}
