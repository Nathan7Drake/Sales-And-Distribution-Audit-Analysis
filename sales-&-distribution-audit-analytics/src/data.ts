import {
  PriceMasterItem,
  SalesInvoiceItem,
  PriceMasterException,
  UnauthorizedDiscountItem,
  DispatchReconciliationItem,
  CustomerRiskItem,
  DistributorClaimItem
} from "./types";

// --- 1. Price Master & Sales Invoice Data ---

export const samplePriceMaster: PriceMasterItem[] = [
  { id: "p1", skuCode: "SKU-9012", skuName: "Premium Basmati Rice 10kg", approvedRate: 1100 },
  { id: "p2", skuCode: "SKU-3412", skuName: "Refined Sunflower Oil 5L", approvedRate: 650 },
  { id: "p3", skuCode: "SKU-5678", skuName: "Organic Wheat Flour (Atta) 10kg", approvedRate: 420 },
  { id: "p4", skuCode: "SKU-1122", skuName: "Pure Cow Ghee 1L", approvedRate: 590 },
  { id: "p5", skuCode: "SKU-8844", skuName: "Tata Salt Iodized 1kg", approvedRate: 28 },
  { id: "p6", skuCode: "SKU-7733", skuName: "Premium CTC Tea 1kg", approvedRate: 350 },
  { id: "p7", skuCode: "SKU-4455", skuName: "Refined Sugar Fine S-30 5kg", approvedRate: 215 },
  { id: "p8", skuCode: "SKU-9900", skuName: "Ultra Liquid Detergent 2L", approvedRate: 410 },
  { id: "p9", skuCode: "SKU-3321", skuName: "Premium Dishwash Liquid 5L", approvedRate: 750 },
  { id: "p10", skuCode: "SKU-2244", skuName: "Cold Pressed Mustard Oil 1L", approvedRate: 195 }
];

export const sampleSalesInvoices: SalesInvoiceItem[] = [
  // Normal Match
  { id: "inv1", invoiceNo: "INV-2026-001", date: "2026-06-10", customerName: "Reliance Retail Ltd", skuCode: "SKU-9012", skuName: "Premium Basmati Rice 10kg", invoiceRate: 1100, quantity: 150, totalAmount: 165000 },
  // Undercharge (Rate Violation - Leakage!)
  { id: "inv2", invoiceNo: "INV-2026-002", date: "2026-06-10", customerName: "Metro Cash & Carry", skuCode: "SKU-3412", skuName: "Refined Sunflower Oil 5L", invoiceRate: 580, quantity: 200, totalAmount: 116000 },
  // Normal Match
  { id: "inv3", invoiceNo: "INV-2026-003", date: "2026-06-11", customerName: "Adani Enterprises", skuCode: "SKU-5678", skuName: "Organic Wheat Flour (Atta) 10kg", invoiceRate: 420, quantity: 300, totalAmount: 126000 },
  // Overcharge Violation
  { id: "inv4", invoiceNo: "INV-2026-004", date: "2026-06-11", customerName: "D-Mart (Avenue Supermarts)", skuCode: "SKU-1122", skuName: "Pure Cow Ghee 1L", invoiceRate: 630, quantity: 120, totalAmount: 75600 },
  // Normal Match
  { id: "inv5", invoiceNo: "INV-2026-005", date: "2026-06-12", customerName: "Spencer's Retail", skuCode: "SKU-8844", skuName: "Tata Salt Iodized 1kg", invoiceRate: 28, quantity: 1500, totalAmount: 42000 },
  // Undercharge Violation (Rate Leakage!)
  { id: "inv6", invoiceNo: "INV-2026-006", date: "2026-06-12", customerName: "More Retail Pvt Ltd", skuCode: "SKU-7733", skuName: "Premium CTC Tea 1kg", invoiceRate: 310, quantity: 250, totalAmount: 77500 },
  // Normal Match
  { id: "inv7", invoiceNo: "INV-2026-007", date: "2026-06-13", customerName: "Trent Hypermarkets (Star Bazar)", skuCode: "SKU-4455", skuName: "Refined Sugar Fine S-30 5kg", invoiceRate: 215, quantity: 400, totalAmount: 86000 },
  // Undercharge Violation (Significant leak!)
  { id: "inv8", invoiceNo: "INV-2026-008", date: "2026-06-14", customerName: "Reliance Retail Ltd", skuCode: "SKU-9900", skuName: "Ultra Liquid Detergent 2L", invoiceRate: 340, quantity: 500, totalAmount: 170000 },
  // Normal Match
  { id: "inv9", invoiceNo: "INV-2026-009", date: "2026-06-14", customerName: "D-Mart (Avenue Supermarts)", skuCode: "SKU-3321", skuName: "Premium Dishwash Liquid 5L", invoiceRate: 750, quantity: 80, totalAmount: 60000 },
  // Normal Match
  { id: "inv10", invoiceNo: "INV-2026-010", date: "2026-06-15", customerName: "Metro Cash & Carry", skuCode: "SKU-2244", skuName: "Cold Pressed Mustard Oil 1L", invoiceRate: 195, quantity: 350, totalAmount: 68250 },
  // Undercharge Violation
  { id: "inv11", invoiceNo: "INV-2026-011", date: "2026-06-16", customerName: "Adani Enterprises", skuCode: "SKU-1122", skuName: "Pure Cow Ghee 1L", invoiceRate: 510, quantity: 450, totalAmount: 229500 }
];

