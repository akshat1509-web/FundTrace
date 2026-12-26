"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { formatEther, parseEther } from "viem";
import { toast } from "sonner";
import { donateAction, releaseMilestoneAction, submitEvidenceAction, verifyMilestoneAction, recordExpenseAction } from "@/app/actions/campaigns";
import { SeedExpense } from "@/data/seed-data";

export type Web3Mode = "DEMO" | "LIVE";
export type UserRole = "DONOR" | "NGO_ADMIN" | "VERIFIER";

export interface DemoAccount {
  address: string;
  name: string;
  role: UserRole;
  balanceEth: string;
  description: string;
}

export const DEMO_ACCOUNTS: Record<UserRole, DemoAccount> = {
  DONOR: {
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    name: "Ananya Sharma (Donor)",
    role: "DONOR",
    balanceEth: "24.50",
    description: "Public philanthropist & verified donor",
  },
  NGO_ADMIN: {
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    name: "HopeWater / SolHealth (NGO Admin)",
    role: "NGO_ADMIN",
    balanceEth: "8.20",
    description: "Authorized organization operational wallet",
  },
  VERIFIER: {
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    name: "Bureau Veritas (Independent Auditor)",
    role: "VERIFIER",
    balanceEth: "15.00",
    description: "Authorized engineering & financial audit verifier",
  },
};

interface Web3ContextType {
  mode: Web3Mode;
  role: UserRole;
  account: string;
  accountName: string;
  balance: string;
  isConnected: boolean;
  isSimulated: boolean;
  switchMode: (mode: Web3Mode) => void;
  switchRole: (role: UserRole) => void;
  connectLiveWallet: () => Promise<void>;
  disconnectWallet: () => void;
  donate: (
    campaignSlug: string,
    amountEth: string,
    message?: string,
    isAnonymous?: boolean,
    donorName?: string,
    donorEmail?: string
  ) => Promise<{ success: boolean; txHash?: string; receiptNumber?: string; error?: string }>;
  submitEvidence: (
    campaignSlug: string,
    milestoneId: string,
    evidenceDescription: string,
    evidenceDocUrl: string
  ) => Promise<{ success: boolean; error?: string }>;
  verifyMilestone: (
    campaignSlug: string,
    milestoneId: string,
    decision: "APPROVED" | "REJECTED",
    comments: string
  ) => Promise<{ success: boolean; txHash?: string; error?: string }>;
  releaseFunds: (
    campaignSlug: string,
    milestoneId: string
  ) => Promise<{ success: boolean; txHash?: string; error?: string }>;
  recordExpense: (
    campaignSlug: string,
    milestoneId: string,
    expenseData: {
      title: string;
      description: string;
      category: SeedExpense["category"];
      amountEth: string;
      vendorName: string;
      vendorContact?: string;
      invoiceNumber?: string;
      receiptUrl?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Web3Mode>("DEMO");
  const [role, setRole] = useState<UserRole>("DONOR");
  const [liveAccount, setLiveAccount] = useState<string | null>(null);
  const [liveBalance, setLiveBalance] = useState<string>("0.00");
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);

  const activeDemo = DEMO_ACCOUNTS[role];
  const account = mode === "DEMO" ? activeDemo.address : liveAccount || "";
  const accountName = mode === "DEMO" ? activeDemo.name : "Connected Web3 Wallet";
  const balance = mode === "DEMO" ? activeDemo.balanceEth : liveBalance;
  const isConnected = mode === "DEMO" ? true : isLiveConnected;
  const isSimulated = mode === "DEMO";

  const switchMode = (newMode: Web3Mode) => {
    setMode(newMode);
    toast.info(`Switched to ${newMode === "DEMO" ? "Instant Demo Simulation" : "Live Web3 Network"}`);
  };

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    toast.success(`Active Persona: ${DEMO_ACCOUNTS[newRole].name}`);
  };

