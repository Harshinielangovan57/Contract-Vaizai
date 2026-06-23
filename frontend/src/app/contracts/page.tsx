"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Search, Filter, Plus } from "lucide-react";

export default function RepositoryPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/contracts")
      .then(res => res.json())
      .then(data => setContracts(data))
      .catch(err => console.error(err));
  }, []);

  const filteredContracts = contracts.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.counterparty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskBadge = (score: number) => {
    if (score > 70) return <Badge variant="danger">High</Badge>;
    if (score > 40) return <Badge variant="warning">Medium</Badge>;
    return <Badge variant="success">Low</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Contract Repository</h1>
        <Link href="/upload">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Upload Contract
          </Button>
        </Link>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-sm">
        <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
            <input 
              type="text"
              placeholder="Search by title or counterparty..."
              className="w-full pl-9 pr-4 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-background)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-background)] border-b border-[var(--color-border)]">
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Contract Title</th>
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Counterparty</th>
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Risk</th>
                <th className="px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Expiration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filteredContracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-[var(--color-background)] transition-colors cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/contracts/${contract.id}`} className="font-medium text-[var(--color-primary)] hover:underline">
                      {contract.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{contract.counterparty}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{contract.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={contract.status === "Active" ? "success" : contract.status === "Under Review" ? "warning" : "neutral"}>
                      {contract.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRiskBadge(contract.riskScore)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {contract.expirationDate ? new Date(contract.expirationDate).toLocaleDateString() : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredContracts.length === 0 && (
            <div className="p-8 text-center text-[var(--color-text-muted)]">
              No contracts found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
