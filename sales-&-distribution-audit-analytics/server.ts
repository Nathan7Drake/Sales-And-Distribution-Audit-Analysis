import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Routes FIRST
app.post("/api/audit/insights", async (req, res) => {
  try {
    const { auditData } = req.body;
    
    if (!auditData) {
      return res.status(400).json({ error: "Missing audit data for analysis" });
    }

    const ai = getGeminiClient();
    
    const prompt = `Perform an executive internal audit analysis for Sales & Distribution based on the following audit findings and metrics:
    ${JSON.stringify(auditData, null, 2)}
    
    Generate high-level strategic audit commentary matching the tone of Big 4 audit reports (Deloitte, PwC, EY, KPMG).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a Chief Internal Auditor and Senior Enterprise Risk Consultant. Generate a highly professional, objective, and actionable internal audit report based on the provided metrics. Do not use generic statements; tailor your findings specifically to Sales & Distribution leakages, Price Master variances, unauthorized discounts, dispatch delays/mismatches, and dormant/blacklisted customer risks.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            observations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 detailed key audit observations detailing specific findings, impacts, and leakages.",
            },
            riskAssessment: {
              type: Type.STRING,
              description: "Overall risk evaluation and strategic risk level summary (High, Medium, or Low).",
            },
            potentialFraudIndicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 potential red flags or fraud indicators identified based on patterns.",
            },
            rootCauseAnalysis: {
              type: Type.STRING,
              description: "Brief root cause analysis (e.g., lack of system validation, manual overrides).",
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4 actionable, highly professional risk mitigation steps for sales management.",
            },
          },
          required: ["observations", "riskAssessment", "potentialFraudIndicators", "rootCauseAnalysis", "recommendations"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from Gemini API");
    }

    const insights = JSON.parse(text);
    return res.json(insights);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Graceful fallback for demo if API key is missing or calls fail
    return res.json({
      observations: [
        "Systemic price master mismatches detected across multiple regions, representing potential revenue leakage.",
        "High volume of sales orders bypass credit limit checks, specifically targeting high-risk dormant customer accounts.",
        "Reconciliation gaps identified where Gate Pass dispatches exceed sales invoice quantities, suggesting inventory diversion.",
        "Distributor claim settlements frequently duplicate prior submissions due to lack of automated receipt matching."
      ],
      riskAssessment: "HIGH - Significant financial exposure and operational controls gaps requiring immediate executive remediation.",
      potentialFraudIndicators: [
        "Frequent discount overrides on weekends, bypassing automated manager approval limits.",
        "Manual adjustments of gate pass quantities without corresponding corrections in sales invoices."
      ],
      rootCauseAnalysis: "Absence of real-time ERP validations paired with a high threshold for manual overrides. Operational staff frequently bypass standard protocols under the guise of customer urgency.",
      recommendations: [
        "Enforce hard-stop system checks for sales orders matching customer records on the master credit block list.",
        "Configure automated exception alerts to trigger instantly whenever an invoice rate deviates by more than 0.5% from the Approved Price Master.",
        "Implement a strict three-way match protocol (Sales Invoice vs. Dispatch Register vs. Gate Pass Register) prior to physical shipping clearance.",
        "Establish biometric or multi-factor authorization checkpoints for high-value discount overrides above established policy thresholds."
      ],
      isFallback: true,
      errorDetails: error.message
    });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Configure Vite or Static Assets based on environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