// Computed Exception List
export const getPriceExceptions = (
  invoices: SalesInvoiceItem[],
  priceMaster: PriceMasterItem[]
): PriceMasterException[] => {
  return invoices.map((inv) => {
    const master = priceMaster.find((p) => p.skuCode === inv.skuCode);
    const approvedRate = master ? master.approvedRate : inv.invoiceRate;
    const diff = inv.invoiceRate - approvedRate;
    const variancePct = (diff / approvedRate) * 100;
    const leakageAmount = diff < 0 ? Math.abs(diff) * inv.quantity : 0;
    
    let status: "APPROVED" | "OVERCHARGED" | "UNDERCHARGED" | "VIOLATION" = "APPROVED";
    if (diff < 0) {
      status = "UNDERCHARGED"; // Revenue leakage for company
    } else if (diff > 0) {
      status = "OVERCHARGED"; // Potential customer compliance violation
    }

    return {
      id: "exc_" + inv.id,
      invoiceNo: inv.invoiceNo,
      customerName: inv.customerName,
      skuCode: inv.skuCode,
      skuName: inv.skuName,
      approvedRate,
      invoiceRate: inv.invoiceRate,
      quantity: inv.quantity,
      difference: diff,
      variancePct,
      leakageAmount,
      status
    };
  });
};


// --- 2. Unauthorized Discounts & Schemes Data ---

