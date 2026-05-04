import { useQuery } from "@tanstack/react-query";
import { Activity, CheckCircle, XCircle, Database } from "lucide-react";

interface ValidationStats {
  totalJobsRun: number;
  totalEmailsChecked: number;
  totalValid: number;
  totalInvalid: number;
  avgValidRate: number;
}

async function fetchStats(): Promise<ValidationStats> {
  const res = await fetch("/api/stats");
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export function StatsHeader() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: fetchStats,
  });

  const items = [
    {
      label: "Total Emails Checked",
      value: isLoading ? "—" : (stats?.totalEmailsChecked ?? 0).toLocaleString(),
      icon: <Database className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />,
    },
    {
      label: "Valid Found",
      value: isLoading ? "—" : (stats?.totalValid ?? 0).toLocaleString(),
      icon: <CheckCircle className="w-4 h-4" style={{ color: "hsl(var(--primary))" }} />,
    },
    {
      label: "Invalid Found",
      value: isLoading ? "—" : (stats?.totalInvalid ?? 0).toLocaleString(),
      icon: <XCircle className="w-4 h-4" style={{ color: "hsl(var(--destructive))" }} />,
    },
    {
      label: "Avg Valid Rate",
      value: isLoading ? "—" : `${((stats?.avgValidRate ?? 0) * 100).toFixed(1)}%`,
      icon: <Activity className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {items.map((item, i) => (
        <div
          key={i}
          className="p-4 rounded-lg border flex flex-col gap-1"
          style={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}
        >
          <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "hsl(var(--muted-foreground))" }}>
            {item.icon}
            {item.label}
          </div>
          <div className="text-2xl font-semibold tracking-tight font-mono">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
