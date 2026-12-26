import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "@/context/Web3Context";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "sonner";
import { ShieldCheck } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "FundTrace | Decentralized Donation Tracking & Milestone Escrow",
  description:
    "Follow your donation from on-chain escrow to milestone verification and granular expense spending. 100% transparent and verifiable.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-slate-50/50 text-slate-900 font-sans">
        <Web3Provider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Toaster richColors position="top-right" />

          {/* Global Footer */}
          <footer className="border-t border-slate-200 bg-white py-8 text-slate-500 text-xs">
            <div className="container mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span className="font-semibold text-slate-700">FundTrace Infrastructure</span>
                <span>— Decentralized Milestone-Gated Escrow</span>
              </div>
              <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                <span>Smart Contract Escrow Invariants</span>
                <span>•</span>
                <span>Proportional Allocation Model</span>
                <span>•</span>
                <span>Verifiable Expense Ledger</span>
              </div>
            </div>
          </footer>
        </Web3Provider>
      </body>
    </html>
  );
}
