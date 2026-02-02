import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      include: {
        subAgents: { orderBy: { orderIndex: "asc" } },
        _count: { select: { knowledgeFiles: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(agents);
  } catch (error) {
    console.error("GET /api/agents error:", error);
    return NextResponse.json(
      { error: "Błąd pobierania agentów" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const agent = await prisma.agent.create({
      data: {
        name: body.name || "Nowy Agent",
        description: body.description || "",
        mainPrompt: body.mainPrompt || "Jesteś pomocnym asystentem AI.",
        orchestrationMode: body.orchestrationMode || "sequential",
      },
      include: {
        subAgents: true,
        knowledgeFiles: true,
      },
    });
    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    console.error("POST /api/agents error:", error);
    return NextResponse.json(
      { error: "Błąd tworzenia agenta" },
      { status: 500 }
    );
  }
}
