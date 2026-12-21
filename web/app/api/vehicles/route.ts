import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createVehicle, listVehicles } from "@/lib/inventory";
import type { CreateVehicleInput } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "1";

  if (includeAll) {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ vehicles: listVehicles({ includeSold: true }) });
  }

  return NextResponse.json({ vehicles: listVehicles({ includeSold: false }) });
}

export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CreateVehicleInput>;
    if (!body.brand || !body.model || !body.year || !body.price) {
      return NextResponse.json(
        { error: "Marca, modelo, ano e preço são obrigatórios." },
        { status: 400 }
      );
    }

    const created = createVehicle({
      brand: body.brand,
      model: body.model,
      version: body.version ?? "",
      year: body.year,
      km: Number(body.km ?? 0),
      transmission: body.transmission ?? "Manual",
      fuel: body.fuel ?? "Flex",
      color: body.color ?? "Não informada",
      price: Number(body.price),
      category: body.category ?? "Hatch",
      highlight: body.highlight,
      description: body.description,
      features: body.features,
      images: body.images,
    });

    return NextResponse.json({ vehicle: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao cadastrar veículo." }, { status: 400 });
  }
}
