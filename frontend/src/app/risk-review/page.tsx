"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { AlertTriangle, Check, X, ChevronRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function RiskReviewPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [selectedClause, setSelectedClause] = useState<any>(null);
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [noteError, setNoteError] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);
  // Per-clause note storage
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});

  const handleSelectClause = (risk: any) => {
    setSelectedClause(risk);
    setNoteText(savedNotes[risk.id] || "");
    setNoteSaved(false);
    setNoteError("");
  };

  const handleSaveNote = async () => {
    if (!selectedClause || !noteText.trim()) return;
    setIsSavingNote(true);
    setNoteError("");
    try {
      const res = await fetch("http://localhost:5000/api/notes/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clauseId: selectedClause.id,
          contractId: selectedClause.contractId,
          contractTitle: selectedClause.contractTitle,
          clauseType: selectedClause.clauseType,
          note: noteText.trim(),
          savedAt: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSavedNotes((prev) => ({ ...prev, [selectedClause.id]: noteText.trim() }));
        setNoteSaved(true);
        setTimeout(() => setNoteSaved(false), 3000);
      } else {
        setNoteError("Failed to save note. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setNoteError("Network error. Please try again.");
    } finally {
      setIsSavingNote(false);
    }
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/contracts")
      .then(res => res.json())
      .then(data => {
        setContracts(data);
        const risks = extractRisks(data);
        if (risks.length > 0) handleSelectClause(risks[0]);
      })
      .catch(err => console.error(err));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const extractRisks = (data: any[]) => {
    let risks: any[] = [];
    data.forEach(contract => {
      contract.clauses?.forEach((clause: any) => {
        if (clause.riskLevel === "High" || clause.riskLevel === "Critical") {
          risks.push({ ...clause, contractTitle: contract.title, contractId: contract.id });
        }
      });
    });
    return risks;
  };

  const risks = extractRisks(contracts);

  return (
    <div className="flex h-[calc(100vh-8rem)] -mx-6 -my-6">
      {/* Left sidebar for risks */}
      <div className="w-1/3 border-r border-[var(--color-border)] bg-[var(--color-surface)] overflow-y-auto flex flex-col">
        <div className="p-4 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-surface)] z-10">
          <h2 className="font-bold text-lg flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
            Risk Review Inbox
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{risks.length} critical or high risks to review</p>
        </div>
        <div className="flex-1">
          {risks.map((risk, idx) => (
            <div 
              key={idx} 
              onClick={() => handleSelectClause(risk)}
              className={`p-4 border-b border-[var(--color-border)] cursor-pointer hover:bg-[var(--color-background)] transition-colors ${selectedClause?.id === risk.id ? "bg-blue-50/50 dark:bg-blue-900/20 border-l-4 border-l-[var(--color-primary)]" : "border-l-4 border-l-transparent"}`}
            >
              <div className="flex justify-between items-start mb-1">
                <Badge variant="danger">{risk.riskLevel}</Badge>
                <span className="text-xs font-medium text-[var(--color-text-muted)]">Confidence: {Math.round(risk.confidence * 100)}%</span>
              </div>
              <h4 className="font-semibold text-sm mt-2">{risk.clauseType}</h4>
              <p className="text-xs text-[var(--color-text-muted)] truncate mt-1">{risk.contractTitle}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right workspace area */}
      <div className="flex-1 bg-[var(--color-background)] overflow-y-auto p-6">
        {selectedClause ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">{selectedClause.clauseType} Risk Review</h1>
                <Link href={`/contracts/${selectedClause.contractId}`} className="text-sm text-[var(--color-primary)] hover:underline flex items-center mt-1">
                  View full contract: {selectedClause.contractTitle} <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
              <div className="space-x-2">
                <Button variant="outline" className="text-green-600 border-green-600 hover:bg-green-50"><Check className="w-4 h-4 mr-2" /> Accept</Button>
                <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50"><X className="w-4 h-4 mr-2" /> Reject</Button>
              </div>
            </div>

            <Card>
              <CardContent className="p-6 bg-red-50/30">
                <div className="flex items-start space-x-3 mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-500 mt-1" />
                  <div>
                    <h3 className="font-semibold text-red-700">AI Risk Analysis</h3>
                    <p className="text-sm text-red-600 mt-1">{selectedClause.deviationSummary}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">Original Clause Extracted</h4>
                  <p className="text-sm font-serif leading-relaxed">
                    "{selectedClause.text}"
                  </p>
                </CardContent>
              </Card>

              <Card className="border-[var(--color-primary)]">
                <CardContent className="p-6">
                  <h4 className="text-sm font-semibold text-[var(--color-primary)] uppercase tracking-wider mb-4">Preferred Playbook Alternative</h4>
                  <p className="text-sm font-serif leading-relaxed text-[var(--color-text-muted)]">
                    {selectedClause.clauseType === "Termination" 
                      ? "\"Either party may terminate this Agreement without cause upon thirty (30) days prior written notice. No early termination fees shall apply.\""
                      : selectedClause.clauseType === "Data Privacy"
                      ? "\"Processor shall ensure all data resides exclusively in US-East data centers. No data may be transferred internationally without explicit prior written consent.\""
                      : "\"Standard fallback language goes here...\""}
                  </p>
                  <Button size="sm" className="mt-6 w-full">Use Alternative Wording</Button>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-4">Reviewer Comments</h4>
                <textarea 
                  className="w-full border border-[var(--color-border)] rounded-md p-3 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] bg-[var(--color-background)] resize-none"
                  rows={4}
                  placeholder="Add notes for the legal team..."
                  value={noteText}
                  onChange={e => { setNoteText(e.target.value); setNoteSaved(false); }}
                />
                {noteError && (
                  <p className="text-xs text-red-500 mt-1">{noteError}</p>
                )}
                <div className="mt-3 flex justify-between items-center">
                  {noteSaved ? (
                    <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Note saved successfully!
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {noteText.trim() ? `${noteText.trim().length} characters` : "No note written"}
                    </span>
                  )}
                  <Button
                    onClick={handleSaveNote}
                    disabled={isSavingNote || !noteText.trim()}
                  >
                    {isSavingNote ? "Saving..." : "Save Note"}
                  </Button>
                </div>
              </CardContent>
            </Card>

          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-[var(--color-text-muted)]">
            Select a risk from the inbox to review.
          </div>
        )}
      </div>
    </div>
  );
}
