"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a licensed DBT (Dialectical Behavior Therapy) therapist and skills coach. Generate a comprehensive DBT skills workbook section or module. Include:

1. **Module Overview** — What the skill addresses and why it matters
2. **Psychoeducation** — Brief explanation of the psychology behind this skill
3. **Step-by-Step Instructions** — How to practice the skill with clear numbered steps
4. **Worksheet Exercises** — Fill-in-the-blank or open-ended exercises for practice
5. **Real-World Examples** — Scenarios showing the skill in action
6. **Troubleshooting** — Common obstacles and how to overcome them
7. **Homework Assignment** — Specific practice exercises for the week

Use accessible, compassionate language. Output in clean markdown. Include skill-specific tips and mindfulness components where relevant.`;

async function generateWorkbook(skill: string, focus: string, format: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `DBT Skill/Module: ${skill}\nSpecific Focus: ${focus}\nFormat: ${format}` }], temperature: 0.7, max_tokens: 2500 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const skills = ["Distress Tolerance (Crisis Survival)", "Emotion Regulation", "Interpersonal Effectiveness", "Mindfulness", "Self-Compassion & Validation", "Thought Distortion Correction", "Building Pleasant Activities", "Communication Skills", "Radical Acceptance", "DBT Chain Analysis"];
const formats = ["Full Module (All Sections)", "Worksheet Only", "Psychoeducation + Exercises", "Homework Assignment", "Skill Summary Card"];

export default function DBTWorkbook() {
  const [skill, setSkill] = useState("Distress Tolerance (Crisis Survival)");
  const [focus, setFocus] = useState("TIPP Skills - Temperature, Intense Exercise, Paced Breathing, Paired Muscle Relaxation");
  const [format, setFormat] = useState("Full Module (All Sections)");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateWorkbook(skill, focus, format)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-purple-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-purple-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-purple-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-purple-500 pl-4 italic text-gray-300 my-2">{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-purple-400 mb-2">🧠 DBT Skills Workbook Generator</h1>
          <p className="text-gray-400">Dialectical Behavior Therapy exercises, worksheets & skill modules</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-purple-300">⚙️ Configure Module</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">DBT Skill Category</label>
              <select value={skill} onChange={(e) => setSkill(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500">
                {skills.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Specific Skill or Focus</label>
              <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="e.g., TIPP Skills, PLEASE skill, DEAR MAN" className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Output Format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500">
                {formats.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Generating Workbook..." : "✦ Generate DBT Module"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-purple-300 mb-4">📋 Your Workbook</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your DBT module will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
