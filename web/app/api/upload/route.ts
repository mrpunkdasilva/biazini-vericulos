import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  getCloudinaryConfig,
  uploadImageToCloudinary,
  validateImageFile,
} from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito ao administrador." }, { status: 403 });
  }

  if (!getCloudinaryConfig()) {
    return NextResponse.json(
      { error: "Cloudinary não configurado no servidor." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const entry = formData.get("file");

    if (!(entry instanceof File)) {
      return NextResponse.json({ error: "Arquivo de imagem obrigatório." }, { status: 400 });
    }

    const fileError = validateImageFile({ type: entry.type, size: entry.size });
    if (fileError) {
      return NextResponse.json({ error: fileError }, { status: 400 });
    }

    const uploaded = await uploadImageToCloudinary(entry, "biazini-veiculos");
    return NextResponse.json(
      {
        url: uploaded.secureUrl,
        publicId: uploaded.publicId,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao enviar imagem.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
