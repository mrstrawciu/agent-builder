import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  try {
    const { fileId } = await params;
    await prisma.knowledgeFile.delete({ where: { id: fileId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE knowledge file error:", error);
    return NextResponse.json(
      { error: "Błąd usuwania pliku" },
      { status: 500 }
    );
  }
}
