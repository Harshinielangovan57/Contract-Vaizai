"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ArrowRightLeft } from "lucide-react";

export default function ComparePage() {
  const [selectedContracts, setSelectedContracts] = useState<string[]>([]);
  // Mock comparison data for MVP
  const isComparing = selectedContracts.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Contract Comparison</h1>
        <Button disabled={!isComparing}>Export Comparison</Button>
      </div>

      {!isComparing ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center text-[var(--color-text-muted)] space-y-4">
            <ArrowRightLeft className="w-12 h-12 mx-auto opacity-50" />
            <p>Select two or more contracts from the repository to compare clauses side-by-side.</p>
            <Button onClick={() => setSelectedContracts(["c-001", "c-005"])}>Load Demo Comparison</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          {/* Mock Side-by-side view */}
          <div className="space-y-4">
            <h2 className="font-semibold text-lg p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md text-center">
              Master Service Agreement - TechCorp
            </h2>
            <Card>
              <CardContent className="p-4 space-y-2">
                <h4 className="font-medium text-sm text-[var(--color-text-muted)]">Liability Cap</h4>
                <p className="text-sm bg-green-50 text-green-800 p-2 rounded">
                  "In no event shall either party's aggregate liability exceed the total amounts paid under this Agreement in the twelve (12) months preceding the claim."
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-2">
                <h4 className="font-medium text-sm text-[var(--color-text-muted)]">Termination</h4>
                <p className="text-sm bg-red-50 text-red-800 p-2 rounded">
                  "Either party may terminate this Agreement upon ninety (90) days prior written notice. A termination fee of 50% applies."
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="font-semibold text-lg p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md text-center">
              SaaS Subscription - CloudHost
            </h2>
            <Card>
              <CardContent className="p-4 space-y-2">
                <h4 className="font-medium text-sm text-[var(--color-text-muted)]">Liability Cap</h4>
                <p className="text-sm bg-green-50 text-green-800 p-2 rounded">
                  "Total liability shall not exceed the fees paid in the preceding twelve (12) months."
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-2">
                <h4 className="font-medium text-sm text-[var(--color-text-muted)]">Termination</h4>
                <p className="text-sm bg-green-50 text-green-800 p-2 rounded">
                  "Either party may terminate without cause upon thirty (30) days notice. No fees apply."
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
