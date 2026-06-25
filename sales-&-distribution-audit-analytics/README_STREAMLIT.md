# Sales & Distribution Audit Analytics Platform

A world-class internal audit and revenue leakage detection application inspired by Deloitte, PwC, and Power BI dashboards. This project offers a **dual-architecture layout** designed for enterprise scalability and instant field deployment.

---

## 🏗️ Dual-Architecture Distribution

To give you the absolute best of both worlds, this repository contains two complete production platforms:

1. **Full-Stack Enterprise React Engine** (Live Preview & Active Container)
   * **Frontend:** React 19, Vite, Tailwind CSS v4, Recharts, Lucide Icons.
   * **Backend:** Express API, Node TS, with server-side AI observations powered by **Google Gemini 3.5 Flash**.
   * **Core Features:** Interactive data grids matching AG-Grid (sorting, filtering, grouping, downloads), drag-and-drop column-mapper upload centers, server-side risk consultancies, and pixel-perfect vector print reporting formats.

2. **Python Streamlit Desktop Platform** (Offline Deliverable)
   * **Engine:** Streamlit, Pandas, NumPy, Plotly Express.
   * **Files:** `app.py`, `requirements.txt`.
   * **Core Features:** Immediate desktop prototyping with embedded sample databases, high-fidelity Plotly charts, pricing deviations heatmaps, and a PDF publishing console.

---

## ⚡ How to Run the Platforms

### 1. Running the Full-Stack React Platform (This Container)
The active container runs this React workspace automatically. If you want to build or compile it manually:

```bash
# Install core dependencies
npm install

# Launch local full-stack development server
npm run dev

# Compile production-ready bundled commonJS build
npm run build
```

The server binds to port `3000` on `0.0.0.0` with full hot module reloading features.

### 2. Running the Python Streamlit Platform (Local Desktop)
To run the lightweight Streamlit delivery locally on your computer, ensure Python 3.9+ is installed and run:

```bash
# 1. Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 2. Install required audit dependencies
pip install -r requirements.txt

# 3. Launch Streamlit advisory dashboard
streamlit run app.py
```

The application will launch immediately in your default browser at `http://localhost:8501`.

---

## 📊 Core Audit Modules Covered

Each platform comprehensively implements the 5 critical audit segmentations requested in corporate guidelines:

1. **Price Master vs. Invoice Verification:** Verifies sales invoice rates against approved master price catalogues, isolating direct undercharging margin losses.
2. **Unauthorized Discounts & Free Schemes:** Audits salesman discount overrides exceeding regional master caps, and unapproved free gift volumes.
3. **Dispatch & Logistics Reconciliation:** Reconciles physical warehouse dispatch logs against billing invoice entries and guardhouse gate pass records.
4. **Customer Credit & Restricted Risk:** Monitors accounts with outstanding credit breaches, dormant resurrection alerts, and transactions involving restricted/blacklisted codes.
5. **Channel Partner Claims Audit:** Audits distributor scheme settlements to detect duplicated claims, overstatements, and unvalidated payouts.

---

*Designed and engineered to the highest standards of internal audit governance and risk management advisory.*
