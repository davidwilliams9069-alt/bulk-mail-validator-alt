import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle,
  AlertTriangle,
  Download,
  Copy,
  Play,
  Loader2,
  Info,
  RotateCcw,
} from "lucide-react";

interface EmailResult {
  email: string;
  valid: boolean;
  reason?: string;
  mxChecked: boolean;
  domain: string;
}

interface ValidationResults {
  validEmails: EmailResult[];
  invalidEmails: EmailResult[];
  totalProcessed: number;
  duplicatesRemoved: number;
}

async function validateEmails(emails: string): Promise<ValidationResults> {
  const res = await fetch("/api/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emails }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error || "Validation failed");
  }
  return res.json();
}

const PRIMARY = "hsl(var(--primary))";
const DESTRUCTIVE = "hsl(var(--destructive))";
const MUTED = "hsl(var(--muted-foreground))";
const BORDER = "hsl(var(--border))";
const CARD = "hsl(var(--card))";

export function ValidationApp() {
  const [emailsInput, setEmailsInput] = useState("");
  const [results, setResults] = useState<ValidationResults | null>(null);
  const [toast, setToast] = useState<{ msg: string; type?: "error" } | null>(null);

  const showToast = (msg: string, type?: "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const mutation = useMutation({
    mutationFn: validateEmails,
    onSuccess: (data) => setResults(data),
    onError: (err: Error) => showToast(err.message, "error"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailsInput.trim()) {
      showToast("Please paste some emails to validate.", "error");
      return;
    }
    setResults(null);
    mutation.mutate(emailsInput);
  };

  const handleReset = () => {
    setResults(null);
    setEmailsInput("");
    mutation.reset();
  };

  const handleDownloadCSV = () => {
    if (!results?.validEmails.length) return;
    const csv = results.validEmails.map((e) => e.email).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `valid-emails-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    if (!results?.validEmails.length) return;
    navigator.clipboard.writeText(results.validEmails.map((e) => e.email).join("\n"));
    showToast(`${results.validEmails.length} valid emails copied to clipboard.`);
  };

  // --- INPUT STATE ---
  if (!mutation.isPending && !results) {
    return (
      <>
        {toast && (
          <div
            className="fixed top-4 right-4 px-4 py-3 rounded-lg text-sm font-medium z-50 shadow-lg"
            style={{ backgroundColor: toast.type === "error" ? "hsl(var(--destructive))" : PRIMARY, color: "#000" }}
          >
            {toast.msg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">
              Paste emails to validate{" "}
              <span style={{ color: MUTED }}>(comma or newline separated)</span>
            </label>
            <textarea
              value={emailsInput}
              onChange={(e) => setEmailsInput(e.target.value)}
              placeholder={"example@company.com\njohn.doe@startup.io\nhello@world.com"}
              className="min-h-[300px] w-full font-mono text-sm resize-y rounded-lg p-3 outline-none focus:ring-2"
              style={{
                backgroundColor: "hsl(var(--input))",
                border: `1px solid ${BORDER}`,
                color: "hsl(var(--foreground))",
                lineHeight: "1.6",
              }}
              autoFocus
            />
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs flex items-center gap-1.5" style={{ color: MUTED }}>
              <Info className="w-3.5 h-3.5" />
              Duplicates will be automatically removed
            </p>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-opacity hover:opacity-90"
              style={{ backgroundColor: PRIMARY, color: "#000" }}
            >
              <Play className="w-4 h-4" />
              Validate Emails
            </button>
          </div>
        </form>
      </>
    );
  }

  // --- PROCESSING STATE ---
  if (mutation.isPending) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Processing List</h2>
          <p className="text-sm" style={{ color: MUTED }}>
            Running syntax checks and MX record lookups...
          </p>
        </div>

        <div className="w-full max-w-lg space-y-3">
          <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: "hsl(var(--secondary))" }}>
            <div
              className="h-full rounded-full animate-pulse"
              style={{ width: "60%", backgroundColor: PRIMARY }}
            />
          </div>
          <p className="text-center text-xs font-mono" style={{ color: MUTED }}>
            This may take a moment for large lists
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm" style={{ color: MUTED }}>
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: PRIMARY }} />
          Processing emails asynchronously...
        </div>
      </div>
    );
  }

  // --- ERROR STATE ---
  if (mutation.isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
        <AlertTriangle className="w-10 h-10" style={{ color: DESTRUCTIVE }} />
        <h2 className="text-xl font-bold">Validation Failed</h2>
        <p className="text-sm" style={{ color: MUTED }}>{mutation.error?.message}</p>
        <button
          onClick={handleReset}
          className="mt-4 px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:opacity-80"
          style={{ borderColor: BORDER, color: "hsl(var(--foreground))" }}
        >
          Try Again
        </button>
      </div>
    );
  }

  // --- RESULTS STATE ---
  if (results) {
    const validRate =
      results.totalProcessed > 0
        ? Math.round((results.validEmails.length / results.totalProcessed) * 100)
        : 0;

    return (
      <>
        {toast && (
          <div
            className="fixed top-4 right-4 px-4 py-3 rounded-lg text-sm font-medium z-50 shadow-lg"
            style={{ backgroundColor: PRIMARY, color: "#000" }}
          >
            {toast.msg}
          </div>
        )}
        <div className="flex flex-col gap-6">
          {/* Summary Bar */}
          <div
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg border"
            style={{ backgroundColor: CARD, borderColor: BORDER }}
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5" style={{ color: PRIMARY }} />
                Validation Complete
              </h2>
              <p className="text-sm flex flex-wrap items-center gap-3" style={{ color: MUTED }}>
                <span>{results.totalProcessed} processed</span>
                <span style={{ color: PRIMARY }}>{results.validEmails.length} valid ({validRate}%)</span>
                <span style={{ color: DESTRUCTIVE }}>{results.invalidEmails.length} invalid</span>
                {results.duplicatesRemoved > 0 && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: "hsl(var(--secondary))" }}
                  >
                    {results.duplicatesRemoved} duplicates removed
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-80 shrink-0"
              style={{ borderColor: BORDER, color: "hsl(var(--foreground))" }}
            >
              <RotateCcw className="w-4 h-4" />
              Validate Another List
            </button>
          </div>

          {/* Two Column Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Valid Column */}
            <div
              className="flex flex-col rounded-lg border overflow-hidden"
              style={{ backgroundColor: CARD, borderColor: "hsla(150,80%,40%,0.3)" }}
            >
              <div
                className="p-4 border-b flex items-center justify-between"
                style={{ backgroundColor: "hsla(150,80%,40%,0.05)", borderColor: BORDER }}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" style={{ color: PRIMARY }} />
                  <h3 className="font-semibold">Valid Emails</h3>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-mono font-semibold"
                    style={{ backgroundColor: "hsla(150,80%,40%,0.15)", color: PRIMARY }}
                  >
                    {results.validEmails.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    disabled={results.validEmails.length === 0}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-opacity hover:opacity-80 disabled:opacity-40"
                    style={{ borderColor: BORDER, color: "hsl(var(--foreground))" }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                  <button
                    onClick={handleDownloadCSV}
                    disabled={results.validEmails.length === 0}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-40"
                    style={{ backgroundColor: PRIMARY, color: "#000" }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    CSV
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: "460px" }}>
                {results.validEmails.length === 0 ? (
                  <div className="flex items-center justify-center h-28 text-sm" style={{ color: MUTED }}>
                    No valid emails found.
                  </div>
                ) : (
                  <ul>
                    {results.validEmails.map((e, i) => (
                      <li
                        key={i}
                        className="px-4 py-2.5 text-sm font-mono border-b flex items-center gap-2"
                        style={{ borderColor: "hsla(240,5%,15%,0.5)" }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: PRIMARY }} />
                        <span className="truncate">{e.email}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Invalid Column */}
            <div
              className="flex flex-col rounded-lg border overflow-hidden"
              style={{ backgroundColor: CARD, borderColor: "hsla(350,84%,60%,0.3)" }}
            >
              <div
                className="p-4 border-b flex items-center gap-2"
                style={{ backgroundColor: "hsla(350,84%,60%,0.05)", borderColor: BORDER }}
              >
                <AlertTriangle className="w-5 h-5" style={{ color: DESTRUCTIVE }} />
                <h3 className="font-semibold">Invalid / Risky</h3>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-mono font-semibold"
                  style={{ backgroundColor: "hsla(350,84%,60%,0.15)", color: DESTRUCTIVE }}
                >
                  {results.invalidEmails.length}
                </span>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: "460px" }}>
                {results.invalidEmails.length === 0 ? (
                  <div className="flex items-center justify-center h-28 text-sm" style={{ color: MUTED }}>
                    No invalid emails found. Clean list!
                  </div>
                ) : (
                  <ul>
                    {results.invalidEmails.map((e, i) => (
                      <li
                        key={i}
                        className="px-4 py-2.5 border-b flex flex-col gap-0.5"
                        style={{ borderColor: "hsla(240,5%,15%,0.5)" }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: DESTRUCTIVE }} />
                          <span className="text-sm font-mono truncate" style={{ color: "hsla(0,0%,98%,0.7)" }}>
                            {e.email}
                          </span>
                        </div>
                        {e.reason && (
                          <span className="text-xs ml-3.5 font-medium" style={{ color: "hsla(350,84%,60%,0.8)" }}>
                            {e.reason}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return null;
}
