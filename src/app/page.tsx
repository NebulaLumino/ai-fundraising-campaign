"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    orgName: "",
    mission: "",
    campaignType: "",
    goalAmount: "",
    campaignTimeline: "",
    donorSegments: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.orgName || !form.campaignType || !form.goalAmount) {
      setError("Please fill in organization name, campaign type, and goal amount.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (text: string) => {
    return text.split("\n").map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("## ")) {
        return <h2 key={i} className="text-xl font-bold text-blue-200 mt-6 mb-2">{trimmed.replace("## ", "")}</h2>;
      }
      if (trimmed.startsWith("### ")) {
        return <h3 key={i} className="text-base font-semibold text-blue-300 mt-4 mb-1">{trimmed.replace("### ", "")}</h3>;
      }
      if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
        return <p key={i} className="text-blue-200 font-semibold text-sm mt-3 mb-1">{trimmed.replace(/\*\*/g, "")}</p>;
      }
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        return <li key={i} className="text-gray-300 text-sm leading-relaxed ml-4 mb-1">{trimmed.substring(2)}</li>;
      }
      if (trimmed === "") return <br key={i} />;
      return <p key={i} className="text-gray-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">🎯</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              AI Fundraising Campaign Generator
            </h1>
          </div>
          <p className="text-gray-400 text-sm max-w-2xl mx-auto">
            Generate complete fundraising campaign plans with appeal letters by donor segment, email sequences, and social media posts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Organization Name *</label>
              <input name="orgName" value={form.orgName} onChange={handleChange} placeholder="Green Earth Foundation"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Campaign Type *</label>
              <select name="campaignType" value={form.campaignType} onChange={handleChange}
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition">
                <option value="">Select campaign type</option>
                <option value="annual fund">Annual Fund</option>
                <option value="giving Tuesday">Giving Tuesday</option>
                <option value="capital campaign">Capital Campaign</option>
                <option value="emergency appeal">Emergency Appeal</option>
                <option value="major gifts">Major Gifts Campaign</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Fundraising Goal *</label>
              <input name="goalAmount" value={form.goalAmount} onChange={handleChange} placeholder="$100,000"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Campaign Timeline</label>
              <input name="campaignTimeline" value={form.campaignTimeline} onChange={handleChange} placeholder="Oct 1 – Dec 31, 2026"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Mission Statement</label>
            <input name="mission" value={form.mission} onChange={handleChange} placeholder="Protecting and restoring the natural environment for future generations..."
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">Donor Segments</label>
            <textarea name="donorSegments" value={form.donorSegments} onChange={handleChange} rows={2}
              placeholder="e.g., First-time donors, monthly givers, corporate partners, major donors ($10K+), lapsed donors"
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition resize-none" />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-blue-900/30 text-sm">
            {loading ? "Generating Campaign..." : "Generate Fundraising Campaign"}
          </button>
        </form>

        {result && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-blue-300">Generated Campaign Package</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-gray-400 hover:text-blue-300 transition">📋 Copy</button>
            </div>
            <div className="space-y-0.5">{renderMarkdown(result)}</div>
          </div>
        )}
      </div>
    </main>
  );
}
