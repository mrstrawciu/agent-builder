import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      message,
      fileContent,
      fileName,
      apiKey,
      chatHistory,
    }: {
      message: string;
      fileContent?: string;
      fileName?: string;
      apiKey: string;
      chatHistory?: ChatMessage[];
    } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Klucz API Anthropic jest wymagany" },
        { status: 400 }
      );
    }

    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        subAgents: { orderBy: { orderIndex: "asc" } },
        knowledgeFiles: true,
      },
    });

    if (!agent) {
      return NextResponse.json(
        { error: "Agent nie znaleziony" },
        { status: 404 }
      );
    }

    const anthropic = new Anthropic({ apiKey });

    // Build knowledge base context
    let knowledgeContext = "";
    if (agent.knowledgeFiles.length > 0) {
      knowledgeContext =
        "\n\n--- BAZA WIEDZY ---\n" +
        agent.knowledgeFiles
          .map((f) => `\n[Plik: ${f.filename}]\n${f.content}`)
          .join("\n") +
        "\n--- KONIEC BAZY WIEDZY ---\n";
    }

    // Build user input
    let userInput = message;
    if (fileContent && fileName) {
      userInput += `\n\n--- ZAŁĄCZONY PLIK: ${fileName} ---\n${fileContent}\n--- KONIEC PLIKU ---`;
    }

    // No sub-agents: single call with main prompt
    if (agent.subAgents.length === 0) {
      const systemPrompt = agent.mainPrompt + knowledgeContext;
      const messages: Array<{ role: "user" | "assistant"; content: string }> = [
        ...(chatHistory || []),
        { role: "user" as const, content: userInput },
      ];

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages,
      });

      const text =
        response.content[0].type === "text" ? response.content[0].text : "";
      return NextResponse.json({ result: text, mode: "direct" });
    }

    // With sub-agents
    if (agent.orchestrationMode === "sequential") {
      let currentInput = userInput;
      const steps: Array<{ agentName: string; output: string }> = [];

      for (const subAgent of agent.subAgents) {
        const systemPrompt =
          `${agent.mainPrompt}\n\n${subAgent.systemPrompt}` + knowledgeContext;

        const response = await anthropic.messages.create({
          model: subAgent.model,
          max_tokens: 4096,
          temperature: subAgent.temperature,
          system: systemPrompt,
          messages: [{ role: "user", content: currentInput }],
        });

        const text =
          response.content[0].type === "text" ? response.content[0].text : "";
        steps.push({ agentName: subAgent.name, output: text });
        currentInput = text;
      }

      return NextResponse.json({
        result: steps[steps.length - 1].output,
        steps,
        mode: "sequential",
      });
    } else {
      // Parallel
      const promises = agent.subAgents.map(async (subAgent) => {
        const systemPrompt =
          `${agent.mainPrompt}\n\n${subAgent.systemPrompt}` + knowledgeContext;

        const response = await anthropic.messages.create({
          model: subAgent.model,
          max_tokens: 4096,
          temperature: subAgent.temperature,
          system: systemPrompt,
          messages: [{ role: "user", content: userInput }],
        });

        const text =
          response.content[0].type === "text" ? response.content[0].text : "";
        return { agentName: subAgent.name, output: text };
      });

      const steps = await Promise.all(promises);
      const combined = steps
        .map((s) => `**[${s.agentName}]:**\n${s.output}`)
        .join("\n\n---\n\n");

      return NextResponse.json({
        result: combined,
        steps,
        mode: "parallel",
      });
    }
  } catch (error) {
    console.error("POST /api/agents/[id]/run error:", error);
    const message =
      error instanceof Error ? error.message : "Błąd uruchamiania agenta";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
