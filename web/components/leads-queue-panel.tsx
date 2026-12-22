"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  CheckCircleIcon,
  ClockIcon,
  DataTable,
  type DataTableColumn,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  Drawer,
  Heading,
  InboxIcon,
  Input,
  KpiGrid,
  type KpiItem,
  PageHeader,
  PlusIcon,
  SegmentedControl,
  Select,
  Span,
  Text,
  UserIcon,
  useToast,
} from "@opalacorp/ametista";
import type { LeadItem, LeadStatus, PublicUser, UserRole, Vehicle } from "@/lib/types";

const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  proposta_enviada: "Proposta enviada",
  fechado: "Fechado",
  perdido: "Perdido",
};

const LEAD_STATUS_TONES: Record<
  LeadStatus,
  "danger" | "warning" | "primary" | "success" | "neutral"
> = {
  novo: "danger",
  em_atendimento: "warning",
  proposta_enviada: "primary",
  fechado: "success",
  perdido: "neutral",
};

const SOURCE_LABELS: Record<LeadItem["source"], string> = {
  simulacao_home: "Simulação do site",
  vitrine_veiculo: "Vitrine pública",
  balcao: "Balcão",
};

/**
 * Shared LGPD-compliant leads queue and counter walk-in registration panel,
 * adapting assignment controls for admin vs seller roles.
 */
