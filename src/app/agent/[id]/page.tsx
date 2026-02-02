"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import SubAgentEditor, { SubAgentData } from "@/components/SubAgentEditor";
import KnowledgeBase from "@/components/KnowledgeBase";

interface KnowledgeFile {
  id: string;
  filename: string;
  createdAt: string;
}

interface Agent {
  id: string;
  name: string;
  description: string;
  mainPrompt: string;
  orchestrationMode: string;
  subAgents: SubAgentData[];
  knowledgeFiles: KnowledgeFile[];
}

export default function AgentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "prompt" | "subagents" | "knowledge" | "settings"
  >("prompt");

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [mainPrompt, setMainPrompt] = useState("");
  const [orchestrationMode, setOrchestrationMode] = useState("sequential");
  const [subAgents, setSubAgents] = useState<SubAgentData[]>([]);
  const [knowledgeFiles, setKnowledgeFiles] = useState<KnowledgeFile[]>([]);

  const fetchAgent = async () => {
    try {
      const res = await fetch(`/api/agents/${id}`);
      if (!res.ok) {
        router.push("/");
        return;
      }
      const data = await res.json();
      setAgent(data);
      setName(data.name);
      setDescription(data.description);
      setMainPrompt(data.mainPrompt);
      setOrchestrationMode(data.orchestrationMode);
      setSubAgents(data.subAgents);
      setKnowledgeFiles(data.knowledgeFiles);
    } catch {
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/agents/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          mainPrompt,
          orchestrationMode,
          subAgents: subAgents.map((sa) => ({
            name: sa.name,
            systemPrompt: sa.systemPrompt,
            temperature: sa.temperature,
            model: sa.model,
          })),
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setAgent(updated);
        setSubAgents(updated.subAgents);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      console.error("Błąd zapisu:", err);
    } finally {
      setSaving(false);
    }
  };

  const refreshKnowledgeFiles = async () => {
    try {
      const res = await fetch(`/api/agents/${id}/knowledge`);
      if (res.ok) {
        const files = await res.json();
        setKnowledgeFiles(files);
      }
    } catch (err) {
      console.error("Błąd odświeżania plików:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="text-center py-20 text-gray-500">Ładowanie...</div>
      </div>
    );
  }

  if (!agent) return null;

  const tabs = [
    { key: "prompt" as const, label: "Prompt główny" },
    { key: "subagents" as const, label: `Sub-agenty (${subAgents.length})` },
    { key: "knowledge" as const, label: `Baza wiedzy (${knowledgeFiles.length})` },
    { key: "settings" as const, label: "Ustawienia" },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="text-gray-400 hover:text-white transition-colors"
            >
              &#8592; Powrót
            </button>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-transparent text-2xl font-bold text-white border-none outline-none focus:ring-0"
              placeholder="Nazwa agenta"
            />
          </div>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="text-green-400 text-sm">Zapisano!</span>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium text-sm"
            >
              {saving ? "Zapisuję..." : "Zapisz"}
            </button>
            <button
              onClick={() => router.push(`/agent/${id}/run`)}
              className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
            >
              Uruchom &#9654;
            </button>
          </div>
        </div>

        {/* Description */}
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-transparent text-gray-400 text-sm border-none outline-none focus:ring-0 mb-6"
          placeholder="Opis agenta (opcjonalny)..."
        />

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-900 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          {activeTab === "prompt" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Prompt systemowy
                </label>
                <p className="text-gray-500 text-xs mb-3">
                  Główna instrukcja dla agenta. Jeśli dodasz sub-agenty, ten
                  prompt będzie kontekstem nadrzędnym dla wszystkich.
                </p>
                <textarea
                  value={mainPrompt}
                  onChange={(e) => setMainPrompt(e.target.value)}
                  rows={12}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-y text-sm font-mono"
                  placeholder="Jesteś pomocnym asystentem AI..."
                />
              </div>
            </div>
          )}

          {activeTab === "subagents" && (
            <SubAgentEditor subAgents={subAgents} onChange={setSubAgents} />
          )}

          {activeTab === "knowledge" && (
            <KnowledgeBase
              agentId={id}
              files={knowledgeFiles}
              onFilesChange={refreshKnowledgeFiles}
            />
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-white mb-3">
                  Tryb orkiestracji sub-agentów
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setOrchestrationMode("sequential")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      orchestrationMode === "sequential"
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    <p className="text-white font-semibold mb-1">
                      Sekwencyjny
                    </p>
                    <p className="text-gray-400 text-xs">
                      Sub-agenty uruchamiane jeden po drugim. Wynik
                      poprzedniego staje się wejściem następnego.
                    </p>
                  </button>
                  <button
                    onClick={() => setOrchestrationMode("parallel")}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      orchestrationMode === "parallel"
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    <p className="text-white font-semibold mb-1">
                      Równoległy
                    </p>
                    <p className="text-gray-400 text-xs">
                      Wszystkie sub-agenty uruchamiane jednocześnie z tym samym
                      wejściem. Wyniki łączone razem.
                    </p>
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-800 pt-6">
                <h4 className="text-sm font-semibold text-red-400 mb-3">
                  Strefa niebezpieczna
                </h4>
                <button
                  onClick={async () => {
                    if (
                      confirm(
                        "Czy na pewno chcesz usunąć tego agenta? Tej operacji nie można cofnąć."
                      )
                    ) {
                      await fetch(`/api/agents/${id}`, { method: "DELETE" });
                      router.push("/");
                    }
                  }}
                  className="px-4 py-2 bg-red-600/20 border border-red-600 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors text-sm"
                >
                  Usuń agenta
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
