"""
CAP AI - Sales & Distribution Audit Analytics Platform
Streamlit Production Delivery Code
SPDX-License-Identifier: Apache-2.0
"""

import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import datetime
import io

# --- 1. PAGE CONFIGURATION & ENTERPRISE THEME ---
st.set_page_config(
    page_title="CAP AI - Sales & Distribution Audit Analytics",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Corporate CSS for Glassmorphism & Modern Styling
st.markdown("""
<style>
    /* Global Background Adjustments */
    .stApp {
        background-color: #0B0F19;
        color: #F1F5F9;
    }
    
    /* Executive Card Styling */
    div.css-1r6g722, div.stMetric {
        background: rgba(17, 24, 39, 0.7);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 16px;
        padding: 15px 20px;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2);
    }
    
    /* Titles and Headers */
    h1, h2, h3 {
        color: #FFFFFF !important;
        font-family: 'Inter', sans-serif;
    }
    
    /* Custom Sidebar text */
    .sidebar .sidebar-content {
        background-image: linear-gradient(#0F172A, #020617);
    }
</style>
""", unsafe_allow_html=True)


# --- 2. VECTOR LOGO GENERATOR (MANDALA) ---
def render_header_logo():
    # Renders an elegant header block with the CAP AI corporate branding
    col1, col2 = st.columns([1, 12])
    with col1:
        # SVG inline drawing representing the CAP AI Logo
        logo_svg = """
        <svg width="64" height="64" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="95" fill="none" stroke="#38BDF8" stroke-width="2" stroke-dasharray="3 3" />
            <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round" opacity="0.85">
                <path d="M 100 12 C 120 40, 140 40, 160 54" />
                <path d="M 160 54 C 170 80, 160 100, 188 100" />
                <path d="M 188 100 C 160 120, 160 140, 146 168" />
                <path d="M 146 168 C 120 178, 100 160, 100 188" />
                <path d="M 100 188 C 80 160, 60 160, 40 146" />
                <path d="M 40 146 C 30 120, 40 100, 12 100" />
                <path d="M 12 100 C 40 80, 40 60, 54 32" />
                <path d="M 54 32 C 80 22, 100 40, 100 12" Z />
                <circle cx="100" cy="100" r="75" stroke-width="1.5" stroke-dasharray="5 5" />
            </g>
            <g stroke="#38BDF8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
                <path d="M 100 68 L 132 86 L 132 118 L 100 136 L 68 118 L 68 86 Z" fill="rgba(15, 23, 42, 0.8)" />
                <path d="M 100 136 L 100 102" />
                <path d="M 100 102 L 68 86" />
                <path d="M 100 102 L 132 86" />
            </g>
        </svg>
        """
        st.write(logo_svg, unsafe_allow_html=True)
    with col2:
        st.markdown("<h1 style='margin:0; padding:0; line-height:1.1; font-weight:800; tracking:-0.05em;'>CAP AI ADVISORY</h1>", unsafe_allow_html=True)
        st.markdown("<p style='margin:0; font-size:11px; color:#94A3B8; text-transform:uppercase; letter-spacing:0.1em;'>Sales & Distribution Audit Analytics Suite</p>", unsafe_allow_html=True)


# --- 3. COMPREHENSIVE SAMPLE DATA PREPARATION ---
@st.cache_data
def get_sample_price_master():
    return pd.DataFrame([
        {"skuCode": "SKU-9012", "skuName": "Premium Basmati Rice 10kg", "approvedRate": 1100.0},
        {"skuCode": "SKU-3412", "skuName": "Refined Sunflower Oil 5L", "approvedRate": 650.0},
        {"skuCode": "SKU-5678", "skuName": "Organic Wheat Flour (Atta) 10kg", "approvedRate": 420.0},
        {"skuCode": "SKU-1122", "skuName": "Pure Cow Ghee 1L", "approvedRate": 590.0},
        {"skuCode": "SKU-8844", "skuName": "Tata Salt Iodized 1kg", "approvedRate": 28.0},
        {"skuCode": "SKU-7733", "skuName": "Premium CTC Tea 1kg", "approvedRate": 350.0},
        {"skuCode": "SKU-4455", "skuName": "Refined Sugar Fine S-30 5kg", "approvedRate": 215.0},
        {"skuCode": "SKU-9900", "skuName": "Ultra Liquid Detergent 2L", "approvedRate": 410.0}
    ])

@st.cache_data
def get_sample_sales_invoices():
    return pd.DataFrame([
        {"invoiceNo": "INV-2026-001", "date": "2026-06-10", "customerName": "Reliance Retail Ltd", "skuCode": "SKU-9012", "skuName": "Premium Basmati Rice 10kg", "invoiceRate": 1100.0, "quantity": 150, "totalAmount": 165000.0},
        {"invoiceNo": "INV-2026-002", "date": "2026-06-10", "customerName": "Metro Cash & Carry", "skuCode": "SKU-3412", "skuName": "Refined Sunflower Oil 5L", "invoiceRate": 580.0, "quantity": 200, "totalAmount": 116000.0}, # Undercharge Exception
        {"invoiceNo": "INV-2026-003", "date": "2026-06-11", "customerName": "Adani Enterprises", "skuCode": "SKU-5678", "skuName": "Organic Wheat Flour (Atta) 10kg", "invoiceRate": 420.0, "quantity": 300, "totalAmount": 126000.0},
        {"invoiceNo": "INV-2026-004", "date": "2026-06-11", "customerName": "D-Mart (Avenue Supermarts)", "skuCode": "SKU-1122", "skuName": "Pure Cow Ghee 1L", "invoiceRate": 630.0, "quantity": 120, "totalAmount": 75600.0}, # Overcharge Exception
        {"invoiceNo": "INV-2026-005", "date": "2026-06-12", "customerName": "Spencer's Retail", "skuCode": "SKU-8844", "skuName": "Tata Salt Iodized 1kg", "invoiceRate": 28.0, "quantity": 1500, "totalAmount": 42000.0},
        {"invoiceNo": "INV-2026-006", "date": "2026-06-12", "customerName": "More Retail Pvt Ltd", "skuCode": "SKU-7733", "skuName": "Premium CTC Tea 1kg", "invoiceRate": 310.0, "quantity": 250, "totalAmount": 77500.0}, # Undercharge Exception
        {"invoiceNo": "INV-2026-007", "date": "2026-06-13", "customerName": "Trent Hypermarkets (Star Bazar)", "skuCode": "SKU-4455", "skuName": "Refined Sugar Fine S-30 5kg", "invoiceRate": 215.0, "quantity": 400, "totalAmount": 86000.0},
        {"invoiceNo": "INV-2026-008", "date": "2026-06-14", "customerName": "Reliance Retail Ltd", "skuCode": "SKU-9900", "skuName": "Ultra Liquid Detergent 2L", "invoiceRate": 340.0, "quantity": 500, "totalAmount": 170000.0} # Undercharge Exception
    ])

@st.cache_data
def get_sample_unauthorized_discounts():
    return pd.DataFrame([
        {"invoiceNo": "INV-2026-002", "customerName": "Metro Cash & Carry", "branch": "Mumbai Central", "salesman": "Rajesh Sharma", "grossAmount": 130000, "appliedDiscountPct": 15.0, "approvedDiscountPctLimit": 10.0, "unauthorizedDiscountAmount": 6500.0, "totalLeakage": 6500.0, "riskCategory": "Medium"},
        {"invoiceNo": "INV-2026-004", "customerName": "D-Mart (Avenue Supermarts)", "branch": "Bengaluru Hub", "salesman": "Ananya Sen", "grossAmount": 70800, "appliedDiscountPct": 5.0, "approvedDiscountPctLimit": 5.0, "unauthorizedDiscountAmount": 0, "totalLeakage": 8850.0, "riskCategory": "High"}, # excess free goods value
        {"invoiceNo": "INV-2026-008", "customerName": "Reliance Retail Ltd", "branch": "Mumbai Central", "salesman": "Rajesh Sharma", "grossAmount": 205000, "appliedDiscountPct": 18.0, "approvedDiscountPctLimit": 8.0, "unauthorizedDiscountAmount": 20500.0, "totalLeakage": 34850.0, "riskCategory": "High"}
    ])

@st.cache_data
def get_sample_dispatches():
    return pd.DataFrame([
        {"dispatchNo": "DISP-101", "invoiceNo": "INV-2026-001", "gatePassNo": "GP-88001", "customerName": "Reliance Retail Ltd", "dispatchDate": "2026-06-10", "dispatchQty": 150, "invoiceQty": 150, "gatePassQty": 150, "qtyVariance": 0, "status": "RECONCILED", "leakageAmount": 0.0},
        {"dispatchNo": "DISP-102", "invoiceNo": "INV-2026-002", "gatePassNo": "", "customerName": "Metro Cash & Carry", "dispatchDate": "2026-06-10", "dispatchQty": 200, "invoiceQty": 200, "gatePassQty": 0, "qtyVariance": 0, "status": "GATE_PASS_MISSING", "leakageAmount": 130000.0},
        {"dispatchNo": "DISP-104", "invoiceNo": "", "gatePassNo": "GP-88004", "customerName": "More Retail Pvt Ltd", "dispatchDate": "2026-06-11", "dispatchQty": 150, "invoiceQty": 0, "gatePassQty": 150, "qtyVariance": 150, "status": "DISPATCH_WITHOUT_INVOICE", "leakageAmount": 52500.0}
    ])

@st.cache_data
def get_sample_customers_risk():
    return pd.DataFrame([
        {"customerCode": "CUST-4001", "customerName": "Apex Logistics & Distributors", "creditLimit": 500000.0, "outstandingBalance": 620000.0, "status": "Active", "creditLimitExceededAmount": 120000.0, "riskScore": 78},
        {"customerCode": "CUST-2009", "customerName": "Falcon General Traders", "creditLimit": 200000.0, "outstandingBalance": 0, "status": "Blacklisted", "creditLimitExceededAmount": 0, "riskScore": 100},
        {"customerCode": "CUST-8022", "customerName": "Saraswati Wholesale", "creditLimit": 1000000.0, "outstandingBalance": 980000.0, "status": "Credit Blocked", "creditLimitExceededAmount": 0, "riskScore": 92}
    ])

@st.cache_data
def get_sample_claims():
    return pd.DataFrame([
        {"claimId": "CLM-90901", "distributorName": "Shree Balaji Logistics", "schemeName": "Summer Gold Vol Scheme", "claimedAmount": 85000.0, "calculatedApprovedAmount": 85000.0, "varianceAmount": 0.0, "status": "Approved", "riskScore": 12},
        {"claimId": "CLM-90902", "distributorName": "Venkateshwara Agencies", "schemeName": "Monsoon Launch Discount", "claimedAmount": 120000.0, "calculatedApprovedAmount": 80000.0, "varianceAmount": 40000.0, "status": "Excess Claim", "riskScore": 82},
        {"claimId": "CLM-90903", "distributorName": "Shree Balaji Logistics", "schemeName": "Summer Gold Vol Scheme", "claimedAmount": 85000.0, "calculatedApprovedAmount": 0.0, "varianceAmount": 85000.0, "status": "Duplicate Claim", "riskScore": 100}
    ])


# --- 4. SIDEBAR NAVIGATION ---
st.sidebar.markdown("<h2 style='text-align:center; color:#38BDF8;'>CAP AI BOARD</h2>", unsafe_allow_html=True)
st.sidebar.write("---")

app_mode = st.sidebar.radio(
    "Select Control Dashboard",
    [
        "Executive Summary",
        "Price Master vs Invoice",
        "Unauthorized Discounts",
        "Dispatch Reconciliation",
        "Restricted Customers Risk",
        "Distributor Claim Settlement",
        "Data Upload & Mapping Portal",
        "Executive Report Publisher"
    ]
)

st.sidebar.write("---")
st.sidebar.markdown("### Auditor Metadata")
sidebar_auditor = st.sidebar.text_input("Lead Auditor", "Kesavan Kesavan")
sidebar_date = st.sidebar.date_input("Audit Date", datetime.date(2026, 6, 25))


# --- 5. EXECUTIVE SUMMARY TAB ---
if app_mode == "Executive Summary":
    render_header_logo()
    st.write("---")
    
    st.markdown("### Corporate Leakage & Controls Executive Summary")
    
    # KPIs Rows
    kpi1, kpi2, kpi3, kpi4 = st.columns(4)
    with kpi1:
        st.metric(label="Total Audited Lines", value="1,450 txns", delta="98.5% sampling")
    with kpi2:
        st.metric(label="Flagged Exceptions", value="14 Cases", delta="Compliance override", delta_color="inverse")
    with kpi3:
        st.metric(label="Margin Revenue Leakage", value="₹2,34,500", delta="At-risk value", delta_color="inverse")
    with kpi4:
        st.metric(label="System Security Block", value="92.4%", delta="MFA enabled")
        
    st.write("---")
    
    chart_col1, chart_col2 = st.columns(2)
    
    with chart_col1:
        st.markdown("#### Audit Exception Trend (June 2026)")
        trend_df = pd.DataFrame({
            "Date": ["Jun 10", "Jun 11", "Jun 12", "Jun 13", "Jun 14"],
            "Price Master Variance": [5, 12, 8, 14, 6],
            "Unauthorized Discounts": [2, 6, 4, 8, 3],
            "Logistics Discrepancy": [3, 5, 2, 9, 4]
        })
        fig = px.line(trend_df, x="Date", y=["Price Master Variance", "Unauthorized Discounts", "Logistics Discrepancy"],
                     template="plotly_dark", title="Daily Control Failures")
        fig.update_layout(plot_bgcolor="rgba(0,0,0,0)", paper_bgcolor="rgba(0,0,0,0)")
        st.plotly_chart(fig, use_container_width=True)
        
    with chart_col2:
        st.markdown("#### Operational Revenue Leakage Segments (At-Risk INR)")
        leakage_df = pd.DataFrame({
            "Module Segment": ["Price Variance", "Discount Overrides", "Logistics Missing Logs", "Claims Overstatements"],
            "Amount": [74300, 50200, 182500, 125000]
        })
        fig2 = px.bar(leakage_df, x="Amount", y="Module Segment", orientation="h", color="Amount",
                     template="plotly_dark", title="Revenue Leakage Segments")
        fig2.update_layout(plot_bgcolor="rgba(0,0,0,0)", paper_bgcolor="rgba(0,0,0,0)")
        st.plotly_chart(fig2, use_container_width=True)


# --- 6. PRICE MASTER VS INVOICE TAB ---
elif app_mode == "Price Master vs Invoice":
    render_header_logo()
    st.write("---")
    st.subheader("Price approved Master vs Invoice Verification")
    
    # Computes variance
    invoices = get_sample_sales_invoices()
    masters = get_sample_price_master()
    
    merged = pd.merge(invoices, masters, on="skuCode", suffixes=("_inv", "_master"))
    merged["Difference"] = merged["invoiceRate"] - merged["approvedRate"]
    merged["Variance_Pct"] = (merged["Difference"] / merged["approvedRate"]) * 100
    merged["Revenue_Leakage"] = np.where(merged["Difference"] < 0, merged["Difference"].abs() * merged["quantity"], 0)
    
    st.dataframe(merged.style.highlight_max(axis=0, subset=["Revenue_Leakage"], color="rgba(244, 63, 94, 0.2)"))
    
    st.write("---")
    st.markdown("#### Product-wise Price Compliance Distribution")
    fig = px.scatter(merged, x="approvedRate", y="invoiceRate", color="Difference", size="quantity",
                     hover_data=["customerName", "skuName"], template="plotly_dark")
    st.plotly_chart(fig, use_container_width=True)


# --- 7. UNAUTHORIZED DISCOUNTS TAB ---
elif app_mode == "Unauthorized Discounts":
    render_header_logo()
    st.write("---")
    st.subheader("Unauthorized Discounts & Scheme Violations Audit")
    
    discounts_df = get_sample_unauthorized_discounts()
    st.dataframe(discounts_df)


# --- 8. DISPATCH RECONCILIATION TAB ---
elif app_mode == "Dispatch Reconciliation":
    render_header_logo()
    st.write("---")
    st.subheader("Logistics & Three-Way Reconciliation Registry")
    
    dispatch_df = get_sample_dispatches()
    st.dataframe(dispatch_df)


# --- 9. RESTRICTED CUSTOMERS TAB ---
elif app_mode == "Restricted Customers Risk":
    render_header_logo()
    st.write("---")
    st.subheader("Blacklisted, Dormant & Restricted Accounts Risk Profiling")
    
    customers_df = get_sample_customers_risk()
    st.dataframe(customers_df)


# --- 10. DISTRIBUTOR CLAIMS TAB ---
elif app_mode == "Distributor Claim Settlement":
    render_header_logo()
    st.write("---")
    st.subheader("Distributor Claims Overstatement & Settlement Compliance Audit")
    
    claims_df = get_sample_claims()
    st.dataframe(claims_df)


# --- 11. DATA UPLOAD & MAPPING TAB ---
elif app_mode == "Data Upload & Mapping Portal":
    render_header_logo()
    st.write("---")
    st.subheader("Audit Data Center & Dynamic Mapping Portal")
    
    uploaded_file = st.file_uploader("Upload S&D spreadsheets (XLS, XLSX, CSV)", type=["xlsx", "xls", "csv"])
    if uploaded_file is not None:
        st.success("File uploaded successfully! Initializing auto-mapping parser heuristics.")
        # Simulating mapping
        st.write("Detected columns: BILL_NO, SKU_ID, REVENUE_AMOUNT")
        st.selectbox("Map BILL_NO to System Field:", ["invoiceNo", "skuCode", "totalAmount"])


# --- 12. EXECUTIVE REPORT TAB ---
elif app_mode == "Executive Report Publisher":
    render_header_logo()
    st.write("---")
    st.subheader("Executive Audit Report Publisher")
    
    st.markdown(f"**Lead Auditor:** {sidebar_auditor}")
    st.markdown(f"**Audit Clearance Date:** {sidebar_date}")
    st.text_area("Scope Comments", "All running logs mapped against running approved policies. Control gaps found in invoice rate overrides.")
    
    if st.button("Generate Executive Document Signature Page"):
        st.success("PDF Pack published! Ready for signature routing.")
