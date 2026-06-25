import React, { useState } from "react";
import {
  FileText,
  Printer,
  Download,
  Calendar,
  User,
  ShieldCheck,
  Building,
  TrendingUp,
  Award
} from "lucide-react";
import CompanyLogo from "./CompanyLogo";

interface ReportingModuleProps {
  auditStats: {
    priceExceptionsCount: number;
    unauthorizedDiscountsCount: number;
    dispatchExceptionsCount: number;
    blacklistedViolationsCount: number;
    claimViolationsCount: number;
    potentialRevenueLeakage: number;
    totalRecordsChecked: number;
  };
}

export default function ReportingModule({ auditStats }: ReportingModuleProps) {
  // States
  const [auditorName, setAuditorName] = useState("Kesavan Kesavan"); // Standard auditor name based on email prefix or custom name
  const [reportDate, setReportDate] = useState("2026-06-25");
  const [scopeNotes, setScopeNotes] = useState(
    "Comprehensive internal audit review covering price master compliance, authorized discount parameters, gate-pass logistics logs, customer risk blocks, and distributor claiming protocols for Q2 2026."
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* 1. REPORT CONTROLS (4 Cols) */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md flex flex-col gap-4.5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Report Parameters
          </h3>
          
          {/* Auditor Name Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span>Lead Auditor Name</span>
            </label>
            <input
              type="text"
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
              value={auditorName}
              onChange={(e) => setAuditorName(e.target.value)}
            />
          </div>

          {/* Audit Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Audit Clearance Date</span>
            </label>
            <input
              type="date"
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
            />
          </div>

          {/* Scope notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              <span>Scope of Examination</span>
            </label>
            <textarea
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all min-h-24 leading-relaxed"
              value={scopeNotes}
              onChange={(e) => setScopeNotes(e.target.value)}
            />
          </div>

          {/* Export Action Buttons */}
          <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/50">
            <button
              onClick={handlePrint}
              className="w-full py-2.5 text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print Executive PDF</span>
            </button>
            <p className="text-[10px] text-center text-slate-400 leading-normal">
              Selecting 'Print' generates an offline vector-compatible PDF with nested high-contrast company headers.
            </p>
          </div>

        </div>
      </div>

      {/* 2. PRINT PREVIEW PANEL (8 Cols) */}
      <div className="lg:col-span-8">
        {/* Printable Executive Document Sheet */}
        <div id="printable-report" className="bg-white text-slate-900 p-8 md:p-12 rounded-2xl border border-slate-200 shadow-xl max-w-4xl mx-auto font-serif min-h-[1050px] flex flex-col justify-between">
          
          {/* Sheet Body Container */}
          <div>
            {/* Elegant Header containing CAP AI Logo */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-slate-900 pb-6 mb-8 gap-4">
              <div className="flex items-center gap-4.5">
                <CompanyLogo size="lg" showText={false} lightMode={true} />
                <div>
                  <h1 className="text-2xl font-bold font-display text-slate-950 tracking-tight leading-tight uppercase">
                    CAP AI Advisory
                  </h1>
                  <p className="text-xs text-slate-500 font-sans tracking-wide">
                    Enterprise Risk & Controls Advisory Services
                  </p>
                </div>
              </div>
              <div className="text-right font-sans">
                <span className="text-[10px] font-bold text-sky-600 uppercase bg-sky-50 px-2 py-1 rounded-md">
                  CONFIDENTIAL AUDIT REPORT
                </span>
                <p className="text-xs text-slate-500 mt-1.5 font-mono">Date: {reportDate}</p>
                <p className="text-xs text-slate-500 font-mono">Ref: AUD-SND-2026-04</p>
              </div>
            </div>

            {/* Document Title */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-950 uppercase tracking-wide font-sans mb-2">
                Sales & Distribution Audit Analytics
              </h2>
              <div className="h-0.5 w-20 bg-sky-500" />
            </div>

            {/* Auditor Metadata Table */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4.5 bg-slate-50 rounded-xl border border-slate-200/60 font-sans text-xs mb-8">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lead Auditor</p>
                <p className="font-semibold text-slate-800 mt-1">{auditorName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Entity</p>
                <p className="font-semibold text-slate-800 mt-1">CAP AI Retailers Corp</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scope Limit</p>
                <p className="font-semibold text-slate-800 mt-1">S&D Ledger Verification</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Operational Status</p>
                <p className="font-bold text-rose-600 mt-1">Control Gaps Identified</p>
              </div>
            </div>

            {/* Scope of Examination Section */}
            <div className="mb-8 font-sans">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                I. SCOPE & OBJECTIVE
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed text-justify">
                {scopeNotes}
              </p>
            </div>

            {/* Executive Findings Summary */}
            <div className="mb-8 font-sans">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                II. CORE LEAKAGE SUMMARY METRICS
              </h3>
              
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">TOTAL CHECKED</span>
                  <p className="text-lg font-bold text-slate-800 mt-1 font-mono">{auditStats.totalRecordsChecked}</p>
                </div>
                <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/30 text-center">
                  <span className="text-[9px] font-bold text-rose-500 uppercase tracking-wider">FLAGGED ANOMALIES</span>
                  <p className="text-lg font-bold text-rose-600 mt-1 font-mono">{auditStats.priceExceptionsCount + auditStats.unauthorizedDiscountsCount + auditStats.dispatchExceptionsCount}</p>
                </div>
                <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/30 text-center">
                  <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">REVENUE IMPACT</span>
                  <p className="text-lg font-bold text-amber-600 mt-1 font-mono">₹{auditStats.potentialRevenueLeakage.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>

            {/* Specific Observations Bulletins */}
            <div className="mb-8 font-sans">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                III. CRITICAL CONTROL REVIEWS
              </h3>
              
              <ul className="flex flex-col gap-3 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="h-4 w-4 bg-sky-100 text-sky-700 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <span className="font-bold text-slate-900">Price Compliance Variance:</span> Verified Approved Master pricing lists against actual billed values. Found <span className="font-semibold text-rose-600">{auditStats.priceExceptionsCount} mismatches</span>, leading to direct margin concessions.
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="h-4 w-4 bg-sky-100 text-sky-700 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <span className="font-bold text-slate-900">Discount Policy & Gift Scheme Auditing:</span> Bypassing of automated validation thresholds led to <span className="font-semibold text-rose-600">{auditStats.unauthorizedDiscountsCount} flagged transactions</span>. High-leakage parameters found in weekend salesman cycles.
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="h-4 w-4 bg-sky-100 text-sky-700 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <span className="font-bold text-slate-900">Dispatch, Invoicing & Gate-Pass Reconciliation:</span> Physical inventories left docks without corresponding billing triggers, creating cargo-variance leakages.
                  </div>
                </li>
              </ul>
            </div>

          </div>

          {/* Sheet Footer */}
          <div className="border-t border-slate-200 pt-6 mt-8 flex justify-between items-center font-sans text-[10px] text-slate-400">
            <div className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Verified Secure Audit Report • CAP AI Advisory Core</span>
            </div>
            <div>
              <span>Page 1 of 1</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
