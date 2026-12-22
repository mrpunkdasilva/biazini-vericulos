"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AppShell,
  Badge,
  BarList,
  Box,
  Button,
  ButtonLink,
  Card,
  CarIcon,
  CheckCircleIcon,
  ConfirmDialog,
  CurrencyInput,
  DataTable,
  type DataTableColumn,
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  DollarSignIcon,
  Drawer,
  EditIcon,
  ExternalLinkIcon,
  FileUpload,
  Heading,
  HistoryIcon,
  InboxIcon,
  Input,
  KeyRoundIcon,
  KpiGrid,
  type KpiItem,
  LayoutGridIcon,
  LogOutIcon,
  PageHeader,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  SegmentedControl,
  Select,
  ShieldCheckIcon,
  SidebarIcon,
  SidebarNav,
  Span,
  Text,
  TrashIcon,
  TrendingUpIcon,
  type UploadedFileItem,
  UserIcon,
  UsersIcon,
  useToast,
} from "@opalacorp/ametista";
import { BrandBadge } from "@/components/brand-badge";
import { LeadsQueuePanel } from "@/components/leads-queue-panel";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { VehicleStatusControl } from "@/components/vehicle-status-control";
import type { UserSession } from "@/lib/auth";
import { calculateFinancingEstimate } from "@/lib/financing";
import { formatKm, formatPriceBRL } from "@/lib/format";
import { isHttpImageUrl } from "@/lib/validation";
import type {
  AuditLogEntry,
  LeadItem,
  PublicUser,
  UserRole,
  Vehicle,
  VehicleCategory,
  VehicleFuel,
  VehicleStatus,
  VehicleTransmission,
} from "@/lib/types";

type AdminSection = "overview" | "inventory" | "form" | "leads" | "audit" | "sellers";

const CATEGORIES: readonly VehicleCategory[] = ["Hatch", "Sedan", "SUV", "Utilitário"];

const STATUS_LABELS: Record<VehicleStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

const STATUS_TONES: Record<VehicleStatus, "success" | "warning" | "neutral"> = {
  disponivel: "success",
  reservado: "warning",
  vendido: "neutral",
};

