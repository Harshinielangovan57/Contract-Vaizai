"use client";

import { useEffect, useState, use } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { AIChat } from "@/components/chat/AIChat";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const [contract, setContract] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => {
    fetch(`http://localhost:5000/api/contracts/${id}`)
      .then(res => res.json())
      .then(data => setContract(data))
      .catch(err => console.error(err));
  }, [id]);

  if (!contract) return <div className="p-10 text-center">Loading contract details...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h1 className="text-2xl font-bold">{contract.title}</h1>
            <Badge variant={contract.status === "Active" ? "success" : "warning"}>{contract.status}</Badge>
            {contract.riskScore > 60 && <Badge variant="danger">High Risk</Badge>}
          </div>
          <p className="text-[var(--color-text-muted)]">Counterparty: {contract.counterparty}</p>
        </div>
        <div className="space-x-2">
          <Button variant="outline">Download PDF</Button>
          <Button>Edit Metadata</Button>
        </div>
      </div>

      <Tabs 
        tabs={["Overview", "Clauses", "Risks", "Obligations", "AI Chat"]} 
        activeTab={activeTab} 
        onChange={setActiveTab} 
      />

      {activeTab === "Overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Key Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Type</p>
                  <p className="font-medium">{contract.type}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Department</p>
                  <p className="font-medium">{contract.department}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Effective Date</p>
                  <p className="font-medium">{contract.effectiveDate ? new Date(contract.effectiveDate).toLocaleDateString() : "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Expiration Date</p>
                  <p className="font-medium">{contract.expirationDate ? new Date(contract.expirationDate).toLocaleDateString() : "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Governing Law</p>
                  <p className="font-medium">{contract.governingLaw}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Renewal Type</p>
                  <p className="font-medium">{contract.renewalType}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                This {contract.type} between the company and {contract.counterparty} is active until {contract.expirationDate ? new Date(contract.expirationDate).toLocaleDateString() : "further notice"}. 
                It includes {contract.clauses?.length || 0} key extracted clauses and {contract.obligations?.length || 0} tracked obligations.
                The overall risk score is {contract.riskScore}/100.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "Clauses" && (
        <div className="space-y-4 mt-6">
          {contract.clauses?.length === 0 ? (
            <p className="text-[var(--color-text-muted)]">No clauses extracted.</p>
          ) : (
            contract.clauses?.map((clause: any) => (
              <Card key={clause.id}>
                <CardHeader className="flex flex-row items-center justify-between py-3">
                  <div className="flex items-center space-x-3">
                    <CardTitle>{clause.clauseType}</CardTitle>
                    <Badge variant={clause.riskLevel === "High" || clause.riskLevel === "Critical" ? "danger" : clause.riskLevel === "Medium" ? "warning" : "success"}>
                      {clause.riskLevel} Risk
                    </Badge>
                  </div>
                  <span className="text-xs text-[var(--color-text-muted)]">Confidence: {Math.round(clause.confidence * 100)}%</span>
                </CardHeader>
                <CardContent className="py-4 bg-[var(--color-background)]">
                  <p className="text-sm text-[var(--color-text)] font-serif border-l-4 border-[var(--color-border)] pl-4 italic">
                    "{clause.text}"
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "Risks" && (
        <div className="space-y-4 mt-6">
          {contract.clauses?.filter((c: any) => c.riskLevel !== "Low").length === 0 ? (
            <div className="p-6 text-center border rounded-lg bg-[var(--color-surface)]">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p>No high-risk clauses detected by AI.</p>
            </div>
          ) : (
            contract.clauses?.filter((c: any) => c.riskLevel !== "Low").map((clause: any) => (
              <Card key={clause.id} className="border-l-4 border-l-red-500">
                <CardContent className="p-4 flex items-start space-x-4">
                  <AlertTriangle className="w-6 h-6 text-red-500 mt-1 shrink-0" />
                  <div>
                    <h4 className="font-semibold">{clause.clauseType} Risk</h4>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">{clause.deviationSummary}</p>
                    <Button variant="outline" size="sm" className="mt-3">Review in Workspace</Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "Obligations" && (
        <div className="space-y-4 mt-6">
          {contract.obligations?.length === 0 ? (
            <p className="text-[var(--color-text-muted)]">No obligations tracked.</p>
          ) : (
            contract.obligations?.map((ob: any) => (
              <Card key={ob.id}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <Clock className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="font-medium">{ob.title}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{ob.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{new Date(ob.dueDate).toLocaleDateString()}</p>
                    <Badge variant={ob.status === "completed" ? "success" : "warning"}>{ob.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "AI Chat" && (
        <div className="mt-6 max-w-4xl">
          <AIChat contractId={contract.id} />
        </div>
      )}

    </div>
  );
}
