"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Container,
  Heading,
  Input,
  Region,
  Text,
} from "@opalacorp/ametista";
import { CheckCircle2, ExternalLink, LogOut, Plus, Trash2 } from "lucide-react";
import { formatKm, formatPriceBRL } from "@/lib/format";
import type {
  Vehicle,
  VehicleCategory,
  VehicleFuel,
  VehicleStatus,
  VehicleTransmission,
} from "@/lib/types";

export function AdminDashboard({
  initialVehicles,
  adminEmail,
}: {
  initialVehicles: Vehicle[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [version, setVersion] = useState("");
  const [year, setYear] = useState("2022/2022");
  const [km, setKm] = useState("45000");
  const [price, setPrice] = useState("");
  const [color, setColor] = useState("Prata");
  const [category, setCategory] = useState<VehicleCategory>("Hatch");
  const [transmission, setTransmission] = useState<VehicleTransmission>("Manual");
  const [fuel, setFuel] = useState<VehicleFuel>("Flex");
  const [highlight, setHighlight] = useState("");
  const [description, setDescription] = useState("");

  const availableCount = vehicles.filter((v) => v.status === "disponivel").length;
  const reservedCount = vehicles.filter((v) => v.status === "reservado").length;
  const soldCount = vehicles.filter((v) => v.status === "vendido").length;

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          model,
          version,
          year,
          km: Number(km),
          price: Number(price),
          color,
          category,
          transmission,
          fuel,
          highlight: highlight || undefined,
          description: description || undefined,
        }),
      });

      if (!response.ok) {
        setFeedback("Erro ao cadastrar veículo. Verifique os campos obrigatórios.");
        return;
      }

      const data = (await response.json()) as { vehicle: Vehicle };
      setVehicles((prev) => [data.vehicle, ...prev]);
      setBrand("");
      setModel("");
      setVersion("");
      setPrice("");
      setHighlight("");
      setDescription("");
      setFeedback(`Veículo ${data.vehicle.brand} ${data.vehicle.model} publicado no catálogo!`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, status: VehicleStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        const data = (await response.json()) as { vehicle: Vehicle };
        setVehicles((prev) => prev.map((item) => (item.id === id ? data.vehicle : item)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
      if (response.ok) {
        setVehicles((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <Region className="bg-zinc-50 py-10">
      <Container className="space-y-8">
        {/* Top bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone="danger" appearance="soft">
              Painel administrativo
            </Badge>
            <Heading level={1} className="mt-2 text-2xl font-extrabold text-zinc-950 sm:text-3xl">
              Gestão de Estoque — Biazini Veículos
            </Heading>
            <Text className="text-xs text-zinc-500">Conectado como {adminEmail}</Text>
          </div>

          <div className="flex flex-wrap gap-2">
            <ButtonLink
              href="/estoque"
              variant="secondary"
              size="sm"
              startIcon={<ExternalLink className="h-4 w-4" aria-hidden="true" />}
            >
              Ver catálogo público
            </ButtonLink>
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              startIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              onClick={handleLogout}
            >
              Sair
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card variant="outlined" className="border-zinc-200 bg-white p-5">
            <Text className="text-xs font-medium uppercase text-zinc-500">Disponíveis</Text>
            <p className="mt-1 text-3xl font-extrabold text-zinc-950">{availableCount}</p>
          </Card>
          <Card variant="outlined" className="border-zinc-200 bg-white p-5">
            <Text className="text-xs font-medium uppercase text-zinc-500">Reservados</Text>
            <p className="mt-1 text-3xl font-extrabold text-amber-600">{reservedCount}</p>
          </Card>
          <Card variant="outlined" className="border-zinc-200 bg-white p-5">
            <Text className="text-xs font-medium uppercase text-zinc-500">Vendidos</Text>
            <p className="mt-1 text-3xl font-extrabold text-emerald-700">{soldCount}</p>
          </Card>
        </div>

        {/* Quick add vehicle form */}
        <Card variant="outlined" className="border-zinc-200 bg-white p-6">
          <Heading level={2} className="text-lg font-bold text-zinc-950">
            Cadastrar novo veículo
          </Heading>
          <Text className="mt-1 text-xs text-zinc-500">
            Preencha os dados essenciais para publicar imediatamente no catálogo público.
          </Text>

          <form onSubmit={handleCreate} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Marca"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Ex.: Hyundai"
            />
            <Input
              label="Modelo"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ex.: HB20"
            />
            <Input
              label="Versão"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="Ex.: 1.0 Comfort Plus"
            />
            <Input
              label="Ano"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2022/2022"
            />
            <Input
              label="Preço (R$)"
              type="number"
              required
              min={1000}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="54900"
            />
            <Input
              label="Quilometragem"
              type="number"
              min={0}
              value={km}
              onChange={(e) => setKm(e.target.value)}
            />
            <Input
              label="Cor"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
            <Input
              label="Destaque (opcional)"
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              placeholder="Ex.: Baixa km"
            />

            <div>
              <label htmlFor="veh-cat" className="block text-sm font-medium text-zinc-700">
                Categoria
              </label>
              <select
                id="veh-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as VehicleCategory)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900"
              >
                <option value="Hatch">Hatch</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Utilitário">Utilitário</option>
              </select>
            </div>

            <div>
              <label htmlFor="veh-trans" className="block text-sm font-medium text-zinc-700">
                Câmbio
              </label>
              <select
                id="veh-trans"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as VehicleTransmission)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900"
              >
                <option value="Manual">Manual</option>
                <option value="Automático">Automático</option>
              </select>
            </div>

            <div>
              <label htmlFor="veh-fuel" className="block text-sm font-medium text-zinc-700">
                Combustível
              </label>
              <select
                id="veh-fuel"
                value={fuel}
                onChange={(e) => setFuel(e.target.value as VehicleFuel)}
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900"
              >
                <option value="Flex">Flex</option>
                <option value="Gasolina">Gasolina</option>
                <option value="Diesel">Diesel</option>
                <option value="Elétrico">Elétrico</option>
              </select>
            </div>

            <Input
              label="Descrição curta"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Observações do carro"
            />

            <div className="flex items-end sm:col-span-2 lg:col-span-4">
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={submitting}
                startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Publicar veículo
              </Button>
            </div>
          </form>

          {feedback && (
            <p className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {feedback}
            </p>
          )}
        </Card>

        {/* Vehicle management list */}
        <Card variant="outlined" className="border-zinc-200 bg-white p-6">
          <Heading level={2} className="text-lg font-bold text-zinc-950">
            Veículos cadastrados ({vehicles.length})
          </Heading>

          <div className="mt-4 space-y-3">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-zinc-950">
                      {vehicle.brand} {vehicle.model} {vehicle.year}
                    </span>
                    <Badge
                      tone={
                        vehicle.status === "disponivel"
                          ? "success"
                          : vehicle.status === "reservado"
                            ? "warning"
                            : "neutral"
                      }
                      appearance="soft"
                    >
                      {vehicle.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    {vehicle.version} · {formatPriceBRL(vehicle.price)} · {formatKm(vehicle.km)} ·{" "}
                    {vehicle.transmission}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {vehicle.status !== "disponivel" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={busyId === vehicle.id}
                      onClick={() => handleStatusChange(vehicle.id, "disponivel")}
                    >
                      Disponível
                    </Button>
                  )}
                  {vehicle.status !== "reservado" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="tertiary"
                      disabled={busyId === vehicle.id}
                      onClick={() => handleStatusChange(vehicle.id, "reservado")}
                    >
                      Reservar
                    </Button>
                  )}
                  {vehicle.status !== "vendido" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      disabled={busyId === vehicle.id}
                      onClick={() => handleStatusChange(vehicle.id, "vendido")}
                    >
                      Marcar vendido
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    disabled={busyId === vehicle.id}
                    aria-label={`Excluir ${vehicle.brand} ${vehicle.model}`}
                    onClick={() => handleDelete(vehicle.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </Container>
    </Region>
  );
}
