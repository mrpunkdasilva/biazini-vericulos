import { NextResponse } from "next/server";
import { listAuditLogs } from "@/lib/audit";
import { getServerSession } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito ao administrador." }, { status: 403 });
  }

  return NextResponse.json({ logs: listAuditLogs(80) });
}