  const connectLiveWallet = async () => {
    try {
      if (typeof window === "undefined" || !("ethereum" in window)) {
        toast.error("No Web3 wallet found. Please install MetaMask or use Instant Demo Mode.");
        return;
      }
      const ethereum = (window as any).ethereum;
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      if (accounts && accounts.length > 0) {
        setLiveAccount(accounts[0]);
        setIsLiveConnected(true);
        setMode("LIVE");
        toast.success(`Connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to connect wallet");
    }
  };

  const disconnectWallet = () => {
    setLiveAccount(null);
    setIsLiveConnected(false);
    toast.info("Wallet disconnected");
  };

  const donate = async (
    campaignSlug: string,
    amountEth: string,
    message?: string,
    isAnonymous?: boolean,
    donorName?: string,
    donorEmail?: string
  ) => {
    const amountWei = parseEther(amountEth).toString();
    const mockTxHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;

    const res = await donateAction(campaignSlug, {
      donorWallet: account,
      donorName: isAnonymous ? undefined : donorName || activeDemo.name.split(" ")[0],
      donorEmail,
      amountWei,
      message,
      isAnonymous,
      txHash: isSimulated ? `[DEMO-TX]-${mockTxHash.slice(0, 32)}` : mockTxHash,
    });

    if (res.success && res.donation) {
      toast.success(`Donation of ${amountEth} ETH processed successfully!`, {
        description: `Receipt: ${res.donation.receiptNumber}`,
      });
      return {
        success: true,
        txHash: res.donation.txHash,
        receiptNumber: res.donation.receiptNumber,
      };
    } else {
      toast.error(res.error || "Donation failed");
      return { success: false, error: res.error };
    }
  };

  const submitEvidence = async (
    campaignSlug: string,
    milestoneId: string,
    evidenceDescription: string,
    evidenceDocUrl: string
  ) => {
    const res = await submitEvidenceAction(campaignSlug, milestoneId, {
      evidenceDescription,
      evidenceDocUrl,
    });

    if (res.success) {
      toast.success("Milestone evidence submitted for auditor review!");
      return { success: true };
    } else {
      toast.error(res.error || "Failed to submit evidence");
      return { success: false, error: res.error };
    }
  };

  const verifyMilestone = async (
    campaignSlug: string,
    milestoneId: string,
    decision: "APPROVED" | "REJECTED",
    comments: string
  ) => {
    const mockTxHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    const txHash = isSimulated ? `[DEMO-VERIFY]-${mockTxHash.slice(0, 30)}` : mockTxHash;

    const res = await verifyMilestoneAction(campaignSlug, milestoneId, {
      verifierWallet: account,
      decision,
      comments,
      txHash,
    });

    if (res.success) {
      toast.success(`Milestone ${decision === "APPROVED" ? "Approved" : "Rejected"} on-chain!`);
      return { success: true, txHash };
    } else {
      toast.error(res.error || "Failed to verify milestone");
      return { success: false, error: res.error };
    }
  };

  const releaseFunds = async (campaignSlug: string, milestoneId: string) => {
    const mockTxHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
    const txHash = isSimulated ? `[DEMO-RELEASE]-${mockTxHash.slice(0, 30)}` : mockTxHash;

    const res = await releaseMilestoneAction(campaignSlug, milestoneId, txHash);
    if (res.success) {
      toast.success("Milestone funds released from escrow to NGO operational wallet!");
      return { success: true, txHash };
    } else {
      toast.error(res.error || "Failed to release funds");
      return { success: false, error: res.error };
    }
  };

  const recordExpense = async (
    campaignSlug: string,
    milestoneId: string,
    expenseData: {
      title: string;
      description: string;
      category: SeedExpense["category"];
      amountEth: string;
      vendorName: string;
      vendorContact?: string;
      invoiceNumber?: string;
      receiptUrl?: string;
    }
  ) => {
    const res = await recordExpenseAction(campaignSlug, milestoneId, {
      title: expenseData.title,
      description: expenseData.description,
      category: expenseData.category,
      amountWei: parseEther(expenseData.amountEth).toString(),
      vendorName: expenseData.vendorName,
      vendorContact: expenseData.vendorContact,
      invoiceNumber: expenseData.invoiceNumber,
      receiptUrl: expenseData.receiptUrl,
      recordedByWallet: account,
    });

    if (res.success) {
      toast.success("Expense logged to public audit ledger!");
      return { success: true };
    } else {
      toast.error(res.error || "Failed to log expense");
      return { success: false, error: res.error };
    }
  };

  return (
    <Web3Context.Provider
      value={{
        mode,
        role,
        account,
        accountName,
        balance,
        isConnected,
        isSimulated,
        switchMode,
        switchRole,
        connectLiveWallet,
        disconnectWallet,
        donate,
        submitEvidence,
        verifyMilestone,
        releaseFunds,
        recordExpense,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error("useWeb3 must be used within a Web3Provider");
  }
  return context;
}
