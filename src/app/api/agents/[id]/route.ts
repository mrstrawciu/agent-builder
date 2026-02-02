import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        subAgents: { orderBy: { orderIndex: "asc" } },
        knowledgeFiles: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!agent) {
      return NextResponse.json(
        { error: "Agent nie znaleziony" },
        { status: 404 }
      );
    }
    return NextResponse.json(agent);
  } catch (error) {
    console.error("GET /api/agents/[id] error:", error);
    return NextResponse.json(
      { error: "Błąd pobierania agenta" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const agent = await prisma.agent.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        mainPrompt: body.mainPrompt,
        orchestrationMode: body.orchestrationMode,
      },
    });

    if (body.subAgents !== undefined) {
      await prisma.subAgent.deleteMany({ where: { agentId: id } });
      if (body.subAgents.length > 0) {
        await prisma.subAgent.createMany({
          data: body.subAgents.map(
            (
              sa: {
                name: string;
                systemPrompt: string;
                temperature: number;
                model: string;
              },
              index: number
            ) => ({
              agentId: id,
              name: sa.name,
              systemPrompt: sa.systemPrompt,
              temperature: sa.temperature,
              model: sa.model,
              orderIndex: index,
            })
          ),
        });
      }
    }

    const updated = await prisma.agent.findUnique({
      where: { id },
      include: {
        subAgents: { orderBy: { orderIndex: "asc" } },
        knowledgeFiles: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/agents/[id] error:", error);
    return NextResponse.json(
      { error: "Błąd aktualizacji agenta" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.agent.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/agents/[id] error:", error);
    return NextResponse.json(
      { error: "Błąd usuwania agenta" },
      { status: 500 }
    );
  }
}
