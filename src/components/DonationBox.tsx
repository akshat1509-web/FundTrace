"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { HeartHandshake, Sparkles, ShieldCheck, CheckCircle2, ArrowRight, Wallet } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatWeiToEth } from "@/lib/money";

interface DonationBoxProps {
  campaignSlug: string;
  campaignTitle: string;
  currencySymbol: string;
}

export function DonationBox({ campaignSlug, campaignTitle, currencySymbol = "ETH" }: DonationBoxProps) {
  const router = useRouter();
  const { donate, isSimulated, accountName, account, isConnected } = useWeb3();

  const [amount, setAmount] = useState<string>("0.5");
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Success Receipt Modal state
  const [receiptData, setReceiptData] = useState<{
    receiptNumber: string;
    txHash: string;
    amountEth: string;
  } | null>(null);

  const presetAmounts = ["0.1", "0.5", "1.0", "2.5"];

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    setIsLoading(true);
    try {
      const res = await donate(
        campaignSlug,
        amount,
        message,
        isAnonymous,
        donorName,
        donorEmail
      );

      if (res.success && res.receiptNumber && res.txHash) {
        setReceiptData({
          receiptNumber: res.receiptNumber,
          txHash: res.txHash,
          amountEth: amount,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-emerald-400" />
            <h3 className="font-bold text-base">Contribute to Escrow</h3>
          </div>
          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
            {currencySymbol} Native
          </span>
        </div>

        <CardContent className="p-6 space-y-5">
          {/* Preset Buttons */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">Select Amount ({currencySymbol})</label>
            <div className="grid grid-cols-4 gap-2">
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`py-2 text-sm font-semibold rounded-md border transition-all ${
                    amount === preset
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount Input */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Custom Amount</label>
            <div className="relative">
              <Input
                type="number"
                step="0.01"
                min="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pr-14 font-semibold text-slate-900"
                placeholder="0.0"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                {currencySymbol}
              </div>
            </div>
          </div>

          {/* Message & Donor Details */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Message (Optional)</label>
              <Input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Why are you supporting this campaign?"
                className="text-xs"
              />
            </div>

            {!isAnonymous && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Your Name (Optional)</label>
                  <Input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Email for Receipt</label>
                  <Input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="text-xs"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="anon"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
              />
              <label htmlFor="anon" className="text-xs text-slate-600 select-none cursor-pointer">
                Donate anonymously (hide name on public transparency page)
              </label>
            </div>
          </div>

          {/* Trust Callout */}
          <div className="rounded-lg bg-emerald-50/80 border border-emerald-200/80 p-3 text-xs text-emerald-900 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>Milestone Protection Guaranteed</span>
            </div>
            <p className="text-[11px] text-emerald-800/90 leading-tight">
              Your funds are deposited directly into the smart contract escrow. The NGO cannot withdraw without independent auditor verification.
            </p>
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleDonate}
            disabled={isLoading || !amount || parseFloat(amount) <= 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold h-11 shadow-sm gap-2"
          >
            {isLoading ? (
              <span>Confirming on-chain...</span>
            ) : (
              <>
                <span>Donate {amount ? `${amount} ${currencySymbol}` : ""}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>

          {isSimulated && (
            <div className="text-[11px] text-center text-slate-400 font-mono">
              Demo Wallet: {accountName}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Success Receipt Modal */}
      {receiptData && (
        <Dialog open={!!receiptData} onOpenChange={() => setReceiptData(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="text-center sm:text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-2">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <DialogTitle className="text-xl font-bold">Donation Verified & Escrowed!</DialogTitle>
              <DialogDescription>
                Your contribution is safely locked into the smart contract escrow.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Contributed:</span>
                  <span className="font-bold text-slate-900">{receiptData.amountEth} {currencySymbol}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Receipt Number:</span>
                  <span className="font-mono font-semibold text-emerald-700">{receiptData.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tx Reference:</span>
                  <span className="font-mono text-xs text-slate-600 truncate max-w-[200px]">{receiptData.txHash}</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 text-center">
                You can track how your contribution is proportionally allocated across completed milestone releases and remaining escrow funds at any time.
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="w-1/2"
                  onClick={() => setReceiptData(null)}
                >
                  Close
                </Button>
                <Button
                  className="w-1/2 bg-slate-900 hover:bg-slate-800 text-white gap-1.5"
                  onClick={() => router.push(`/donations/${receiptData.receiptNumber}`)}
                >
                  <span>Track My Donation</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
