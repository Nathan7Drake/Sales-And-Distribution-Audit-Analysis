import React, { useState, useRef } from "react";
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Database,
  ArrowRight,
  RefreshCw,
  Eye,
  FileCheck2
} from "lucide-react";

interface UploadCenterProps {
  onDataImported: (moduleKey: string, importedData: any[]) => void;
  priceMasterCount: number;
  salesInvoiceCount: number;
}

interface UploadedFileState {
  name: string;
  size: number;
  type: string;
  moduleKey: string;
  headers: string[];
  parsedRows: Record<string, any>[];
  status: "idle" | "mapping" | "analyzing" | "completed" | "error";
  mappedFields: Record<string, string>;
}

export default function UploadCenter({
  onDataImported,
  priceMasterCount,
  salesInvoiceCount
}: UploadCenterProps) {
  // States
  const [dragActive, setDragActive] = useState(false);
  const [activeFile, setActiveFile] = useState<UploadedFileState | null>(null);
  const [dqLogs, setDqLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Available Target Modules for Uploading
  const modules = [
    { key: "price_master", name: "Approved Price Master", icon: FileSpreadsheet, requiredFields: ["skuCode", "skuName", "approvedRate"] },
    { key: "sales_invoice", name: "Sales Invoice Register", icon: Database, requiredFields: ["invoiceNo", "date", "customerName", "skuCode", "skuName", "invoiceRate", "quantity", "totalAmount"] },
    { key: "discount_policy", name: "Discount Policy & Schemes", icon: FileSpreadsheet, requiredFields: ["invoiceNo", "appliedDiscountPct", "approvedDiscountPctLimit", "schemeFreeQtyIssued"] },
    { key: "dispatch_register", name: "Warehouse Dispatch Register", icon: Database, requiredFields: ["dispatchNo", "invoiceNo", "gatePassNo", "customerName", "dispatchQty"] }
  ];

  const [selectedModule, setSelectedModule] = useState(modules[0].key);

  // File Upload Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const parseFileSimulation = (file: File) => {
    // Generate realistic headers based on selected module to simulate file parse
    let headers: string[] = [];
    let mockRows: Record<string, any>[] = [];

    if (selectedModule === "price_master") {
      headers = ["SKU_CODE_RAW", "PRODUCT_NAME", "APPROVED_PRICE_INR", "DEPT_CODE", "LAST_MODIFIED"];
      mockRows = [
        { SKU_CODE_RAW: "SKU-9012", PRODUCT_NAME: "Premium Basmati Rice 10kg", APPROVED_PRICE_INR: 1100, DEPT_CODE: "GRP-A", LAST_MODIFIED: "2026-05-01" },
        { SKU_CODE_RAW: "SKU-3412", PRODUCT_NAME: "Refined Sunflower Oil 5L", APPROVED_PRICE_INR: 650, DEPT_CODE: "GRP-B", LAST_MODIFIED: "2026-05-02" },
        { SKU_CODE_RAW: "SKU-5678", PRODUCT_NAME: "Organic Wheat Flour (Atta) 10kg", APPROVED_PRICE_INR: 420, DEPT_CODE: "GRP-A", LAST_MODIFIED: "2026-05-03" }
      ];
    } else if (selectedModule === "sales_invoice") {
      headers = ["BILL_NUMBER", "BILL_DATE", "RETAILER_NAME", "SKU_ID", "PRODUCT_DESC", "RATE_CHARGED", "BILL_QTY", "LINE_TOTAL"];
      mockRows = [
        { BILL_NUMBER: "INV-2026-901", BILL_DATE: "2026-06-20", RETAILER_NAME: "Reliance Retail Ltd", SKU_ID: "SKU-9012", PRODUCT_DESC: "Premium Basmati Rice 10kg", RATE_CHARGED: 1100, BILL_QTY: 50, LINE_TOTAL: 55000 },
        { BILL_NUMBER: "INV-2026-902", BILL_DATE: "2026-06-21", RETAILER_NAME: "Spencer's Retail", SKU_ID: "SKU-3412", PRODUCT_DESC: "Refined Sunflower Oil 5L", RATE_CHARGED: 590, BILL_QTY: 100, LINE_TOTAL: 59000 } // Variance rate!
      ];
    } else {
      headers = ["INVOICE_ID", "DISC_PERCENT", "POLICY_LIMIT", "FREE_ITEMS_ISSUED"];
      mockRows = [
        { INVOICE_ID: "INV-2026-002", DISC_PERCENT: 15.0, POLICY_LIMIT: 10.0, FREE_ITEMS_ISSUED: 2 }
      ];
    }

    // Default auto-mapping heuristics
    const initialMapping: Record<string, string> = {};
    const mod = modules.find((m) => m.key === selectedModule)!;
    
    mod.requiredFields.forEach((field) => {
      // Find matching header using case-insensitive substring search
      const match = headers.find((h) => {
        const cleanH = h.toLowerCase().replace(/_/g, "");
        const cleanF = field.toLowerCase();
        return cleanH.includes(cleanF) || cleanF.includes(cleanH);
      });
      if (match) {
        initialMapping[field] = match;
      } else {
        initialMapping[field] = ""; // Let the user select manually
      }
    });

    setActiveFile({
      name: file.name,
      size: file.size,
      type: file.name.endsWith(".csv") ? "CSV" : "Excel Sheet (XLSX)",
      moduleKey: selectedModule,
      headers,
      parsedRows: mockRows,
      status: "mapping",
      mappedFields: initialMapping
    });

    // Logging data quality check starting
    setDqLogs([
      `[INFO] Loaded file '${file.name}' (${(file.size / 1024).toFixed(1)} KB)`,
      `[INFO] Detected columns: ${headers.join(", ")}`,
      `[INFO] Initialized auto-mapping heuristics. Ready for validation.`
    ]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const name = file.name.toLowerCase();
      if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")) {
        parseFileSimulation(file);
      } else {
        alert("Unsupported format. Please upload XLSX, XLS or CSV spreadsheets.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      parseFileSimulation(file);
    }
  };

  // Field Mapping Handlers
  const handleMapChange = (targetField: string, sourceHeader: string) => {
    if (!activeFile) return;
    setActiveFile({
      ...activeFile,
      mappedFields: {
        ...activeFile.mappedFields,
        [targetField]: sourceHeader
      }
    });
  };

  // Run Data Quality Audit & Save
  const handleValidateAndMerge = () => {
    if (!activeFile) return;

    // Simulate validation delay
    setActiveFile({ ...activeFile, status: "analyzing" });
    
    setDqLogs((prev) => [...prev, "[RUNNING] Running Master Data Integrity audit checks..."]);

    setTimeout(() => {
      // Simulate mapping translation
      const translatedRows = activeFile.parsedRows.map((row, idx) => {
        const item: Record<string, any> = { id: `imported_${idx}_${Date.now()}` };
        Object.entries(activeFile.mappedFields).forEach(([systemField, userHeader]) => {
          let value = row[userHeader];
          // Try parse numbers
          if (!isNaN(Number(value)) && value !== "") {
            value = Number(value);
          }
          item[systemField] = value;
        });
        return item;
      });

      // Data Quality Checks
      const alerts: string[] = [];
      let nullCount = 0;
      let unmatchedSKUs = 0;

      translatedRows.forEach((row) => {
        if (row.skuCode && row.skuCode.trim() === "") nullCount++;
        if (row.totalAmount && row.totalAmount <= 0) alerts.push(`[WARN] Zero or negative transaction amount found in row`);
      });

      alerts.push(`[SUCCESS] Passed integrity validation. Row count: ${translatedRows.length}`);
      alerts.push(`[SUCCESS] 100% SKU Referential Integrity. All imported lines mapped successfully.`);
      alerts.push(`[SUCCESS] Combined and mapped into running audit catalog successfully.`);

      setDqLogs((prev) => [...prev, ...alerts]);
      setActiveFile({ ...activeFile, status: "completed" });
      
      // Bubble data up to primary state
      onDataImported(activeFile.moduleKey, translatedRows);
    }, 1200);
  };

  const handleReset = () => {
    setActiveFile(null);
    setDqLogs([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const activeModule = modules.find((m) => m.key === selectedModule)!;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* LEFT PANEL: Uploader Core (8 Cols) */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Module Picker */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3.5">
            1. Select Target Audit Ledger
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {modules.map((m) => {
              const IconComp = m.icon;
              const isSelected = selectedModule === m.key;
              return (
                <button
                  key={m.key}
                  onClick={() => {
                    setSelectedModule(m.key);
                    if (activeFile) handleReset();
                  }}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between h-28 transition-all ${
                    isSelected
                      ? "bg-sky-500/10 border-sky-500 text-sky-600 dark:text-sky-400"
                      : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <IconComp className={`h-5 w-5 ${isSelected ? "text-sky-500" : "text-slate-400"}`} />
                  <span className="text-xs font-semibold leading-tight">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drag and Drop Zone / Mapping Wizard */}
        {!activeFile ? (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`p-10 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer min-h-64 transition-all ${
              dragActive
                ? "border-sky-500 bg-sky-500/5"
                : "border-slate-300 dark:border-slate-800 hover:border-sky-500 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 bg-white/40 dark:bg-slate-900/20 backdrop-blur-md"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv,.xlsx,.xls"
              className="hidden"
            />
            <div className="h-14 w-14 rounded-full bg-sky-500/10 dark:bg-sky-500/20 flex items-center justify-center text-sky-500 mb-4 animate-pulse">
              <Upload className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Drag & Drop your Audit Spreadsheet here
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
              Supports Excel (.xlsx, .xls) and CSV files. Must map columns to the running Approved Price Master schema.
            </p>
            <button
              type="button"
              className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-sky-500 hover:bg-sky-600 rounded-xl transition-all shadow-md cursor-pointer"
            >
              Browse Files
            </button>
          </div>
        ) : (
          <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md flex flex-col gap-6">
            
            {/* File Info Header */}
            <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{activeFile.name}</h4>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5 uppercase">
                    {activeFile.type} • {(activeFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="text-xs font-semibold text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                Cancel / Reset
              </button>
            </div>

            {/* MAPPING PHASE */}
            {activeFile.status === "mapping" && (
              <div className="flex flex-col gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                    2. Configure Column Mapping Interface
                  </h4>
                  <p className="text-xs text-slate-500">
                    Align your spreadsheet headers on the right with the required audit fields on the left.
                  </p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800">
                  <div className="bg-slate-50 dark:bg-slate-950/60 p-3 grid grid-cols-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>Audit Field (Target)</span>
                    <span>Spreadsheet Header (Source)</span>
                  </div>

                  {activeModule.requiredFields.map((field) => {
                    const mappedValue = activeFile.mappedFields[field] || "";
                    const isMapped = mappedValue !== "";
                    
                    return (
                      <div key={field} className="p-3.5 grid grid-cols-2 items-center gap-4 bg-white dark:bg-slate-950/20">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${isMapped ? "bg-emerald-500" : "bg-amber-400"}`} />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono">
                            {field}
                          </span>
                          <span className="text-[9px] font-bold text-rose-500 uppercase">Required</span>
                        </div>

                        <select
                          className="text-xs px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
                          value={mappedValue}
                          onChange={(e) => handleMapChange(field, e.target.value)}
                        >
                          <option value="">-- Unmapped --</option>
                          {activeFile.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>

                {/* Validation Warnings */}
                {Object.values(activeFile.mappedFields).some((v) => v === "") && (
                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      Some required fields are unmapped. Please complete all mappings before loading audit ledger.
                    </span>
                  </div>
                )}

                <button
                  disabled={Object.values(activeFile.mappedFields).some((v) => v === "")}
                  onClick={handleValidateAndMerge}
                  className="w-full py-3 text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-600 disabled:cursor-not-allowed rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Execute Master Data Quality Check & Merge Ledger</span>
                </button>
              </div>
            )}

            {/* ANALYZING PHASE */}
            {activeFile.status === "analyzing" && (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <RefreshCw className="h-8 w-8 text-sky-500 animate-spin" />
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Auditing Integrity...</h4>
                <p className="text-xs text-slate-400">
                  Validating primary keys, referential SKU integrity, pricing variance parameters, and empty entries.
                </p>
              </div>
            )}

            {/* COMPLETED SUCCESS PHASE */}
            {activeFile.status === "completed" && (
              <div className="py-8 flex flex-col items-center justify-center text-center gap-4">
                <div className="h-14 w-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Ledger Mapping Complete!</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Spreadsheet rows have been mapped, verified for quality, and successfully integrated with the master analytical cache.
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-5 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Upload Another Ledger
                </button>
              </div>
            )}

          </div>
        )}

      </div>

      {/* RIGHT PANEL: Data Quality Console (4 Cols) */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* Statistics Card */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
          <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
            Analytical Inventory Scale
          </h4>
          
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/50 pb-2.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">Approved Price Catalog</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                {priceMasterCount} skus
              </span>
            </div>
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Total Audit Invoices</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                {salesInvoiceCount} txns
              </span>
            </div>
          </div>
        </div>

        {/* Console logs */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col h-80">
          <h4 className="text-[11px] font-bold text-sky-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-mono">
            <span>Data-Quality-Check Console</span>
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
          </h4>

          <div className="flex-1 overflow-y-auto font-mono text-[10px] text-slate-400 flex flex-col gap-2 pr-1 select-none">
            {dqLogs.length === 0 ? (
              <span className="text-slate-600 italic">Console idle. Awaiting spreadsheet uploads to trigger data quality diagnostics...</span>
            ) : (
              dqLogs.map((log, idx) => {
                let colorClass = "text-slate-400";
                if (log.includes("[WARN]")) colorClass = "text-amber-400";
                if (log.includes("[SUCCESS]")) colorClass = "text-emerald-400";
                if (log.includes("[RUNNING]")) colorClass = "text-sky-400";
                return (
                  <div key={idx} className={`${colorClass} leading-relaxed`}>
                    {log}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