export const sampleDiscountsAndSchemes: UnauthorizedDiscountItem[] = [
  {
    id: "ud1",
    invoiceNo: "INV-2026-002",
    customerName: "Metro Cash & Carry",
    branch: "Mumbai Central",
    salesman: "Rajesh Sharma",
    skuCode: "SKU-3412",
    skuName: "Refined Sunflower Oil 5L",
    grossAmount: 130000,
    appliedDiscountPct: 15.0,
    approvedDiscountPctLimit: 10.0,
    schemeFreeQtyApproved: 0,
    schemeFreeQtyIssued: 0,
    varianceQty: 0,
    unauthorizedDiscountAmount: 6500, // 5% extra discount on 130k
    unauthorizedFreeValue: 0,
    totalLeakage: 6500,
    riskCategory: "Medium",
    status: "Flagged"
  },
  {
    id: "ud2",
    invoiceNo: "INV-2026-004",
    customerName: "D-Mart (Avenue Supermarts)",
    branch: "Bengaluru Hub",
    salesman: "Ananya Sen",
    skuCode: "SKU-1122",
    skuName: "Pure Cow Ghee 1L",
    grossAmount: 70800,
    appliedDiscountPct: 5.0,
    approvedDiscountPctLimit: 5.0,
    schemeFreeQtyApproved: 10,
    schemeFreeQtyIssued: 25, // Issued 15 excess free quantities
    varianceQty: 15,
    unauthorizedDiscountAmount: 0,
    unauthorizedFreeValue: 8850, // 15 * 590 rate
    totalLeakage: 8850,
    riskCategory: "High",
    status: "Flagged"
  },
  {
    id: "ud3",
    invoiceNo: "INV-2026-006",
    customerName: "More Retail Pvt Ltd",
    branch: "Delhi North",
    salesman: "Vikram Reddy",
    skuCode: "SKU-7733",
    skuName: "Premium CTC Tea 1kg",
    grossAmount: 87500,
    appliedDiscountPct: 12.5,
    approvedDiscountPctLimit: 5.0, // Exceeded by 7.5%
    schemeFreeQtyApproved: 5,
    schemeFreeQtyIssued: 5,
    varianceQty: 0,
    unauthorizedDiscountAmount: 6562.5,
    unauthorizedFreeValue: 0,
    totalLeakage: 6562.5,
    riskCategory: "Medium",
    status: "Flagged"
  },
  {
    id: "ud4",
    invoiceNo: "INV-2026-008",
    customerName: "Reliance Retail Ltd",
    branch: "Mumbai Central",
    salesman: "Rajesh Sharma",
    skuCode: "SKU-9900",
    skuName: "Ultra Liquid Detergent 2L",
    grossAmount: 205000,
    appliedDiscountPct: 18.0,
    approvedDiscountPctLimit: 8.0, // Exceeded by 10% discount leakage
    schemeFreeQtyApproved: 50,
    schemeFreeQtyIssued: 85, // Excess free goods of 35 quantities
    varianceQty: 35,
    unauthorizedDiscountAmount: 20500,
    unauthorizedFreeValue: 14350, // 35 * 410 (approved master rate)
    totalLeakage: 34850,
    riskCategory: "High",
    status: "Flagged"
  },
  {
    id: "ud5",
    invoiceNo: "INV-2026-011",
    customerName: "Adani Enterprises",
    branch: "Chennai Coast",
    salesman: "Priya Nair",
    skuCode: "SKU-1122",
    skuName: "Pure Cow Ghee 1L",
    grossAmount: 265500,
    appliedDiscountPct: 12.0,
    approvedDiscountPctLimit: 12.0,
    schemeFreeQtyApproved: 10,
    schemeFreeQtyIssued: 12,
    varianceQty: 2,
    unauthorizedDiscountAmount: 0,
    unauthorizedFreeValue: 1180,
    totalLeakage: 1180,
    riskCategory: "Low",
    status: "Approved Exception"
  },
  {
    id: "ud6",
    invoiceNo: "INV-2026-012",
    customerName: "Spencer's Retail",
    branch: "Kolkata East",
    salesman: "Arjun Patel",
    skuCode: "SKU-4455",
    skuName: "Refined Sugar Fine S-30 5kg",
    grossAmount: 43000,
    appliedDiscountPct: 2.5,
    approvedDiscountPctLimit: 5.0,
    schemeFreeQtyApproved: 0,
    schemeFreeQtyIssued: 0,
    varianceQty: 0,
    unauthorizedDiscountAmount: 0,
    unauthorizedFreeValue: 0,
    totalLeakage: 0,
    riskCategory: "Low",
    status: "Normal"
  }
];


// --- 3. Dispatch Reconciliation Data ---

