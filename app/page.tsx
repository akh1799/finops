"use client";
import { useState } from "react";
import { FinopsTimeline } from "@/app/components/FinopsTimeline";

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeline, setTimeline] = useState<any[] | null>(null);
  const [ai, setAi] = useState<null | { summary: string; rootCause: string; actions: string[] }>(null);

  async function run() {
    setLoading(true);
    setResult(null);
    setTimeline(null);
    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ data: input }),
      headers: { "Content-Type": "application/json" },
    });
    const json = await res.json();
    setResult(json.output);
    setLoading(false);
  }

  async function analyzeFinops(mock = true) {
    setLoading(true);
    setTimeline(null);
    const res = await fetch("/api/finops", {
      method: "POST",
      body: JSON.stringify({ mock }),
      headers: { "Content-Type": "application/json" },
    });
    const json = await res.json();
    setTimeline(json.timeline || []);
    setAi(json.aiSummary || null);
    setLoading(false);
  }

  return (
    <main className="p-8 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">My AI App</h1>
      <textarea
        className="w-full border rounded p-3"
        rows={5}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste data or type a question..."
      />
      <button
        onClick={run}
        disabled={loading}
        className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
      >
        {loading ? "Thinking..." : "Run"}
      </button>
      <button
        onClick={() => analyzeFinops(true)}
        disabled={loading}
        className="px-4 py-2 rounded bg-indigo-600 text-white disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze FinOps (mock)"}
      </button>
      {result && (
        <div className="border rounded p-4">
          <h2 className="font-medium mb-2">Output</h2>
          <pre className="whitespace-pre-wrap">{result}</pre>
        </div>
      )}
      {timeline && timeline.length > 0 && (
        <div className="border rounded p-4">
          <h2 className="font-medium mb-2">FinOps Timeline</h2>
          {/* @ts-ignore - simple local render without full typing */}
          <FinopsTimeline events={timeline} />
        </div>
      )}
      {ai && (
        <div className="border rounded p-4">
          <h2 className="font-medium mb-2">AI Analysis</h2>
          <p className="text-sm mb-2"><strong>Summary:</strong> {ai.summary}</p>
          <p className="text-sm mb-2"><strong>Root cause:</strong> {ai.rootCause}</p>
          {ai.actions?.length > 0 && (
            <div>
              <p className="text-sm font-medium">Recommended actions:</p>
              <ul className="list-disc pl-5 text-sm">
                {ai.actions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