export function LeadsQueuePanel({
  role,
  sessionEmail,
  leads,
  onLeadsChange,
  vehicles,
  sellers = [],
}: {
  role: UserRole;
  sessionEmail: string;
  leads: LeadItem[];
  onLeadsChange: (nextLeads: LeadItem[]) => void;
  vehicles: Vehicle[];
  sellers?: PublicUser[];
}) {
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submittingNew, setSubmittingNew] = useState(false);

  // Walk-in counter registration form
  const [firstName, setFirstName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [interest, setInterest] = useState("");
  const [hasTradeIn, setHasTradeIn] = useState<"Não" | "Sim">("Não");
  const [downPaymentHint, setDownPaymentHint] = useState("");

  // Drawer editable fields
  const [editStatus, setEditStatus] = useState<LeadStatus>("novo");
  const [editAssignedEmail, setEditAssignedEmail] = useState<string>("");
  const [editNotes, setEditNotes] = useState("");

  const selectedLead = useMemo(
    () => leads.find((item) => item.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const openLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "novo" || l.status === "em_atendimento").length,
    [leads]
  );
  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "novo").length,
    [leads]
  );
  const closedLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "fechado").length,
    [leads]
  );

  const filteredLeads = useMemo(() => {
    if (statusFilter === "todos") return leads;
    return leads.filter((item) => item.status === statusFilter);
  }, [leads, statusFilter]);

  const kpiItems: KpiItem[] = useMemo(
    () => [
      {
        id: "new-leads",
        label: "Aguardando retorno",
        value: String(newLeadsCount),
        description: "Simulações novas sem vendedor atribuído",
        icon: <InboxIcon className="h-5 w-5 text-red-600" aria-hidden="true" />,
      },
      {
        id: "open-leads",
        label: "Em atendimento",
        value: String(openLeadsCount),
        description: "Contatos em andamento no funil da loja",
        icon: <ClockIcon className="h-5 w-5 text-amber-600" aria-hidden="true" />,
      },
      {
        id: "closed-leads",
        label: "Negócios fechados",
        value: String(closedLeadsCount),
        description: "Atendimentos convertidos pela equipe",
        icon: <CheckCircleIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      },
    ],
    [newLeadsCount, openLeadsCount, closedLeadsCount]
  );

  function openLeadDrawer(lead: LeadItem) {
    setSelectedLeadId(lead.id);
    setEditStatus(lead.status);
    setEditAssignedEmail(lead.assignedSellerEmail ?? "");
    setEditNotes(lead.sellerNotes ?? "");
  }

  async function handleCreateCounterLead(event: React.FormEvent) {
    event.preventDefault();
    const chosenVehicle = vehicles.find((v) => v.id === vehicleId);
    const resolvedInterest =
      interest.trim() ||
      (chosenVehicle
        ? `${chosenVehicle.brand} ${chosenVehicle.model} ${chosenVehicle.year}`
        : "");

    if (!resolvedInterest) {
      toast({
        message: "Informe o interesse do cliente ou selecione um veículo.",
        tone: "danger",
      });
      return;
    }

    setSubmittingNew(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          contactPhone: contactPhone || undefined,
          interest: resolvedInterest,
          vehicleId: chosenVehicle?.id,
          vehicleLabel: chosenVehicle
            ? `${chosenVehicle.brand} ${chosenVehicle.model} ${chosenVehicle.year}`
            : undefined,
          hasTradeIn,
          downPaymentHint: downPaymentHint || undefined,
          source: "balcao",
        }),
      });
      const payload = (await response.json()) as { lead?: LeadItem; error?: string };
      if (!response.ok || !payload.lead) {
        toast({
          message: payload.error ?? "Não foi possível registrar o atendimento.",
          tone: "danger",
        });
        return;
      }

      onLeadsChange([payload.lead, ...leads]);
      toast({ message: `Atendimento de ${payload.lead.firstName} registrado.` });
      setFirstName("");
      setContactPhone("");
      setVehicleId("");
      setInterest("");
      setHasTradeIn("Não");
      setDownPaymentHint("");
    } finally {
      setSubmittingNew(false);
    }
  }

  async function handleClaimLead(lead: LeadItem) {
    setBusyId(lead.id);
    try {
      const response = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedSellerEmail: sessionEmail,
          status: lead.status === "novo" ? "em_atendimento" : lead.status,
        }),
      });
      const payload = (await response.json()) as { lead?: LeadItem; error?: string };
      if (!response.ok || !payload.lead) {
        toast({
          message: payload.error ?? "Não foi possível assumir o atendimento.",
          tone: "danger",
        });
        return;
      }

      onLeadsChange(leads.map((item) => (item.id === lead.id ? payload.lead! : item)));
      if (selectedLeadId === lead.id) {
        setEditAssignedEmail(payload.lead.assignedSellerEmail ?? "");
        setEditStatus(payload.lead.status);
      }
      toast({ message: `Atendimento de ${payload.lead.firstName} assumido.` });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveLeadDrawer(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedLead) return;
    setBusyId(selectedLead.id);
    try {
      const bodyPayload: Record<string, unknown> = {
        status: editStatus,
        sellerNotes: editNotes,
      };
      if (role === "admin") {
        bodyPayload.assignedSellerEmail = editAssignedEmail || null;
      }

      const response = await fetch(`/api/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const payload = (await response.json()) as { lead?: LeadItem; error?: string };
      if (!response.ok || !payload.lead) {
        toast({
          message: payload.error ?? "Não foi possível salvar o atendimento.",
          tone: "danger",
        });
        return;
      }

      onLeadsChange(
        leads.map((item) => (item.id === selectedLead.id ? payload.lead! : item))
      );
      toast({ message: `Atendimento de ${payload.lead.firstName} atualizado.` });
    } finally {
      setBusyId(null);
    }
  }

  const columns: DataTableColumn<LeadItem>[] = useMemo(
    () => [
      {
        key: "client",
        header: "Cliente & Interesse",
        sortable: true,
        sortValue: (row) => row.firstName,
        cell: (row) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => openLeadDrawer(row)}
            className="h-auto w-full justify-start p-0 text-left no-underline hover:no-underline"
          >
            <Box className="py-1">
              <Text className="text-sm font-bold text-zinc-950 hover:text-red-600">
                {row.firstName}
                {row.contactPhone ? ` · ${row.contactPhone}` : ""}
              </Text>
              <Text className="text-xs text-zinc-500">
                {row.interest} · {SOURCE_LABELS[row.source]}
              </Text>
            </Box>
          </Button>
        ),
      },
      {
        key: "tradeIn",
        header: "Troca / Entrada",
        cell: (row) => (
          <Box>
            <Text className="text-xs font-semibold text-zinc-800">
              Troca: {row.hasTradeIn}
            </Text>
            <Text className="text-xs text-zinc-500">
              {row.downPaymentHint || "Entrada a definir"}
            </Text>
          </Box>
        ),
      },
      {
        key: "status",
        header: "Situação",
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => (
          <Badge tone={LEAD_STATUS_TONES[row.status]} appearance="soft">
            {LEAD_STATUS_LABELS[row.status]}
          </Badge>
        ),
      },
      {
        key: "assigned",
        header: "Responsável",
        cell: (row) => (
          <Span className="text-xs text-zinc-700">
            {row.assignedSellerName || "Aguardando vendedor"}
          </Span>
        ),
      },
      {
        key: "actions",
        header: "Ação",
        align: "right",
        cell: (row) => (
          <Box className="flex items-center justify-end gap-1.5">
            {!row.assignedSellerEmail && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={busyId === row.id}
                onClick={() => handleClaimLead(row)}
              >
                Assumir
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => openLeadDrawer(row)}
            >
              Detalhes
            </Button>
          </Box>
        ),
      },
    ],
    [busyId]
  );

  return (
    <Box className="space-y-6">
      <PageHeader
        eyebrow="Pré-qualificação & Balcão (LGPD)"
        title="Fila de atendimentos e leads"
        description="Simulações recebidas do site (sem CPF) e atendimentos presenciais para acompanhamento rápido entre loja e vendedores."
        bordered
      />

      <KpiGrid
        items={kpiItems}
        columns={{ mobile: 1, tablet: 2, desktop: 3 }}
        ariaLabel="Indicadores de atendimentos"
      />

      <Box className="grid gap-6 xl:grid-cols-12">
        <Card variant="outlined" className="border-zinc-200 bg-white p-6 xl:col-span-4">
          <Box className="mb-4">
            <Heading level={2} className="text-base font-bold text-zinc-950">
              Registrar atendimento de balcão
            </Heading>
            <Text className="text-xs text-zinc-500">
              Anote interessados da loja física ou WhatsApp para acompanhar retorno sem coletar dados sensíveis.
            </Text>
          </Box>

          <form onSubmit={handleCreateCounterLead} className="space-y-4">
            <Input
              label="Primeiro nome do cliente"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ex.: Roberto"
            />
            <Input
              label="WhatsApp / Telefone (opcional)"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="(11) 99999-0000"
            />
            <Select
              label="Veículo de interesse (opcional)"
              value={vehicleId}
              onValueChange={(v) => setVehicleId(v ?? "")}
              options={[
                { label: "Busca geral / outro modelo", value: "" },
                ...vehicles.map((v) => ({
                  label: `${v.brand} ${v.model} (${v.year})`,
                  value: v.id,
                })),
              ]}
            />
            <Input
              label="Resumo do interesse"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              placeholder="Ex.: SUV automático até R$ 80 mil"
            />
            <Box className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Carro na troca?"
                value={hasTradeIn}
                onValueChange={(v) => setHasTradeIn(v === "Sim" ? "Sim" : "Não")}
                options={[
                  { label: "Não", value: "Não" },
                  { label: "Sim", value: "Sim" },
                ]}
              />
              <Input
                label="Entrada aproximada"
                value={downPaymentHint}
                onChange={(e) => setDownPaymentHint(e.target.value)}
                placeholder="Ex.: R$ 15.000"
              />
            </Box>
            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={submittingNew}
              startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
            >
              {submittingNew ? "Salvando..." : "Registrar atendimento"}
            </Button>
          </form>
        </Card>

        <Card variant="outlined" className="space-y-4 border-zinc-200 bg-white p-6 xl:col-span-8">
          <Box className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              label="Filtrar atendimentos"
              size="sm"
              value={statusFilter}
              onValueChange={setStatusFilter}
              options={[
                { value: "todos", label: `Todos (${leads.length})` },
                { value: "novo", label: `Novos (${newLeadsCount})` },
                { value: "em_atendimento", label: "Em atendimento" },
                { value: "proposta_enviada", label: "Proposta" },
                { value: "fechado", label: "Fechados" },
              ]}
            />
          </Box>

          <DataTable
            data={filteredLeads}
            columns={columns}
            pageSize={8}
            striped
            regionLabel="Fila de atendimentos e pré-simulações"
            emptyTitle="Nenhum atendimento registrado"
            emptyDescription="Novas simulações do site ou atendimentos do balcão aparecerão aqui."
          />
        </Card>
      </Box>

      <Drawer
        open={selectedLead !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLeadId(null);
        }}
        side="right"
        title={selectedLead ? `Atendimento · ${selectedLead.firstName}` : "Atendimento"}
        description={
          selectedLead
            ? `${SOURCE_LABELS[selectedLead.source]} · ${new Date(
                selectedLead.createdAt
              ).toLocaleString("pt-BR")}`
            : undefined
        }
      >
        {selectedLead && (
          <Box className="space-y-5">
            <DescriptionList className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs">
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Interesse</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {selectedLead.interest}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Telefone</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {selectedLead.contactPhone || "Chamou direto no WhatsApp"}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Carro na troca</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {selectedLead.hasTradeIn} · {selectedLead.downPaymentHint || "Entrada a definir"}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Responsável</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {selectedLead.assignedSellerName || "Aguardando vendedor"}
                </DescriptionDetails>
              </Box>
            </DescriptionList>

            {!selectedLead.assignedSellerEmail && role === "vendedor" && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                disabled={busyId === selectedLead.id}
                startIcon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => handleClaimLead(selectedLead)}
              >
                Assumir este atendimento
              </Button>
            )}

            <form onSubmit={handleSaveLeadDrawer} className="space-y-4">
              <Select
                label="Etapa do atendimento"
                value={editStatus}
                onValueChange={(v) => setEditStatus((v ?? "novo") as LeadStatus)}
                options={[
                  { label: "Novo", value: "novo" },
                  { label: "Em atendimento", value: "em_atendimento" },
                  { label: "Proposta enviada", value: "proposta_enviada" },
                  { label: "Fechado", value: "fechado" },
                  { label: "Perdido", value: "perdido" },
                ]}
              />

              {role === "admin" && (
                <Select
                  label="Vendedor responsável"
                  value={editAssignedEmail}
                  onValueChange={(v) => setEditAssignedEmail(v ?? "")}
                  options={[
                    { label: "Sem vendedor atribuído", value: "" },
                    ...sellers.map((u) => ({
                      label: `${u.name} (${u.role === "admin" ? "Admin" : "Vendedor"})`,
                      value: u.email,
                    })),
                  ]}
                />
              )}

              <Input
                label="Anotações internas do vendedor"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Ex.: Cliente vem visitar sábado às 10h"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={busyId === selectedLead.id}
              >
                {busyId === selectedLead.id ? "Salvando..." : "Salvar atualização"}
              </Button>
            </form>
          </Box>
        )}
      </Drawer>
    </Box>
  );
}
