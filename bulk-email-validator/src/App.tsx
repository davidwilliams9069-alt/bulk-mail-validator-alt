import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CheckCircle } from "lucide-react";
import { StatsHeader } from "@/components/StatsHeader";
import { ValidationApp } from "@/components/ValidationApp";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "hsl(var(--background))", color: "hsl(var(--foreground))" }}>
        {/* Header */}
        <header className="border-b sticky top-0 z-10 backdrop-blur-sm" style={{ backgroundColor: "hsla(240,8%,6%,0.85)", borderColor: "hsl(var(--border))" }}>
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded flex items-center justify-center border" style={{ backgroundColor: "hsla(150,80%,40%,0.1)", borderColor: "hsla(150,80%,40%,0.2)" }}>
                <CheckCircle className="w-5 h-5" style={{ color: "hsl(var(--primary))" }} />
              </div>
              <h1 className="font-bold text-lg tracking-tight">
                Bulk Email <span style={{ color: "hsl(var(--primary))" }}>Validator</span>
              </h1>
            </div>
            <div className="text-xs font-mono" style={{ color: "hsl(var(--muted-foreground))" }}>v1.0.0</div>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 md:py-12">
          <StatsHeader />
          <ValidationApp />
        </main>

        <footer className="border-t py-6 text-center text-xs" style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}>
          Developer-grade email verification engine. All processing runs securely.
        </footer>
      </div>
    </QueryClientProvider>
  );
}
