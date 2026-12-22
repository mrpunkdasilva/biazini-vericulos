import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { getServerSession } from "@/lib/auth";
import { createLead, listLeads } from "@/lib/leads";
import { checkLeadRateLimit } from "@/lib/rate-limit";
import { validateCreateLeadInput } from "@/lib/validation";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  return forwarded.split(",")[0]?.trim() || "local";
}

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  return NextResponse.json({ leads: listLeads() });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  const rate = checkLeadRateLimit(getClientIp(request));
  if (!session && !rate.allowed) {
    return NextResponse.json(
      { error: "Muitas solicitações seguidas. Tente novamente em instantes." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const validation = validateCreateLeadInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const isCounterEntry = session && validation.data.source === "balcao";
    const created = createLead({
      ...validation.data,
      assignedSellerEmail: isCounterEntry ? session.email : undefined,
      assignedSellerName: isCounterEntry ? session.name : undefined,
    });

    if (session) {
      recordAuditLog({
        action: "lead.created",
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        entityType: "lead",
        entityId: created.id,
        entityLabel: `${created.firstName} · ${created.interest}`,
        summary: `Atendimento registrado no balcão por ${session.name}`,
      });
    }

    return NextResponse.json({ lead: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar atendimento." }, { status: 400 });
  }
}
