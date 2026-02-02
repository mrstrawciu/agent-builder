import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const files = await prisma.knowledgeFile.findMany({
      where: { agentId: id },
      select: { id: true, filename: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(files);
  } catch (error) {
    console.error("GET knowledge error:", error);
    return NextResponse.json(
      { error: "Błąd pobierania plików" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const file = await prisma.knowledgeFile.create({
      data: {
        agentId: id,
        filename: body.filename,
        content: body.content,
      },
    });

    return NextResponse.json(
      { id: file.id, filename: file.filename, createdAt: file.createdAt },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST knowledge error:", error);
    return NextResponse.json(
      { error: "Błąd dodawania pliku" },
      { status: 500 }
    );
  }
}
