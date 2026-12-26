import Link from "next/link";
import { ArrowRight, ShieldCheck, CheckCircle2, Lock, Eye, BarChart3, Coins, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50/50 to-slate-100/50 py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Milestone-Gated Smart Contract Escrow</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Know exactly <span className="text-emerald-600 underline decoration-emerald-300 decoration-wavy">where every rupee goes</span>.
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed">
              Donations locked in on-chain escrow. Funds released in strict tranches only when NGOs provide verifiable milestone evidence approved by authorized auditors.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/campaigns">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-sm gap-2">
                  <span>Explore Transparency Pages</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/ngo">
                <Button size="lg" variant="outline" className="border-slate-300 font-medium">
                  NGO Organization Portal
                </Button>
              </Link>
            </div>
          </div>

          {/* Workflow Diagram Bar */}
          <div className="mt-14 max-w-4xl mx-auto rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 text-center">
              The 100% Verifiable FundTrace Lifecycle
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
              {[
                { step: "1", title: "Donation", desc: "Native token transfer" },
                { step: "2", title: "Escrow Lock", desc: "Contract vaults funds" },
                { step: "3", title: "Milestone", desc: "NGO completes work" },
                { step: "4", title: "Verification", desc: "Auditor approves proof" },
                { step: "5", title: "Fund Release", desc: "Tranche paid to NGO" },
                { step: "6", title: "Expenses", desc: "Line-item audit trail" },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center mb-1.5">
                    {item.step}
                  </span>
                  <span className="text-xs font-bold text-slate-800">{item.title}</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Highlights */}
      <section className="py-16 container mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Real accountability built into financial code
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            No empty claims. FundTrace enforces mathematical invariants on-chain while providing granular expense transparency off-chain.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                <Lock className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Smart Contract Escrow</CardTitle>
              <CardDescription>
                NGOs cannot withdraw lump sums. Funds stay locked in the contract until milestone deliverables are met.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
                <Eye className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Proportional Money Trail</CardTitle>
              <CardDescription>
                Every donor receives a personalized breakdown showing their exact proportional share across active and completed milestones.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center mb-2">
                <BarChart3 className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Granular Expense Ledger</CardTitle>
              <CardDescription>
                Released tranches must be accounted for with categorized line items, vendor receipts, and public invoices.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </div>
  );
}