export const sampleDispatches: DispatchReconciliationItem[] = [
  {
    id: "dr1",
    dispatchNo: "DISP-101",
    invoiceNo: "INV-2026-001",
    gatePassNo: "GP-88001",
    customerName: "Reliance Retail Ltd",
    dispatchDate: "2026-06-10",
    dispatchQty: 150,
    invoiceQty: 150,
    gatePassQty: 150,
    qtyVariance: 0,
    status: "RECONCILED",
    leakageAmount: 0
  },
  {
    id: "dr2",
    dispatchNo: "DISP-102",
    invoiceNo: "INV-2026-002",
    gatePassNo: "", // Missing Gate Pass
    customerName: "Metro Cash & Carry",
    dispatchDate: "2026-06-10",
    dispatchQty: 200,
    invoiceQty: 200,
    gatePassQty: 0,
    qtyVariance: 0,
    status: "GATE_PASS_MISSING",
    leakageAmount: 130000 // Cargo value at risk
  },
  {
    id: "dr3",
    dispatchNo: "DISP-103",
    invoiceNo: "INV-2026-003",
    gatePassNo: "GP-88003",
    customerName: "Adani Enterprises",
    dispatchDate: "2026-06-11",
    dispatchQty: 300,
    invoiceQty: 300,
    gatePassQty: 300,
    qtyVariance: 0,
    status: "RECONCILED",
    leakageAmount: 0
  },
  {
    id: "dr4",
    dispatchNo: "DISP-104",
    invoiceNo: "", // Dispatch without Sales Invoice (Goods Left Warehouse unaccounted!)
    gatePassNo: "GP-88004",
    customerName: "More Retail Pvt Ltd",
    dispatchDate: "2026-06-11",
    dispatchQty: 150,
    invoiceQty: 0,
    gatePassQty: 150,
    qtyVariance: 150,
    status: "DISPATCH_WITHOUT_INVOICE",
    leakageAmount: 52500 // 150 * 350 rate of Tea
  },
  {
    id: "dr5",
    dispatchNo: "", // Invoice Raised but NO Dispatch Logged!
    invoiceNo: "INV-2026-005",
    gatePassNo: "",
    customerName: "Spencer's Retail",
    dispatchDate: "2026-06-12",
    dispatchQty: 0,
    invoiceQty: 1500,
    gatePassQty: 0,
    qtyVariance: -1500,
    status: "INVOICE_WITHOUT_DISPATCH",
    leakageAmount: 42000
  },
  {
    id: "dr6",
    dispatchNo: "DISP-106",
    invoiceNo: "INV-2026-006",
    gatePassNo: "GP-88006",
    customerName: "More Retail Pvt Ltd",
    dispatchDate: "2026-06-12",
    dispatchQty: 250,
    invoiceQty: 250,
    gatePassQty: 275, // Gate Pass lists 25 extra goods!
    qtyVariance: 25,
    status: "QUANTITY_MISMATCH",
    leakageAmount: 8750
  },
  {
    id: "dr7",
    dispatchNo: "DISP-107",
    invoiceNo: "INV-2026-007",
    gatePassNo: "GP-88007",
    customerName: "Trent Hypermarkets (Star Bazar)",
    dispatchDate: "2026-06-13",
    dispatchQty: 400,
    invoiceQty: 400,
    gatePassQty: 400,
    qtyVariance: 0,
    status: "RECONCILED",
    leakageAmount: 0
  },
  {
    id: "dr8",
    dispatchNo: "DISP-108",
    invoiceNo: "INV-2026-008",
    gatePassNo: "GP-88008",
    customerName: "Reliance Retail Ltd",
    dispatchDate: "2026-06-14",
    dispatchQty: 500,
    invoiceQty: 500,
    gatePassQty: 500,
    qtyVariance: 0,
    status: "RECONCILED",
    leakageAmount: 0
  },
  {
    id: "dr9",
    dispatchNo: "DISP-109",
    invoiceNo: "INV-2026-008", // Duplicate dispatch reference to same Invoice!
    gatePassNo: "GP-88009",
    customerName: "Reliance Retail Ltd",
    dispatchDate: "2026-06-14",
    dispatchQty: 500,
    invoiceQty: 500,
    gatePassQty: 500,
    qtyVariance: 0,
    status: "DUPLICATE_DISPATCH",
    leakageAmount: 205000 // Full second dispatch is leakage!
  }
];


// --- 4. Blacklisted & Dormant Customer Data ---

