"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface Agent {
  id: string;
  name: string;
  description: string;
  orchestrationMode: string;
  subAgents: { id: string }[];
  _count: { knowledgeFiles: number };
  updatedAt: string;
}

export default function DashboardPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  const fetchAgents = async () => {
    try {
      const res = await fetch("/api/agents");
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch (err) {
      console.error("Błąd pobierania agentów:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const createAgent = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const agent = await res.json();
        router.push(`/agent/${agent.id}`);
      }
    } catch (err) {
      console.error("Błąd tworzenia agenta:", err);
    } finally {
      setCreating(false);
    }
  };

  const deleteAgent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Czy na pewno chcesz usunąć tego agenta?")) return;

    try {
      await fetch(`/api/agents/${id}`, { method: "DELETE" });
      setAgents(agents.filter((a) => a.id !== id));
    } catch (err) {
      console.error("Błąd usuwania:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Twoi Agenci</h1>
            <p className="text-gray-400 mt-1">
              Twórz i zarządzaj agentami AI
            </p>
          </div>
          <button
            onClick={createAgent}
            disabled={creating}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {creating ? "Tworzenie..." : "+ Nowy Agent"}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500">
            Ładowanie...
          </div>
        ) : agents.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 opacity-50">&#129302;</div>
            <h2 className="text-xl text-gray-400 mb-2">
              Nie masz jeszcze żadnych agentów
            </h2>
            <p className="text-gray-500 mb-6">
              Stwórz swojego pierwszego agenta AI
            </p>
            <button
              onClick={createAgent}
              disabled={creating}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Stwórz agenta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div
                key={agent.id}
                onClick={() => router.push(`/agent/${agent.id}`)}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-blue-500/50 cursor-pointer transition-all hover:shadow-lg hover:shadow-blue-500/10 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {agent.name}
                  </h3>
                  <button
                    onClick={(e) => deleteAgent(agent.id, e)}
                    className="text-gray-600 hover:text-red-400 transition-colors text-sm"
                  >
                    &#10005;
                  </button>
                </div>
                {agent.description && (
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                    {agent.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>
                    {agent.subAgents.length} sub-{agent.subAgents.length === 1 ? "agent" : "agentów"}
                  </span>
                  <span>
                    {agent._count.knowledgeFiles} plików
                  </span>
                  <span className="capitalize">
                    {agent.orchestrationMode === "sequential"
                      ? "Sekwencyjny"
                      : "Równoległy"}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mt-3">
                  {new Date(agent.updatedAt).toLocaleDateString("pl-PL", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
