import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { getServerSession } from "@/lib/auth";
import { getLeadById, updateLead } from "@/lib/leads";
import { findUserByEmail } from "@/lib/users";
import { validateUpdateLeadInput } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = getLeadById(id);
  if (!existing) {
    return NextResponse.json({ error: "Atendimento não encontrado." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const validation = validateUpdateLeadInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    let nextEmail = validation.data.assignedSellerEmail;
    let nextName: string | null | undefined;

    if (nextEmail !== undefined) {
      if (nextEmail === null) {
        if (session.role !== "admin") {
          return NextResponse.json(
            { error: "Apenas administradores podem desatribuir um atendimento." },
            { status: 403 }
          );
        }
        nextName = null;
      } else {
        if (session.role !== "admin" && nextEmail !== session.email.toLowerCase()) {
          return NextResponse.json(
            { error: "Vendedores só podem assumir atendimentos para si mesmos." },
            { status: 403 }
          );
        }
        const targetUser = findUserByEmail(nextEmail);
        nextName = targetUser ? targetUser.name : nextEmail;
      }
    }

    const updated = updateLead(id, {
      status: validation.data.status,
      assignedSellerEmail: nextEmail,
      assignedSellerName: nextName,
      sellerNotes: validation.data.sellerNotes,
    });
    if (!updated) {
      return NextResponse.json({ error: "Atendimento não encontrado." }, { status: 404 });
    }

    recordAuditLog({
      action: "lead.updated",
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      entityType: "lead",
      entityId: updated.id,
      entityLabel: `${updated.firstName} · ${updated.interest}`,
      summary: `Status ${updated.status}${
        updated.assignedSellerName ? ` · Resp.: ${updated.assignedSellerName}` : ""
      }`,
    });

    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
}
