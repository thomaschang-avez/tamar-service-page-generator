"use client";

import { useState, useRef } from "react";

interface FormData {
  serviceName: string;
  vertical: string;
  problemStatement: string;
  differentiators: string;
  tone: string;
}

const initialFormData: FormData = {
  serviceName: "",
  vertical: "",
  problemStatement: "",
  differentiators: "",
  tone: "Professional",
};

function GradientDivider() {
  return <div className="gradient-divider my-6" />;
}

const inputClass =
  "w-full bg-bg-surface border border-white/10 rounded-xl px-[18px] py-[14px] text-white text-base placeholder:text-text-muted transition-all";

const selectClass =
  "w-full bg-bg-surface border border-white/10 rounded-xl px-[18px] py-[14px] text-white text-base appearance-none cursor-pointer";

export default function Home() {
  const [form, setForm] = useState<FormData>(initialFormData);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"preview" | "html">("preview");
  const [copied, setCopied] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const update = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function generate() {
    setLoading(true);
    setHtml("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");
      const decoder = new TextDecoder();
      let accumulated = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setHtml(accumulated);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  function copyHtml() {
    navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const previewDoc = `<!DOCTYPE html>
<html><head>
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300;400;700;800;900&display=swap" rel="stylesheet">
<style>body{margin:0;background:#000;color:#fff;font-family:'Nunito Sans',sans-serif;}</style>
</head><body>${html}</body></html>`;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 px-8 py-5 border-b border-white/[0.06]">
        <h1 className="gradient-text text-2xl font-extrabold tracking-tight">
          Avenue Z Service Page Generator
        </h1>
        <p className="text-text-muted text-sm mt-1">
          Generate on-brand service pages in seconds
        </p>
      </header>

      {/* Main two-column layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel — Form */}
        <div className="w-full lg:w-1/2 overflow-y-auto p-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Service Name <span className="text-brand-cyan">*</span>
              </label>
              <input
                className={inputClass}
                placeholder="Influencer Marketing"
                value={form.serviceName}
                onChange={update("serviceName")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Target Industry / Vertical <span className="text-brand-cyan">*</span>
              </label>
              <input
                className={inputClass}
                placeholder="CPG Brands / Consumer Goods"
                value={form.vertical}
                onChange={update("vertical")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Core Problem We Solve <span className="text-brand-cyan">*</span>
              </label>
              <textarea
                className={inputClass + " resize-none"}
                rows={3}
                placeholder="CPG brands struggle to find creators who actually drive purchase intent, not just impressions"
                value={form.problemStatement}
                onChange={update("problemStatement")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                What Makes Avenue Z Different <span className="text-brand-cyan">*</span>
              </label>
              <textarea
                className={inputClass + " resize-none"}
                rows={4}
                placeholder={"TikTok-first creator network\nPerformance-tied compensation model\nFull-funnel attribution from creator post to purchase"}
                value={form.differentiators}
                onChange={update("differentiators")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Tone <span className="text-brand-cyan">*</span>
              </label>
              <select
                className={selectClass}
                value={form.tone}
                onChange={update("tone")}
              >
                <option value="Professional">Professional</option>
                <option value="Bold">Bold</option>
                <option value="Conversational">Conversational</option>
              </select>
            </div>
          </div>

          <GradientDivider />

          {/* Generate button */}
          <button
            onClick={generate}
            disabled={loading || !form.serviceName || !form.vertical || !form.problemStatement || !form.differentiators}
            className="w-full py-[14px] px-8 rounded-pill font-extrabold text-sm uppercase tracking-[0.06em] text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
            style={{
              background: "linear-gradient(135deg, #FFFC60, #60FF80, #60FDFF, #39A0FF, #6034FF)",
            }}
          >
            {loading ? "GENERATING..." : "GENERATE PAGE HTML"}
          </button>
          <div className="h-8" />
        </div>

        {/* Vertical gradient divider */}
        <div
          className="hidden lg:block w-px flex-shrink-0"
          style={{
            background: "linear-gradient(180deg, #FFFC60, #60FF80, #60FDFF, #39A0FF, #6034FF)",
          }}
        />

        {/* Right panel — Output */}
        <div className="hidden lg:flex lg:w-1/2 flex-col h-[calc(100vh-81px)]">
          {/* Tabs + Copy button */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
            <div className="flex gap-4">
              <button
                onClick={() => setTab("preview")}
                className={`text-sm font-bold pb-1 transition-all ${
                  tab === "preview"
                    ? "gradient-text border-b-2 border-brand-cyan"
                    : "text-text-muted hover:text-white"
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => setTab("html")}
                className={`text-sm font-bold pb-1 transition-all ${
                  tab === "html"
                    ? "gradient-text border-b-2 border-brand-cyan"
                    : "text-text-muted hover:text-white"
                }`}
              >
                HTML
              </button>
            </div>
            {html && (
              <button
                onClick={copyHtml}
                className="px-4 py-2 rounded-pill text-xs font-extrabold uppercase tracking-[0.06em] text-black transition-all hover:brightness-110"
                style={{
                  background: "linear-gradient(135deg, #FFFC60, #60FF80, #60FDFF, #39A0FF, #6034FF)",
                }}
              >
                {copied ? "Copied ✓" : "Copy HTML"}
              </button>
            )}
          </div>

          {/* Output content */}
          <div className="flex-1 overflow-y-auto bg-black">
            {loading ? (
              <div className="p-6 space-y-4">
                <div className="skeleton h-8 w-3/4" />
                <div className="skeleton h-32 w-full" />
                <div className="skeleton h-24 w-5/6" />
              </div>
            ) : !html ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-text-muted text-center px-8 text-sm">
                  Fill in the form and click Generate to create your service page
                </p>
              </div>
            ) : tab === "preview" ? (
              <iframe
                ref={iframeRef}
                srcDoc={previewDoc}
                className="w-full h-full border-0"
                sandbox="allow-same-origin"
                title="Preview"
              />
            ) : (
              <pre className="p-6 text-sm leading-relaxed overflow-x-auto font-mono text-brand-cyan/80 whitespace-pre-wrap break-words">
                <code>{html}</code>
              </pre>
            )}
          </div>
        </div>

        {/* Mobile output (below form) — visible only on small screens */}
        <div className="lg:hidden">
          {html && (
            <div className="border-t border-white/[0.06] p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-4">
                  <button
                    onClick={() => setTab("preview")}
                    className={`text-sm font-bold ${tab === "preview" ? "gradient-text" : "text-text-muted"}`}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => setTab("html")}
                    className={`text-sm font-bold ${tab === "html" ? "gradient-text" : "text-text-muted"}`}
                  >
                    HTML
                  </button>
                </div>
                <button
                  onClick={copyHtml}
                  className="px-4 py-2 rounded-pill text-xs font-extrabold uppercase text-black"
                  style={{
                    background: "linear-gradient(135deg, #FFFC60, #60FF80, #60FDFF, #39A0FF, #6034FF)",
                  }}
                >
                  {copied ? "Copied ✓" : "Copy HTML"}
                </button>
              </div>
              {tab === "preview" ? (
                <iframe
                  srcDoc={previewDoc}
                  className="w-full h-[500px] border-0 rounded-xl"
                  sandbox="allow-same-origin"
                  title="Preview"
                />
              ) : (
                <pre className="p-4 bg-bg-surface rounded-xl text-sm font-mono text-brand-cyan/80 overflow-x-auto whitespace-pre-wrap break-words max-h-[500px] overflow-y-auto">
                  <code>{html}</code>
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
