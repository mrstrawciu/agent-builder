"use client";

import { CLAUDE_MODELS } from "@/lib/models";

export interface SubAgentData {
  id?: string;
  name: string;
  systemPrompt: string;
  temperature: number;
  model: string;
}

interface Props {
  subAgents: SubAgentData[];
  onChange: (subAgents: SubAgentData[]) => void;
}

export default function SubAgentEditor({ subAgents, onChange }: Props) {
  const addSubAgent = () => {
    if (subAgents.length >= 5) return;
    onChange([
      ...subAgents,
      {
        name: `Sub-agent ${subAgents.length + 1}`,
        systemPrompt: "Jesteś pomocnym asystentem.",
        temperature: 0.7,
        model: "claude-sonnet-4-20250514",
      },
    ]);
  };

  const removeSubAgent = (index: number) => {
    onChange(subAgents.filter((_, i) => i !== index));
  };

  const updateSubAgent = (
    index: number,
    field: keyof SubAgentData,
    value: string | number
  ) => {
    const updated = subAgents.map((sa, i) =>
      i === index ? { ...sa, [field]: value } : sa
    );
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Sub-agenty ({subAgents.length}/5)
        </h3>
        <button
          onClick={addSubAgent}
          disabled={subAgents.length >= 5}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
        >
          + Dodaj sub-agenta
        </button>
      </div>

      {subAgents.length === 0 && (
        <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-700 rounded-lg">
          <p>Brak sub-agentów.</p>
          <p className="text-sm mt-1">
            Agent użyje głównego promptu bezpośrednio.
          </p>
          <p className="text-sm mt-1">
            Dodaj sub-agenty, aby stworzyć pipeline przetwarzania.
          </p>
        </div>
      )}

      <div className="grid gap-4">
        {subAgents.map((sa, index) => (
          <div
            key={index}
            className="bg-gray-800 border border-gray-700 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </span>
                <input
                  type="text"
                  value={sa.name}
                  onChange={(e) =>
                    updateSubAgent(index, "name", e.target.value)
                  }
                  className="bg-transparent text-white font-semibold text-lg border-none outline-none focus:ring-0"
                  placeholder="Nazwa sub-agenta"
                />
              </div>
              <button
                onClick={() => removeSubAgent(index)}
                className="text-red-400 hover:text-red-300 text-sm transition-colors"
              >
                Usuń
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Prompt systemowy
              </label>
              <textarea
                value={sa.systemPrompt}
                onChange={(e) =>
                  updateSubAgent(index, "systemPrompt", e.target.value)
                }
                rows={4}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-y text-sm"
                placeholder="Opisz rolę i zadania tego sub-agenta..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Model
                </label>
                <select
                  value={sa.model}
                  onChange={(e) =>
                    updateSubAgent(index, "model", e.target.value)
                  }
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none text-sm"
                >
                  {CLAUDE_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.description}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Temperatura: {sa.temperature.toFixed(1)}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={sa.temperature}
                  onChange={(e) =>
                    updateSubAgent(
                      index,
                      "temperature",
                      parseFloat(e.target.value)
                    )
                  }
                  className="w-full accent-blue-500 mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Precyzyjny (0)</span>
                  <span>Kreatywny (1)</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
