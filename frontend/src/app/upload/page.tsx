"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { UploadCloud, FileText, CheckCircle, Brain, Save, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

type ExtractedContract = {
  id: string;
  title: string;
  counterparty: string;
  type: string;
  status: string;
  riskScore: number;
  expirationDate: string | null;
  uploadDate: string;
  effectiveDate: null;
  governingLaw: string;
  renewalType: string;
  department: string;
  owner: string;
  tags: string[];
  clauses: any[];
  obligations: any[];
};

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<"form" | "analyzing" | "review" | "saving" | "done">("form");
  const [progress, setProgress] = useState(0);
  const [extractedContract, setExtractedContract] = useState<ExtractedContract | null>(null);
  const [saveError, setSaveError] = useState("");
  const [formDataObj, setFormDataObj] = useState({
    title: "",
    counterparty: "",
    type: "",
    status: "Under Review",
    expirationDate: "",
  });
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
  });

  const handleStartProcessing = async () => {
    if (!file) return;
    setStep("analyzing");
    setProgress(0);

    // Animate progress bar while AI works
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) { clearInterval(interval); return 90; }
        return p + 10;
      });
    }, 400);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", formDataObj.title || file.name.replace(/\.[^/.]+$/, ""));
    formData.append("counterparty", formDataObj.counterparty);
    formData.append("type", formDataObj.type);
    formData.append("status", formDataObj.status);
    formData.append("expirationDate", formDataObj.expirationDate);

    try {
      const res = await fetch("http://localhost:5000/api/contracts/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setExtractedContract(data.mockExtractedData);
        setStep("review");
      }, 500);
    } catch (err) {
      clearInterval(interval);
      console.error(err);
      setStep("form");
    }
  };

  const handleSave = async () => {
    if (!extractedContract) return;
    setStep("saving");
    setSaveError("");

    try {
      const res = await fetch("http://localhost:5000/api/contracts/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(extractedContract),
      });
      const data = await res.json();
      if (data.success) {
        setStep("done");
        setTimeout(() => router.push("/contracts"), 2000);
      } else {
        setSaveError("Save failed. Please try again.");
        setStep("review");
      }
    } catch (err) {
      console.error(err);
      setSaveError("Network error. Please try again.");
      setStep("review");
    }
  };

  const getRiskColor = (score: number) => {
    if (score > 70) return "text-red-500";
    if (score > 40) return "text-amber-500";
    return "text-green-500";
  };

  const getRiskLabel = (score: number) => {
    if (score > 70) return "High Risk";
    if (score > 40) return "Medium Risk";
    return "Low Risk";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 mt-6">
      <div>
        <h1 className="text-2xl font-bold">Upload Contract</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Upload a contract, let AI analyze the risk, then save it to your repository.
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2 text-sm">
        {[
          { label: "1. Upload & Details", key: "form" },
          { label: "2. AI Analysis", key: "analyzing" },
          { label: "3. Review & Save", key: "review" },
        ].map((s, i) => {
          const isActive = step === s.key || (step === "saving" && s.key === "review") || (step === "done" && s.key === "review");
          const isDone =
            (s.key === "form" && step !== "form") ||
            (s.key === "analyzing" && (step === "review" || step === "saving" || step === "done"));
          return (
            <div key={s.key} className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full font-medium transition-colors ${isActive ? "bg-[var(--color-primary)] text-white" : isDone ? "bg-green-500 text-white" : "bg-[var(--color-border)] text-[var(--color-text-muted)]"}`}>
                {s.label}
              </span>
              {i < 2 && <span className="text-[var(--color-border)]">→</span>}
            </div>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-8">

          {/* STEP 1: Form */}
          {step === "form" && (
            <div className="space-y-6">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${isDragActive ? "border-[var(--color-primary)] bg-blue-50/10" : file ? "border-green-500 bg-green-50/5" : "border-[var(--color-border)] hover:border-[var(--color-primary)]"}`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="w-10 h-10 text-green-500" />
                    <p className="font-semibold text-green-600">{file.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{(file.size / 1024 / 1024).toFixed(2)} MB · Click to change file</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <UploadCloud className="w-10 h-10 text-[var(--color-text-muted)]" />
                    <p className="font-medium text-lg">Drag & drop a contract here</p>
                    <p className="text-sm text-[var(--color-text-muted)]">Supports PDF and DOCX</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Contract Title</label>
                  <input type="text" className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
                    value={formDataObj.title} onChange={e => setFormDataObj({ ...formDataObj, title: e.target.value })} placeholder="e.g. SaaS Agreement - Acme" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Counterparty</label>
                  <input type="text" className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
                    value={formDataObj.counterparty} onChange={e => setFormDataObj({ ...formDataObj, counterparty: e.target.value })} placeholder="e.g. Acme Corp" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contract Type</label>
                  <input type="text" className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
                    value={formDataObj.type} onChange={e => setFormDataObj({ ...formDataObj, type: e.target.value })} placeholder="e.g. MSA, NDA, SOW" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
                    value={formDataObj.status} onChange={e => setFormDataObj({ ...formDataObj, status: e.target.value })}>
                    <option>Under Review</option>
                    <option>Active</option>
                    <option>Pending Signature</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Expiration Date <span className="text-[var(--color-text-muted)] font-normal">(optional)</span></label>
                  <input type="date" className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
                    value={formDataObj.expirationDate} onChange={e => setFormDataObj({ ...formDataObj, expirationDate: e.target.value })} />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleStartProcessing} disabled={!file}>
                  <Brain className="w-4 h-4 mr-2" />
                  Start AI Analysis
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: AI Analyzing */}
          {step === "analyzing" && (
            <div className="py-16 text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <Brain className="w-20 h-20 text-[var(--color-primary)] animate-pulse" />
              </div>
              <div>
                <p className="font-semibold text-lg">AI is analyzing your contract...</p>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">Extracting text and calculating risk score with Groq LLM</p>
              </div>
              <div className="w-full max-w-sm mx-auto bg-[var(--color-border)] rounded-full h-2.5">
                <div
                  className="bg-[var(--color-primary)] h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">{progress}% complete</p>
            </div>
          )}

          {/* STEP 3: Review & Save */}
          {(step === "review" || step === "saving") && extractedContract && (
            <div className="space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold">AI Analysis Complete</h2>
                  <p className="text-sm text-[var(--color-text-muted)]">Review the details below and save to your repository.</p>
                </div>
                <div className={`text-center p-3 rounded-lg border-2 ${extractedContract.riskScore > 70 ? "border-red-500 bg-red-50/10" : extractedContract.riskScore > 40 ? "border-amber-500 bg-amber-50/10" : "border-green-500 bg-green-50/10"}`}>
                  <p className="text-xs font-medium text-[var(--color-text-muted)] mb-1">AI Risk Score</p>
                  <p className={`text-3xl font-bold ${getRiskColor(extractedContract.riskScore)}`}>{extractedContract.riskScore}</p>
                  <p className={`text-xs font-semibold ${getRiskColor(extractedContract.riskScore)}`}>{getRiskLabel(extractedContract.riskScore)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[var(--color-background)] rounded-lg p-4 text-sm">
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Title</p>
                  <p className="font-medium mt-0.5">{extractedContract.title}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Counterparty</p>
                  <p className="font-medium mt-0.5">{extractedContract.counterparty || "—"}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Type</p>
                  <p className="font-medium mt-0.5">{extractedContract.type || "—"}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Status</p>
                  <p className="font-medium mt-0.5">{extractedContract.status}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Expiration Date</p>
                  <p className="font-medium mt-0.5">{extractedContract.expirationDate ? new Date(extractedContract.expirationDate).toLocaleDateString() : "N/A"}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wider">Upload Date</p>
                  <p className="font-medium mt-0.5">{new Date(extractedContract.uploadDate).toLocaleDateString()}</p>
                </div>
              </div>

              {saveError && (
                <div className="flex items-center gap-2 p-3 bg-red-50/10 border border-red-500/30 rounded-md text-red-500 text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {saveError}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <Button variant="outline" onClick={() => setStep("form")} disabled={step === "saving"}>
                  ← Go Back
                </Button>
                <Button onClick={handleSave} disabled={step === "saving"}>
                  {step === "saving" ? (
                    <span className="animate-pulse">Saving...</span>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save to Repository
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* DONE */}
          {step === "done" && (
            <div className="py-16 text-center space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <p className="font-bold text-xl">Contract Saved!</p>
              <p className="text-sm text-[var(--color-text-muted)]">Redirecting to repository...</p>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
