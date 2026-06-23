"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { CalendarClock, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";

export default function ObligationsPage() {
  const [obligations, setObligations] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/contracts")
      .then(res => res.json())
      .then(data => {
        let obs: any[] = [];
        data.forEach((contract: any) => {
          contract.obligations?.forEach((ob: any) => {
            obs.push({ ...ob, contractTitle: contract.title, contractId: contract.id });
          });
        });
        // Sort by due date
        obs.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        setObligations(obs);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Obligations Tracking</h1>
        <Badge variant="neutral" className="px-3 py-1 text-sm">{obligations.length} Tracked Items</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          {obligations.map((ob, idx) => {
            const isOverdue = new Date(ob.dueDate) < new Date() && ob.status !== "completed";
            return (
              <Card key={idx} className={isOverdue ? "border-l-4 border-l-red-500" : ""}>
                <CardContent className="p-5 flex items-start justify-between">
                  <div className="flex space-x-4">
                    {ob.status === "completed" ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 mt-1" />
                    ) : (
                      <Clock className={`w-6 h-6 shrink-0 mt-1 ${isOverdue ? "text-red-500" : "text-amber-500"}`} />
                    )}
                    <div>
                      <h3 className="font-semibold text-lg">{ob.title}</h3>
                      <p className="text-sm text-[var(--color-text-muted)] mt-1">{ob.description}</p>
                      <div className="mt-3 flex items-center space-x-4 text-xs font-medium text-[var(--color-text-muted)]">
                        <Link href={`/contracts/${ob.contractId}`} className="text-[var(--color-primary)] hover:underline">
                          {ob.contractTitle}
                        </Link>
                        <span>•</span>
                        <span>Owner: {ob.owner}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-semibold ${isOverdue ? "text-red-500" : ""}`}>
                      {new Date(ob.dueDate).toLocaleDateString()}
                    </div>
                    <div className="mt-2">
                      <Badge variant={ob.status === "completed" ? "success" : isOverdue ? "danger" : "warning"}>
                        {isOverdue ? "Overdue" : ob.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {obligations.length === 0 && (
            <div className="p-12 text-center text-[var(--color-text-muted)] border border-dashed rounded-lg">
              No obligations tracked across the repository.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center">
                <CalendarClock className="w-5 h-5 mr-2" />
                Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Completed</span>
                  <span className="font-medium text-green-600">{obligations.filter(o => o.status === "completed").length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Pending</span>
                  <span className="font-medium text-amber-600">{obligations.filter(o => o.status === "pending" && new Date(o.dueDate) >= new Date()).length}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[var(--color-border)]">
                  <span className="text-[var(--color-text-muted)]">Overdue</span>
                  <span className="font-medium text-red-600">{obligations.filter(o => o.status !== "completed" && new Date(o.dueDate) < new Date()).length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
