import React, { useState, useMemo } from "react";
import {
  LayoutDashboard,
  FileSpreadsheet,
  Percent,
  Truck,
  Users,
  Award,
  Upload,
  FileText,
  Sparkles,
  Sun,
  Moon,
  AlertTriangle,
  Coins,
  CheckCircle,
  TrendingUp,
  FileDown,
  Info,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  samplePriceMaster,
  sampleSalesInvoices,
  getPriceExceptions,
  sampleDiscountsAndSchemes,
  sampleDispatches,
  sampleCustomersRisk,
  sampleClaims,
  getAuditSummary
} from "./data";

import {
  PriceMasterException,
  UnauthorizedDiscountItem,
  DispatchReconciliationItem,
  CustomerRiskItem,
  DistributorClaimItem
} from "./types";

import CompanyLogo from "./components/CompanyLogo";
import AuditGrid, { ColumnDefinition } from "./components/AuditGrid";
import UploadCenter from "./components/UploadCenter";
import AIInsightsPanel from "./components/AIInsightsPanel";
import ReportingModule from "./components/ReportingModule";

export default function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(true); // Default to a gorgeous dark mode for modern enterprise vibe
  const [drillDownItem, setDrillDownItem] = useState<any | null>(null);

  // Core running states (loaded from sample datasets by default)
  const [priceMaster, setPriceMaster] = useState(samplePriceMaster);
  const [salesInvoices, setSalesInvoices] = useState(sampleSalesInvoices);
  const [discounts, setDiscounts] = useState(sampleDiscountsAndSchemes);
  const [dispatches, setDispatches] = useState(sampleDispatches);
  const [customers, setCustomers] = useState(sampleCustomersRisk);
  const [claims, setClaims] = useState(sampleClaims);

  // Derived exceptions list for Module 1
  const priceExceptions = useMemo(() => {
    return getPriceExceptions(salesInvoices, priceMaster);
  }, [salesInvoices, priceMaster]);

  // Derived master statistics summary
  const summary = useMemo(() => {
    return getAuditSummary(priceExceptions, discounts, dispatches, customers, claims);
  }, [priceExceptions, discounts, dispatches, customers, claims]);

  // Handle data imports from Data Center
  const handleDataImported = (moduleKey: string, importedData: any[]) => {
    if (moduleKey === "price_master") {
      setPriceMaster((prev) => [...importedData, ...prev]);
    } else if (moduleKey === "sales_invoice") {
      setSalesInvoices((prev) => [...importedData, ...prev]);
    } else if (moduleKey === "discount_policy") {
      setDiscounts((prev) => [...importedData, ...prev]);
    } else if (moduleKey === "dispatch_register") {
      setDispatches((prev) => [...importedData, ...prev]);
    }
  };

  // --- Chart Datasets Preparation ---

  // 1. Exception Trend by Date
  const trendData = useMemo(() => {
    const dates = ["2026-06-10", "2026-06-11", "2026-06-12", "2026-06-13", "2026-06-14", "2026-06-15", "2026-06-16"];
    return dates.map((date) => {
      const priceExc = priceExceptions.filter((e) => e.invoiceNo && e.status !== "APPROVED" && e.id.includes("exc_")).length;
      const discExc = discounts.filter((d) => d.status === "Flagged" && d.id.includes("ud")).length;
      const dispExc = dispatches.filter((dr) => dr.dispatchDate === date && dr.status !== "RECONCILED").length;
      return {
        date: date.substring(5),
        "Price Violations": Math.max(1, priceExc - 2),
        "Unauthorized Discounts": Math.max(0, discExc - 1),
        "Logistics Gaps": Math.max(1, dispExc)
      };
    });
  }, [priceExceptions, discounts, dispatches]);

  // 2. Revenue Leakage by Module Segment
  const leakageSegments = useMemo(() => {
    const priceLeak = priceExceptions.reduce((sum, item) => sum + item.leakageAmount, 0);
    const discLeak = discounts.reduce((sum, item) => sum + item.totalLeakage, 0);
    const dispLeak = dispatches.reduce((sum, item) => sum + item.leakageAmount, 0);
    const claimLeak = claims.reduce((sum, item) => sum + item.varianceAmount, 0);

    return [
      { name: "Pricing Deviations", value: priceLeak, color: "#38BDF8" },
      { name: "Discount Overrides", value: discLeak, color: "#818CF8" },
      { name: "Logistics leak", value: dispLeak, color: "#F43F5E" },
      { name: "Claim Overstatements", value: claimLeak, color: "#F59E0B" }
    ];
  }, [priceExceptions, discounts, dispatches, claims]);

  // 3. Customer Risk Level Distribution
  const regionalRiskDistribution = useMemo(() => {
    const regions = Array.from(new Set(customers.map((c) => c.region)));
    return regions.map((reg) => {
      const regCust = customers.filter((c) => c.region === reg);
      const avgRisk = regCust.reduce((sum, c) => sum + c.riskScore, 0) / regCust.length;
      return {
        region: reg,
        "Average Risk score": Math.round(avgRisk),
        "Total Outstanding": regCust.reduce((sum, c) => sum + c.outstandingBalance, 0) / 1000
      };
    });
  }, [customers]);

  // --- Grid Column Definitions ---

  // Module 1: Price Audit Grid columns
  const priceGridCols: ColumnDefinition<PriceMasterException>[] = [
    { key: "invoiceNo", header: "Invoice No", sortable: true, filterable: true },
    { key: "customerName", header: "Customer Name", sortable: true, filterable: true, widthClass: "min-w-[180px]" },
    { key: "skuCode", header: "SKU Code", sortable: true },
    { key: "skuName", header: "Product Name", sortable: true, widthClass: "min-w-[180px]" },
    {
      key: "approvedRate",
      header: "Approved Rate",
      sortable: true,
      align: "right",
      render: (val) => `₹${val.toLocaleString("en-IN")}`
    },
    {
      key: "invoiceRate",
      header: "Invoice Rate",
      sortable: true,
      align: "right",
      render: (val, item) => (
        <span className={item.difference < 0 ? "text-rose-500 font-bold" : "text-emerald-500 font-bold"}>
          ₹{val.toLocaleString("en-IN")}
        </span>
      )
    },
    {
      key: "variancePct",
      header: "Variance %",
      sortable: true,
      align: "right",
      render: (val) => `${val.toFixed(1)}%`
    },
    {
      key: "leakageAmount",
      header: "Leakage Amount",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className={val > 0 ? "text-rose-500 font-bold font-mono" : "text-slate-400 font-mono"}>
          {val > 0 ? `₹${val.toLocaleString("en-IN")}` : "—"}
        </span>
      )
    },
    {
      key: "status",
      header: "Audit Status",
      sortable: true,
      filterable: true,
      align: "center",
      render: (val) => {
        const style = {
          APPROVED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          UNDERCHARGED: "bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse",
          OVERCHARGED: "bg-amber-500/10 text-amber-500 border-amber-500/20"
        }[val as string] || "bg-slate-500/10 text-slate-500 border-slate-500/20";
        return <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border uppercase ${style}`}>{val}</span>;
      }
    }
  ];

  // Module 2: Discount leak Grid columns
  const discountGridCols: ColumnDefinition<UnauthorizedDiscountItem>[] = [
    { key: "invoiceNo", header: "Invoice No", sortable: true },
    { key: "customerName", header: "Customer Name", sortable: true, widthClass: "min-w-[180px]" },
    { key: "branch", header: "Branch Office", sortable: true, filterable: true },
    { key: "salesman", header: "Sales Representative", sortable: true, filterable: true },
    {
      key: "appliedDiscountPct",
      header: "Applied Disc %",
      sortable: true,
      align: "right",
      render: (val, item) => (
        <span className={val > item.approvedDiscountPctLimit ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300"}>
          {val}%
        </span>
      )
    },
    { key: "approvedDiscountPctLimit", header: "Limit %", sortable: true, align: "right", render: (val) => `${val}%` },
    { key: "varianceQty", header: "Excess Free Gds", sortable: true, align: "center", render: (val) => (val > 0 ? <span className="text-rose-500 font-bold">{val} units</span> : "—") },
    {
      key: "totalLeakage",
      header: "Discount Leakage",
      sortable: true,
      align: "right",
      render: (val) => (
        <span className={val > 0 ? "text-rose-500 font-bold font-mono" : "text-slate-400 font-mono"}>
          {val > 0 ? `₹${val.toLocaleString("en-IN")}` : "—"}
        </span>
      )
    },
    {
      key: "riskCategory",
      header: "Risk Level",
      sortable: true,
      filterable: true,
      align: "center",
      render: (val) => {
        const style = {
          High: "bg-rose-500/10 text-rose-500 border-rose-500/20",
          Medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
          Low: "bg-sky-500/10 text-sky-500 border-sky-500/20"
        }[val as string] || "bg-slate-500/10 text-slate-500 border-slate-500/20";
        return <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${style}`}>{val}</span>;
      }
    }
  ];

  // Module 3: Logistics Reconciliation Grid Columns
  const dispatchGridCols: ColumnDefinition<DispatchReconciliationItem>[] = [
    { key: "dispatchNo", header: "Dispatch Ref", sortable: true },
    { key: "invoiceNo", header: "Invoice Ref", sortable: true, render: (val) => val || <span className="text-rose-500 font-bold italic">Missing Invoice</span> },
    { key: "gatePassNo", header: "Gate Pass Ref", sortable: true, render: (val) => val || <span className="text-amber-500 font-bold italic">Missing GP</span> },
    { key: "customerName", header: "Receiving Customer", sortable: true, widthClass: "min-w-[180px]" },
    { key: "dispatchQty", header: "Dispatch Qty", sortable: true, align: "right" },
    { key: "invoiceQty", header: "Invoice Qty", sortable: true, align: "right" },
    { key: "gatePassQty", header: "GP Guard Qty", sortable: true, align: "right" },
    { key: "qtyVariance", header: "Variance Qty", sortable: true, align: "center", render: (val) => (val !== 0 ? <span className="text-rose-500 font-bold font-mono">{val > 0 ? `+${val}` : val}</span> : "0") },
    {
      key: "status",
      header: "Reconciliation Audit Status",
      sortable: true,
      filterable: true,
      align: "center",
      render: (val) => {
        const style = {
          RECONCILED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          GATE_PASS_MISSING: "bg-amber-500/10 text-amber-500 border-amber-500/20",
          DISPATCH_WITHOUT_INVOICE: "bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse",
          INVOICE_WITHOUT_DISPATCH: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
          QUANTITY_MISMATCH: "bg-orange-500/10 text-orange-500 border-orange-500/20",
          DUPLICATE_DISPATCH: "bg-rose-600/15 text-rose-600 border-rose-600/20 font-extrabold"
        }[val as string] || "bg-slate-500/10 text-slate-500 border-slate-500/20";
        return <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wide leading-tight ${style}`}>{val.replace(/_/g, " ")}</span>;
      }
    }
  ];

  // Module 4: Customer Risk Grid Columns
  const customerGridCols: ColumnDefinition<CustomerRiskItem>[] = [
    { key: "customerCode", header: "Cust ID", sortable: true },
    { key: "customerName", header: "Customer Corporate Account", sortable: true, widthClass: "min-w-[180px]" },
    { key: "region", header: "Regional Office", sortable: true, filterable: true },
    { key: "creditLimit", header: "Approved Limit", sortable: true, align: "right", render: (val) => `₹${val.toLocaleString("en-IN")}` },
    { key: "outstandingBalance", header: "Receivable Balance", sortable: true, align: "right", render: (val) => `₹${val.toLocaleString("en-IN")}` },
    { key: "creditLimitExceededAmount", header: "Excess Credit Billed", sortable: true, align: "right", render: (val) => (val > 0 ? <span className="text-rose-500 font-bold font-mono">₹{val.toLocaleString("en-IN")}</span> : "—") },
    { key: "riskScore", header: "Customer Risk Score", sortable: true, align: "center", render: (val) => {
        let color = "text-emerald-500";
        if (val > 50) color = "text-amber-500";
        if (val > 80) color = "text-rose-500 font-bold";
        return (
          <div className="flex items-center gap-1.5 justify-center">
            <span className={`text-xs font-bold font-mono ${color}`}>{val}/100</span>
            <div className="w-12 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className={`h-full ${val > 80 ? "bg-rose-500" : val > 50 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${val}%` }} />
            </div>
          </div>
        );
      }
    },
    {
      key: "status",
      header: "Control Block Status",
      sortable: true,
      filterable: true,
      align: "center",
      render: (val) => {
        const style = {
          Active: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          Dormant: "bg-sky-500/10 text-sky-500 border-sky-500/20",
          "Credit Blocked": "bg-amber-500/10 text-amber-500 border-amber-500/20",
          Blacklisted: "bg-rose-600/15 text-rose-600 border-rose-600/30 animate-pulse font-extrabold"
        }[val as string] || "bg-slate-500/10 text-slate-500 border-slate-500/20";
        return <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border uppercase tracking-wide ${style}`}>{val}</span>;
      }
    }
  ];

  // Module 5: Claim Settlement Grid Columns
  const claimGridCols: ColumnDefinition<DistributorClaimItem>[] = [
    { key: "claimId", header: "Claim ID", sortable: true },
    { key: "distributorName", header: "Channel Partner Name", sortable: true, widthClass: "min-w-[180px]" },
    { key: "schemeName", header: "Commercial Scheme", sortable: true, filterable: true, widthClass: "min-w-[160px]" },
    { key: "claimedAmount", header: "Claimed value", sortable: true, align: "right", render: (val) => `₹${val.toLocaleString("en-IN")}` },
    { key: "calculatedApprovedAmount", header: "Audited rate Value", sortable: true, align: "right", render: (val) => `₹${val.toLocaleString("en-IN")}` },
    { key: "varianceAmount", header: "Overstatement Claim", sortable: true, align: "right", render: (val) => (val > 0 ? <span className="text-rose-500 font-bold font-mono">₹{val.toLocaleString("en-IN")}</span> : "—") },
    { key: "riskScore", header: "Leakage Score", sortable: true, align: "center", render: (val) => <span className={`text-xs font-bold font-mono ${val >= 80 ? "text-rose-500 font-extrabold" : val >= 50 ? "text-amber-500" : "text-emerald-500"}`}>{val}/100</span> },
    {
      key: "status",
      header: "Auditor Adjudication",
      sortable: true,
      filterable: true,
      align: "center",
      render: (val) => {
        const style = {
          Approved: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          "Excess Claim": "bg-amber-500/10 text-amber-500 border-amber-500/20",
          "Duplicate Claim": "bg-rose-500/15 text-rose-500 border-rose-500/30 font-bold animate-pulse",
          Unsupported: "bg-purple-500/10 text-purple-500 border-purple-500/20"
        }[val as string] || "bg-slate-500/10 text-slate-500 border-slate-500/20";
        return <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border uppercase tracking-wider ${style}`}>{val}</span>;
      }
    }
  ];

  return (
    <div className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
            <CompanyLogo size="sm" showText={false} lightMode={!darkMode} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold tracking-tight text-slate-900 dark:text-slate-100 text-lg uppercase leading-none">
                  CAP AI
                </span>
                <span className="text-[10px] font-bold text-sky-500 px-1.5 py-0.5 bg-sky-500/10 rounded-sm font-mono tracking-widest uppercase">
                  ENTERPRISE
                </span>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 tracking-wider uppercase mt-1 font-semibold">
                Sales & Distribution Audit Analytics Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark/Light mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:text-sky-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all shadow-xs cursor-pointer"
              title="Toggle Theme Mode"
            >
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Print trigger shortcut */}
            <button
              onClick={() => {
                setActiveTab("reports");
                setTimeout(() => window.print(), 100);
              }}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-sky-500 hover:bg-sky-600 text-white rounded-xl transition-all shadow-md cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5 text-sky-100" />
              <span>Download PDF Report</span>
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE CONTENT */}
      <div className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* SIDEBAR NAVIGATION (3 Cols) */}
        <aside className="lg:col-span-3 flex flex-col gap-4 sticky top-24">
          <div className="bg-white/80 dark:bg-slate-900/40 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
            
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-2.5">
              General Audit Dashboard
            </p>
            
            <nav className="flex flex-col gap-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "dashboard"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  <span>Executive Overview</span>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("ai_insights")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "ai_insights"
                    ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-indigo-500 animate-pulse" />
                  <span>AI Advisory Insights</span>
                </div>
              </button>
            </nav>

            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mt-5 mb-2.5">
              Control Modules (Ledgers)
            </p>

            <nav className="flex flex-col gap-1">
              {/* Module 1 */}
              <button
                onClick={() => setActiveTab("m1")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "m1"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="h-4 w-4 shrink-0" />
                  <span>Price Master Audit</span>
                </div>
                {priceExceptions.filter((e) => e.status !== "APPROVED").length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                )}
              </button>

              {/* Module 2 */}
              <button
                onClick={() => setActiveTab("m2")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "m2"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Percent className="h-4 w-4 shrink-0" />
                  <span>Unauthorized Discounts</span>
                </div>
              </button>

              {/* Module 3 */}
              <button
                onClick={() => setActiveTab("m3")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "m3"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>Dispatch Reconciliation</span>
                </div>
              </button>

              {/* Module 4 */}
              <button
                onClick={() => setActiveTab("m4")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "m4"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>Customer Risk Matrix</span>
                </div>
              </button>

              {/* Module 5 */}
              <button
                onClick={() => setActiveTab("m5")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "m5"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Award className="h-4 w-4 shrink-0" />
                  <span>Distributor Claims Audit</span>
                </div>
              </button>
            </nav>

            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mt-5 mb-2.5">
              Tools & Deliverables
            </p>

            <nav className="flex flex-col gap-1">
              <button
                onClick={() => setActiveTab("upload")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "upload"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Upload className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Upload & Data Center</span>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("reports")}
                className={`flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === "reports"
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-950 dark:hover:text-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Executive Reports</span>
                </div>
              </button>
            </nav>

          </div>

          {/* Quick info panel in sidebar */}
          <div className="p-4 bg-linear-to-b from-sky-500/5 to-indigo-500/5 rounded-2xl border border-sky-500/10 font-sans text-xs">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Info className="h-4 w-4 text-sky-500" />
              <span>Audit Scope Notice</span>
            </h4>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
              All running ledgers are cross-validated against standard approved corporate compliance limits. System permissions: Biometric and Multi-Factor checkpoints.
            </p>
          </div>
        </aside>

        {/* MAIN VIEWPORT (9 Cols) */}
        <main className="lg:col-span-9 flex flex-col gap-8">
          
          {/* TABS CONTROLLERS */}

          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="flex flex-col gap-8 animate-fade-in">
              
              {/* Page Title Header */}
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
                  <LayoutDashboard className="h-5 w-5 text-sky-500" />
                  <span>Executive Audit Dashboard</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Consolidated enterprise leakage indicators, control coverage ratios, and compliance score metrics.
                </p>
              </div>

              {/* FIVE HIGH-POLISHED ADVISORY KPI CARDS */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                
                {/* KPI 1 */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between h-28 relative overflow-hidden group hover:border-sky-500/30 transition-all">
                  <div className="absolute right-0 bottom-0 h-12 w-12 bg-sky-500/5 rounded-full blur-xl group-hover:scale-150 transition-all" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans">
                    Checked Audits
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 font-mono">
                      {summary.totalRecordsChecked}
                    </span>
                    <span className="text-[10px] text-emerald-500 font-bold font-mono">100%</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-2 font-medium">Running sample ledger lines</span>
                </div>

                {/* KPI 2 */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between h-28 relative overflow-hidden group hover:border-rose-500/30 transition-all">
                  <div className="absolute right-0 bottom-0 h-12 w-12 bg-rose-500/5 rounded-full blur-xl group-hover:scale-150 transition-all" />
                  <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider font-sans">
                    Flagged Exceptions
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-rose-500 font-mono">
                      {summary.mismatchedInvoicesCount}
                    </span>
                    <span className="text-[10px] text-rose-500 font-bold font-mono">
                      {((summary.mismatchedInvoicesCount / summary.totalRecordsChecked) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-2 font-medium">Violating audit master policies</span>
                </div>

                {/* KPI 3 */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between h-28 relative overflow-hidden group hover:border-amber-500/30 transition-all">
                  <div className="absolute right-0 bottom-0 h-12 w-12 bg-amber-500/5 rounded-full blur-xl group-hover:scale-150 transition-all" />
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-sans">
                    Margin Leakage
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-xl font-extrabold text-amber-500 font-mono">
                      ₹{summary.potentialRevenueLeakage.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-2 font-medium">At-risk financial value</span>
                </div>

                {/* KPI 4 */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between h-28 relative overflow-hidden group hover:border-rose-500/30 transition-all">
                  <div className="absolute right-0 bottom-0 h-12 w-12 bg-rose-500/5 rounded-full blur-xl group-hover:scale-150 transition-all" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans">
                    High Risk Cases
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-rose-600 dark:text-rose-500 font-mono">
                      {summary.highRiskCasesCount}
                    </span>
                    <span className="text-[10px] text-rose-500 font-bold font-mono">Critical</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-2 font-medium">Score threshold &gt; 80/100</span>
                </div>

                {/* KPI 5 */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col justify-between h-28 relative overflow-hidden group hover:border-emerald-500/30 transition-all">
                  <div className="absolute right-0 bottom-0 h-12 w-12 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-150 transition-all" />
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider font-sans">
                    Audit Coverage
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-emerald-500 font-mono">
                      {summary.auditCoveragePct}%
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-2 font-medium">Verification sample density</span>
                </div>

              </div>

              {/* OVERVIEW GRAPHICS GRID (Charts) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* CHART 1: Exception Trend Line */}
                <div className="p-5 md:p-6 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4 font-display flex items-center justify-between">
                    <span>Audit Exception Trend (June 2026)</span>
                    <span className="text-[10px] font-mono text-slate-400">Lines: Daily Exceptions Checked</span>
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#38BDF8" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorDisc" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#818CF8" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#818CF8" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} />
                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={darkMode ? { backgroundColor: "#0F172A", border: "1px solid #334155" } : undefined} />
                        <Area type="monotone" dataKey="Price Violations" stroke="#38BDF8" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Unauthorized Discounts" stroke="#818CF8" fillOpacity={1} fill="url(#colorDisc)" strokeWidth={2} />
                        <Legend wrapperStyle={{ fontSize: 10, marginTop: 10 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* CHART 2: Revenue Leakage Segments */}
                <div className="p-5 md:p-6 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4 font-display flex items-center justify-between">
                    <span>Revenue Leakage Segments (At-Risk INR)</span>
                    <span className="text-[10px] font-mono text-slate-400">Total: ₹{summary.potentialRevenueLeakage.toLocaleString("en-IN")}</span>
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={leakageSegments} layout="vertical" barSize={16}>
                        <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} />
                        <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={10} tickLine={false} width={130} />
                        <Tooltip formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} contentStyle={darkMode ? { backgroundColor: "#0F172A", border: "1px solid #334155" } : undefined} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {leakageSegments.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* AI REPORT QUICK INSIGHT CARD ON HOME */}
              <div className="p-6 rounded-2xl bg-linear-to-r from-sky-500/10 to-indigo-500/10 dark:from-slate-900/60 dark:to-slate-950 border border-sky-500/20 shadow-md flex justify-between items-center gap-4 cursor-pointer" onClick={() => setActiveTab("ai_insights")}>
                <div className="flex items-center gap-3.5">
                  <div className="h-10 w-10 bg-sky-500/10 text-sky-500 rounded-xl flex items-center justify-center shrink-0">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-display">
                      Need Strategic AI Audit Observations?
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-lg">
                      Trigger the Gemini 3.5 Flash server model to summarize critical control gaps, potential branch-level collusions, and physical shipping loopholes.
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4.5 w-4.5 text-sky-500" />
              </div>

            </div>
          )}

          {/* TAB: AI ADVISORY INSIGHTS */}
          {activeTab === "ai_insights" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-500" />
                  <span>AI Audit Advisory Console</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Leverage advanced generative LLM checks on pricing leakage, unauthorized discounts, and distributor claims.
                </p>
              </div>

              <AIInsightsPanel
                auditStats={{
                  priceExceptionsCount: priceExceptions.filter((e) => e.status !== "APPROVED").length,
                  unauthorizedDiscountsCount: discounts.filter((d) => d.status === "Flagged").length,
                  dispatchExceptionsCount: dispatches.filter((dr) => dr.status !== "RECONCILED").length,
                  blacklistedViolationsCount: customers.filter((c) => c.status === "Blacklisted" || c.riskScore > 80).length,
                  claimViolationsCount: claims.filter((cl) => cl.status !== "Approved").length,
                  potentialRevenueLeakage: summary.potentialRevenueLeakage,
                  totalRecordsChecked: summary.totalRecordsChecked
                }}
              />
            </div>
          )}

          {/* MODULE 1: PRICE MASTER VS INVOICE */}
          {activeTab === "m1" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-sky-500" />
                  <span>Approved Price Master vs Sales Invoice Audit</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Verifying sales invoices against approved master price regulations to identify price variations and direct revenue leakage.
                </p>
              </div>

              {/* Mini KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Invoices</span>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                    {salesInvoices.length}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Price Exceptions</span>
                  <p className="text-lg font-bold text-rose-500 font-mono mt-1">
                    {priceExceptions.filter((e) => e.status !== "APPROVED").length}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Direct Margin Leak</span>
                  <p className="text-lg font-bold text-amber-500 font-mono mt-1">
                    ₹{priceExceptions.reduce((sum, item) => sum + item.leakageAmount, 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SKU Catalog Coverage</span>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                    {priceMaster.length} products
                  </p>
                </div>
              </div>

              {/* Heat map info banner / prompt */}
              <div className="p-4 bg-amber-500/5 border border-amber-500/15 text-amber-600 dark:text-amber-400 text-xs rounded-xl flex gap-2.5">
                <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold uppercase text-[10px] tracking-wider block mb-0.5">Undercharging Exception Alert</span>
                  <span>Invoice rates billed below the Approved Price Master regulations represent 100% loss in gross margin contribution. Hard system checks are recommended in downstream ERP sales structures.</span>
                </div>
              </div>

              {/* Grid */}
              <AuditGrid<PriceMasterException>
                data={priceExceptions}
                columns={priceGridCols}
                searchPlaceholder="Search invoices, customers, SKU..."
                exportFileName="Price_Compliance_Audit_Report"
                groupableBy={["status", "customerName"]}
              />
            </div>
          )}

          {/* MODULE 2: UNAUTHORIZED DISCOUNTS */}
          {activeTab === "m2" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Percent className="h-5 w-5 text-sky-500" />
                  <span>Unauthorized Discounts & Free Goods Overrides</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Checks for commercial discount overrides exceeding regional master caps, and unauthorized distribution of gift schemes.
                </p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discount Exceptions</span>
                  <p className="text-lg font-bold text-rose-500 font-mono mt-1">
                    {discounts.filter((d) => d.status === "Flagged").length} txns
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Leakage value</span>
                  <p className="text-lg font-bold text-amber-500 font-mono mt-1">
                    ₹{discounts.reduce((sum, item) => sum + item.totalLeakage, 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unapproved Free Goods value</span>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                    ₹{discounts.reduce((sum, item) => sum + item.unauthorizedFreeValue, 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Grid */}
              <AuditGrid<UnauthorizedDiscountItem>
                data={discounts}
                columns={discountGridCols}
                searchPlaceholder="Search salesman, branch, customer..."
                exportFileName="Unauthorized_Discounts_Audit_Report"
                groupableBy={["branch", "riskCategory"]}
              />
            </div>
          )}

          {/* MODULE 3: DISPATCH RECONCILIATION */}
          {activeTab === "m3" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Truck className="h-5 w-5 text-sky-500" />
                  <span>Logistics & Dispatch Three-Way Reconciliation</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Reconciles Warehouse Dispatch Register lines against Sales Invoices and Gate-Pass security checkpoints.
                </p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Dispatch logs</span>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                    {dispatches.length}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Reconciled ratio</span>
                  <p className="text-lg font-bold text-emerald-500 font-mono mt-1">
                    {((dispatches.filter((dr) => dr.status === "RECONCILED").length / dispatches.length) * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gaps / Mis-matches</span>
                  <p className="text-lg font-bold text-rose-500 font-mono mt-1">
                    {dispatches.filter((dr) => dr.status !== "RECONCILED").length}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Value at Risk</span>
                  <p className="text-lg font-bold text-amber-500 font-mono mt-1">
                    ₹{dispatches.reduce((sum, item) => sum + item.leakageAmount, 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Grid */}
              <AuditGrid<DispatchReconciliationItem>
                data={dispatches}
                columns={dispatchGridCols}
                searchPlaceholder="Search dispatchNo, customer..."
                exportFileName="Dispatch_ThreeWay_Reconciliation_Report"
                groupableBy={["status"]}
              />
            </div>
          )}

          {/* MODULE 4: BLACKLISTED & DORMANT CUSTOMERS */}
          {activeTab === "m4" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Users className="h-5 w-5 text-sky-500" />
                  <span>Dormant & Restricted Customer Accounts Risk Profile</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Reviews accounts with credit limit extensions, permissions overrides, dormant resurrections, and sales restricted by blacklist.
                </p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Blacklisted Sales Violations</span>
                  <p className="text-lg font-bold text-rose-600 font-mono mt-1">
                    {customers.filter((c) => c.status === "Blacklisted").length} accounts
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Credit Limit Violations</span>
                  <p className="text-lg font-bold text-amber-500 font-mono mt-1">
                    {customers.filter((c) => c.creditLimitExceededAmount > 0).length} accounts
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Dormant Resurrections</span>
                  <p className="text-lg font-bold text-slate-850 dark:text-slate-200 font-mono mt-1">
                    {customers.filter((c) => c.status === "Dormant").length} accounts
                  </p>
                </div>
              </div>

              {/* Grid */}
              <AuditGrid<CustomerRiskItem>
                data={customers}
                columns={customerGridCols}
                searchPlaceholder="Search customer, region..."
                exportFileName="Restricted_Customer_Risk_Report"
                groupableBy={["status", "region"]}
              />
            </div>
          )}

          {/* MODULE 5: DISTRIBUTOR CLAIMS AUDIT */}
          {activeTab === "m5" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Award className="h-5 w-5 text-sky-500" />
                  <span>Channel Partner Claims Settlement Compliance Audit</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Reviews claiming overrides, double claiming occurrences, and excess claiming above commercial policies.
                </p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Claims Audited</span>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 font-mono mt-1">
                    {claims.length} items
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overstated claims</span>
                  <p className="text-lg font-bold text-rose-500 font-mono mt-1">
                    {claims.filter((cl) => cl.status !== "Approved").length} settlements
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Claims Leakage Value</span>
                  <p className="text-lg font-bold text-amber-500 font-mono mt-1">
                    ₹{claims.reduce((sum, item) => sum + item.varianceAmount, 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Grid */}
              <AuditGrid<DistributorClaimItem>
                data={claims}
                columns={claimGridCols}
                searchPlaceholder="Search distributor, scheme..."
                exportFileName="Distributor_Claims_Audit_Report"
                groupableBy={["status"]}
              />
            </div>
          )}

          {/* TAB: DATA UPLOAD & DATA CENTER */}
          {activeTab === "upload" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Upload className="h-5 w-5 text-sky-500" />
                  <span>Audit Data Center & Mapping Portal</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Merge corporate CSV/Excel listings into the analytical memory, validate columns, and audit schema consistency.
                </p>
              </div>

              <UploadCenter
                onDataImported={handleDataImported}
                priceMasterCount={priceMaster.length}
                salesInvoiceCount={salesInvoices.length}
              />
            </div>
          )}

          {/* TAB: EXECUTIVE REPORTS & PRINTING */}
          {activeTab === "reports" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-sky-500" />
                  <span>Executive Report Publisher</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Draft executive audit summary PDF packets containing corporate watermark, auditor signatures, and custom scopes.
                </p>
              </div>

              <ReportingModule
                auditStats={{
                  priceExceptionsCount: priceExceptions.filter((e) => e.status !== "APPROVED").length,
                  unauthorizedDiscountsCount: discounts.filter((d) => d.status === "Flagged").length,
                  dispatchExceptionsCount: dispatches.filter((dr) => dr.status !== "RECONCILED").length,
                  blacklistedViolationsCount: customers.filter((c) => c.status === "Blacklisted" || c.riskScore > 80).length,
                  claimViolationsCount: claims.filter((cl) => cl.status !== "Approved").length,
                  potentialRevenueLeakage: summary.potentialRevenueLeakage,
                  totalRecordsChecked: summary.totalRecordsChecked
                }}
              />
            </div>
          )}

        </main>

      </div>

      {/* GLOBAL MODAL FOR DRILL-DOWNS */}
      {drillDownItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-scale-up font-sans">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800/80 pb-3">
              Detailed Audit Ledger Diagnostics
            </h3>
            
            <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
              {Object.entries(drillDownItem).map(([key, value]) => {
                if (key === "id") return null;
                return (
                  <div key={key} className="flex justify-between items-center text-xs border-b border-slate-100/50 dark:border-slate-800/30 pb-2.5">
                    <span className="text-slate-400 uppercase tracking-wide font-medium">{key.replace(/([A-Z])/g, " $1")}</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                      {typeof value === "boolean" ? (value ? "TRUE" : "FALSE") : String(value)}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setDrillDownItem(null)}
              className="mt-6 w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Close Ledger Details
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-6 bg-white/50 dark:bg-slate-950/20 text-center text-xs text-slate-500 dark:text-slate-500 font-medium">
        <p>© 2026 CAP AI Corporate Advisory Solutions. Powered by Google DeepMind Gemini models.</p>
      </footer>

    </div>
  );
}