export const sampleCustomersRisk: CustomerRiskItem[] = [
  {
    id: "cr1",
    customerCode: "CUST-4001",
    customerName: "Apex Logistics & Distributors",
    creditLimit: 500000,
    outstandingBalance: 620000, // Exceeded Limit
    isBlacklisted: false,
    status: "Active",
    lastSalesDate: "2026-06-20",
    totalSalesSinceAudit: 240000,
    creditLimitExceededAmount: 120000,
    riskScore: 78,
    violationsCount: 2,
    region: "Mumbai Central"
  },
  {
    id: "cr2",
    customerCode: "CUST-2009",
    customerName: "Falcon General Traders",
    creditLimit: 200000,
    outstandingBalance: 0,
    isBlacklisted: true, // Blacklisted!
    status: "Blacklisted",
    lastSalesDate: "2026-06-15", // Sales made despite blacklist block!
    totalSalesSinceAudit: 85000,
    creditLimitExceededAmount: 0,
    riskScore: 100,
    violationsCount: 4,
    region: "Delhi North"
  },
  {
    id: "cr3",
    customerCode: "CUST-8022",
    customerName: "Saraswati Wholesale",
    creditLimit: 1000000,
    outstandingBalance: 980000,
    isBlacklisted: false,
    status: "Credit Blocked", // Under Credit Block!
    lastSalesDate: "2026-06-18", // Sales permitted while blocked
    totalSalesSinceAudit: 112000,
    creditLimitExceededAmount: 0,
    riskScore: 92,
    violationsCount: 3,
    region: "Bengaluru Hub"
  },
  {
    id: "cr4",
    customerCode: "CUST-1044",
    customerName: "Zephyr Supermarts Ltd",
    creditLimit: 750000,
    outstandingBalance: 120000,
    isBlacklisted: false,
    status: "Dormant", // Dormant (>180 Days without activity)
    lastSalesDate: "2026-06-22", // Suddenly resurrected with high value
    totalSalesSinceAudit: 350000,
    creditLimitExceededAmount: 0,
    riskScore: 65,
    violationsCount: 1,
    region: "Chennai Coast"
  },
  {
    id: "cr5",
    customerCode: "CUST-3055",
    customerName: "Hindustan Retail chains",
    creditLimit: 1500000,
    outstandingBalance: 1450000,
    isBlacklisted: false,
    status: "Active",
    lastSalesDate: "2026-06-23",
    totalSalesSinceAudit: 500000,
    creditLimitExceededAmount: 0,
    riskScore: 42,
    violationsCount: 0,
    region: "Kolkata East"
  },
  {
    id: "cr6",
    customerCode: "CUST-9001",
    customerName: "Omega Foodlands Inc",
    creditLimit: 300000,
    outstandingBalance: 480000, // Credit Exceeded
    isBlacklisted: false,
    status: "Active",
    lastSalesDate: "2026-06-24",
    totalSalesSinceAudit: 180000,
    creditLimitExceededAmount: 180000,
    riskScore: 84,
    violationsCount: 2,
    region: "Mumbai Central"
  },
  {
    id: "cr7",
    customerCode: "CUST-5511",
    customerName: "Imperial Grocers",
    creditLimit: 400000,
    outstandingBalance: 300000,
    isBlacklisted: false,
    status: "Active",
    lastSalesDate: "2026-06-24",
    totalSalesSinceAudit: 120000,
    creditLimitExceededAmount: 0,
    riskScore: 20,
    violationsCount: 0,
    region: "Bengaluru Hub"
  },
  {
    id: "cr8",
    customerCode: "CUST-7788",
    customerName: "Alpha Distributors",
    creditLimit: 0, // No limit approved
    outstandingBalance: 150000, // permited balance without credit limit!
    isBlacklisted: false,
    status: "Active",
    lastSalesDate: "2026-06-19",
    totalSalesSinceAudit: 150000,
    creditLimitExceededAmount: 150000,
    riskScore: 90,
    violationsCount: 3,
    region: "Delhi North"
  }
];


// --- 5. Distributor Claim Settlement Audit ---

export const sampleClaims: DistributorClaimItem[] = [
  {
    id: "cl1",
    claimId: "CLM-90901",
    distributorName: "Shree Balaji Logistics",
    claimDate: "2026-06-12",
    schemeName: "Summer Gold Vol Scheme",
    claimedAmount: 85000,
    calculatedApprovedAmount: 85000,
    varianceAmount: 0,
    hasDuplicate: false,
    isAbovePolicy: false,
    salesSupportMismatch: false,
    riskScore: 12,
    status: "Approved"
  },
  {
    id: "cl2",
    claimId: "CLM-90902",
    distributorName: "Venkateshwara Agencies",
    claimDate: "2026-06-12",
    schemeName: "Monsoon Launch Discount",
    claimedAmount: 120000,
    calculatedApprovedAmount: 80000, // Inflated claim!
    varianceAmount: 40000,
    hasDuplicate: false,
    isAbovePolicy: true,
    salesSupportMismatch: false,
    riskScore: 82,
    status: "Excess Claim"
  },
  {
    id: "cl3",
    claimId: "CLM-90903",
    distributorName: "Shree Balaji Logistics",
    claimDate: "2026-06-14",
    schemeName: "Summer Gold Vol Scheme", // Duplicate submission of CLM-90901!
    claimedAmount: 85000,
    calculatedApprovedAmount: 0,
    varianceAmount: 85000,
    hasDuplicate: true,
    isAbovePolicy: false,
    salesSupportMismatch: false,
    riskScore: 100,
    status: "Duplicate Claim"
  },
  {
    id: "cl4",
    claimId: "CLM-90904",
    distributorName: "Saraswati Wholesale",
    claimDate: "2026-06-15",
    schemeName: "Atta Brand Booster Support",
    claimedAmount: 65000,
    calculatedApprovedAmount: 65000,
    varianceAmount: 0,
    hasDuplicate: false,
    isAbovePolicy: false,
    salesSupportMismatch: true, // Mismatch in sales volume numbers
    riskScore: 68,
    status: "Unsupported"
  },
  {
    id: "cl5",
    claimId: "CLM-90905",
    distributorName: "Falcon General Traders",
    claimDate: "2026-06-16",
    schemeName: "Super Ghee Retail Promo",
    claimedAmount: 210000,
    calculatedApprovedAmount: 150000, // Excess claim above agreement policy limits
    varianceAmount: 60000,
    hasDuplicate: false,
    isAbovePolicy: true,
    salesSupportMismatch: true,
    riskScore: 90,
    status: "Excess Claim"
  },
  {
    id: "cl6",
    claimId: "CLM-90906",
    distributorName: "Kolkata Food Junction",
    claimDate: "2026-06-17",
    schemeName: "Tea Fest Dealer Reward",
    claimedAmount: 45000,
    calculatedApprovedAmount: 45000,
    varianceAmount: 0,
    hasDuplicate: false,
    isAbovePolicy: false,
    salesSupportMismatch: false,
    riskScore: 15,
    status: "Approved"
  },
  {
    id: "cl7",
    claimId: "CLM-90907",
    distributorName: "Chennai Coastal Mart",
    claimDate: "2026-06-18",
    schemeName: "Salt Wholesale Cashback",
    claimedAmount: 32000,
    calculatedApprovedAmount: 12000, // Massive excess claim relative to scale
    varianceAmount: 20000,
    hasDuplicate: false,
    isAbovePolicy: true,
    salesSupportMismatch: false,
    riskScore: 75,
    status: "Excess Claim"
  }
];

