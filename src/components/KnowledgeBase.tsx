"use client";

import { useState, useRef } from "react";

interface KnowledgeFile {
  id: string;
  filename: string;
  createdAt: string;
}

interface Props {
  agentId: string;
  files: KnowledgeFile[];
  onFilesChange: () => void;
}

export default function KnowledgeBase({ agentId, files, onFilesChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploading(true);
    setError("");

    for (const file of Array.from(selectedFiles)) {
      try {
        const content = await file.text();
        const res = await fetch(`/api/agents/${agentId}/knowledge`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, content }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Błąd uploadu");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Błąd wgrywania pliku"
        );
      }
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onFilesChange();
  };

  const handleDelete = async (fileId: string) => {
    try {
      await fetch(`/api/agents/${agentId}/knowledge/${fileId}`, {
        method: "DELETE",
      });
      onFilesChange();
    } catch {
      setError("Błąd usuwania pliku");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Baza wiedzy ({files.length} plików)
        </h3>
        <label className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer transition-colors text-sm font-medium">
          {uploading ? "Wgrywanie..." : "+ Wgraj pliki"}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.md,.csv,.json,.xml,.html,.yml,.yaml,.log,.py,.js,.ts"
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      {files.length === 0 ? (
        <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-700 rounded-lg">
          <p>Brak plików w bazie wiedzy.</p>
          <p className="text-sm mt-1">
            Wgraj pliki tekstowe, które agent będzie mógł wykorzystać.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-lg">&#128196;</span>
                <div>
                  <p className="text-white text-sm font-medium">
                    {file.filename}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {new Date(file.createdAt).toLocaleDateString("pl-PL")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(file.id)}
                className="text-red-400 hover:text-red-300 text-sm transition-colors"
              >
                Usuń
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
