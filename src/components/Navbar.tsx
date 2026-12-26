"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Wallet,
  Users,
  Building2,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { useWeb3, DEMO_ACCOUNTS, UserRole, Web3Mode } from "@/context/Web3Context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { truncateAddress } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function Navbar() {
  const pathname = usePathname();
  const {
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
  } = useWeb3();

  const [isPersonaOpen, setIsPersonaOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Brand Logo & Links */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-slate-900 hover:opacity-90">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span>
              Fund<span className="text-emerald-600">Trace</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
            <Link
              href="/campaigns"
              className={`transition-colors hover:text-slate-900 ${
                pathname.startsWith("/campaigns") ? "text-emerald-600 font-semibold" : ""
              }`}
            >
              Explore Campaigns
            </Link>
            <Link
              href="/ngo"
              className={`transition-colors hover:text-slate-900 ${
                pathname.startsWith("/ngo") ? "text-emerald-600 font-semibold" : ""
              }`}
            >
              NGO Portal
            </Link>
            <Link
              href="/verifier"
              className={`transition-colors hover:text-slate-900 ${
                pathname.startsWith("/verifier") ? "text-emerald-600 font-semibold" : ""
              }`}
            >
              Verifier Hub
            </Link>
          </nav>
        </div>

        {/* Right Actions: Mode Toggle & Persona Switcher */}
        <div className="flex items-center gap-3">
          {/* Mode Switcher (Demo vs Live) */}
          <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
            <button
              onClick={() => switchMode("DEMO")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-all ${
                mode === "DEMO"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>Demo Mode</span>
            </button>
            <button
              onClick={() => switchMode("LIVE")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-all ${
                mode === "LIVE"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Wallet className="h-3 w-3" />
              <span>Live Web3</span>
            </button>
          </div>

          {/* Persona / Wallet Dialog Trigger */}
          <Dialog open={isPersonaOpen} onOpenChange={setIsPersonaOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 border-slate-300 h-9 font-medium">
                {role === "DONOR" && <Users className="h-4 w-4 text-blue-600" />}
                {role === "NGO_ADMIN" && <Building2 className="h-4 w-4 text-emerald-600" />}
                {role === "VERIFIER" && <CheckCircle2 className="h-4 w-4 text-purple-600" />}
                
                <div className="flex flex-col items-start text-left leading-none">
                  <span className="text-xs font-semibold text-slate-800">
                    {mode === "DEMO" ? DEMO_ACCOUNTS[role].name.split(" ")[0] : truncateAddress(account)}
                  </span>
                  <span className="text-[10px] text-slate-500">{balance} ETH</span>
                </div>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-emerald-600" />
                  <span>Interactive Role & Wallet Switcher</span>
                </DialogTitle>
                <DialogDescription>
                  Switch between stakeholder personas to evaluate the entire FundTrace lifecycle in seconds.
                </DialogDescription>
              </DialogHeader>

              {mode === "DEMO" ? (
                <div className="space-y-3 py-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Instant Demo Stakeholders
                  </div>

                  {(["DONOR", "NGO_ADMIN", "VERIFIER"] as UserRole[]).map((r) => {
                    const acc = DEMO_ACCOUNTS[r];
                    const isSelected = role === r;
                    return (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setIsPersonaOpen(false);
                        }}
                        className={`w-full flex items-start gap-3 rounded-lg p-3 text-left border transition-all ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-500"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            r === "DONOR"
                              ? "bg-blue-100 text-blue-700"
                              : r === "NGO_ADMIN"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-purple-100 text-purple-700"
                          }`}
                        >
                          {r === "DONOR" && <Users className="h-4 w-4" />}
                          {r === "NGO_ADMIN" && <Building2 className="h-4 w-4" />}
                          {r === "VERIFIER" && <CheckCircle2 className="h-4 w-4" />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-slate-900">{acc.name}</span>
                            <Badge variant={r === "DONOR" ? "info" : r === "NGO_ADMIN" ? "success" : "purple"}>
                              {r === "DONOR" ? "Donor" : r === "NGO_ADMIN" ? "NGO" : "Auditor"}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{acc.description}</p>
                          <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400 font-mono">
                            <span>{truncateAddress(acc.address, 6)}</span>
                            <span>•</span>
                            <span className="text-slate-700 font-semibold">{acc.balanceEth} ETH</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800">
                    <span className="font-semibold">Demo Mode Active:</span> Transactions generate simulated state updates with deterministic block confirmation.
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  {isConnected ? (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Connected Wallet</div>
                        <div className="font-mono text-sm font-semibold text-slate-900 break-all">{account}</div>
                        <div className="text-xs text-slate-600 mt-1">Balance: {balance} ETH</div>
                      </div>
                      <Button variant="destructive" className="w-full" onClick={disconnectWallet}>
                        Disconnect Wallet
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-600">
                        Connect your browser Web3 wallet (MetaMask, Coinbase, Rainbow) to interact with live Sepolia testnet smart contracts.
                      </p>
                      <Button className="w-full bg-slate-900 hover:bg-slate-800" onClick={connectLiveWallet}>
                        Connect Injected Wallet
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
