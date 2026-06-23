"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FileText, AlertTriangle, Clock, CalendarCheck } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    underReview: 0,
    highRisk: 0,
    expiringSoon: 0,
  });

  const [contracts, setContracts] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/contracts")
      .then((res) => res.json())
      .then((data) => {
        setContracts(data);
        setStats({
          total: data.length,
          underReview: data.filter((c: any) => c.status === "Under Review" || c.status === "Pending Signature").length,
          highRisk: data.filter((c: any) => c.riskScore > 60).length,
          expiringSoon: data.filter((c: any) => {
            if (!c.expirationDate) return false;
            const exp = new Date(c.expirationDate);
            const now = new Date();
            const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));
            return diffDays > 0 && diffDays <= 90;
          }).length,
        });
      })
      .catch((err) => console.error(err));
  }, []);

  const chartData = [
    { name: "IT", contracts: contracts.filter(c => c.department === "IT").length },
    { name: "Legal", contracts: contracts.filter(c => c.department === "Legal").length },
    { name: "Procurement", contracts: contracts.filter(c => c.department === "Procurement").length },
    { name: "HR", contracts: contracts.filter(c => c.department === "HR").length },
    { name: "Marketing", contracts: contracts.filter(c => c.department === "Marketing").length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Total Contracts</p>
              <h3 className="text-2xl font-bold">{stats.total}</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Under Review</p>
              <h3 className="text-2xl font-bold">{stats.underReview}</h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">High Risk</p>
              <h3 className="text-2xl font-bold">{stats.highRisk}</h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Expiring &lt; 90 Days</p>
              <h3 className="text-2xl font-bold">{stats.expiringSoon}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Contracts by Department</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="contracts" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {contracts.slice(0, 5).map((contract) => (
                <div key={contract.id} className="flex justify-between items-center p-3 hover:bg-[var(--color-border)] rounded-md transition-colors">
                  <div>
                    <p className="font-medium text-sm">{contract.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{contract.counterparty}</p>
                  </div>
                  <span className="text-xs font-medium text-[var(--color-text-muted)]">
                    {new Date(contract.uploadDate).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
