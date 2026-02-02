"use client";

import { useState, useRef } from "react";

interface StepResult {
  agentName: string;
  output: string;
}

interface Props {
  agentId: string;
  apiKey: string;
}

export default function FormInterface({ agentId, apiKey }: Props) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [steps, setSteps] = useState<StepResult[] | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    if (!input.trim() && !file) return;
    if (!apiKey) return;

    setLoading(true);
    setOutput("");
    setError("");
    setSteps(null);

    let fileContent: string | undefined;
    let fileName: string | undefined;
    if (file) {
      fileContent = await file.text();
      fileName = file.name;
    }

    try {
      const res = await fetch(`/api/agents/${agentId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input.trim(),
          fileContent,
          fileName,
          apiKey,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Błąd");
      }

      setOutput(data.result);
      if (data.steps) {
        setSteps(data.steps);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił błąd");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full p-6 space-y-6">
      {/* Input */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-white">
          Dane wejściowe
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-y text-sm"
          placeholder="Wpisz tekst do przetworzenia przez agenta..."
          disabled={loading}
        />
        <div className="flex items-center gap-3">
          <label className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 cursor-pointer transition-colors text-sm">
            {file ? file.name : "Załącz plik"}
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.csv,.json,.xml,.html,.yml,.yaml,.log,.py,.js,.ts"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          {file && (
            <button
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Usuń plik
            </button>
          )}
          <div className="flex-1" />
          <button
            onClick={handleSubmit}
            disabled={loading || (!input.trim() && !file)}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
          >
            {loading ? "Przetwarzam..." : "Uruchom agenta"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Steps */}
      {steps && steps.length > 0 && (
        <div>
          <button
            onClick={() => setShowSteps(!showSteps)}
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors mb-2"
          >
            {showSteps ? "Ukryj" : "Pokaż"} kroki przetwarzania ({steps.length})
          </button>
          {showSteps && (
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 text-xs"
                >
                  <p className="text-blue-400 font-semibold mb-1">
                    Krok {i + 1}: {step.agentName}
                  </p>
                  <p className="text-gray-400 whitespace-pre-wrap">
                    {step.output}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Output */}
      {(output || loading) && (
        <div className="space-y-3 flex-1">
          <label className="block text-sm font-semibold text-white">
            Wynik
          </label>
          <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-4 text-gray-100 whitespace-pre-wrap text-sm min-h-[200px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center gap-2 text-gray-500">
                <span className="animate-spin">&#9696;</span>
                Przetwarzanie...
              </div>
            ) : (
              output
            )}
          </div>
        </div>
      )}
    </div>
  );
}
