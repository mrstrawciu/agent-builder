"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ChatInterface from "@/components/ChatInterface";
import FormInterface from "@/components/FormInterface";

interface Agent {
  id: string;
  name: string;
  description: string;
  orchestrationMode: string;
  subAgents: { name: string }[];
}

export default function RunAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"chat" | "form">("chat");
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);

  useEffect(() => {
    const savedKey = localStorage.getItem("anthropic-api-key");
    if (savedKey) {
      setApiKey(savedKey);
      setShowApiKeyInput(false);
    }
  }, []);

  useEffect(() => {
    const fetchAgent = async () => {
      try {
        const res = await fetch(`/api/agents/${id}`);
        if (!res.ok) {
          router.push("/");
          return;
        }
        const data = await res.json();
        setAgent(data);
      } catch {
        router.push("/");
      } finally {
        setLoading(false);
      }
    };
    fetchAgent();
  }, [id, router]);

  const saveApiKey = () => {
    localStorage.setItem("anthropic-api-key", apiKey);
    setShowApiKeyInput(false);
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

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* Agent header */}
      <div className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push(`/agent/${id}`)}
                className="text-gray-400 hover:text-white transition-colors text-sm"
              >
                &#8592; Edytor
              </button>
              <div>
                <h1 className="text-lg font-semibold text-white">
                  {agent.name}
                </h1>
                <p className="text-xs text-gray-500">
                  {agent.subAgents.length > 0
                    ? `${agent.subAgents.length} sub-agentów | ${
                        agent.orchestrationMode === "sequential"
                          ? "Sekwencyjnie"
                          : "Równolegle"
                      }`
                    : "Bezpośredni (bez sub-agentów)"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* API Key status */}
              <button
                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                  apiKey
                    ? "bg-green-900/30 text-green-400 border border-green-800"
                    : "bg-red-900/30 text-red-400 border border-red-800"
                }`}
              >
                {apiKey ? "Klucz API &#10003;" : "Brak klucza API"}
              </button>

              {/* Mode toggle */}
              <div className="flex bg-gray-800 rounded-lg p-0.5">
                <button
                  onClick={() => setMode("chat")}
                  className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                    mode === "chat"
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setMode("form")}
                  className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                    mode === "form"
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Formularz
                </button>
              </div>
            </div>
          </div>

          {/* API Key input */}
          {showApiKeyInput && (
            <div className="mt-4 flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Wklej swój klucz API Anthropic (sk-ant-...)"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none text-sm"
              />
              <button
                onClick={saveApiKey}
                disabled={!apiKey}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm"
              >
                Zapisz
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-5xl mx-auto w-full">
        {!apiKey ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-2">Podaj klucz API Anthropic</p>
            <p className="text-sm">
              Klucz jest przechowywany tylko w Twojej przeglądarce.
            </p>
          </div>
        ) : mode === "chat" ? (
          <ChatInterface agentId={id} apiKey={apiKey} />
        ) : (
          <FormInterface agentId={id} apiKey={apiKey} />
        )}
      </div>
    </div>
  );
}
