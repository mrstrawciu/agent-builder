"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface StepResult {
  agentName: string;
  output: string;
}

interface Props {
  agentId: string;
  apiKey: string;
}

export default function ChatInterface({ agentId, apiKey }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [steps, setSteps] = useState<StepResult[] | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() && !file) return;
    if (!apiKey) return;

    const userMessage = input.trim();
    setInput("");
    setLoading(true);
    setSteps(null);

    let fileContent: string | undefined;
    let fileName: string | undefined;
    if (file) {
      fileContent = await file.text();
      fileName = file.name;
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage + (fileName ? ` [Plik: ${fileName}]` : "") },
    ];
    setMessages(newMessages);

    try {
      const res = await fetch(`/api/agents/${agentId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          fileContent,
          fileName,
          apiKey,
          chatHistory: messages,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Błąd");
      }

      if (data.steps) {
        setSteps(data.steps);
      }

      setMessages([...newMessages, { role: "assistant", content: data.result }]);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Wystąpił błąd";
      setMessages([
        ...newMessages,
        { role: "assistant", content: `Błąd: ${errorMsg}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-12">
            <p className="text-lg">Rozpocznij rozmowę z agentem</p>
            <p className="text-sm mt-1">
              Wpisz wiadomość lub załącz plik
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-100 border border-gray-700"
              }`}
            >
              <div className="whitespace-pre-wrap text-sm">{msg.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Steps toggle */}
      {steps && steps.length > 0 && (
        <div className="px-4 pb-2">
          <button
            onClick={() => setShowSteps(!showSteps)}
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {showSteps ? "Ukryj" : "Pokaż"} kroki przetwarzania ({steps.length})
          </button>
          {showSteps && (
            <div className="mt-2 space-y-2">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 text-xs"
                >
                  <p className="text-blue-400 font-semibold mb-1">
                    Krok {i + 1}: {step.agentName}
                  </p>
                  <p className="text-gray-400 whitespace-pre-wrap line-clamp-3">
                    {step.output}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* File indicator */}
      {file && (
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm">
            <span className="text-gray-400">&#128196;</span>
            <span className="text-gray-300 truncate">{file.name}</span>
            <button
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-red-400 hover:text-red-300 ml-auto"
            >
              &#10005;
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-gray-700 p-4">
        <div className="flex items-end gap-2">
          <label className="cursor-pointer text-gray-400 hover:text-white transition-colors p-2">
            <span className="text-xl">&#128206;</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.csv,.json,.xml,.html,.yml,.yaml,.log,.py,.js,.ts"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Wpisz wiadomość... (Enter = wyślij, Shift+Enter = nowa linia)"
            className="flex-1 bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-none text-sm"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || (!input.trim() && !file)}
            className="px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
          >
            Wyślij
          </button>
        </div>
      </div>
    </div>
  );
}