export function AdminDashboard({
  initialVehicles,
  initialUsers,
  initialLeads,
  initialAuditLogs,
  session,
}: {
  initialVehicles: Vehicle[];
  initialUsers: PublicUser[];
  initialLeads: LeadItem[];
  initialAuditLogs: AuditLogEntry[];
  session: UserSession;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [section, setSection] = useState<AdminSection>("overview");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [users, setUsers] = useState<PublicUser[]>(initialUsers);
  const [leads, setLeads] = useState<LeadItem[]>(initialLeads);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialAuditLogs);
  const [refreshingAudit, setRefreshingAudit] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Team / Sellers management state
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userUnit, setUserUnit] = useState("Matriz Centro — Franco da Rocha");
  const [userNotes, setUserNotes] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState<UserRole>("vendedor");
  const [creatingUser, setCreatingUser] = useState(false);
  const [userBusyId, setUserBusyId] = useState<string | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<PublicUser | null>(null);

  // Seller detail & password reset drawer state
  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserPhone, setEditUserPhone] = useState("");
  const [editUserUnit, setEditUserUnit] = useState("");
  const [editUserNotes, setEditUserNotes] = useState("");
  const [editUserRole, setEditUserRole] = useState<UserRole>("vendedor");
  const [resetUserPassword, setResetUserPassword] = useState("");
  const [issuedCredentialAlert, setIssuedCredentialAlert] = useState<{
    name: string;
    email: string;
    password: string;
    action: "criado" | "redefinida";
  } | null>(null);

  // Inspection drawer & delete confirmation modal
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Create / Edit form state
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [version, setVersion] = useState("");
  const [year, setYear] = useState("2022/2022");
  const [km, setKm] = useState("45000");
  const [priceCents, setPriceCents] = useState("");
  const [priceNumeric, setPriceNumeric] = useState(0);
  const [color, setColor] = useState("Prata");
  const [category, setCategory] = useState<VehicleCategory>("Hatch");
  const [transmission, setTransmission] = useState<VehicleTransmission>("Manual");
  const [fuel, setFuel] = useState<VehicleFuel>("Flex");
  const [status, setStatus] = useState<VehicleStatus>("disponivel");
  const [highlight, setHighlight] = useState("");
  const [description, setDescription] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadFiles, setUploadFiles] = useState<UploadedFileItem[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const inspectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === inspectedId) ?? null,
    [vehicles, inspectedId]
  );

  const inspectedFinancing = useMemo(() => {
    if (!inspectedVehicle) return null;
    return calculateFinancingEstimate({
      vehiclePrice: inspectedVehicle.price,
      downPayment: Math.round(inspectedVehicle.price * 0.2),
      months: 48,
    });
  }, [inspectedVehicle]);

  // Business intelligence aggregations
  const availableList = useMemo(
    () => vehicles.filter((v) => v.status === "disponivel"),
    [vehicles]
  );
  const reservedList = useMemo(
    () => vehicles.filter((v) => v.status === "reservado"),
    [vehicles]
  );
  const soldList = useMemo(() => vehicles.filter((v) => v.status === "vendido"), [vehicles]);
  const activePatio = useMemo(
    () => vehicles.filter((v) => v.status !== "vendido"),
    [vehicles]
  );

  const patioCapital = useMemo(
    () => activePatio.reduce((sum, v) => sum + v.price, 0),
    [activePatio]
  );
  const availableCapital = useMemo(
    () => availableList.reduce((sum, v) => sum + v.price, 0),
    [availableList]
  );
  const reservedCapital = useMemo(
    () => reservedList.reduce((sum, v) => sum + v.price, 0),
    [reservedList]
  );
  const soldRevenue = useMemo(
    () => soldList.reduce((sum, v) => sum + v.price, 0),
    [soldList]
  );
  const avgTicket = activePatio.length > 0 ? Math.round(patioCapital / activePatio.length) : 0;
  const avgKm =
    activePatio.length > 0
      ? Math.round(activePatio.reduce((sum, v) => sum + v.km, 0) / activePatio.length)
      : 0;
  const missingPhotosCount = activePatio.filter((v) => v.images.length === 0).length;

  const kpiItems: KpiItem[] = useMemo(
    () => [
      {
        id: "patio-capital",
        label: "Capital em pátio",
        value: formatPriceBRL(patioCapital),
        delta: `${activePatio.length} carros`,
        deltaTone: "neutral",
        deltaLabel: `Ticket médio ${formatPriceBRL(avgTicket)}`,
        description: `Quilometragem média do pátio: ${formatKm(avgKm)}`,
        icon: <DollarSignIcon className="h-5 w-5 text-red-600" aria-hidden="true" />,
      },
      {
        id: "available",
        label: "Disponíveis na vitrine",
        value: String(availableList.length),
        delta: formatPriceBRL(availableCapital),
        deltaTone: "positive",
        deltaLabel: "prontos para venda",
        description: "Publicados e filtráveis em /estoque",
        icon: <CheckCircleIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      },
      {
        id: "reserved",
        label: "Reservados / Em negociação",
        value: String(reservedList.length),
        delta: formatPriceBRL(reservedCapital),
        deltaTone: reservedList.length > 0 ? "positive" : "neutral",
        deltaLabel: "em fechamento",
        description: "Sinalizados com selo Reservado na vitrine",
        icon: <TrendingUpIcon className="h-5 w-5 text-amber-600" aria-hidden="true" />,
      },
      {
        id: "sold",
        label: "Vendidos no período",
        value: String(soldList.length),
        delta: formatPriceBRL(soldRevenue),
        deltaTone: soldList.length > 0 ? "positive" : "neutral",
        deltaLabel: "volume realizado",
        description: "Ocultados automaticamente do catálogo público",
        icon: <CarIcon className="h-5 w-5 text-zinc-700" aria-hidden="true" />,
      },
    ],
    [
      patioCapital,
      activePatio.length,
      avgTicket,
      avgKm,
      availableList.length,
      availableCapital,
      reservedList.length,
      reservedCapital,
      soldList.length,
      soldRevenue,
    ]
  );

  const capitalByCategoryBarList = useMemo(() => {
    const tones = ["primary", "secondary", "warning", "success"] as const;
    return CATEGORIES.map((cat, idx) => {
      const items = activePatio.filter((v) => v.category === cat);
      const total = items.reduce((sum, v) => sum + v.price, 0);
      return {
        id: cat,
        name: `${cat} (${items.length} ${items.length === 1 ? "carro" : "carros"})`,
        value: total,
        formattedValue: formatPriceBRL(total),
        tone: tones[idx % tones.length],
      };
    })
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [activePatio]);

  const priceBracketBarList = useMemo(() => {
    const tiers = [
      {
        id: "tier-1",
        name: "Até R$ 55 mil",
        items: activePatio.filter((v) => v.price <= 55000),
        tone: "success" as const,
      },
      {
        id: "tier-2",
        name: "De R$ 55 mil a R$ 75 mil",
        items: activePatio.filter((v) => v.price > 55000 && v.price <= 75000),
        tone: "warning" as const,
      },
      {
        id: "tier-3",
        name: "Acima de R$ 75 mil",
        items: activePatio.filter((v) => v.price > 75000),
        tone: "primary" as const,
      },
    ];

    return tiers.map((tier) => {
      const count = tier.items.length;
      const sum = tier.items.reduce((acc, v) => acc + v.price, 0);
      return {
        id: tier.id,
        name: tier.name,
        value: count,
        formattedValue: `${count} ${count === 1 ? "un." : "un."} · ${formatPriceBRL(sum)}`,
        tone: tier.tone,
      };
    });
  }, [activePatio]);

  const topPatioVehiclesBarList = useMemo(
    () =>
      [...activePatio]
        .sort((a, b) => b.price - a.price)
        .slice(0, 5)
        .map((v) => ({
          id: v.id,
          name: `${v.brand} ${v.model} (${v.year})`,
          value: v.price,
          formattedValue: formatPriceBRL(v.price),
        })),
    [activePatio]
  );

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (statusFilter !== "todos" && vehicle.status !== statusFilter) return false;
      if (!query) return true;
      return `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year} ${vehicle.color} ${vehicle.category}`
        .toLowerCase()
        .includes(query);
    });
  }, [vehicles, statusFilter, searchTerm]);

  function resetForm() {
    setEditingId(null);
    setBrand("");
    setModel("");
    setVersion("");
    setYear("2022/2022");
    setKm("45000");
    setPriceCents("");
    setPriceNumeric(0);
    setColor("Prata");
    setCategory("Hatch");
    setTransmission("Manual");
    setFuel("Flex");
    setStatus("disponivel");
    setHighlight("");
    setDescription("");
    setUploadedImages([]);
    setUploadFiles([]);
    setManualImageUrl("");
  }

  function startCreate() {
    resetForm();
    setSection("form");
  }

  function startEdit(vehicle: Vehicle) {
    setInspectedId(null);
    setEditingId(vehicle.id);
    setBrand(vehicle.brand);
    setModel(vehicle.model);
    setVersion(vehicle.version);
    setYear(vehicle.year);
    setKm(String(vehicle.km));
    setPriceNumeric(vehicle.price);
    setPriceCents(String(Math.round(vehicle.price * 100)));
    setColor(vehicle.color);
    setCategory(vehicle.category);
    setTransmission(vehicle.transmission);
    setFuel(vehicle.fuel);
    setStatus(vehicle.status);
    setHighlight(vehicle.highlight ?? "");
    setDescription(vehicle.description ?? "");
    setUploadedImages(vehicle.images);
    setUploadFiles([]);
    setManualImageUrl("");
    setSection("form");
  }

  async function handleFilesChange(nextFiles: UploadedFileItem[]) {
    setUploadFiles(nextFiles);

    const pending = nextFiles.filter(
      (item) => item.file && (!item.status || item.status === "idle")
    );
    if (pending.length === 0) return;

    setUploadingPhotos(true);
    for (const item of pending) {
      if (!item.file) continue;

      setUploadFiles((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: "uploading", progress: 45 } : f))
      );

      try {
        const body = new FormData();
        body.append("file", item.file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body,
        });

        if (!response.ok) {
          const err = (await response.json().catch(() => ({}))) as { error?: string };
          const msg =
            response.status === 401
              ? "Sessão expirada ou não autorizada. Faça login novamente no painel para enviar fotos."
              : (err.error ?? "Erro ao enviar foto.");
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === item.id ? { ...f, status: "error", errorMessage: msg, progress: 0 } : f
            )
          );
          toast({ message: msg, tone: "danger" });
          continue;
        }

        const data = (await response.json()) as { url: string };
        setUploadFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, status: "done", progress: 100, previewUrl: data.url }
              : f
          )
        );
        setUploadedImages((prev) => (prev.includes(data.url) ? prev : [...prev, data.url]));
        toast({ message: `${item.name} enviada para o Cloudinary.` });
      } catch {
        setUploadFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, status: "error", errorMessage: "Falha de conexão.", progress: 0 }
              : f
          )
        );
        toast({ message: `Falha ao enviar ${item.name}.`, tone: "danger" });
      }
    }
    setUploadingPhotos(false);
  }

  function addManualImageUrl() {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (!isHttpImageUrl(trimmed)) {
      toast({
        message: "Informe uma URL válida começando com http:// ou https://.",
        tone: "danger",
      });
      return;
    }
    setUploadedImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setManualImageUrl("");
  }

  function removeUploadedImage(url: string) {
    setUploadedImages((prev) => prev.filter((item) => item !== url));
  }

  function setPrimaryImage(url: string) {
    setUploadedImages((prev) => [url, ...prev.filter((item) => item !== url)]);
  }

  async function handleSubmitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const pendingManualUrl = manualImageUrl.trim();
    if (pendingManualUrl && !isHttpImageUrl(pendingManualUrl)) {
      toast({
        message: "A URL manual deve começar com http:// ou https://.",
        tone: "danger",
      });
      return;
    }

    setSubmitting(true);

    try {
      const mergedImages = pendingManualUrl
        ? Array.from(new Set([...uploadedImages, pendingManualUrl]))
        : uploadedImages;

      const payload = {
        brand,
        model,
        version,
        year,
        km: Number(km),
        price: Math.round(priceNumeric),
        color,
        category,
        transmission,
        fuel,
        status,
        highlight: highlight || undefined,
        description: description || undefined,
        images: mergedImages,
      };

      const isEditing = editingId !== null;
      const response = await fetch(isEditing ? `/api/vehicles/${editingId}` : "/api/vehicles", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = (await response.json()) as { error?: string };
        toast({
          message: err.error ?? "Erro ao salvar veículo. Verifique os campos.",
          tone: "danger",
        });
        return;
      }

      const data = (await response.json()) as { vehicle: Vehicle };
      if (isEditing) {
        setVehicles((prev) => prev.map((v) => (v.id === editingId ? data.vehicle : v)));
        toast({ message: `${data.vehicle.brand} ${data.vehicle.model} atualizado.` });
      } else {
        setVehicles((prev) => [data.vehicle, ...prev]);
        toast({ message: `${data.vehicle.brand} ${data.vehicle.model} adicionado ao estoque.` });
      }

      resetForm();
      setSection("inventory");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: VehicleStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        const data = (await response.json()) as { vehicle: Vehicle };
        setVehicles((prev) => prev.map((item) => (item.id === id ? data.vehicle : item)));
        toast({
          message: `${data.vehicle.brand} ${data.vehicle.model} -> ${STATUS_LABELS[nextStatus]}`,
        });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleBatchStatus(ids: string[], nextStatus: VehicleStatus) {
    for (const id of ids) {
      await handleStatusChange(id, nextStatus);
    }
    setSelectedIds([]);
  }

  async function confirmDeleteVehicle() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setBusyId(target.id);
    try {
      const response = await fetch(`/api/vehicles/${target.id}`, { method: "DELETE" });
      if (response.ok) {
        setVehicles((prev) => prev.filter((item) => item.id !== target.id));
        if (inspectedId === target.id) setInspectedId(null);
        toast({ message: `${target.brand} ${target.model} excluído do estoque.` });
      }
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleRevokeAllSessions() {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  const columns: DataTableColumn<Vehicle>[] = useMemo(
    () => [
      {
        key: "vehicle",
        header: "Veículo",
        sortable: true,
        sortValue: (row) => `${row.brand} ${row.model}`,
        cell: (row) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => setInspectedId(row.id)}
            className="h-auto w-full justify-start p-0 text-left no-underline hover:no-underline"
          >
            <Box className="flex items-center gap-3 py-1">
              <Box className="flex h-12 w-18 shrink-0 items-center justify-center overflow-hidden rounded-md border border-zinc-200 bg-zinc-950">
                {row.images[0] ? (
                  <img
                    src={row.images[0]}
                    alt={`${row.brand} ${row.model}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BrandBadge brand={row.brand} size="sm" />
                )}
              </Box>
              <Box className="min-w-0">
                <Text className="truncate text-sm font-bold text-zinc-950 hover:text-red-600">
                  {row.brand} {row.model}
                </Text>
                <Text className="truncate text-xs text-zinc-500">
                  {row.version || row.category} · {row.color}
                </Text>
              </Box>
            </Box>
          </Button>
        ),
      },
      {
        key: "category",
        header: "Categoria",
        sortable: true,
        sortValue: (row) => row.category,
        cell: (row) => (
          <Badge tone="neutral" appearance="soft">
            {row.category}
          </Badge>
        ),
      },
      {
        key: "year",
        header: "Ano",
        sortable: true,
        sortValue: (row) => row.year,
        cell: (row) => <Span className="text-sm text-zinc-700">{row.year}</Span>,
      },
      {
        key: "km",
        header: "Km / Câmbio",
        sortable: true,
        sortValue: (row) => row.km,
        cell: (row) => (
          <Box>
            <Text className="text-sm font-medium text-zinc-800">{formatKm(row.km)}</Text>
            <Text className="text-xs text-zinc-500">
              {row.transmission} · {row.fuel}
            </Text>
          </Box>
        ),
      },
      {
        key: "price",
        header: "Preço",
        sortable: true,
        numeric: true,
        sortValue: (row) => row.price,
        cell: (row) => (
          <Span className="text-sm font-extrabold text-zinc-950">
            {formatPriceBRL(row.price)}
          </Span>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => (
          <Badge tone={STATUS_TONES[row.status]} appearance="soft">
            {STATUS_LABELS[row.status]}
          </Badge>
        ),
      },
      {
        key: "actions",
        header: "Ações",
        align: "right",
        cell: (row) => (
          <Box className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              startIcon={<EditIcon className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => startEdit(row)}
            >
              Editar
            </Button>
            {row.status !== "vendido" ? (
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={busyId === row.id}
                onClick={() => handleStatusChange(row.id, "vendido")}
              >
                Vendido
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busyId === row.id}
                onClick={() => handleStatusChange(row.id, "disponivel")}
              >
                Reativar
              </Button>
            )}
          </Box>
        ),
      },
    ],
    [busyId]
  );

  const activeUsersCount = useMemo(
    () => users.filter((u) => u.active).length,
    [users]
  );
  const sellersCount = useMemo(
    () => users.filter((u) => u.role === "vendedor").length,
    [users]
  );
  const openLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "novo" || l.status === "em_atendimento").length,
    [leads]
  );

  async function refreshAuditLogs() {
    setRefreshingAudit(true);
    try {
      const response = await fetch("/api/audit");
      if (response.ok) {
        const data = (await response.json()) as { logs: AuditLogEntry[] };
        setAuditLogs(data.logs);
      }
    } finally {
      setRefreshingAudit(false);
    }
  }

  const auditColumns: DataTableColumn<AuditLogEntry>[] = useMemo(
    () => [
      {
        key: "createdAt",
        header: "Data / Hora",
        sortable: true,
        sortValue: (row) => row.createdAt,
        cell: (row) => (
          <Span className="text-xs text-zinc-600">
            {new Date(row.createdAt).toLocaleString("pt-BR")}
          </Span>
        ),
      },
      {
        key: "actor",
        header: "Responsável",
        sortable: true,
        sortValue: (row) => row.actorName,
        cell: (row) => (
          <Box>
            <Text className="text-xs font-bold text-zinc-950">{row.actorName}</Text>
            <Text className="text-[11px] text-zinc-500">
              {row.actorRole === "admin" ? "Admin" : "Vendedor"} · {row.actorEmail}
            </Text>
          </Box>
        ),
      },
      {
        key: "entityLabel",
        header: "Item",
        sortable: true,
        sortValue: (row) => row.entityLabel,
        cell: (row) => (
          <Text className="text-xs font-semibold text-zinc-900">{row.entityLabel}</Text>
        ),
      },
      {
        key: "summary",
        header: "Ação registrada",
        cell: (row) => <Text className="text-xs text-zinc-700">{row.summary}</Text>,
      },
    ],
    []
  );
  const adminsCount = useMemo(
    () => users.filter((u) => u.role === "admin").length,
    [users]
  );

  const teamKpiItems: KpiItem[] = useMemo(
    () => [
      {
        id: "active-users",
        label: "Contas ativas",
        value: String(activeUsersCount),
        description: "Usuários liberados para acessar o sistema",
        icon: <ShieldCheckIcon className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      },
      {
        id: "sellers-total",
        label: "Vendedores cadastrados",
        value: String(sellersCount),
        description: "Acesso ao balcão de vendas sem edição estrutural",
        icon: <UserIcon className="h-5 w-5 text-red-600" aria-hidden="true" />,
      },
      {
        id: "admins-total",
        label: "Administradores",
        value: String(adminsCount),
        description: "Acesso completo a estoque, preços e equipe",
        icon: <UsersIcon className="h-5 w-5 text-zinc-700" aria-hidden="true" />,
      },
    ],
    [activeUsersCount, sellersCount, adminsCount]
  );

  const inspectedUser = useMemo(
    () => users.find((u) => u.id === inspectedUserId) ?? null,
    [users, inspectedUserId]
  );

  function buildStrongPassword(): string {
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghijkmnopqrstuvwxyz";
    const digits = "23456789";
    const symbols = "!@%&*_-+=";
    const all = upper + lower + digits + symbols;
    const randomIndex = (max: number) => {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] % max;
    };
    const chars = [
      upper[randomIndex(upper.length)],
      lower[randomIndex(lower.length)],
      digits[randomIndex(digits.length)],
      symbols[randomIndex(symbols.length)],
    ];
    while (chars.length < 16) {
      chars.push(all[randomIndex(all.length)]);
    }
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = randomIndex(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  function generateStrongClientPassword() {
    setUserPassword(buildStrongPassword());
  }

  function openUserDetails(user: PublicUser) {
    setInspectedUserId(user.id);
    setEditUserName(user.name);
    setEditUserPhone(user.phone ?? "");
    setEditUserUnit(user.unit ?? "");
    setEditUserNotes(user.notes ?? "");
    setEditUserRole(user.role);
    setResetUserPassword("");
  }

  async function handleCreateUser(event: React.FormEvent) {
    event.preventDefault();
    setCreatingUser(true);
    try {
      const plainPassword = userPassword;
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userName,
          email: userEmail,
          phone: userPhone,
          unit: userUnit,
          notes: userNotes,
          password: plainPassword,
          role: userRole,
        }),
      });
      const payload = (await response.json()) as { user?: PublicUser; error?: string };
      if (!response.ok || !payload.user) {
        toast({ message: payload.error ?? "Erro ao cadastrar usuário." });
        return;
      }

      setUsers((prev) => [...prev, payload.user!]);
      setIssuedCredentialAlert({
        name: payload.user.name,
        email: payload.user.email,
        password: plainPassword,
        action: "criado",
      });
      toast({
        message: `${payload.user.name} (${payload.user.role === "admin" ? "Administrador" : "Vendedor"}) cadastrado com sucesso.`,
      });
      setUserName("");
      setUserEmail("");
      setUserPhone("");
      setUserUnit("Matriz Centro — Franco da Rocha");
      setUserNotes("");
      setUserPassword("");
      setUserRole("vendedor");
    } finally {
      setCreatingUser(false);
    }
  }

  async function handleSaveUserDetails(event: React.FormEvent) {
    event.preventDefault();
    if (!inspectedUser) return;
    setUserBusyId(inspectedUser.id);
    try {
      const response = await fetch(`/api/users/${inspectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editUserName,
          phone: editUserPhone,
          unit: editUserUnit,
          notes: editUserNotes,
          role: editUserRole,
        }),
      });
      const payload = (await response.json()) as { user?: PublicUser; error?: string };
      if (!response.ok || !payload.user) {
        toast({ message: payload.error ?? "Não foi possível salvar os dados do integrante." });
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === payload.user!.id ? payload.user! : u)));
      toast({ message: `Dados de ${payload.user.name} atualizados.` });
    } finally {
      setUserBusyId(null);
    }
  }

  async function handleResetUserPassword(event: React.FormEvent) {
    event.preventDefault();
    if (!inspectedUser) return;
    if (resetUserPassword.length < 8) {
      toast({ message: "A nova senha deve ter no mínimo 8 caracteres." });
      return;
    }

    setUserBusyId(inspectedUser.id);
    try {
      const newPassword = resetUserPassword;
      const response = await fetch(`/api/users/${inspectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const payload = (await response.json()) as { user?: PublicUser; error?: string };
      if (!response.ok || !payload.user) {
        toast({ message: payload.error ?? "Erro ao redefinir senha." });
        return;
      }

      setUsers((prev) => prev.map((u) => (u.id === payload.user!.id ? payload.user! : u)));
      setIssuedCredentialAlert({
        name: payload.user.name,
        email: payload.user.email,
        password: newPassword,
        action: "redefinida",
      });
      setResetUserPassword("");
      toast({
        message: `Senha de ${payload.user.name} redefinida e sessões antigas encerradas.`,
      });
    } finally {
      setUserBusyId(null);
    }
  }

  async function handleToggleUserActive(user: PublicUser) {
    setUserBusyId(user.id);
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      });
      const payload = (await response.json()) as { user?: PublicUser; error?: string };
      if (!response.ok || !payload.user) {
        toast({ message: payload.error ?? "Não foi possível atualizar o usuário." });
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? payload.user! : u)));
      toast({
        message: payload.user.active
          ? `${payload.user.name} reativado.`
          : `${payload.user.name} desativado e sessões encerradas.`,
      });
    } finally {
      setUserBusyId(null);
    }
  }

  async function confirmDeleteUser() {
    if (!deleteUserTarget) return;
    const target = deleteUserTarget;
    setUserBusyId(target.id);
    try {
      const response = await fetch(`/api/users/${target.id}`, { method: "DELETE" });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast({ message: payload.error ?? "Não foi possível remover o usuário." });
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      if (inspectedUserId === target.id) setInspectedUserId(null);
      toast({ message: `Conta ${target.email} excluída.` });
    } finally {
      setUserBusyId(null);
      setDeleteUserTarget(null);
    }
  }

  const userColumns: DataTableColumn<PublicUser>[] = useMemo(
    () => [
      {
        key: "name",
        header: "Integrante (clique para detalhes)",
        sortable: true,
        sortValue: (row) => row.name,
        cell: (row) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => openUserDetails(row)}
            className="h-auto w-full justify-start p-0 text-left no-underline hover:no-underline"
          >
            <Box className="py-1">
              <Text className="text-sm font-bold text-zinc-950 hover:text-red-600">
                {row.name}
              </Text>
              <Text className="text-xs text-zinc-500">
                {row.email}
                {row.unit ? ` · ${row.unit}` : ""}
              </Text>
            </Box>
          </Button>
        ),
      },
      {
        key: "role",
        header: "Perfil",
        sortable: true,
        sortValue: (row) => row.role,
        cell: (row) => (
          <Badge tone={row.role === "admin" ? "warning" : "neutral"} appearance="soft">
            {row.role === "admin" ? "Administrador" : "Vendedor"}
          </Badge>
        ),
      },
      {
        key: "active",
        header: "Status",
        sortable: true,
        sortValue: (row) => (row.active ? "ativo" : "inativo"),
        cell: (row) => (
          <Badge tone={row.active ? "success" : "danger"} appearance="soft">
            {row.active ? "Ativo" : "Desativado"}
          </Badge>
        ),
      },
      {
        key: "actions",
        header: "Gerenciar",
        align: "right",
        cell: (row) => (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            startIcon={<KeyRoundIcon className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => openUserDetails(row)}
          >
            Detalhes / Senha
          </Button>
        ),
      },
    ],
    []
  );

  return (
    <AppShell
      maxWidth="wide"
      stickyHeader
      sidebarWidth="md"
      sidebarLabel="Menu administrativo"
      mobileToggleLabel="Abrir menu"
      mobileCloseLabel="Fechar menu"
      sidebarOpen={mobileSidebarOpen}
      onSidebarOpenChange={setMobileSidebarOpen}
      headerClassName="border-b border-zinc-200 bg-white"
      sidebarClassName={
        desktopSidebarOpen
          ? "lg:block! lg:sticky! lg:top-16! lg:self-start! lg:h-[calc(100dvh-4rem)]! overflow-x-clip border-r border-zinc-200 bg-white lg:[&>div]:flex lg:[&>div]:h-full! lg:[&>div]:max-h-full! lg:[&>div]:flex-col lg:[&>div]:p-0!"
          : "hidden!"
      }
      mainClassName="bg-zinc-50/70"
      header={
        <Box className="flex w-full items-center justify-between gap-4">
          <Box className="flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="hidden! lg:inline-flex! min-h-10 min-w-10 px-0!"
              aria-expanded={desktopSidebarOpen}
              aria-label={desktopSidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
              title={desktopSidebarOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
            >
              <SidebarIcon className="h-4 w-4" aria-hidden="true" />
            </Button>
            <img
              src="/icon.jpeg"
              alt="Biazini Veículos"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg border border-zinc-200 object-cover"
            />
            <Box>
              <Text className="text-sm font-extrabold tracking-tight text-zinc-950">
                Biazini Veículos — Backoffice
              </Text>
              <Text className="text-[11px] text-zinc-500">
                Franco da Rocha, SP · {activePatio.length} veículos ativos no pátio
              </Text>
            </Box>
          </Box>

          <Box className="flex items-center gap-2">
            <ButtonLink
              href="/estoque"
              target="_blank"
              rel="noopener noreferrer"
              variant="tertiary"
              size="sm"
              startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
            >
              Vitrine pública
            </ButtonLink>
            <Button
              type="button"
              variant="primary"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
              onClick={startCreate}
            >
              Novo veículo
            </Button>
          </Box>
        </Box>
      }
      sidebar={
        <SidebarNav
          label="Navegação do painel"
          activeId={section}
          onNavigate={() => setMobileSidebarOpen(false)}
          className="w-full! h-full! flex-1 justify-between border-r-0! [&>div:first-child]:flex-1 [&>div:first-child]:gap-6 [&>div:first-child]:overflow-y-auto [&>div:first-child]:p-4 [&>div:last-child]:mt-auto [&>div:last-child]:p-4"
          sections={[
            {
              id: "operacao",
              label: "Operação de pátio",
              items: [
                {
                  id: "overview",
                  label: "Inteligência de pátio",
                  icon: <LayoutGridIcon className="h-4 w-4" aria-hidden="true" />,
                  onClick: () => setSection("overview"),
                },
                {
                  id: "inventory",
                  label: "Tabela de estoque",
                  icon: <CarIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge tone="neutral" appearance="soft">
                      {vehicles.length}
                    </Badge>
                  ),
                  onClick: () => setSection("inventory"),
                },
                {
                  id: "form",
                  label: editingId ? "Editando veículo" : "Cadastrar veículo",
                  icon: <PlusIcon className="h-4 w-4" aria-hidden="true" />,
                  onClick: startCreate,
                },
                {
                  id: "leads",
                  label: "Fila de leads",
                  icon: <InboxIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge
                      tone={openLeadsCount > 0 ? "danger" : "neutral"}
                      appearance="soft"
                    >
                      {openLeadsCount}
                    </Badge>
                  ),
                  onClick: () => setSection("leads"),
                },
                {
                  id: "audit",
                  label: "Auditoria & Logs",
                  icon: <HistoryIcon className="h-4 w-4" aria-hidden="true" />,
                  onClick: () => {
                    setSection("audit");
                    void refreshAuditLogs();
                  },
                },
              ],
            },
            {
              id: "equipe",
              label: "Equipe & Acessos",
              items: [
                {
                  id: "sellers",
                  label: "Vendedores",
                  icon: <UsersIcon className="h-4 w-4" aria-hidden="true" />,
                  badge: (
                    <Badge tone="neutral" appearance="soft">
                      {sellersCount}
                    </Badge>
                  ),
                  onClick: () => setSection("sellers"),
                },
              ],
            },
          ]}
          footer={
            <Box className="space-y-2.5">
              <Box className="flex items-center gap-2.5 rounded-lg bg-zinc-100 p-2.5">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <Box className="min-w-0">
                  <Box className="flex items-center gap-1.5">
                    <Text className="truncate text-xs font-bold text-zinc-900">
                      {session.name}
                    </Text>
                    <Badge tone="warning" appearance="soft">
                      Admin
                    </Badge>
                  </Box>
                  <Text className="truncate text-[11px] text-zinc-500">{session.email}</Text>
                </Box>
              </Box>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                startIcon={<LogOutIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={handleLogout}
              >
                Sair do painel
              </Button>
              <Button
                type="button"
                variant="link"
                size="sm"
                fullWidth
                onClick={handleRevokeAllSessions}
              >
                Revogar todas as sessões
              </Button>
            </Box>
          }
        />
      }
    >
      <Box className="space-y-6">
        {/* SECTION 1: EXECUTIVE OVERVIEW */}
        {section === "overview" && (
          <>
            <PageHeader
              eyebrow="Gestão comercial & estoque"
              title="Inteligência de pátio"
              description="Visão financeira do capital imobilizado, distribuição por faixa de preço, alertas operacionais e giro de estoque."
              bordered
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSection("inventory")}
                >
                  Abrir tabela completa ({vehicles.length})
                </Button>
              }
            />

            {/* Native Ametista KPI Grid */}
            <KpiGrid
              items={kpiItems}
              columns={{ mobile: 1, tablet: 2, desktop: 4 }}
              ariaLabel="Indicadores financeiros do pátio"
            />

            {/* Actionable operational alerts */}
            {(reservedList.length > 0 || missingPhotosCount > 0) && (
              <Box className="grid gap-4 md:grid-cols-2">
                {reservedList.length > 0 && (
                  <Alert
                    tone="warning"
                    title={`${reservedList.length} ${
                      reservedList.length === 1 ? "veículo reservado" : "veículos reservados"
                    } aguardando fechamento (${formatPriceBRL(reservedCapital)})`}
                  >
                    Confirme aprovação da ficha de crédito ou libere novamente para a vitrine caso a
                    reserva tenha expirado.
                  </Alert>
                )}
                {missingPhotosCount > 0 && (
                  <Alert
                    tone="info"
                    title={`${missingPhotosCount} ${
                      missingPhotosCount === 1
                        ? "veículo ativo sem foto real"
                        : "veículos ativos sem foto real"
                    }`}
                  >
                    Anúncios com foto convertem mais cliques para o WhatsApp. Edite o cadastro para
                    vincular a foto do carro.
                  </Alert>
                )}
              </Box>
            )}

            {/* Analytics Breakdown */}
            <Box className="grid gap-6 lg:grid-cols-12">
              <Card variant="outlined" className="border-zinc-200 bg-white p-6 lg:col-span-6">
                <Heading level={2} className="text-base font-bold text-zinc-950">
                  Capital alocado por categoria
                </Heading>
                <Text className="mt-1 text-xs text-zinc-500">
                  Soma em R$ e quantidade de veículos disponíveis ou reservados em cada segmento
                </Text>
                <Box className="mt-5">
                  <BarList
                    data={capitalByCategoryBarList}
                    label="Capital por categoria"
                    emptyLabel="Sem veículos ativos no pátio."
                  />
                </Box>
              </Card>

              <Card variant="outlined" className="border-zinc-200 bg-white p-6 lg:col-span-6">
                <Heading level={2} className="text-base font-bold text-zinc-950">
                  Cobertura do pátio por faixa de preço
                </Heading>
                <Text className="mt-1 text-xs text-zinc-500">
                  Distribuição dos veículos ativos e capital imobilizado por degrau de bolso
                </Text>
                <Box className="mt-5">
                  <BarList
                    data={priceBracketBarList}
                    label="Distribuição por faixa de preço"
                    emptyLabel="Sem veículos ativos no pátio."
                  />
                </Box>
              </Card>
            </Box>

            <Box className="grid gap-6 lg:grid-cols-12">
              <Card variant="outlined" className="border-zinc-200 bg-white p-6 lg:col-span-5">
                <Heading level={2} className="text-base font-bold text-zinc-950">
                  Maior capital unitário no pátio
                </Heading>
                <Text className="mt-1 text-xs text-zinc-500">
                  Top 5 veículos ativos ordenados por valor de venda
                </Text>
                <Box className="mt-4">
                  <BarList
                    data={topPatioVehiclesBarList}
                    tone="primary"
                    label="Ranking de veículos por preço"
                    emptyLabel="Nenhum veículo ativo."
                  />
                </Box>
              </Card>

              <Card variant="outlined" className="border-zinc-200 bg-white p-6 lg:col-span-7">
                <Box className="mb-4 flex items-center justify-between gap-4">
                  <Box>
                    <Heading level={2} className="text-base font-bold text-zinc-950">
                      Movimentação recente
                    </Heading>
                    <Text className="text-xs text-zinc-500">
                      Clique sobre qualquer veículo para abrir a ficha interna, editar ou simular no balcão
                    </Text>
                  </Box>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => setSection("inventory")}
                  >
                    Ver todos
                  </Button>
                </Box>
                <DataTable
                  data={vehicles.slice(0, 5)}
                  columns={columns.filter(
                    (c) => c.key !== "category" && c.key !== "km" && c.key !== "actions"
                  )}
                  density="compact"
                  regionLabel="Últimos veículos atualizados"
                />
              </Card>
            </Box>
          </>
        )}

        {/* SECTION 2: FULL INVENTORY DATA TABLE */}
        {section === "inventory" && (
          <>
            <PageHeader
              eyebrow="Catálogo & operação"
              title="Tabela de estoque"
              description="Ordene por preço, ano ou quilometragem, selecione múltiplos veículos para ações em lote ou abra a ficha interna."
              bordered
            />

            <Card variant="outlined" className="space-y-4 border-zinc-200 bg-white p-5">
              <Box className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <SegmentedControl
                  label="Filtrar por status"
                  size="sm"
                  value={statusFilter}
                  onValueChange={setStatusFilter}
                  options={[
                    { value: "todos", label: `Todos (${vehicles.length})` },
                    { value: "disponivel", label: `Disponíveis (${availableList.length})` },
                    { value: "reservado", label: `Reservados (${reservedList.length})` },
                    { value: "vendido", label: `Vendidos (${soldList.length})` },
                  ]}
                />

                <Box className="w-full lg:w-80">
                  <Input
                    label="Buscar veículo"
                    hideLabel
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar marca, modelo, ano ou cor..."
                    prefix={<SearchIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                  />
                </Box>
              </Box>

              <DataTable
                data={filteredVehicles}
                columns={columns}
                pageSize={8}
                striped
                selectable
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                batchActions={(ids) => (
                  <Box className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleBatchStatus(ids, "disponivel")}
                    >
                      Marcar Disponível ({ids.length})
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="tertiary"
                      onClick={() => handleBatchStatus(ids, "reservado")}
                    >
                      Reservar ({ids.length})
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => handleBatchStatus(ids, "vendido")}
                    >
                      Marcar Vendido ({ids.length})
                    </Button>
                  </Box>
                )}
                regionLabel="Tabela completa de veículos"
                emptyTitle="Nenhum veículo encontrado"
                emptyDescription="Ajuste o filtro de status ou cadastre um novo veículo no estoque."
                emptyAction={
                  <Button type="button" variant="primary" size="sm" onClick={startCreate}>
                    Cadastrar veículo
                  </Button>
                }
              />
            </Card>
          </>
        )}

        {/* SECTION 3: CREATE / EDIT FORM */}
        {section === "form" && (
          <>
            <PageHeader
              eyebrow={editingId ? "Edição de registro" : "Entrada de pátio"}
              title={editingId ? `Editar ${brand} ${model}` : "Cadastrar novo veículo"}
              description="As alterações atualizam o catálogo público e os indicadores financeiros de pátio imediatamente."
              onBack={() => {
                resetForm();
                setSection("inventory");
              }}
              backLabel="Voltar para a tabela"
              bordered
            />

            <Box className="grid gap-6 xl:grid-cols-12">
              <Card variant="outlined" className="border-zinc-200 bg-white p-6 xl:col-span-8">
                <form onSubmit={handleSubmitForm} className="space-y-6">
                  <Box>
                    <Heading
                      level={2}
                      className="text-xs font-bold uppercase tracking-wider text-zinc-500"
                    >
                      1. Identificação e ficha técnica
                    </Heading>
                    <Box className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                        label="Ano (fab/mod)"
                        required
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="2022/2022"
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
                      <Select
                        label="Categoria"
                        value={category}
                        onValueChange={(v) => setCategory((v ?? "Hatch") as VehicleCategory)}
                        options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                      />
                      <Select
                        label="Câmbio"
                        value={transmission}
                        onValueChange={(v) =>
                          setTransmission((v ?? "Manual") as VehicleTransmission)
                        }
                        options={[
                          { label: "Manual", value: "Manual" },
                          { label: "Automático", value: "Automático" },
                        ]}
                      />
                      <Select
                        label="Combustível"
                        value={fuel}
                        onValueChange={(v) => setFuel((v ?? "Flex") as VehicleFuel)}
                        options={[
                          { label: "Flex", value: "Flex" },
                          { label: "Gasolina", value: "Gasolina" },
                          { label: "Diesel", value: "Diesel" },
                          { label: "Elétrico", value: "Elétrico" },
                        ]}
                      />
                    </Box>
                  </Box>

                  <Box className="border-t border-zinc-100 pt-5">
                    <Heading
                      level={2}
                      className="text-xs font-bold uppercase tracking-wider text-zinc-500"
                    >
                      2. Precificação, status e mídia
                    </Heading>
                    <Box className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <CurrencyInput
                        label="Preço de venda"
                        locale="pt-BR"
                        currency="BRL"
                        required
                        value={priceCents}
                        onValueChange={(_masked, raw) => setPriceCents(raw)}
                        onNumericChange={(val) => setPriceNumeric(Math.max(0, val))}
                        placeholder="R$ 0,00"
                      />
                      <Select
                        label="Status no pátio"
                        value={status}
                        onValueChange={(v) => setStatus((v ?? "disponivel") as VehicleStatus)}
                        options={[
                          { label: "Disponível", value: "disponivel" },
                          { label: "Reservado", value: "reservado" },
                          { label: "Vendido", value: "vendido" },
                        ]}
                      />
                      <Input
                        label="Selo de destaque"
                        value={highlight}
                        onChange={(e) => setHighlight(e.target.value)}
                        placeholder="Ex.: Baixa km, Único dono"
                      />
                      <Box className="space-y-4 sm:col-span-2 lg:col-span-3">
                        <FileUpload
                          label="Fotos do veículo (Cloudinary)"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          maxFiles={8}
                          maxSizeBytes={5 * 1024 * 1024}
                          files={uploadFiles}
                          onFilesChange={handleFilesChange}
                          onReject={(reasons) =>
                            toast({ message: reasons[0] ?? "Arquivo inválido.", tone: "danger" })
                          }
                          dropzoneTitle="Arraste fotos aqui ou clique para enviar"
                          dropzoneDescription="JPG, PNG ou WebP até 5 MB por arquivo — envio automático para o Cloudinary"
                          browseLabel="Selecionar fotos"
                          disabled={uploadingPhotos}
                        />

                        {uploadedImages.length > 0 && (
                          <Box className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <Text className="text-xs font-bold uppercase tracking-wider text-zinc-600">
                              Fotos vinculadas ({uploadedImages.length})
                            </Text>
                            <Box className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                              {uploadedImages.map((url, idx) => (
                                <Box
                                  key={url}
                                  className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
                                >
                                  <img
                                    src={url}
                                    alt={`Foto ${idx + 1} do veículo`}
                                    className="aspect-[16/10] w-full object-cover"
                                  />
                                  <Box className="flex items-center justify-between gap-1 p-2">
                                    {idx === 0 ? (
                                      <Badge tone="danger" appearance="soft">
                                        Capa
                                      </Badge>
                                    ) : (
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="link"
                                        onClick={() => setPrimaryImage(url)}
                                      >
                                        Usar como capa
                                      </Button>
                                    )}
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="tertiary"
                                      aria-label={`Remover foto ${idx + 1}`}
                                      onClick={() => removeUploadedImage(url)}
                                    >
                                      <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                  </Box>
                                </Box>
                              ))}
                            </Box>
                          </Box>
                        )}

                        <Box className="flex flex-col gap-2 sm:flex-row sm:items-end">
                          <Box className="flex-1">
                            <Input
                              label="Ou adicionar URL de imagem (http:// ou https://)"
                              type="url"
                              value={manualImageUrl}
                              onChange={(e) => setManualImageUrl(e.target.value)}
                              placeholder="https://... ou http://..."
                            />
                          </Box>
                          <Button
                            type="button"
                            variant="secondary"
                            size="md"
                            onClick={addManualImageUrl}
                          >
                            Adicionar URL
                          </Button>
                        </Box>
                      </Box>
                      <Box className="sm:col-span-2 lg:col-span-3">
                        <Input
                          label="Observações comerciais / descrição"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Estado geral, revisões, opcionais principais..."
                        />
                      </Box>
                    </Box>
                  </Box>

                  <Box className="flex flex-wrap gap-2 border-t border-zinc-100 pt-5">
                    <Button type="submit" variant="primary" size="lg" loading={submitting}>
                      {editingId ? "Salvar alterações" : "Publicar no estoque"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={() => {
                        resetForm();
                        setSection("inventory");
                      }}
                    >
                      Cancelar
                    </Button>
                  </Box>
                </form>
              </Card>

              {/* Live preview card */}
              <Card
                variant="outlined"
                className="h-fit overflow-hidden border-zinc-200 bg-white xl:col-span-4"
              >
                <Box className="border-b border-zinc-100 px-5 py-3">
                  <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Prévia do card
                  </Text>
                </Box>
                <Box className="flex aspect-[16/10] w-full items-center justify-center bg-zinc-950">
                  {uploadedImages[0] || isHttpImageUrl(manualImageUrl) ? (
                    <img
                      src={uploadedImages[0] || manualImageUrl.trim()}
                      alt="Prévia do veículo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BrandBadge brand={brand || "Biazini"} size="md" />
                  )}
                </Box>
                <Box className="p-5">
                  <Box className="flex items-center justify-between gap-2">
                    <Text className="text-base font-extrabold text-zinc-950">
                      {(brand || "Marca") + " " + (model || "Modelo")}
                    </Text>
                    <Badge tone={STATUS_TONES[status]} appearance="soft">
                      {STATUS_LABELS[status]}
                    </Badge>
                  </Box>
                  <Text className="text-xs text-zinc-500">
                    {version || "Versão"} · {year} · {color}
                  </Text>
                  <Text className="mt-3 text-2xl font-extrabold text-zinc-950">
                    {formatPriceBRL(Math.round(priceNumeric))}
                  </Text>
                </Box>
              </Card>
            </Box>
          </>
        )}

        {/* SECTION 4: TEAM & SELLERS MANAGEMENT */}
        {section === "sellers" && (
          <>
            <PageHeader
              eyebrow="Multiusuário & Segurança"
              title="Vendedores e acessos"
              description="Cadastre contas individuais de vendedores para atendimento de balcão em /vendedor sem expor capital do pátio, exclusões ou cadastros financeiros."
              bordered
              actions={
                <ButtonLink
                  href="/vendedor"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="sm"
                  startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
                >
                  Abrir visão do vendedor (/vendedor)
                </ButtonLink>
              }
            />

            <KpiGrid
              items={teamKpiItems}
              columns={{ mobile: 1, tablet: 2, desktop: 3 }}
              ariaLabel="Indicadores da equipe cadastrada"
            />

            {issuedCredentialAlert && (
              <Alert
                tone="success"
                title={
                  issuedCredentialAlert.action === "criado"
                    ? `Acesso criado para ${issuedCredentialAlert.name}`
                    : `Senha redefinida para ${issuedCredentialAlert.name}`
                }
              >
                E-mail: <Span className="font-mono font-bold">{issuedCredentialAlert.email}</Span> ·
                Senha temporária:{" "}
                <Span className="font-mono font-bold">{issuedCredentialAlert.password}</Span>.
                Compartilhe com o integrante agora — a senha não é exibida novamente após sair desta tela.
              </Alert>
            )}

            <Box className="grid gap-6 xl:grid-cols-12">
              <Card variant="outlined" className="border-zinc-200 bg-white p-6 xl:col-span-4">
                <Box className="mb-4">
                  <Heading level={2} className="text-base font-bold text-zinc-950">
                    Adicionar integrante
                  </Heading>
                  <Text className="text-xs text-zinc-500">
                    Cada conta possui senha criptografada com scrypt e sessão individual revogável.
                  </Text>
                </Box>

                <form onSubmit={handleCreateUser} className="space-y-4">
                  <Input
                    label="Nome completo"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Ex.: João Vendedor"
                  />
                  <Input
                    label="E-mail de acesso"
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="joao@biaziniveiculos.com.br"
                  />
                  <Box className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Telefone / WhatsApp"
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      placeholder="(11) 99999-0000"
                    />
                    <Select
                      label="Perfil de acesso"
                      value={userRole}
                      onValueChange={(v) => setUserRole((v ?? "vendedor") as UserRole)}
                      options={[
                        { label: "Vendedor (balcão)", value: "vendedor" },
                        { label: "Administrador", value: "admin" },
                      ]}
                    />
                  </Box>
                  <Input
                    label="Unidade / Setor"
                    value={userUnit}
                    onChange={(e) => setUserUnit(e.target.value)}
                    placeholder="Matriz Centro — Franco da Rocha"
                  />
                  <Input
                    label="Observações operacionais"
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    placeholder="Turno, especialidade ou observações"
                  />
                  <Box className="space-y-2">
                    <Input
                      label="Senha inicial (mínimo 8 caracteres)"
                      type="text"
                      required
                      value={userPassword}
                      onChange={(e) => setUserPassword(e.target.value)}
                      placeholder="Crie ou gere uma senha forte"
                    />
                    <Button
                      type="button"
                      variant="tertiary"
                      size="sm"
                      onClick={generateStrongClientPassword}
                    >
                      Gerar senha forte automaticamente
                    </Button>
                  </Box>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={creatingUser}
                    startIcon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
                  >
                    {creatingUser ? "Cadastrando..." : "Criar acesso"}
                  </Button>
                </form>
              </Card>

              <Card variant="outlined" className="border-zinc-200 bg-white p-6 xl:col-span-8">
                <Box className="mb-4">
                  <Heading level={2} className="text-base font-bold text-zinc-950">
                    Contas cadastradas ({users.length})
                  </Heading>
                  <Text className="text-xs text-zinc-500">
                    Clique em qualquer integrante para editar dados, ver último acesso, redefinir senha ou desativar a conta.
                  </Text>
                </Box>

                <DataTable
                  data={users}
                  columns={userColumns}
                  pageSize={10}
                  striped
                  regionLabel="Lista de vendedores e administradores"
                  emptyTitle="Nenhuma conta cadastrada"
                  emptyDescription="Adicione um vendedor ao lado ou execute o seed do projeto."
                />
              </Card>
            </Box>
          </>
        )}

        {/* SECTION 5: LEADS QUEUE */}
        {section === "leads" && (
          <LeadsQueuePanel
            role="admin"
            sessionEmail={session.email}
            leads={leads}
            onLeadsChange={setLeads}
            vehicles={vehicles}
            sellers={users.filter((u) => u.active)}
          />
        )}

        {/* SECTION 6: OPERATIONAL AUDIT TRAIL */}
        {section === "audit" && (
          <>
            <PageHeader
              eyebrow="Rastreabilidade & Governança"
              title="Auditoria de alterações"
              description="Histórico cronológico de cadastros, edições, mudanças de status, reservas e atendimentos registrados no sistema."
              bordered
              actions={
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={refreshingAudit}
                  startIcon={<RefreshCwIcon className="h-4 w-4" aria-hidden="true" />}
                  onClick={refreshAuditLogs}
                >
                  {refreshingAudit ? "Atualizando..." : "Atualizar logs"}
                </Button>
              }
            />

            <Card variant="outlined" className="border-zinc-200 bg-white p-6">
              <DataTable
                data={auditLogs}
                columns={auditColumns}
                pageSize={12}
                striped
                regionLabel="Logs de auditoria de estoque e leads"
                emptyTitle="Nenhuma movimentação registrada ainda"
                emptyDescription="Alterações em veículos, reservas e atendimentos aparecerão aqui automaticamente."
              />
            </Card>
          </>
        )}
      </Box>

      {/* INTERNAL ADMIN VEHICLE DRAWER (opens on "Ficha" without leaving the table!) */}
      <Drawer
        open={inspectedVehicle !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedId(null);
        }}
        side="right"
        title={
          inspectedVehicle
            ? `${inspectedVehicle.brand} ${inspectedVehicle.model}`
            : "Ficha do veículo"
        }
        description={
          inspectedVehicle
            ? `${inspectedVehicle.version || inspectedVehicle.category} · ID ${inspectedVehicle.id}`
            : undefined
        }
        footer={
          inspectedVehicle ? (
            <Box className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="danger"
                size="sm"
                startIcon={<TrashIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setDeleteTarget(inspectedVehicle)}
              >
                Excluir
              </Button>
              <Box className="flex flex-wrap gap-2">
                <ButtonLink
                  href={`/estoque/${inspectedVehicle.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="tertiary"
                  size="sm"
                  startIcon={<ExternalLinkIcon className="h-4 w-4" aria-hidden="true" />}
                >
                  Anúncio público
                </ButtonLink>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  startIcon={<EditIcon className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => startEdit(inspectedVehicle)}
                >
                  Editar cadastro
                </Button>
              </Box>
            </Box>
          ) : undefined
        }
      >
        {inspectedVehicle && (
          <Box className="space-y-5">
            <VehicleGallery
              compact
              images={inspectedVehicle.images}
              brand={inspectedVehicle.brand}
              model={inspectedVehicle.model}
              year={inspectedVehicle.year}
            />

            {inspectedVehicle.status === "reservado" && inspectedVehicle.reservation && (
              <Alert
                tone="warning"
                title={`Reservado por ${inspectedVehicle.reservation.sellerName}`}
              >
                {inspectedVehicle.reservation.customerLabel
                  ? `Cliente: ${inspectedVehicle.reservation.customerLabel}. `
                  : ""}
                {inspectedVehicle.reservation.notes
                  ? `${inspectedVehicle.reservation.notes} · `
                  : ""}
                Desde{" "}
                {new Date(inspectedVehicle.reservation.reservedAt).toLocaleString("pt-BR")}
              </Alert>
            )}

            {/* Quick status switcher inside drawer */}
            <VehicleStatusControl
              status={inspectedVehicle.status}
              disabled={busyId === inspectedVehicle.id}
              onChange={(nextStatus) =>
                handleStatusChange(inspectedVehicle.id, nextStatus)
              }
            />

            {/* Desk quick financing reference for salesperson */}
            {inspectedFinancing && (
              <Box className="rounded-xl bg-zinc-950 p-4 text-white">
                <Text className="text-[11px] font-bold uppercase tracking-wider text-red-400">
                  Referência rápida de balcão (20% entrada · 48x)
                </Text>
                <Box className="mt-2 grid grid-cols-3 gap-2">
                  <Box>
                    <Text className="text-[11px] text-zinc-400">Venda</Text>
                    <Text className="text-sm font-extrabold text-white">
                      {formatPriceBRL(inspectedVehicle.price)}
                    </Text>
                  </Box>
                  <Box>
                    <Text className="text-[11px] text-zinc-400">Entrada (20%)</Text>
                    <Text className="text-sm font-bold text-zinc-200">
                      {formatPriceBRL(inspectedFinancing.downPayment)}
                    </Text>
                  </Box>
                  <Box>
                    <Text className="text-[11px] text-zinc-400">48x estimadas</Text>
                    <Text className="text-sm font-extrabold text-emerald-400">
                      {formatPriceBRL(inspectedFinancing.estimatedInstallment)}
                    </Text>
                  </Box>
                </Box>
              </Box>
            )}

            {/* Technical & audit record */}
            <DescriptionList className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs">
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Ano / Cor</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedVehicle.year} · {inspectedVehicle.color}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Quilometragem</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {formatKm(inspectedVehicle.km)}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Câmbio / Combustível</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedVehicle.transmission} · {inspectedVehicle.fuel}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Slug da URL</DescriptionTerm>
                <DescriptionDetails className="font-mono text-zinc-700">
                  /estoque/{inspectedVehicle.slug}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Última atualização</DescriptionTerm>
                <DescriptionDetails className="text-zinc-700">
                  {new Date(inspectedVehicle.updatedAt).toLocaleString("pt-BR")}
                </DescriptionDetails>
              </Box>
            </DescriptionList>

            {inspectedVehicle.description && (
              <Box>
                <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Observações internas / descrição
                </Text>
                <Text className="mt-1 text-sm text-zinc-700">{inspectedVehicle.description}</Text>
              </Box>
            )}
          </Box>
        )}
      </Drawer>

      {/* SELLER / TEAM MEMBER DETAILS & PASSWORD RESET DRAWER */}
      <Drawer
        open={inspectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setInspectedUserId(null);
        }}
        side="right"
        title={inspectedUser ? inspectedUser.name : "Detalhes do integrante"}
        description={
          inspectedUser
            ? `${inspectedUser.email} · ID ${inspectedUser.id}`
            : undefined
        }
        footer={
          inspectedUser ? (
            <Box className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={
                  inspectedUser.email.toLowerCase() === session.email.toLowerCase() ||
                  userBusyId === inspectedUser.id
                }
                startIcon={<TrashIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setDeleteUserTarget(inspectedUser)}
              >
                Excluir conta
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={
                  inspectedUser.email.toLowerCase() === session.email.toLowerCase() ||
                  userBusyId === inspectedUser.id
                }
                onClick={() => handleToggleUserActive(inspectedUser)}
              >
                {inspectedUser.active ? "Desativar acesso" : "Reativar acesso"}
              </Button>
            </Box>
          ) : undefined
        }
      >
        {inspectedUser && (
          <Box className="space-y-6">
            {/* Account metadata */}
            <DescriptionList className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs">
              <Box className="flex items-center justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Status</DescriptionTerm>
                <DescriptionDetails>
                  <Badge tone={inspectedUser.active ? "success" : "danger"} appearance="soft">
                    {inspectedUser.active ? "Ativo" : "Desativado"}
                  </Badge>
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Último acesso</DescriptionTerm>
                <DescriptionDetails className="font-semibold text-zinc-900">
                  {inspectedUser.lastLoginAt
                    ? new Date(inspectedUser.lastLoginAt).toLocaleString("pt-BR")
                    : "Ainda não acessou"}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Criado em</DescriptionTerm>
                <DescriptionDetails className="text-zinc-700">
                  {new Date(inspectedUser.createdAt).toLocaleString("pt-BR")}
                </DescriptionDetails>
              </Box>
              <Box className="flex justify-between py-2">
                <DescriptionTerm className="text-zinc-500">Última alteração</DescriptionTerm>
                <DescriptionDetails className="text-zinc-700">
                  {new Date(inspectedUser.updatedAt).toLocaleString("pt-BR")}
                </DescriptionDetails>
              </Box>
            </DescriptionList>

            {/* Editable member details */}
            <form onSubmit={handleSaveUserDetails} className="space-y-4">
              <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Dados cadastrais e lotação
              </Text>
              <Input
                label="Nome completo"
                required
                value={editUserName}
                onChange={(e) => setEditUserName(e.target.value)}
              />
              <Box className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Telefone / WhatsApp"
                  value={editUserPhone}
                  onChange={(e) => setEditUserPhone(e.target.value)}
                  placeholder="(11) 99999-0000"
                />
                <Select
                  label="Perfil de acesso"
                  value={editUserRole}
                  disabled={inspectedUser.email.toLowerCase() === session.email.toLowerCase()}
                  onValueChange={(v) => setEditUserRole((v ?? "vendedor") as UserRole)}
                  options={[
                    { label: "Vendedor (balcão)", value: "vendedor" },
                    { label: "Administrador", value: "admin" },
                  ]}
                />
              </Box>
              <Input
                label="Unidade / Setor"
                value={editUserUnit}
                onChange={(e) => setEditUserUnit(e.target.value)}
                placeholder="Matriz Centro — Franco da Rocha"
              />
              <Input
                label="Observações operacionais"
                value={editUserNotes}
                onChange={(e) => setEditUserNotes(e.target.value)}
                placeholder="Turno, especialidade ou observações"
              />
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                fullWidth
                disabled={userBusyId === inspectedUser.id}
              >
                {userBusyId === inspectedUser.id ? "Salvando..." : "Salvar detalhes"}
              </Button>
            </form>

            {/* Password Reset Section */}
            <Box className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <Text className="text-xs font-bold uppercase tracking-wider text-red-600">
                Segurança · Redefinir senha
              </Text>
              <Text className="mt-1 text-xs text-zinc-600">
                Ao redefinir a senha, todas as sessões ativas desse usuário serão encerradas imediatamente.
              </Text>
              <form onSubmit={handleResetUserPassword} className="mt-3 space-y-3">
                <Input
                  label="Nova senha (mínimo 8 caracteres)"
                  type="text"
                  required
                  value={resetUserPassword}
                  onChange={(e) => setResetUserPassword(e.target.value)}
                  placeholder="Digite ou gere uma nova senha forte"
                />
                <Box className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="tertiary"
                    size="sm"
                    onClick={() => setResetUserPassword(buildStrongPassword())}
                  >
                    Gerar senha forte
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={userBusyId === inspectedUser.id || resetUserPassword.length < 8}
                    startIcon={<KeyRoundIcon className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Redefinir senha
                  </Button>
                </Box>
              </form>
            </Box>
          </Box>
        )}
      </Drawer>

      {/* SAFE DESTRUCTIVE CONFIRMATION MODAL */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        tone="danger"
        title={
          deleteTarget
            ? `Excluir ${deleteTarget.brand} ${deleteTarget.model}?`
            : "Excluir veículo?"
        }
        description="Esta ação remove permanentemente o veículo do estoque e não pode ser desfeita. Caso o carro tenha sido vendido, prefira alterar o status para Vendido."
        confirmLabel="Sim, excluir permanentemente"
        cancelLabel="Cancelar"
        loading={deleteTarget !== null && busyId === deleteTarget.id}
        onConfirm={confirmDeleteVehicle}
      />

      {/* SAFE USER DELETION CONFIRMATION MODAL */}
      <ConfirmDialog
        open={deleteUserTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteUserTarget(null);
        }}
        tone="danger"
        title={
          deleteUserTarget ? `Excluir acesso de ${deleteUserTarget.name}?` : "Excluir usuário?"
        }
        description="Esta ação remove o acesso do usuário permanentemente e encerra todas as sessões ativas."
        confirmLabel="Sim, excluir acesso"
        cancelLabel="Cancelar"
        loading={deleteUserTarget !== null && userBusyId === deleteUserTarget.id}
        onConfirm={confirmDeleteUser}
      />
    </AppShell>
  );
}
