import { NextResponse } from "next/server";
import { getCurrentWorkspaceId } from "@/lib/auth";
import { prisma } from "@/lib/db/client";
import { escapeCsvCell } from "@/lib/utils/email-capture";

export const dynamic = "force-dynamic";

export async function GET() {
  const workspaceId = await getCurrentWorkspaceId();
  if (!workspaceId) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const leads = await prisma.capturedEmail.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" },
    select: {
      email: true,
      senderName: true,
      senderId: true,
      automationId: true,
      createdAt: true,
    },
  });

  const header = "email,senderName,senderId,automationId,createdAt";
  const rows = leads.map((lead) =>
    [
      escapeCsvCell(lead.email),
      escapeCsvCell(lead.senderName),
      escapeCsvCell(lead.senderId),
      escapeCsvCell(lead.automationId),
      escapeCsvCell(lead.createdAt.toISOString()),
    ].join(",")
  );

  return new NextResponse([header, ...rows].join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="openreply-emails.csv"',
      "Cache-Control": "no-store",
    },
  });
}
