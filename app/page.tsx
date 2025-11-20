"use client";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [rules, setRules] = useState(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleRuleChange = (index: number, value: string) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const checkDocument = async () => {
    if (!file) return alert("Please upload a PDF");
    // Check if user actually typed a rule
    const activeRules = rules.filter((r) => r.trim() !== "");
    if (activeRules.length === 0) return alert("Please enter at least one rule.");

    setLoading(true);
    setResults([]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("rules", JSON.stringify(activeRules));

    try {
      console.log("Sending request...");
      const res = await fetch("http://localhost:8000/check-document", {
        method: "POST",
        body: formData,
      });

      // 1. Check for Network/Server Errors (400, 500)
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server Error (${res.status}): ${errorText}`);
      }

      const data = await res.json();
      console.log("Received Data:", data); // Check your browser console F12

      // 2. Check for Logical Errors sent by Python
      if (data.error) {
        alert(`Backend Error: ${data.error}`);
        return;
      }

      setResults(data.results || []);
      
    } catch (error: any) {
      console.error("Full Error Details:", error);
      alert(error.message || "Failed to check document.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-xl p-8">
        <h1 className="text-2xl font-bold mb-6 border-b pb-4">📄 AI PDF Compliance Checker</h1>

        {/* Upload */}
        <div className="mb-8">
          <label className="block font-semibold mb-2">Step 1: Upload PDF</label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {/* Rules */}
        <div className="mb-8">
          <label className="block font-semibold mb-2">Step 2: Define Your Rules</label>
          <div className="space-y-3">
            {rules.map((rule, idx) => (
              <input
                key={idx}
                type="text"
                placeholder={`Rule #${idx + 1}`}
                value={rule}
                onChange={(e) => handleRuleChange(idx, e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            ))}
          </div>
        </div>

        {/* Button */}
        <button
          onClick={checkDocument}
          disabled={loading}
          className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Analyzing PDF..." : "Check Document"}
        </button>

        {/* Results */}
        {results.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Analysis Results</h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="p-3">Status</th>
                  <th className="p-3">Rule</th>
                  <th className="p-3">Evidence</th>
                  <th className="p-3">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${res.status === "PASS" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {res.status}
                      </span>
                    </td>
                    <td className="p-3">{res.rule}</td>
                    <td className="p-3 text-sm text-gray-600">{res.evidence}<br/><span className="italic text-xs">{res.reasoning}</span></td>
                    <td className="p-3">{res.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}