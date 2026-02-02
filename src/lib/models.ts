export interface ClaudeModel {
  id: string;
  name: string;
  description: string;
}

export const CLAUDE_MODELS: ClaudeModel[] = [
  {
    id: "claude-opus-4-5-20251101",
    name: "Claude Opus 4.5",
    description: "Najmocniejszy model — najlepsza jakość, wolniejszy",
  },
  {
    id: "claude-sonnet-4-20250514",
    name: "Claude Sonnet 4",
    description: "Dobry balans jakości i szybkości",
  },
  {
    id: "claude-haiku-3-5-20241022",
    name: "Claude Haiku 3.5",
    description: "Najszybszy i najtańszy",
  },
];

export const DEFAULT_MODEL = "claude-sonnet-4-20250514";
