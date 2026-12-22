import { NextResponse } from "next/server";
import { getServerSession, revokeAllSessionsForEmail } from "@/lib/auth";
import { deleteUser, findUserById, updateUser } from "@/lib/users";
import { validateUpdateUserInput } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito ao administrador." }, { status: 403 });
  }

  const { id } = await context.params;
  const target = findUserById(id);
  if (!target) {
    return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const validation = validateUpdateUserInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    if (
      target.email.toLowerCase() === session.email.toLowerCase() &&
      validation.data.active === false
    ) {
      return NextResponse.json(
        { error: "Você não pode desativar a sua própria conta conectada." },
        { status: 400 }
      );
    }

    const updated = updateUser(id, validation.data);
    if (!updated) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    if (validation.data.active === false || validation.data.password !== undefined) {
      revokeAllSessionsForEmail(updated.email);
    }

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito ao administrador." }, { status: 403 });
  }

  const { id } = await context.params;
  const target = findUserById(id);
  if (!target) {
    return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  }

  if (target.email.toLowerCase() === session.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Você não pode excluir a sua própria conta conectada." },
      { status: 400 }
    );
  }

  const removed = deleteUser(id);
  if (!removed) {
    return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  }

  revokeAllSessionsForEmail(target.email);
  return NextResponse.json({ ok: true });
}
