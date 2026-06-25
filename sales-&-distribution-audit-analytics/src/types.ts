export interface PriceMasterItem {
  id: string;
  skuCode: string;
  skuName: string;
  approvedRate: number;
}

export interface SalesInvoiceItem {
  id: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  skuCode: string;
  skuName: string;
  invoiceRate: number;
  quantity: number;
  totalAmount: number;
}

export interface PriceMasterException {
  id: string;
  invoiceNo: string;
  customerName: string;
  skuCode: string;
  skuName: string;
  approvedRate: number;
  invoiceRate: number;
  quantity: number;
  difference: number;
  variancePct: number;
  leakageAmount: number;
  status: "APPROVED" | "OVERCHARGED" | "UNDERCHARGED" | "VIOLATION";
}

export interface UnauthorizedDiscountItem {
  id: string;
  invoiceNo: string;
  customerName: string;
  branch: string;
  salesman: string;
  skuCode: string;
  skuName: string;
  grossAmount: number;
  appliedDiscountPct: number;
  approvedDiscountPctLimit: number;
  schemeFreeQtyApproved: number;
  schemeFreeQtyIssued: number;
  varianceQty: number;
  unauthorizedDiscountAmount: number;
  unauthorizedFreeValue: number;
  totalLeakage: number;
  riskCategory: "High" | "Medium" | "Low";
  status: "Flagged" | "Approved Exception" | "Normal";
}

export interface DispatchReconciliationItem {
  id: string;
  dispatchNo: string;
  invoiceNo: string;
  gatePassNo: string;
  customerName: string;
  dispatchDate: string;
  dispatchQty: number;
  invoiceQty: number;
  gatePassQty: number;
  qtyVariance: number;
  status: "RECONCILED" | "DISPATCH_WITHOUT_INVOICE" | "INVOICE_WITHOUT_DISPATCH" | "GATE_PASS_MISSING" | "QUANTITY_MISMATCH" | "DUPLICATE_DISPATCH";
  leakageAmount: number;
}

export interface CustomerRiskItem {
  id: string;
  customerCode: string;
  customerName: string;
  creditLimit: number;
  outstandingBalance: number;
  isBlacklisted: boolean;
  status: "Active" | "Dormant" | "Credit Blocked" | "Blacklisted";
  lastSalesDate: string;
  totalSalesSinceAudit: number;
  creditLimitExceededAmount: number;
  riskScore: number; // 0 - 100
  violationsCount: number;
  region: string;
}

export interface DistributorClaimItem {
  id: string;
  claimId: string;
  distributorName: string;
  claimDate: string;
  schemeName: string;
  claimedAmount: number;
  calculatedApprovedAmount: number;
  varianceAmount: number;
  hasDuplicate: boolean;
  isAbovePolicy: boolean;
  salesSupportMismatch: boolean;
  riskScore: number; // 0 - 100
  status: "Approved" | "Audited Violation" | "Duplicate Claim" | "Excess Claim" | "Unsupported";
}

export interface AuditSummary {
  totalRecordsChecked: number;
  mismatchedInvoicesCount: number;
  potentialRevenueLeakage: number;
  highRiskCasesCount: number;
  auditCoveragePct: number;
}

export interface AIInsights {
  observations: string[];
  riskAssessment: string;
  potentialFraudIndicators: string[];
  rootCauseAnalysis: string;
  recommendations: string[];
  isFallback?: boolean;
  errorDetails?: string;
}