// Helper to compute overall dashboard summary metrics
export const getAuditSummary = (
  priceExceptions: PriceMasterException[],
  discounts: UnauthorizedDiscountItem[],
  dispatches: DispatchReconciliationItem[],
  customers: CustomerRiskItem[],
  claims: DistributorClaimItem[]
): AuditSummary => {
  // 1. Total records processed across modules
  const totalRecordsChecked =
    priceExceptions.length +
    discounts.length +
    dispatches.length +
    customers.length +
    claims.length;

  // 2. Count exceptions/violations
  const priceMismatches = priceExceptions.filter((e) => e.status !== "APPROVED").length;
  const discountFlagged = discounts.filter((d) => d.status === "Flagged").length;
  const dispatchMismatches = dispatches.filter((dr) => dr.status !== "RECONCILED").length;
  const customerRisks = customers.filter((c) => ["Blacklisted", "Credit Blocked", "Dormant"].includes(c.status) || c.creditLimitExceededAmount > 0).length;
  const claimsMismatches = claims.filter((cl) => cl.status !== "Approved").length;

  const mismatchedInvoicesCount = priceMismatches + discountFlagged + dispatchMismatches + customerRisks + claimsMismatches;

  // 3. Potential revenue leakage calculation
  const priceLeakage = priceExceptions.reduce((sum, item) => sum + item.leakageAmount, 0);
  const discountLeakage = discounts.reduce((sum, item) => sum + item.totalLeakage, 0);
  const dispatchLeakage = dispatches.reduce((sum, item) => sum + item.leakageAmount, 0);
  const customerLeakage = customers.reduce((sum, item) => sum + item.creditLimitExceededAmount, 0);
  const claimLeakage = claims.reduce((sum, item) => sum + item.varianceAmount, 0);

  const potentialRevenueLeakage = priceLeakage + discountLeakage + dispatchLeakage + customerLeakage + claimLeakage;

  // 4. High risk cases count (Risk Score > 80 or riskCategory === "High" or blacklisted status)
  const highRiskCustomers = customers.filter((c) => c.riskScore >= 80 || c.status === "Blacklisted").length;
  const highRiskClaims = claims.filter((cl) => cl.riskScore >= 80).length;
  const highRiskDiscounts = discounts.filter((d) => d.riskCategory === "High").length;
  const highRiskDispatches = dispatches.filter((dr) => ["DUPLICATE_DISPATCH", "DISPATCH_WITHOUT_INVOICE"].includes(dr.status)).length;
  
  const highRiskCasesCount = highRiskCustomers + highRiskClaims + highRiskDiscounts + highRiskDispatches;

  return {
    totalRecordsChecked,
    mismatchedInvoicesCount,
    potentialRevenueLeakage,
    highRiskCasesCount,
    auditCoveragePct: 94.5 // Representing overall audit sampling coverage rate
  };
};
